/** Points at the sizes made by scripts/make-images.mjs before each build. */
export default function imageLoader({ src, width }: { src: string; width: number }) {
  return src.replace(/^\/images\/(.+)\.\w+$/, `/images/w/$1-${width}.avif`);
}
