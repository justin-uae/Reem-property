import "server-only";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod";
import { parse, type Block } from "./guides";

/**
 * Rent, buy and service pages live in content/landing/<SITE>/<id>.md, in the same format as the guides:
 * a JSON header, a line with ---, then the text.
 */

const header = z.object({
  path: z.string().regex(/^\/[a-z0-9-]+\/([a-z0-9-]+\/)?$/, "A path such as /apartments-for-rent/studio/"),
  group: z.enum(["rent", "buy", "other"]),
  label: z.string().min(3).max(40),
  title: z.string().min(10).max(80),
  seoTitle: z.string().min(20).max(60, "Keep search titles to 60 characters"),
  description: z.string().min(80).max(160, "Keep descriptions to 160 characters"),
  eyebrow: z.string().min(3).max(60),
  intro: z.string().min(60).max(320),
  intent: z.enum(["rent", "buy"]),
  category: z.enum(["residential", "commercial"]).default("residential"),
  price: z.object({ kind: z.enum(["rent", "sale"]), beds: z.string().optional() }).optional(),
  towers: z.object({ heading: z.string(), match: z.string().optional(), names: z.array(z.string()).optional() }).optional(),
  image: z.object({ src: z.string().startsWith("/images/"), og: z.string().startsWith("/images/og/"), alt: z.string().min(10), prompt: z.string().optional() }),
  related: z.array(z.string().startsWith("/")).min(2),
  faqs: z.array(z.object({ q: z.string().min(5), a: z.string().min(20) })).min(3),
  updated: z.string().default("2026-12-10"),
});

export type Landing = z.infer<typeof header> & { id: string; blocks: Block[] };

const dir = path.join(process.cwd(), "content", "landing", process.env.SITE ?? "reem-island");
const pub = path.join(process.cwd(), "public");

function load(): Landing[] {
  const pages = readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((file) => {
      const raw = readFileSync(path.join(dir, file), "utf8").replace(/\r\n/g, "\n");
      const split = raw.indexOf("\n---\n");
      if (split < 0) throw new Error(`${file}: missing --- after the header`);
      const result = header.safeParse(JSON.parse(raw.slice(0, split)));
      if (!result.success) throw new Error(`${file}: ${z.prettifyError(result.error)}`);
      for (const img of [result.data.image.src, result.data.image.og])
        if (!existsSync(path.join(pub, img))) throw new Error(`${file}: image ${img} is missing`);
      return { ...result.data, id: file.slice(0, -3), blocks: parse(raw.slice(split + 5)) };
    });
  const paths = new Set(pages.map((p) => p.path));
  if (paths.size !== pages.length) throw new Error("Two landing pages share a path");
  for (const p of pages)
    for (const r of p.related)
      if (!paths.has(r) && !/^\/(guides|towers|off-plan|area-guide|landlords|contact)\//.test(r)) throw new Error(`${p.id}: related page ${r} does not exist`);
  return pages;
}

let cache: Landing[] | undefined;
export const getLandings = () => (cache ??= load());
export const getLanding = (p: string) => getLandings().find((l) => l.path === p);
/** Pages one level deep, such as /luxury-apartments/, that are not in the rent or buy sections. */
export const topLevel = () => getLandings().filter((l) => l.path.split("/").length === 3 && l.group === "other");
export const children = (section: string) => getLandings().filter((l) => l.path.startsWith(section) && l.path !== section);
