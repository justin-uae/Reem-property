import type { Metadata } from "next";
import Link from "next/link";
import { Analytics } from "@/components/Analytics";
import { breadcrumbJsonLd, Breadcrumbs } from "@/components/Breadcrumbs";
import { Faqs, faqJsonLd } from "@/components/Faqs";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/GuideCard";
import { Header } from "@/components/Header";
import { LandlordForm } from "@/components/LandlordForm";
import { PhoneLink, WhatsAppLink } from "@/components/links";
import { Photo } from "@/components/Photo";
import { getContent, siteUrl } from "@/lib/content";
import { getDistricts, getTowers } from "@/lib/towers";

const og = "/images/og/home.jpg";

export async function generateMetadata(): Promise<Metadata> {
  const { landlords, brand } = await getContent();
  return {
    title: { absolute: landlords.seoTitle },
    description: landlords.description,
    alternates: { canonical: "/landlords/" },
    openGraph: {
      type: "website",
      url: "/landlords/",
      siteName: brand.name,
      locale: "en_AE",
      title: landlords.title,
      description: landlords.description,
      images: [{ url: og, width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image", title: landlords.title, description: landlords.description, images: [og] },
  };
}

const crumbs: [string, string][] = [
  ["Home", "/"],
  ["Landlords", "/landlords/"],
];

function Tick() {
  return (
    <svg aria-hidden width="20" height="20" viewBox="0 0 20 20" className="mt-0.5 shrink-0 text-action">
      <circle cx="10" cy="10" r="10" fill="currentColor" opacity="0.12" />
      <path d="m5.5 10.5 3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default async function LandlordsPage() {
  const content = await getContent();
  const { landlords: page, contact, area, brand } = content;
  const towers = await getTowers();
  const districts = await getDistricts();
  const link = "text-link inline-flex min-h-11 items-center";

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebPage",
              url: `${siteUrl}/landlords/`,
              name: page.title,
              description: page.description,
            },
            {
              "@type": "Service",
              name: `Property letting and sales on ${area.name}`,
              serviceType: "Real estate letting and sales",
              description: page.intro,
              url: `${siteUrl}/landlords/`,
              areaServed: { "@type": "Place", name: `${area.name}, ${area.emirate}` },
              provider: { "@type": "RealEstateAgent", "@id": `${siteUrl}/#agent`, name: brand.companyName || brand.name, url: `${siteUrl}/` },
            },
            breadcrumbJsonLd(crumbs),
            faqJsonLd(page.faqs),
          ],
        }}
      />
      <a href="#register" className="btn btn-primary fixed left-4 top-4 z-50 -translate-y-24 focus:translate-y-0">
        Skip to the registration form
      </a>
      <Header content={content} home={false} current="/landlords/" />
      <main>
        <div className="bg-tint">
          <div className="wrap pb-16 pt-6 sm:pt-8 lg:pb-24">
            <Breadcrumbs items={crumbs} />
            <div className="mt-8 grid gap-x-16 gap-y-10 lg:mt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,34rem)] lg:grid-rows-[auto_1fr]">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-action">For landlords and sellers</p>
                <h1 className="title-xl mt-3">{page.title}</h1>
                <p className="lead mt-4 max-w-[46ch]">{page.intro}</p>
              </div>
              <div id="register" className="scroll-mt-24 lg:col-start-2 lg:row-span-2 lg:row-start-1">
                <h2 className="sr-only">{page.formTitle}</h2>
                <LandlordForm
                  area={area.name}
                  options={content.form}
                  towers={towers.map((t) => ({ name: t.name, slug: t.slug, district: t.district }))}
                />
              </div>
              <div>
                <ul className="grid gap-3">
                  {page.points.map((p) => (
                    <li key={p} className="flex gap-3 text-lg font-medium text-ink">
                      <Tick />
                      {p}
                    </li>
                  ))}
                </ul>
                {(contact.phone || contact.whatsapp || contact.email) && (
                  <>
                    <p className="mt-8 font-semibold text-ink">Prefer to talk first?</p>
                    <ul>
                      {contact.phone && (
                        <li>
                          <PhoneLink number={contact.phone} className={link} />
                        </li>
                      )}
                      {contact.whatsapp && (
                        <li>
                          <WhatsAppLink number={contact.whatsapp} className={link} />
                        </li>
                      )}
                      {contact.email && (
                        <li>
                          <a href={`mailto:${contact.email}`} className={link}>
                            {contact.email}
                          </a>
                        </li>
                      )}
                    </ul>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="wrap py-16 lg:py-24">
          <section aria-labelledby="services-title">
            <h2 id="services-title" className="title-lg">
              How we help {area.name} owners
            </h2>
            <div className="mt-8 grid gap-6 lg:grid-cols-2 lg:gap-8">
              {page.services.map((s) => (
                <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="scroll-mt-28 rounded-3xl border border-line bg-card p-6 sm:p-8">
                  <h3 id={`${s.id}-title`} className="text-[1.75rem] leading-tight">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-[1.0625rem]">{s.intro}</p>
                  <ul className="mt-5 grid gap-3">
                    {s.items.map((item) => (
                      <li key={item} className="flex gap-3">
                        <Tick />
                        {item}
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </section>

          <section aria-labelledby="steps-title" className="mt-16 lg:mt-24">
            <h2 id="steps-title" className="title-lg">
              {page.stepsTitle}
            </h2>
            <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-5 lg:gap-5">
              {page.steps.map(([title, text], i) => (
                <li key={title} className="rounded-3xl bg-tint p-6">
                  <span aria-hidden className="grid size-10 place-items-center rounded-full bg-action font-semibold text-on-action">
                    {i + 1}
                  </span>
                  <h3 className="mt-4 font-sans text-lg font-semibold leading-snug text-ink">{title}</h3>
                  <p className="mt-2 text-[0.9375rem] leading-normal">{text}</p>
                </li>
              ))}
            </ol>
          </section>

          <div className="mt-16 grid gap-12 lg:mt-24 lg:grid-cols-2 lg:gap-16">
            <section aria-labelledby="documents-title">
              <h2 id="documents-title" className="title-md">
                {page.documentsTitle}
              </h2>
              <p className="mt-3 text-[1.0625rem]">{page.documentsIntro}</p>
              <ul className="mt-5 grid gap-3">
                {page.documents.map((d) => (
                  <li key={d} className="flex gap-3">
                    <Tick />
                    {d}
                  </li>
                ))}
              </ul>
            </section>
            <section aria-labelledby="why-title">
              <h2 id="why-title" className="title-md">
                {page.whyTitle}
              </h2>
              <div className="relative mt-5 aspect-[16/9] overflow-hidden rounded-3xl bg-line">
                <Photo image={{ src: "/images/guide-living-on-reem-island.avif", alt: "" }} sizes="(min-width: 1024px) 40vw, 92vw" />
              </div>
              <dl className="mt-6 grid gap-5">
                {page.why.map(([title, text]) => (
                  <div key={title}>
                    <dt className="font-semibold text-ink">{title}</dt>
                    <dd className="mt-1">{text}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>

          <section aria-labelledby="buildings-title" className="mt-16 rounded-3xl border border-line p-6 sm:p-8 lg:mt-24">
            <h2 id="buildings-title" className="title-md">
              Owners in every {area.name} district
            </h2>
            <p className="mt-3 max-w-3xl text-[1.0625rem]">
              We work with owners across {districts.map((d) => d.name).join(", ").replace(/, ([^,]*)$/, " and $1")}. See the{" "}
              <Link href="/towers/" className="text-link">
                {towers.length} towers we cover
              </Link>
              , read our guide to{" "}
              <Link href="/guides/renting-an-apartment-on-reem-island/" className="text-link">
                renting on {area.name}
              </Link>{" "}
              to see what tenants look for, or browse{" "}
              <Link href="/off-plan/" className="text-link">
                off-plan projects
              </Link>
              .
            </p>
          </section>

          <Faqs faqs={page.faqs} />

          <section aria-labelledby="ready-title" className="mt-16 rounded-3xl bg-deep px-6 py-10 text-center text-white sm:px-10 lg:mt-24 lg:py-14 [&_:focus-visible]:outline-white">
            <h2 id="ready-title" className="title-md text-white">
              Ready to rent out or sell your property?
            </h2>
            <p className="lead mx-auto mt-3 max-w-xl text-white/90">Register it in about two minutes and an agent will contact you.</p>
            <a href="#register" className="btn mt-6 min-h-13 bg-white px-8 text-lg text-deep hover:bg-accent">
              Register your property
            </a>
          </section>
        </div>
      </main>
      <Footer content={content} />
      <Analytics id={content.analytics.ga4Id} />
    </>
  );
}
