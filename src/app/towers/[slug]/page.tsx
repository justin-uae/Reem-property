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
import { Photo } from "@/components/Photo";
import { TowerCard } from "@/components/TowerCard";
import { getContent, siteUrl } from "@/lib/content";
import { districts } from "@/lib/districts";
import { getTower, getTowers, towerDescription, towerPath, towerTitle, type Tower } from "@/lib/towers";

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getTowers()).map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/towers/[slug]">): Promise<Metadata> {
  const tower = await getTower((await params).slug);
  if (!tower) return {};
  const url = towerPath(tower.slug);
  const og = `/images/og/tower-${tower.slug}.jpg`;
  const title = towerTitle(tower.name);
  const description = towerDescription(tower);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", url, locale: "en_AE", title, description, images: [{ url: og, width: 1200, height: 630, alt: tower.image.alt }] },
    twitter: { card: "summary_large_image", title, description, images: [og] },
  };
}

/** ["Pools", "Gym", "Spa"] becomes "pools, gym and spa". */
const list = (words: string[]) => {
  const w = words.map((x) => x.charAt(0).toLowerCase() + x.slice(1));
  return w.length < 2 ? w.join("") : `${w.slice(0, -1).join(", ")} and ${w.at(-1)}`;
};

/** Rent pages for the apartment sizes a tower's "homes" line mentions. */
function sizesIn(homes: string): [string, string][] {
  const has = (re: RegExp) => re.test(homes);
  return (
    [
      ["studios", "studio", has(/studio/i)],
      ["1-bedroom apartments", "1-bedroom", has(/\b1\b|studios to/i)],
      ["2-bedroom apartments", "2-bedroom", has(/\b2\b|(1|studios) to [3-5]/i)],
      ["3-bedroom apartments", "3-bedroom", has(/\b3\b|(1|2|studios) to [45]/i)],
      ["4-bedroom homes", "4-bedroom", has(/\b4\b|to 5/i)],
    ] as [string, string, boolean][]
  )
    .filter(([, , ok]) => ok)
    .map(([label, slug]) => [label, slug]);
}

function faqs(t: Tower, districtName: string, nearby: string) {
  return [
    {
      q: `Where is ${t.name}?`,
      a: `${t.name} is in ${t.location}, in the ${districtName} district of Reem Island, Abu Dhabi.`,
    },
    {
      q: `Can foreigners buy an apartment in ${t.name}?`,
      a: `Yes. Reem Island is an investment zone where foreign nationals can buy freehold property in their own name, whether they live in the UAE or abroad.`,
    },
    {
      q: `How do I rent an apartment in ${t.name}?`,
      a: `Send us the bedrooms and annual budget you have in mind. An agent will contact you with apartments available in ${t.name}, arrange viewings and guide you through the tenancy contract, deposit and lease registration with ADGM.`,
    },
    ...(t.homes
      ? [{ q: `What types of home are in ${t.name}?`, a: `${t.homes.replace(/\.$/, "")}. Tell us the size you need and an agent will check what is available in the building now.` }]
      : []),
    ...(t.facilities?.length
      ? [{ q: `What facilities does ${t.name} have?`, a: `Residents of ${t.name} have ${list(t.facilities)}. Check with the agent what is included in the service charge.` }]
      : []),
    {
      q: `What is near ${t.name}?`,
      a: t.nearby ? `${t.nearby}. The tower is also close to ${nearby}.` : `The tower is close to ${nearby}.`,
    },
  ];
}

