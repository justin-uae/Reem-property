import Link from "next/link";
import { towerPath, type Tower } from "@/lib/towers";
import { Arrow, Photo } from "./Photo";

export function TowerCard({ tower: t, heading: Heading = "h3" }: { tower: Tower; heading?: "h2" | "h3" }) {
  return (
    <li className="group relative">
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-line">
        <Photo
          image={t.image}
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"
          className="transition-transform duration-700 motion-safe:group-hover:scale-105"
        />
        <span className="absolute left-4 top-4 rounded-full bg-surface/90 px-3 py-1 text-sm font-semibold text-ink backdrop-blur-sm">
          {t.district}
        </span>
      </div>
      <Heading className="mt-5 text-[1.75rem] leading-tight">
        <Link href={towerPath(t.slug)} className="after:absolute after:inset-0 after:rounded-3xl">
          {t.name}
        </Link>
      </Heading>
      <p className="mt-1">{t.location}</p>
      {t.homes && <p className="mt-3 text-lg font-semibold leading-snug text-ink">{t.homes}</p>}
      <span className="mt-2 inline-flex min-h-11 items-center gap-2.5 font-semibold text-action">
        Apartments in {t.name} <Arrow />
      </span>
    </li>
  );
}
