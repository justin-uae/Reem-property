import type { Content } from "@/lib/schema";
import { EnquiryLink } from "./links";
import { Arrow, Photo } from "./Photo";

type Building = Content["buildings"]["items"][number];

export function Buildings({ content }: { content: Content }) {
  const { title, intro, items } = content.buildings;
  return (
    <section id="buildings" className="band">
      <div className="wrap">
        <h2 className="title-lg">{title}</h2>
        <p className="lead mt-4 max-w-2xl text-balance">{intro}</p>
        {/* Two large photographs lead on desktop, then rows of three. */}
        <ul className="mt-10 grid gap-x-6 gap-y-11 sm:grid-cols-2 lg:mt-12 lg:grid-cols-6 lg:gap-x-8 lg:gap-y-14">
          {items.map((building, i) => (
            <li key={building.name} className={i < 2 ? "lg:col-span-3" : "lg:col-span-2"}>
              <Card building={building} large={i < 2} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Card({ building: b, large }: { building: Building; large: boolean }) {
  return (
    <article className="group relative">
      <div className={`relative aspect-[4/3] overflow-hidden rounded-3xl bg-line ${large ? "lg:aspect-[16/9]" : ""}`}>
        <Photo
          image={b.image}
          sizes={large ? "(min-width: 640px) 46vw, 92vw" : "(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"}
          className="transition-transform duration-700 motion-safe:group-hover:scale-105"
        />
      </div>
      <h3 className={`mt-5 text-[1.75rem] leading-tight ${large ? "lg:text-[2.125rem]" : ""}`}>{b.name}</h3>
      <p className="mt-1">{b.location}</p>
      <p className="mt-3 text-lg font-semibold leading-snug text-ink">{b.homes}</p>
      <p className="mt-1.5 max-w-[58ch]">
        {sentence(b.facilities)}. {b.parking}. {b.nearby}.
      </p>
      <EnquiryLink
        building={b.name}
        className="mt-1 inline-flex min-h-11 items-center gap-2.5 font-semibold text-action after:absolute after:inset-0 after:rounded-3xl"
      >
        Enquire<span className="sr-only"> about {b.name}</span>
        <Arrow />
      </EnquiryLink>
    </article>
  );
}

/** ["Pools", "Gym", "Spa"] becomes "Pools, gym and spa". */
function sentence(words: string[]) {
  const list = words.map((w, i) => (i === 0 ? w : w.charAt(0).toLowerCase() + w.slice(1)));
  const last = list.at(-1) ?? "";
  return list.length < 2 || last.includes(" and ") ? list.join(", ") : `${list.slice(0, -1).join(", ")} and ${last}`;
}