export default async function TowerPage({ params }: PageProps<"/towers/[slug]">) {
  const tower = await getTower((await params).slug);
  if (!tower) notFound();
  const content = await getContent();
  const towers = await getTowers();
  const d = districts[tower.district] ?? { name: tower.district, slug: "", text: "", nearby: "the rest of Reem Island" };
  const neighbours = towers.filter((t) => t.district === tower.district && t.slug !== tower.slug).slice(0, 6);
  const more = neighbours.length < 3 ? towers.filter((t) => t.district !== tower.district).slice(0, 3 - neighbours.length) : [];
  const questions = faqs(tower, d.name, d.nearby);
  const sizes = sizesIn(tower.homes ?? "");
  const url = siteUrl + towerPath(tower.slug);
  const crumbs: [string, string][] = [
    ["Home", "/"],
    ["Towers", "/towers/"],
    [tower.name, towerPath(tower.slug)],
  ];
  const facts = [
    ["District", d.name],
    ["Location", tower.location],
    ["Homes", tower.homes],
    ["Facilities", tower.facilities?.length ? list(tower.facilities).replace(/^./, (c) => c.toUpperCase()) : ""],
    ["Parking", tower.parking],
    ["Nearby", tower.nearby],
  ].filter(([, v]) => v) as [string, string][];

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "ApartmentComplex",
              "@id": `${url}#tower`,
              name: tower.name,
              description: towerDescription(tower),
              url,
              image: [`${siteUrl}/images/og/tower-${tower.slug}.jpg`],
              address: { "@type": "PostalAddress", streetAddress: tower.location, addressLocality: "Al Reem Island", addressRegion: "Abu Dhabi", addressCountry: "AE" },
            },
            breadcrumbJsonLd(crumbs),
            faqJsonLd(questions),
          ],
        }}
      />
      <a href="#enquiry" className="btn btn-primary fixed left-4 top-4 z-50 -translate-y-24 focus:translate-y-0">
        Skip to the enquiry form
      </a>
      <Header content={content} home={false} current="/towers/" />
      <main>
        <div className="bg-tint">
          <div className="wrap pb-10 pt-6 sm:pt-8 lg:pb-14">
            <Breadcrumbs items={crumbs} />
            <div className="mt-8 grid items-center gap-8 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-14">
              <header>
                <p className="text-sm font-semibold uppercase tracking-wide text-action">Residential tower · {d.name}</p>
                <h1 className="title-xl mt-3">{tower.name}, Reem Island</h1>
                <p className="lead mt-4">
                  Apartments for rent and sale in {tower.name}, {tower.location}. Tell us what you need and an agent will share what is available in
                  the building.
                </p>
                <dl className="mt-7 grid gap-3 sm:grid-cols-2">
                  {facts.map(([label, value]) => (
                    <div key={label} className="rounded-2xl bg-card px-4 py-3.5">
                      <dt className="text-sm">{label}</dt>
                      <dd className="mt-0.5 font-semibold leading-snug text-ink">{value}</dd>
                    </div>
                  ))}
                </dl>
                <a href="#enquiry" className="btn btn-primary mt-7 min-h-13 px-8 text-lg">
                  Enquire about {tower.name}
                </a>
              </header>
              <figure>
                <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-line">
                  <Photo image={tower.image} preload sizes="(min-width: 1024px) 52vw, 92vw" />
                </div>
                <figcaption className="mt-2 text-sm">Illustration, not a photograph of the building.</figcaption>
              </figure>
            </div>
          </div>
        </div>

        <div className="wrap grid grid-cols-[minmax(0,1fr)] gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-16 lg:py-16 xl:gap-20">
          <article className="max-w-[44rem] space-y-5 text-[1.0625rem] leading-relaxed">
            <h2 className="title-md">Living in {tower.name}</h2>
            <p>
              {tower.name} is a residential building in {tower.location}, part of the {d.name} district of Reem Island.
              {tower.homes ? ` ${tower.homes.replace(/\.$/, "")}.` : ""}
              {tower.facilities?.length ? ` Residents have ${list(tower.facilities)}.` : ""}
              {tower.parking ? ` ${tower.parking.replace(/\.$/, "")}.` : ""} Apartments in the tower come up for rent and for sale throughout the
              year, and an agent can tell you which units are available now and what they cost.
            </p>

            <h2 className="title-md pt-6">About {d.name}</h2>
            {d.text && <p>{d.text}</p>}
            {d.guide && (
              <p>
                Read our full <Link href={d.guide} className="text-link">{d.name} district guide</Link>, or see{" "}
                <Link href="/area-guide/" className="text-link">the Reem Island area guide</Link> for parks, schools, shops and dining.
              </p>
            )}
            {!d.guide && (
              <p>
                See <Link href="/area-guide/" className="text-link">the Reem Island area guide</Link> for parks, schools, shops and dining near the
                tower.
              </p>
            )}

            <h2 className="title-md pt-6">Renting an apartment in {tower.name}</h2>
            <p>
              Rents in Abu Dhabi are quoted per year and usually paid in one to four cheques, with a refundable security deposit. Reem Island is
              part of ADGM, so the tenancy contract is registered with the ADGM Registration Authority on its AccessRP platform; the landlord
              starts the registration and pays the fee. Rents in {tower.name} depend on the size, floor, view and whether the apartment is
              furnished.
            </p>
            <p>
              Our <Link href="/guides/renting-an-apartment-on-reem-island/" className="text-link">guide to renting on Reem Island</Link> explains
              each step, and <Link href="/guides/reem-island-rent-prices/" className="text-link">Reem Island rent prices</Link> shows average
              rents by size.
            </p>
            {sizes.length > 0 && (
              <p>
                See all{" "}
                {sizes.map(([label, slug], i) => (
                  <span key={slug}>
                    {i > 0 && (i === sizes.length - 1 ? " and " : ", ")}
                    <Link href={`/apartments-for-rent/${slug}/`} className="text-link">{label}</Link>
                  </span>
                ))}{" "}
                for rent on Reem Island.
              </p>
            )}

            <h2 className="title-md pt-6">Buying an apartment in {tower.name}</h2>
            <p>
              Reem Island is an investment zone, so foreign nationals can buy freehold apartments in {tower.name} in their own name. Before you
              buy, ask for the latest service charges, check the building&apos;s maintenance and look at how many similar units are for sale.
              Property worth AED 2 million or more can qualify for the UAE&apos;s 10-year Golden Visa, subject to the current rules.
            </p>
            <p>
              Read our <Link href="/guides/buying-an-apartment-on-reem-island/" className="text-link">guide to buying on Reem Island</Link>, see{" "}
              <Link href="/apartments-for-sale/" className="text-link">apartments for sale on Reem Island</Link> with average prices by size, or
              compare it with <Link href="/off-plan/" className="text-link">off-plan projects on Reem Island</Link>.
            </p>

            <h2 className="title-md pt-6">Own an apartment in {tower.name}?</h2>
            <p>
              If you own an apartment in {tower.name}, we can help you rent it out or sell it, from the valuation and marketing to the tenancy
              contract or transfer.{" "}
              <Link href={`/landlords/?building=${tower.slug}`} className="text-link">
                Register your property
              </Link>{" "}
              and an agent will contact you.
            </p>

            <h2 className="title-md pt-6">Getting around</h2>
            <p>
              Reem Island is linked to Abu Dhabi island by bridges into the Tourist Club Area, to Al Maryah Island next door, and to Sheikh Khalifa
              Bin Zayed Highway (E12) for Saadiyat, Yas and the airport. See{" "}
              <Link href="/guides/getting-around-reem-island/" className="text-link">getting around Reem Island</Link> and the{" "}
              <Link href="/area-guide/#transport" className="text-link">journey times from the island</Link>.
            </p>

            <Faqs faqs={questions} />
            <p className="text-sm">
              Tower details checked December 2026 against developer information and the main property portals. Facilities and homes can change, so
              confirm the details with an agent before you rent or buy.
            </p>
          </article>
          <aside id="enquiry" aria-label={`Enquire about ${tower.name}`} className="scroll-mt-24 lg:sticky lg:top-28 lg:self-start">
            <EnquiryForm area={`${content.area.name}, ${content.area.emirate}`} options={content.form} preset={{ name: tower.name, kind: "Building" }} />
          </aside>
        </div>

        <section aria-labelledby="nearby-towers" className="bg-tint">
          <div className="wrap band">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="nearby-towers" className="title-md">
                {neighbours.length ? `Other towers in ${d.name}` : "Other Reem Island towers"}
              </h2>
              <Link href="/towers/" className="text-link inline-flex min-h-11 items-center font-semibold">
                All Reem Island towers
              </Link>
            </div>
            <ul className="mt-8 grid gap-x-6 gap-y-11 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
              {[...neighbours, ...more].map((t) => (
                <TowerCard key={t.slug} tower={t} />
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
