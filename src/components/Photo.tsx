import Image from "next/image";
import { hasFile } from "@/lib/content";

/** Fills its parent, which sets the shape. Renders nothing until the file exists. */
export function Photo(props: { image: { src: string; alt: string }; sizes: string; preload?: boolean; className?: string }) {
  if (!hasFile(props.image.src)) return null;
  return (
    <Image
      src={props.image.src}
      alt={props.image.alt}
      fill
      preload={props.preload}
      sizes={props.sizes}
      className={`object-cover ${props.className ?? ""}`}
    />
  );
}

export function Arrow() {
  return (
    <svg aria-hidden width="18" height="14" viewBox="0 0 18 14" fill="none" className="shrink-0 transition-transform motion-safe:group-hover:translate-x-1">
      <path d="M1 7h15m-5.500-5.500L16 7l-5.500 5.500" stroke="currentColor" strokeWidth="1.700" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
