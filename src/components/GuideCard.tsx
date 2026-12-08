import Link from "next/link";
import { guidePath, type Guide } from "@/lib/guides";
import { Arrow, Photo } from "./Photo";

export function GuideCard({ guide, heading: Heading = "h3", preload }: { guide: Guide; heading?: "h2" | "h3"; preload?: boolean }) {
  return (
    <li className="group relative flex flex-col overflow-hidden rounded-2xl bg-card shadow-card">
      <div className="relative aspect-[3/2] overflow-hidden bg-line">
        <Photo
          image={{ src: guide.image.src, alt: "" }}
          preload={preload}
          sizes="(min-width: 1344px) 400px, (min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"
          className="transition-transform duration-500 motion-safe:group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-action">{guide.category}</p>
        <Heading className="mt-2 font-sans text-lg font-semibold leading-snug text-ink">
          <Link href={guidePath(guide.slug)} className="after:absolute after:inset-0">
            {guide.title}
          </Link>
        </Heading>
        <p className="mt-2 text-[0.9375rem] leading-normal">{guide.description}</p>
        <span aria-hidden className="mt-auto flex items-center gap-2 pt-4 font-semibold text-action">
          Read guide <Arrow />
        </span>
      </div>
    </li>
  );
}

/** Structured data for search engines. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
