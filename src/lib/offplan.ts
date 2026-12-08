import "server-only";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod";
import { parse, type Block } from "./guides";

/**
 * Off-plan projects live in content/off-plan/<SITE>/<slug>.md, in the same format as the area guides:
 * a JSON header, a line with ---, then the text.
 */

const header = z.object({
  name: z.string().min(2).max(60),
  seoTitle: z.string().min(20).max(60, "Keep search titles to 60 characters"),
  description: z.string().min(80).max(160, "Keep descriptions to 160 characters"),
  summary: z.string().min(40).max(220),
  developer: z.string().min(2),
  district: z.string().min(2),
  types: z.string().min(2),
  priceFrom: z.string().min(2),
  paymentPlan: z.string().min(2),
  handover: z.string().min(2),
  order: z.number(),
  image: z.object({ alt: z.string().min(10) }),
  faqs: z.array(z.object({ q: z.string().min(5), a: z.string().min(20) })).min(3),
  updated: z.string().default("2026-12-04"),
});

export type Project = Omit<z.infer<typeof header>, "image"> & {
  slug: string;
  blocks: Block[];
  image: { src: string; og: string; alt: string };
};

const dir = path.join(process.cwd(), "content", "off-plan", process.env.SITE ?? "reem-island");

function load(): Project[] {
  return readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((file) => {
      const slug = file.slice(0, -3);
      const raw = readFileSync(path.join(dir, file), "utf8").replace(/\r\n/g, "\n");
      const split = raw.indexOf("\n---\n");
      if (split < 0) throw new Error(`${file}: missing --- after the header`);
      const result = header.safeParse(JSON.parse(raw.slice(0, split)));
      if (!result.success) throw new Error(`${file}: ${z.prettifyError(result.error)}`);
      return {
        ...result.data,
        slug,
        blocks: parse(raw.slice(split + 5)),
        image: { src: `/images/offplan-${slug}.avif`, og: `/images/og/offplan-${slug}.jpg`, alt: result.data.image.alt },
      };
    })
    .sort((a, b) => a.order - b.order);
}

let cache: Project[] | undefined;
export const getProjects = () => (cache ??= load());
export const getProject = (slug: string) => getProjects().find((p) => p.slug === slug);
export const projectPath = (slug: string) => `/off-plan/${slug}/`;
