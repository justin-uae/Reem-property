import type { Content, GuideItem } from "@/lib/schema";
import { Arrow, Photo } from "./Photo";

export function Guide({ content }: { content: Content }) {
  const { title, intro, sections } = content.guide;
  const topics = [...sections.map((s) => [s.id, s.navLabel]), ["transport", "Transport"]];
  return (
    <div className="bg-tint">
      <div className="wrap band">
        <h2 className="title-lg">{title}</h2>
        <p className="lead mt-4 max-w-2xl text-balance">{intro}</p>
        <nav aria-label="Area guide topics" className="mt-6">
          <ul className="flex flex-wrap gap-2">
            {topics.map(([id, label]) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className="inline-flex min-h-11 items-center rounded-full bg-white px-4 font-medium text-ink transition-colors hover:bg-action hover:text-white sm:px-5"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {sections.map((s) => (
          <section key={s.id} id={s.id} className="mt-10 overflow-hidden rounded-3xl bg-white lg:mt-14">
            {s.image && (
              <div className="relative aspect-[4/3] overflow-hidden bg-line sm:aspect-[16/8] lg:aspect-[21/8]">
                <Photo image={s.image} sizes="(min-width: 1344px) 1216px, 92vw" className="ease-in-view" />
              </div>
            )}
            <div className="px-6 py-8 sm:px-10 sm:py-10 lg:px-12 lg:py-12">
              <h3 className="title-md">{s.title}</h3>
              <p className="mt-2 max-w-xl text-[1.0625rem] text-balance">{s.intro}</p>
              <Entries items={s.items} heading="h4" columns={s.items.length === 3 ? "lg:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-3"} />
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

export function Entries(props: { items: GuideItem[]; heading: "h3" | "h4"; columns: string }) {
  const Heading = props.heading;
  return (
    <ul className={`grid gap-x-12 gap-y-8 pt-8 sm:pt-10 lg:gap-y-10 ${props.columns}`}>
      {props.items.map((item) => (
        <li key={item.name}>
          <Heading className="font-sans text-lg font-semibold leading-snug text-ink">{item.name}</Heading>
          {item.meta && <p className="text-[0.9375rem] leading-snug">{item.meta}</p>}
          <p className="mt-2.5 leading-normal">{item.detail}</p>
          {item.links.map((l) => (
            <a key={l.url} href={l.url} rel="noopener" className="group mt-1 flex min-h-11 w-fit items-center gap-2.5 font-semibold text-action">
              {l.label}
              <span className="sr-only"> for {item.name}</span>
              <Arrow />
            </a>
          ))}
        </li>
      ))}
    </ul>
  );
}
