import Image from "next/image";
import Link from "next/link";
import { hasFile } from "@/lib/content";
import type { Content } from "@/lib/schema";

export function Wordmark({ brand }: { brand: Content["brand"] }) {
  return (
    <Link href="/" className="flex items-center gap-3 text-ink">
      {brand.logo && hasFile(brand.logo.src) && (
        <Image src={brand.logo.src} alt="" width={64} height={64} loading="eager" unoptimized={brand.logo.src.endsWith(".svg")} className="size-13 sm:size-16" />
      )}
      <span className="max-w-[8.5rem] font-display text-lg leading-[1.05] sm:text-[1.3125rem]">{brand.name}</span>
    </Link>
  );
}
