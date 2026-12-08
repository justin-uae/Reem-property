import Link from "next/link";
import type { Content } from "@/lib/schema";
import { getTowers } from "@/lib/towers";
import { Arrow } from "./Photo";
import { TowerCard } from "./TowerCard";

const FIRST = 9;

export async function Buildings({ content }: { content: Content }) {
  const { title, intro } = content.buildings;
  const towers = await getTowers();
  return (
    <section id="buildings" aria-labelledby="buildings-title" className="band">
      <div className="wrap">
        <h2 id="buildings-title" className="title-lg">{title}</h2>
        <p className="lead mt-4 max-w-2xl text-balance">{intro}</p>
        <ul className="mt-10 grid gap-x-6 gap-y-11 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-14">
          {towers.slice(0, FIRST).map((t) => (
            <TowerCard key={t.slug} tower={t} />
          ))}
        </ul>
        <div className="mt-12 text-center">
          <Link href="/towers/" className="btn btn-primary group min-h-13 gap-3 px-8 text-lg">
            View all {towers.length} Reem Island towers <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}
