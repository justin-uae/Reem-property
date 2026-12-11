import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Analytics } from "@/components/Analytics";
import { Faqs, faqJsonLd } from "@/components/Faqs";
import { Footer } from "@/components/Footer";
import { GuideCard, JsonLd } from "@/components/GuideCard";
import { Header } from "@/components/Header";
import { Arrow, Photo } from "@/components/Photo";
import { Prose } from "@/components/Prose";
import { getContent, siteUrl } from "@/lib/content";
import { districts } from "@/lib/districts";
import { getGuide, getGuides, guidePath } from "@/lib/guides";
import { getTowers, towerPath } from "@/lib/towers";

export const dynamicParams = false;

export function generateStaticParams() {
  return getGuides().map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">): Promise<Metadata> {
  const guide = getGuide((await params).slug);
  if (!guide) return {};
  const { brand } = await getContent();
  const url = guidePath(guide.slug);
  return {
    title: { absolute: guide.seoTitle },
    description: guide.description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      siteName: brand.name,
      locale: "en_AE",
      title: guide.title,
      description: guide.description,
      publishedTime: guide.published,
      modifiedTime: guide.updated,
      images: [{ url: guide.image.og, width: 1200, height: 630, alt: guide.image.alt }],
    },
    twitter: { card: "summary_large_image", title: guide.title, description: guide.description, images: [guide.image.og] },
  };
}

const longDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export default async function GuidePage({ params }: PageProps<"/guides/[slug]">) {
  const guide = getGuide((await params).slug);
  if (!guide) notFound();
  const content = await getContent();
  const related = guide.related.map(getGuide).filter((g) => g !== undefined);
  const sections = guide.blocks.flatMap((b) => (b.type === "h2" ? [b] : []));
  const url = siteUrl + guidePath(guide.slug);
  // District guides list every tower in the district.
  const districtKey = Object.keys(districts).find((k) => districts[k].guide === guidePath(guide.slug));
  const districtTowers = districtKey ? (await getTowers()).filter((t) => t.district === districtKey) : [];
  const organisation = { "@type": "Organization", name: content.brand.companyName || content.brand.name, url: `${siteUrl}/` };

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Article",
              "@id": `${url}#article`,
              mainEntityOfPage: url,
              headline: guide.title,
              description: guide.description,
              image: [siteUrl + guide.image.og],
              datePublished: guide.published,
              dateModified: guide.updated,
              inLanguage: "en",
              articleSection: guide.category,
              author: organisation,
              publisher: organisation,
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
                { "@type": "ListItem", position: 2, name: "Abu Dhabi guides", item: `${siteUrl}/guides/` },
                { "@type": "ListItem", position: 3, name: guide.title, item: url },
              ],
            },
            faqJsonLd(guide.faqs),
          ],
        }}
      />
      <a href="#article" className="btn btn-primary fixed left-4 top-4 z-50 -translate-y-24 focus:translate-y-0">
        Skip to the guide
      </a>
      <Header content={content} home={false} current="/guides/" />
      <main>
        <article id="article">
          <div className="wrap pt-6 sm:pt-8">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-x-2 text-[0.9375rem]">
                <li><Link href="/" className="text-link">Home</Link></li>
                <li aria-hidden>/</li>
                <li><Link href="/guides/" className="text-link">Abu Dhabi guides</Link></li>
                <li aria-hidden>/</li>
                <li aria-current="page" className="line-clamp-1">{guide.title}</li>
              </ol>
            </nav>
            <header className="mt-8 max-w-4xl lg:mt-10">
              <p className="text-sm font-semibold uppercase tracking-wide text-action">{guide.category}</p>
              <h1 className="title-xl mt-3">{guide.title}</h1>
              <p className="lead mt-5 max-w-3xl">{guide.description}</p>
              <p className="mt-4 text-[0.9375rem]">
                Updated <time dateTime={guide.updated}>{longDate(guide.updated)}</time> · {guide.minutes} min read
              </p>
            </header>
            <div className="relative mt-8 aspect-[3/2] overflow-hidden rounded-3xl bg-line sm:aspect-[16/8] lg:mt-10 lg:aspect-[21/8]">
              <Photo image={guide.image} preload sizes="(min-width: 1344px) 1216px, 92vw" />
            </div>
          </div>

          <div className="wrap grid grid-cols-[minmax(0,1fr)] gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-16 lg:py-16 xl:gap-24">
            <div className="max-w-[44rem]">
              <Prose blocks={guide.blocks} />

              {districtTowers.length > 0 && (
                <section aria-labelledby="district-towers" className="mt-12">
                  <h2 id="district-towers" className="title-md">Towers in {districts[districtKey!].name}</h2>
                  <ul className="mt-5 grid gap-x-6 sm:grid-cols-2">
                    {districtTowers.map((t) => (
                      <li key={t.slug} className="border-b border-line">
                        <Link href={towerPath(t.slug)} className="flex min-h-12 items-center justify-between gap-3 font-medium text-ink hover:text-action">
                          {t.name} <Arrow />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              <nav aria-labelledby="find-home" className="mt-12 rounded-3xl border border-line p-6 sm:p-7">
                <h2 id="find-home" className="text-xl font-semibold text-ink">Find a home on {content.area.name}</h2>
                <ul className="mt-3 flex flex-wrap gap-2.5">
                  {[
                    ["Apartments for rent", "/apartments-for-rent/"],
                    ["Apartments for sale", "/apartments-for-sale/"],
                    ["Off-plan projects", "/off-plan/"],
                    ["All towers", "/towers/"],
                  ].map(([label, href]) => (
                    <li key={href}>
                      <Link href={href} className="inline-flex min-h-11 items-center rounded-full bg-tint px-4 font-medium text-ink hover:text-action">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <Faqs faqs={guide.faqs} />
            </div>

            <aside className="lg:sticky lg:top-28 lg:self-start">
              {sections.length > 2 && (
                <nav aria-labelledby="toc" className="hidden lg:block">
                  <h2 id="toc" className="font-sans text-sm font-semibold uppercase tracking-wide text-ink">On this page</h2>
                  <ul className="mt-3 border-l border-line">
                    {sections.map((s) => (
                      <li key={s.id}>
                        <a href={`#${s.id}`} className="-ml-px block border-l-2 border-transparent py-1.5 pl-4 text-[0.9375rem] leading-snug hover:border-action hover:text-action">
                          {s.text}
                        </a>
                      </li>
                    ))}
                    <li>
                      <a href="#faq" className="-ml-px block border-l-2 border-transparent py-1.5 pl-4 text-[0.9375rem] leading-snug hover:border-action hover:text-action">
                        Frequently asked questions
                      </a>
                    </li>
                  </ul>
                </nav>
              )}
              <div className="rounded-3xl bg-deep p-7 text-white lg:mt-10 [&_:focus-visible]:outline-white">
                <p className="font-display text-2xl leading-tight text-white">Looking for an apartment on {content.area.name}?</p>
                <p className="mt-3 text-white/85">Tell us the bedrooms and budget you want, and an agent will contact you with suitable homes.</p>
                <Link href="/#enquiry" className="btn mt-6 w-full bg-white text-deep hover:bg-accent">
                  Start your enquiry
                </Link>
              </div>
            </aside>
          </div>
        </article>

        <section aria-labelledby="related" className="bg-tint">
          <div className="wrap band">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="related" className="title-md">Related guides</h2>
              <Link href="/guides/" className="group flex min-h-11 items-center gap-2 font-semibold text-action">
                All area guides <Arrow />
              </Link>
            </div>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {related.map((g) => <GuideCard key={g.slug} guide={g} />)}
            </ul>
          </div>
        </section>
      </main>
      <Footer content={content} />
      <Analytics id={content.analytics.ga4Id} />
    </>
  );
}
