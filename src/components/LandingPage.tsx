import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Analytics } from "@/components/Analytics";
import { breadcrumbJsonLd, Breadcrumbs } from "@/components/Breadcrumbs";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Faqs, faqJsonLd } from "@/components/Faqs";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/GuideCard";
import { Header } from "@/components/Header";
import { Arrow, Photo } from "@/components/Photo";
import { PriceTable } from "@/components/PriceTable";
import { Prose } from "@/components/Prose";
import { TowerCard } from "@/components/TowerCard";
import { getContent, siteUrl } from "@/lib/content";
import { getGuides, guidePath } from "@/lib/guides";
import { getLanding, getLandings, type Landing } from "@/lib/landing";
import { getProjects, projectPath } from "@/lib/offplan";
import { getTowers, towerPath, type Tower } from "@/lib/towers";

export function landingMetadata(p: string): Metadata {
  const page = getLanding(p);
  if (!page) return {};
  return {
    title: { absolute: page.seoTitle },
    description: page.description,
    alternates: { canonical: page.path },
    openGraph: { type: "website", url: page.path, locale: "en_AE", title: page.seoTitle, description: page.description, images: [{ url: page.image.og, width: 1200, height: 630, alt: page.image.alt }] },
    twitter: { card: "summary_large_image", title: page.seoTitle, description: page.description, images: [page.image.og] },
  };
}

/** Towers named in the header, or towers whose "homes" line matches its pattern. */
async function towersFor(page: Landing): Promise<Tower[]> {
  if (!page.towers) return [];
  const all = await getTowers();
  if (page.towers.names) {
    const picked = page.towers.names.map((n) => all.find((t) => t.name === n));
    if (picked.some((t) => !t)) throw new Error(`${page.id}: unknown tower in ${page.towers.names.join(", ")}`);
    return picked as Tower[];
  }
  const re = new RegExp(page.towers.match ?? "$^", "i");
  return all.filter((t) => t.homes && re.test(t.homes));
}

/** Title of any page a landing page links to. */
function titleOf(href: string) {
  const l = getLanding(href);
  if (l) return l.label;
  const g = getGuides().find((x) => guidePath(x.slug) === href);
  if (g) return g.title.replace(/:.*$/, "");
  const pr = getProjects().find((x) => projectPath(x.slug) === href);
  if (pr) return pr.name;
  return { "/off-plan/": "Off-plan projects", "/towers/": "All Reem Island towers", "/landlords/": "Rent out or sell your property", "/area-guide/": "Reem Island area guide", "/contact/": "Contact us" }[href] ?? href;
}

function crumbsFor(page: Landing): [string, string][] {
  const parts = page.path.split("/").filter(Boolean);
  const crumbs: [string, string][] = [["Home", "/"]];
  if (parts.length === 2) {
    const parent = getLanding(`/${parts[0]}/`);
    if (parent) crumbs.push([parent.label, parent.path]);
  }
  crumbs.push([page.label, page.path]);
  return crumbs;
}

