// Makes the smaller sizes of every photo in public/images. Runs before dev and build.
import { mkdirSync, readdirSync, statSync } from "node:fs";
import sharp from "sharp";
import { imageWidths } from "./image-widths.mjs";

const from = "public/images";
const to = "public/images/w";
mkdirSync(to, { recursive: true });

const modified = (file) => {
  try {
    return statSync(file).mtimeMs;
  } catch {
    return 0;
  }
};

for (const file of readdirSync(from).filter((f) => /\.(avif|webp|png|jpe?g)$/i.test(f))) {
  const source = `${from}/${file}`;
  for (const width of imageWidths) {
    const out = `${to}/${file.replace(/\.\w+$/, "")}-${width}.avif`;
    if (modified(out) >= modified(source)) continue;
    await sharp(source).resize({ width, withoutEnlargement: true }).avif({ quality: 62, effort: 5 }).toFile(out);
  }
}
