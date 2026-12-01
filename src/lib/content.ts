import "server-only";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { contentSchema, type Content } from "./schema";

const site = process.env.SITE ?? "reem-island";
if (!/^[a-z0-9-]+$/.test(site)) throw new Error(`SITE must be a content file name, got "${site}"`);

export async function getContent(): Promise<Content> {
  const raw = await readFile(path.join(process.cwd(), "content", `${site}.json`), "utf8");
  return contentSchema.parse(JSON.parse(raw));
}

/** Image slots stay plain until their file is added to public/images. */
export const hasFile = (src: string) => existsSync(path.join(process.cwd(), "public", "images", src.replace(/^.images./, "")));

/** Public address of this site. */
export const siteUrl = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