export async function LandingPage({ path: p }: { path: string }) {
  const page = getLanding(p);
  if (!page) notFound();
  const content = await getContent();
  const towers = await towersFor(page);
  const crumbs = crumbsFor(page);
  const url = siteUrl + page.path;
  const siblings = getLandings().filter((l) => l.group === page.group && l.path !== page.path && page.group !== "other");

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": towers.length ? "CollectionPage" : "WebPage",
              "@id": `${url}#page`,
              url,
              name: page.title,
              description: page.description,
              dateModified: page.updated,
              inLanguage: "en",
              isPartOf: { "@id": `${siteUrl}/#website` },
              about: { "@type": "Place", name: "Al Reem Island, Abu Dhabi" },
              ...(towers.length
                ? {
                    mainEntity: {
                      "@type": "ItemList",
                      numberOfItems: towers.length,
                      itemListElement: towers.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: siteUrl + towerPath(t.slug) })),
                    },
                  }
                : {}),
            },
            breadcrumbJsonLd(crumbs),
            faqJsonLd(page.faqs),
          ],
        }}
      />
      <a href="#enquiry" className="btn btn-primary fixed left-4 top-4 z-50 -translate-y-24 focus:translate-y-0">
        Skip to the enquiry form
      </a>
      <Header content={content} home={false} current={page.group === "rent" ? "/apartments-for-rent/" : page.group === "buy" ? "/apartments-for-sale/" : page.category === "commercial" ? "/commercial-property/" : ""} />
      <main>
        <div className="bg-tint">
          <div className="wrap pb-10 pt-6 sm:pt-8 lg:pb-14">
            <Breadcrumbs items={crumbs} />
            <div className="mt-8 grid items-center gap-8 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-14">
              <header>
                <p className="text-sm font-semibold uppercase tracking-wide text-action">{page.eyebrow}</p>
                <h1 className="title-xl mt-3">{page.title}</h1>
                <p className="lead mt-4">{page.intro}</p>
                <a href="#enquiry" className="btn btn-primary mt-7 min-h-13 px-8 text-lg">
                  {page.category === "commercial" ? "Tell us what you need" : page.intent === "rent" ? "Find a home to rent" : "Find a home to buy"}
                </a>
              </header>
              <figure>
                <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-line">
                  <Photo image={page.image} preload sizes="(min-width: 1024px) 52vw, 92vw" />
                </div>
                <figcaption className="mt-2 text-sm">Illustrative image.</figcaption>
              </figure>
            </div>
          </div>
        </div>

        <div className="wrap grid grid-cols-[minmax(0,1fr)] gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-16 lg:py-16 xl:gap-20">
          <article className="max-w-[44rem] space-y-8">
            {page.price && <PriceTable kind={page.price.kind} beds={page.price.beds} districts={!page.price.beds} />}
            <Prose blocks={page.blocks} />
            {siblings.length > 0 && (
              <nav aria-labelledby="more-types" className="rounded-3xl border border-line p-6 sm:p-7">
                <h2 id="more-types" className="text-xl font-semibold text-ink">
                  {page.group === "rent" ? "Other apartments for rent" : "Other apartments for sale"}
                </h2>
                <ul className="mt-3 flex flex-wrap gap-2.5">
                  {siblings.map((s) => (
                    <li key={s.path}>
                      <Link href={s.path} className="inline-flex min-h-11 items-center rounded-full bg-tint px-4 font-medium text-ink hover:text-action">
                        {s.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
            <Faqs faqs={page.faqs} />
            <p className="text-sm">Page updated {new Date(`${page.updated}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}.</p>
          </article>
          <aside id="enquiry" aria-label="Enquiry form" className="scroll-mt-24 lg:sticky lg:top-28 lg:self-start">
            <EnquiryForm
              area={`${content.area.name}, ${content.area.emirate}`}
              options={content.form}
              initialIntent={page.intent}
              initialCategory={page.category}
            />
          </aside>
        </div>

        {towers.length > 0 && page.towers && (
          <section aria-labelledby="towers" className="bg-tint">
            <div className="wrap band">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 id="towers" className="title-md">{page.towers.heading}</h2>
                <Link href="/towers/" className="text-link inline-flex min-h-11 items-center font-semibold">
                  All Reem Island towers
                </Link>
              </div>
              <ul className="mt-8 grid gap-x-6 gap-y-11 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
                {towers.slice(0, 9).map((t) => (
                  <TowerCard key={t.slug} tower={t} />
                ))}
              </ul>
              {towers.length > 9 && (
                <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-1">
                  {towers.slice(9).map((t) => (
                    <li key={t.slug}>
                      <Link href={towerPath(t.slug)} className="text-link inline-flex min-h-11 items-center">{t.name}</Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )}

        <section aria-labelledby="related" className="wrap band">
          <h2 id="related" className="title-md">Related pages</h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {page.related.map((r) => (
              <li key={r}>
                <Link href={r} className="group flex min-h-16 items-center justify-between gap-3 rounded-2xl bg-tint px-5 py-4 font-semibold text-ink hover:text-action">
                  {titleOf(r)} <Arrow />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer content={content} />
      <Analytics id={content.analytics.ga4Id} />
    </>
  );
}
