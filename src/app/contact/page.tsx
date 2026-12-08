import type { Metadata } from "next";
import Link from "next/link";
import { Analytics } from "@/components/Analytics";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/GuideCard";
import { Header } from "@/components/Header";
import { PhoneLink, WhatsAppLink } from "@/components/links";
import { getContent, siteUrl } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const { contactPage, brand } = await getContent();
  return {
    title: { absolute: contactPage.seoTitle },
    description: contactPage.description,
    alternates: { canonical: "/contact/" },
    openGraph: {
      type: "website",
      url: "/contact/",
      siteName: brand.name,
      locale: "en_AE",
      title: contactPage.title,
      description: contactPage.description,
      images: [{ url: "/images/og/home.jpg", width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image", title: contactPage.title, description: contactPage.description, images: ["/images/og/home.jpg"] },
  };
}

const steps = [
  ["Tell us what you need", "Residential or commercial, rent or buy, the size and the budget. Add anything else in the additional information box."],
  ["An agent contacts you", "By phone, WhatsApp or email, whichever you prefer, to talk through your requirements."],
  ["See suitable options", "We share homes, offices or off-plan units that match, and arrange viewings when you are ready."],
];

export default async function ContactPage() {
  const content = await getContent();
  const { contactPage, contact, area, brand } = content;
  const link = "text-link inline-flex min-h-11 items-center";

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "ContactPage",
              url: `${siteUrl}/contact/`,
              name: contactPage.title,
              description: contactPage.description,
              about: { "@type": "RealEstateAgent", name: brand.companyName || brand.name, areaServed: `${area.name}, ${area.emirate}`, url: `${siteUrl}/` },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
                { "@type": "ListItem", position: 2, name: "Contact", item: `${siteUrl}/contact/` },
              ],
            },
          ],
        }}
      />
      <a href="#enquiry" className="btn btn-primary fixed left-4 top-4 z-50 -translate-y-24 focus:translate-y-0">
        Skip to the enquiry form
      </a>
      <Header content={content} home={false} current="/contact/" />
      <main className="bg-tint">
        <div className="wrap pb-16 pt-6 sm:pt-8 lg:pb-24">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-x-2 text-[0.9375rem]">
              <li><Link href="/" className="text-link">Home</Link></li>
              <li aria-hidden>/</li>
              <li aria-current="page">Contact</li>
            </ol>
          </nav>
          <div className="mt-8 grid gap-x-16 gap-y-10 lg:mt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,34rem)] lg:grid-rows-[auto_1fr]">
            <div>
              <h1 className="title-xl">{contactPage.title}</h1>
              <p className="lead mt-4 max-w-[46ch]">{contactPage.intro}</p>
            </div>
            <div id="enquiry" className="scroll-mt-24 lg:col-start-2 lg:row-span-2 lg:row-start-1">
              <EnquiryForm area={`${area.name}, ${area.emirate}`} options={content.form} />
            </div>
            <div>
              <h2 className="text-2xl">How it works</h2>
              <ol className="mt-5 grid gap-5">
                {steps.map(([title, text], i) => (
                  <li key={title} className="flex gap-4">
                    <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-action font-semibold text-on-action">
                      {i + 1}
                    </span>
                    <span>
                      <strong className="block font-semibold text-ink">{title}</strong>
                      {text}
                    </span>
                  </li>
                ))}
              </ol>

              <h2 className="mt-10 text-2xl">Contact information</h2>
              <ul className="mt-3">
                <li className="py-1">
                  Area covered: {area.name}, {area.emirate}
                </li>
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
                {!contact.phone && !contact.whatsapp && !contact.email && (
                  <li className="py-1">Send the form and an agent will reply by phone, WhatsApp or email.</li>
                )}
              </ul>
              <p className="mt-6">
                Browse first? See <Link href="/#buildings" className="text-link">every tower</Link>,{" "}
                <Link href="/#off-plan" className="text-link">off-plan developments</Link> and our{" "}
                <Link href="/guides/" className="text-link">area guides</Link>.
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer content={content} />
      <Analytics id={content.analytics.ga4Id} />
    </>
  );
}
