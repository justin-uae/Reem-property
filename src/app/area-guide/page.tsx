import type { Metadata } from "next";
import Link from "next/link";
import { Analytics } from "@/components/Analytics";
import { breadcrumbJsonLd, Breadcrumbs } from "@/components/Breadcrumbs";
import { Footer } from "@/components/Footer";
import { Guide } from "@/components/Guide";
import { GuideCard, JsonLd } from "@/components/GuideCard";
import { Header } from "@/components/Header";
import { Arrow } from "@/components/Photo";
import { Transport } from "@/components/Transport";
import { getContent, siteUrl } from "@/lib/content";
import { getGuides } from "@/lib/guides";

const title = "Reem Island Area Guide: Parks, Schools, Dining & Transport";
const description =
  "Living on Al Reem Island, Abu Dhabi: parks, schools and nurseries, shops and healthcare, restaurants and cafés, roads, buses and journey times.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/area-guide/" },
  openGraph: { type: "website", url: "/area-guide/", title, description, images: [{ url: "/images/og/living-on-reem-island.jpg", width: 1200, height: 630 }] },
};

const crumbs: [string, string][] = [
  ["Home", "/"],
  ["Area guide", "/area-guide/"],
];

export default async function AreaGuidePage() {
  const content = await getContent();
  const topics = [...content.guide.sections.map((s) => [s.id, s.navLabel]), ["transport", "Transport"]];
  const living = getGuides().filter((g) => g.category === "Living on Reem Island").slice(0, 6);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [{ "@type": "WebPage", name: title, description, url: `${siteUrl}/area-guide/`, about: { "@type": "Place", name: "Al Reem Island, Abu Dhabi" } }, breadcrumbJsonLd(crumbs)],
        }}
      />
      <Header content={content} home={false} current="/area-guide/" />
      <main>
        <div className="bg-tint">
          <div className="wrap pb-10 pt-6 sm:pt-8 lg:pb-14">
            <Breadcrumbs items={crumbs} />
            <h1 className="title-xl mt-8 max-w-3xl lg:mt-10">Reem Island area guide</h1>
            <p className="lead mt-5 max-w-3xl">{content.guide.intro}</p>
            <nav aria-label="Area guide topics" className="mt-7">
              <ul className="flex flex-wrap gap-2">
                {topics.map(([id, label]) => (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      className="inline-flex min-h-11 items-center rounded-full bg-card px-4 font-medium text-ink transition-colors hover:bg-action hover:text-on-action sm:px-5"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
        <Guide content={content} />
        <Transport content={content} />
        <section aria-labelledby="more-guides" className="bg-tint">
          <div className="wrap band">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="more-guides" className="title-md">More about living on Reem Island</h2>
              <Link href="/guides/" className="group flex min-h-11 items-center gap-2 font-semibold text-action">
                All Abu Dhabi guides <Arrow />
              </Link>
            </div>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {living.map((g) => (
                <GuideCard key={g.slug} guide={g} />
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer content={content} />
      <Analytics id={content.analytics.ga4Id} />
    </>
  );
}
