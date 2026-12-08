import Link from "next/link";
import type { Content, GuideItem } from "@/lib/schema";
import { Arrow, Photo } from "./Photo";

/** The area guide topics in full, as on /area-guide/. Each topic is an h2 under the page's h1. */
export function Guide({ content }: { content: Content }) {
  const { sections } = content.guide;
  return (
    <div className="bg-tint">
      <div className="wrap pb-16 lg:pb-24">
        {sections.map((s, i) => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="scroll-mt-20 overflow-hidden rounded-3xl bg-card [&:not(:first-child)]:mt-10 lg:[&:not(:first-child)]:mt-14">
            {s.image && (
              <div className="relative aspect-[4/3] overflow-hidden bg-line sm:aspect-[16/8] lg:aspect-[21/8]">
                <Photo image={s.image} preload={i === 0} sizes="(min-width: 1344px) 1216px, 92vw" className="ease-in-view" />
              </div>
            )}
            <div className="px-6 py-8 sm:px-10 sm:py-10 lg:px-12 lg:py-12">
              <h2 id={`${s.id}-title`} className="title-md">{s.title}</h2>
              <p className="mt-2 max-w-xl text-[1.0625rem] text-balance">{s.intro}</p>
              <Entries items={s.items} heading="h3" columns={s.items.length === 3 ? "lg:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-3"} />
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

/** Home page: one card per topic, each leading to its part of /area-guide/. */
export function GuidePreview({ content }: { content: Content }) {
  const { title, intro, sections } = content.guide;
  const topics = [
    ...sections.map((s) => ({ id: s.id, title: s.title, intro: s.intro, image: s.image })),
    { id: "transport", title: content.transport.title, intro: content.transport.intro, image: null },
  ];
  return (
    <section id="area-guide" aria-labelledby="area-guide-title" className="bg-tint">
      <div className="wrap band">
        <h2 id="area-guide-title" className="title-lg">{title}</h2>
        <p className="lead mt-4 max-w-2xl text-balance">{intro}</p>
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {topics.map((t) => (
            <li key={t.id} className="group relative flex flex-col overflow-hidden rounded-3xl bg-card shadow-card">
              {t.image && (
                <div className="relative aspect-[16/9] overflow-hidden bg-line">
                  <Photo image={{ src: t.image.src, alt: "" }} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw" className="transition-transform duration-700 motion-safe:group-hover:scale-105" />
                </div>
              )}
              <div className="flex flex-1 flex-col p-6 sm:p-7">
                <h3 className="text-[1.5rem] leading-tight">
                  <Link href={`/area-guide/#${t.id}`} className="after:absolute after:inset-0">
                    {t.title}
                  </Link>
                </h3>
                <p className="mt-2">{t.intro}</p>
                <span aria-hidden className="mt-auto flex items-center gap-2 pt-4 font-semibold text-action">
                  Read more <Arrow />
                </span>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-12 flex flex-wrap justify-center gap-4">
          <Link href="/area-guide/" className="btn btn-primary group min-h-13 gap-3 px-8 text-lg">
            Read the full Reem Island area guide <Arrow />
          </Link>
        </div>
      </div>
    </section>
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
