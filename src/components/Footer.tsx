import Link from "next/link";
import type { Content } from "@/lib/schema";

export function Footer({ content: { brand } }: { content: Content }) {
  return (
    <footer className="wrap flex flex-wrap items-center justify-between gap-x-8 py-6">
      <p className="font-medium text-ink">{brand.companyName || brand.name}</p>
      <Link href="/privacy" className="text-link inline-flex min-h-11 items-center">
        Privacy notice
      </Link>
    </footer>
  );
}
