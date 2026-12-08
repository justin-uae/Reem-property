import Link from "next/link";
import { getGuides } from "@/lib/guides";
import { GuideCard } from "./GuideCard";
import { Arrow } from "./Photo";

const featured = ["shams-abu-dhabi", "renting-an-apartment-on-reem-island", "buying-an-apartment-on-reem-island", "reem-island-for-families", "louvre-abu-dhabi", "reem-island-vs-saadiyat-island"];

export function GuidesPreview() {
  const guides = getGuides();
  const shown = featured.map((s) => guides.find((g) => g.slug === s)).filter((g) => g !== undefined);
  return (
    <section id="guides" aria-labelledby="guides-title" className="band">
      <div className="wrap">
        <h2 id="guides-title" className="title-lg">Abu Dhabi guides</h2>
        <p className="lead mt-4 max-w-2xl text-balance">
          Reem Island&apos;s districts, renting and buying, and the areas and attractions around it, in {guides.length} guides.
        </p>
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {shown.map((g) => (
            <GuideCard key={g.slug} guide={g} />
          ))}
        </ul>
        <div className="mt-12 text-center">
          <Link href="/guides/" className="btn btn-primary group min-h-13 gap-3 px-8 text-lg">
            View all {guides.length} Abu Dhabi guides <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}
