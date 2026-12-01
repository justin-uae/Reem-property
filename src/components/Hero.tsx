import type { Content } from "@/lib/schema";
import { EnquiryForm } from "./EnquiryForm";
import { Arrow, Photo } from "./Photo";

/** Guided Match: form first in the document, photograph second, side by side on desktop. */
export function Hero({ content }: { content: Content }) {
  const { hero, area, form } = content;
  return (
    <>
      <section className="relative overflow-hidden bg-tint">
        <div className="wrap relative z-10 pb-10 pt-9 sm:pt-12 lg:min-h-[48rem] lg:pb-16 lg:pt-16">
          <div className="lg:w-[min(40rem,52%)]">
            <h1 className="title-xl">{hero.heading}</h1>
            <p className="lead mt-4 max-w-[46ch]">{hero.intro}</p>
            <div id="enquiry" className="mt-7">
              <EnquiryForm area={`${area.name}, ${area.emirate}`} options={form} />
            </div>
          </div>
        </div>
        <div className="relative h-64 bg-line sm:h-96 lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[55%] lg:[clip-path:polygon(22%_0,100%_0,100%_100%,0_100%)]">
          <Photo image={hero.image} preload sizes="(min-width: 1024px) 60vw, 100vw" className="object-[82%_50%]" />
        </div>
      </section>
      <nav aria-label="Explore the area" className="wrap">
        <ul className="grid gap-4 pt-4 md:grid-cols-2 lg:gap-6 lg:pt-6">
          {hero.teasers.map((t) => (
            <li key={t.href}>
              <a href={t.href} className="group block overflow-hidden rounded-3xl bg-tint">
                <span className="relative block aspect-[16/9] overflow-hidden bg-line md:aspect-[2/1]">
                  <Photo
                    image={t.image}
                    sizes="(min-width: 768px) 46vw, 92vw"
                    className="transition-transform duration-700 motion-safe:group-hover:scale-105"
                  />
                </span>
                <span className="block px-6 py-5 sm:px-8 sm:py-6">
                  <span className="flex items-center gap-3 font-display text-[1.75rem] leading-tight text-ink">
                    {t.title}
                    <Arrow />
                  </span>
                  <span className="mt-1 block">{t.text}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
