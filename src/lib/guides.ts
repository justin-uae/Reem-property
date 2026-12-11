import "server-only";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod";

/**
 * Area guides live in content/guides/<SITE>/<slug>.md: a JSON header, a line with ---, then the text.
 * The text uses a small part of Markdown: ## and ### headings, paragraphs, - and 1. lists,
 * | tables |, **bold** and [links](/path/).
 */

export const categories = ["Living on Reem Island", "Renting and buying", "Reem Island districts", "Compare areas", "Nearby areas", "Attractions"] as const;

const header = z.object({
  title: z.string().min(10).max(90),
  seoTitle: z.string().min(20).max(60, "Keep search titles to 60 characters"),
  description: z.string().min(80).max(160, "Keep descriptions to 160 characters"),
  category: z.enum(categories),
  image: z.object({ alt: z.string().min(10), prompt: z.string() }),
  related: z.array(z.string()).length(3),
  faqs: z.array(z.object({ q: z.string().min(5), a: z.string().min(20) })).min(2),
  published: z.string().default("2026-12-04"),
  updated: z.string().default("2026-12-04"),
});

export type Block =
  | { type: "h2" | "h3"; text: string; id: string }
  | { type: "p"; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "table"; head: string[]; rows: string[][] };

export type Guide = Omit<z.infer<typeof header>, "image"> & {
  slug: string;
  blocks: Block[];
  minutes: number;
  image: { src: string; og: string; alt: string };
};

const slugify = (s: string) =>
  s.toLowerCase().replace(/\*\*|\[|\]\([^)]*\)/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const cells = (line: string) => line.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());

export function parse(text: string): Block[] {
  const blocks: Block[] = [];
  for (const chunk of text.trim().split(/\n\s*\n/)) {
    const lines = chunk.split("\n").map((l) => l.trim());
    const first = lines[0];
    if (first.startsWith("## ")) blocks.push({ type: "h2", text: first.slice(3), id: slugify(first.slice(3)) });
    else if (first.startsWith("### ")) blocks.push({ type: "h3", text: first.slice(4), id: slugify(first.slice(4)) });
    else if (first.startsWith("- ")) blocks.push({ type: "ul", items: lines.map((l) => l.replace(/^- /, "")) });
    else if (/^\d+\. /.test(first)) blocks.push({ type: "ol", items: lines.map((l) => l.replace(/^\d+\. /, "")) });
    else if (first.startsWith("|")) blocks.push({ type: "table", head: cells(first), rows: lines.slice(2).map(cells) });
    else blocks.push({ type: "p", text: lines.join(" ") });
    // A heading followed directly by a paragraph in the same chunk.
    if (/^#{2,3} /.test(first) && lines.length > 1) blocks.push({ type: "p", text: lines.slice(1).join(" ") });
  }
  return blocks;
}

const dir = path.join(process.cwd(), "content", "guides", process.env.SITE ?? "reem-island");

function load(): Guide[] {
  const guides = readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((file) => {
      const slug = file.slice(0, -3);
      const raw = readFileSync(path.join(dir, file), "utf8").replace(/\r\n/g, "\n");
      const split = raw.indexOf("\n---\n");
      if (split < 0) throw new Error(`${file}: missing --- after the header`);
      const result = header.safeParse(JSON.parse(raw.slice(0, split)));
      if (!result.success) throw new Error(`${file}: ${z.prettifyError(result.error)}`);
      const body = raw.slice(split + 5);
      return {
        ...result.data,
        slug,
        blocks: parse(body),
        minutes: Math.max(2, Math.round(body.split(/\s+/).length / 220)),
        image: { src: `/images/guide-${slug}.avif`, og: `/images/og/${slug}.jpg`, alt: result.data.image.alt },
      };
    });
  const slugs = new Set(guides.map((g) => g.slug));
  for (const g of guides) {
    for (const r of g.related) if (!slugs.has(r)) throw new Error(`${g.slug}: related guide "${r}" does not exist`);
    const text = JSON.stringify(g.blocks);
    for (const [, target] of text.matchAll(/\]\(\/guides\/([^/)]+)\/?\)/g))
      if (!slugs.has(target)) throw new Error(`${g.slug}: link to missing guide "${target}"`);
  }
  return guides.sort((a, b) => categories.indexOf(a.category) - categories.indexOf(b.category));
}

let cache: Guide[] | undefined;
export const getGuides = () => (cache ??= load());
export const getGuide = (slug: string) => getGuides().find((g) => g.slug === slug);
export const guidePath = (slug: string) => `/guides/${slug}/`;
