import type { Metadata } from "next";
import Link from "next/link";
import { Analytics } from "@/components/Analytics";
import { Footer } from "@/components/Footer";
import { GuideCard, JsonLd } from "@/components/GuideCard";
import { Header } from "@/components/Header";
import { getContent, siteUrl } from "@/lib/content";
import { categories, getGuides, guidePath } from "@/lib/guides";

const title = "Abu Dhabi guides: Reem Island, nearby areas and attractions";
const seoTitle = "Abu Dhabi Guides: Reem Island, Nearby Areas & Attractions";
const description =
  "Guides to living on Reem Island and the areas and attractions around it: districts, schools, transport, renting and buying, nearby islands and things to do.";

export async function generateMetadata(): Promise<Metadata> {
  const { brand } = await getContent();
  const first = getGuides()[0];
  return {
    title: { absolute: seoTitle },
    description,
    alternates: { canonical: "/guides/" },
    openGraph: {
      type: "website",
      url: "/guides/",
      siteName: brand.name,
      locale: "en_AE",
      title,
      description,
      images: [{ url: first.image.og, width: 1200, height: 630, alt: first.image.alt }],
    },
    twitter: { card: "summary_large_image", title, description, images: [first.image.og] },
  };
}

const anchor = (c: string) => c.toLowerCase().replace(/[^a-z]+/g, "-");

export default async function Guides() {
  const content = await getContent();
  const guides = getGuides();

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "CollectionPage",
              name: title,
              description,
              url: `${siteUrl}/guides/`,
              mainEntity: {
                "@type": "ItemList",
                itemListElement: guides.map((g, i) => ({ "@type": "ListItem", position: i + 1, url: siteUrl + guidePath(g.slug), name: g.title })),
              },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
                { "@type": "ListItem", position: 2, name: "Abu Dhabi guides", item: `${siteUrl}/guides/` },
              ],
            },
          ],
        }}
      />
      <a href="#guides" className="btn btn-primary fixed left-4 top-4 z-50 -translate-y-24 focus:translate-y-0">
        Skip to the guides
      </a>
      <Header content={content} home={false} current="/guides/" />
      <main id="guides">
        <div className="bg-tint">
          <div className="wrap pb-12 pt-6 sm:pt-8 lg:pb-16">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-x-2 text-[0.9375rem]">
                <li><Link href="/" className="text-link">Home</Link></li>
                <li aria-hidden>/</li>
                <li aria-current="page">Abu Dhabi guides</li>
              </ol>
            </nav>
            <h1 className="title-xl mt-8 max-w-3xl lg:mt-10">{title}</h1>
            <p className="lead mt-5 max-w-2xl">{description}</p>
            <nav aria-label="Guide topics" className="mt-7">
              <ul className="flex flex-wrap gap-2">
                <li>
                  <Link href="/area-guide/" className="inline-flex min-h-11 items-center rounded-full bg-action px-4 font-medium text-on-action transition-colors hover:bg-ink sm:px-5">
                    Reem Island area guide
                  </Link>
                </li>
                {categories.map((c) => (
                  <li key={c}>
                    <a href={`#${anchor(c)}`} className="inline-flex min-h-11 items-center rounded-full bg-card px-4 font-medium text-ink transition-colors hover:bg-action hover:text-on-action sm:px-5">
                      {c}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
        <div className="wrap pb-16 lg:pb-24">
          {categories.map((c, ci) => {
            const list = guides.filter((g) => g.category === c);
            return (
              <section key={c} id={anchor(c)} aria-labelledby={`${anchor(c)}-title`} className="scroll-mt-28 pt-12 lg:pt-16">
                <h2 id={`${anchor(c)}-title`} className="title-md">{c}</h2>
                <ul className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
                  {list.map((g, i) => <GuideCard key={g.slug} guide={g} preload={ci === 0 && i === 0} />)}
                </ul>
              </section>
            );
          })}
        </div>
      </main>
      <Footer content={content} />
      <Analytics id={content.analytics.ga4Id} />
    </>
  );
}
