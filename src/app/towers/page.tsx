import type { Metadata } from "next";
import Link from "next/link";
import { Analytics } from "@/components/Analytics";
import { breadcrumbJsonLd, Breadcrumbs } from "@/components/Breadcrumbs";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/GuideCard";
import { Header } from "@/components/Header";
import { TowerCard } from "@/components/TowerCard";
import { getContent, siteUrl } from "@/lib/content";
import { getDistricts, getTowers, towerPath } from "@/lib/towers";

const title = "Reem Island Towers: All Residential Buildings in Al Reem";
const description =
  "Every residential tower on Al Reem Island, Abu Dhabi, by district: Shams, Marina Square, City of Lights and Makers District. Find apartments to rent or buy.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/towers/" },
  openGraph: { type: "website", url: "/towers/", title, description, images: [{ url: "/images/og/tower-the-gate-tower-1.jpg", width: 1200, height: 630 }] },
};

const crumbs: [string, string][] = [
  ["Home", "/"],
  ["Towers", "/towers/"],
];

export default async function TowersPage() {
  const content = await getContent();
  const towers = await getTowers();
  const districts = await getDistricts();

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "CollectionPage",
              name: "Residential towers on Reem Island",
              description,
              url: `${siteUrl}/towers/`,
              mainEntity: {
                "@type": "ItemList",
                numberOfItems: towers.length,
                itemListElement: towers.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: siteUrl + towerPath(t.slug) })),
              },
            },
            breadcrumbJsonLd(crumbs),
          ],
        }}
      />
      <Header content={content} home={false} current="/towers/" />
      <main>
        <div className="bg-tint">
          <div className="wrap pb-12 pt-6 sm:pt-8 lg:pb-16">
            <Breadcrumbs items={crumbs} />
            <h1 className="title-xl mt-8 max-w-3xl lg:mt-10">Residential towers on Reem Island</h1>
            <p className="lead mt-5 max-w-3xl">
              All {towers.length} residential towers on Al Reem Island, grouped by district. Open a tower to see where it is, what is nearby and
              how renting or buying there works, then send an enquiry for apartments in that building.
            </p>
            <nav aria-label="Districts" className="mt-7">
              <ul className="flex flex-wrap gap-2">
                {districts.map((d) => (
                  <li key={d.slug}>
                    <a
                      href={`#${d.slug}`}
                      className="inline-flex min-h-11 items-center rounded-full bg-card px-4 font-medium text-ink transition-colors hover:bg-action hover:text-on-action sm:px-5"
                    >
                      {d.key} ({d.towers.length})
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
        {districts.map((d) => (
          <section key={d.slug} id={d.slug} aria-labelledby={`${d.slug}-title`} className="band scroll-mt-20 border-b border-line last:border-0">
            <div className="wrap">
              <h2 id={`${d.slug}-title`} className="title-lg">
                Towers in {d.name}
              </h2>
              {d.text && <p className="mt-4 max-w-3xl">{d.text}</p>}
              {d.guide && (
                <Link href={d.guide} className="text-link mt-3 inline-flex min-h-11 items-center font-semibold">
                  Read the {d.name} district guide
                </Link>
              )}
              <ul className="mt-10 grid gap-x-6 gap-y-11 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-14">
                {d.towers.map((t) => (
                  <TowerCard key={t.slug} tower={t} />
                ))}
              </ul>
            </div>
          </section>
        ))}
      </main>
      <Footer content={content} />
      <Analytics id={content.analytics.ga4Id} />
    </>
  );
}
