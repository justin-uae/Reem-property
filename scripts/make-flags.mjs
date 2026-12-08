// Builds public/flags.webp: one strip of 48 x 32 flags in the order of src/lib/countries.ts.
// Run after changing the country list: node scripts/make-flags.mjs
import { readFileSync } from "node:fs";
import sharp from "sharp";

const isos = [...readFileSync("src/lib/countries.ts", "utf8").matchAll(/\["([A-Z]{2})", "/g)].map((m) => m[1]);
const w = 48, h = 32;
const tiles = await Promise.all(
  isos.map(async (iso, i) => ({
    input: await sharp(readFileSync(`node_modules/country-flag-icons/3x2/${iso}.svg`), { density: 300 }).resize(w, h, { fit: "fill" }).png().toBuffer(),
    left: 0,
    top: i * h,
  })),
);
await sharp({ create: { width: w, height: h * isos.length, channels: 4, background: "#0000" } })
  .composite(tiles)
  .webp({ quality: 88 })
  .toFile("public/flags.webp");
console.log(isos.length, "flags");
