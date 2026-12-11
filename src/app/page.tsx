import type { Metadata } from "next";
import { Analytics } from "@/components/Analytics";
import { BrowseBy } from "@/components/BrowseBy";
import { Buildings } from "@/components/Buildings";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { GuidePreview } from "@/components/Guide";
import { JsonLd } from "@/components/GuideCard";
import { GuidesPreview } from "@/components/GuidesPreview";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { LandlordBand } from "@/components/LandlordBand";
import { OffPlan } from "@/components/OffPlan";
import { getContent, siteUrl } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const { seo, brand, hero } = await getContent();
  const og = "/images/og/home.jpg";
  return {
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      url: "/",
      siteName: brand.name,
      locale: "en_AE",
      title: seo.title,
      description: seo.description,
      images: [{ url: og, width: 1200, height: 630, alt: hero.image.alt }],
    },
    twitter: { card: "summary_large_image", title: seo.title, description: seo.description, images: [og] },
  };
}

export default async function Home() {
  const content = await getContent();
  const { brand, contact, area, seo } = content;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "WebSite", "@id": `${siteUrl}/#website`, name: brand.name, url: `${siteUrl}/`, inLanguage: "en" },
            {
              "@type": "RealEstateAgent",
              "@id": `${siteUrl}/#agent`,
              name: brand.companyName || brand.name,
              description: seo.description,
              url: `${siteUrl}/`,
              // The full logo, with the name, for search engines.
              ...(brand.logo ? { logo: `${siteUrl}/images/logo-full.jpg`, image: `${siteUrl}/images/logo-full.jpg` } : {}),
              ...(contact.email ? { email: contact.email } : {}),
              ...(contact.phone ? { telephone: contact.phone.replace(/\s/g, "") } : {}),
              areaServed: { "@type": "Place", name: `${area.name}, ${area.emirate}` },
              address: { "@type": "PostalAddress", addressLocality: "Al Reem Island", addressRegion: area.emirate, addressCountry: "AE" },
            },
          ],
        }}
      />
      <a href="#enquiry" className="btn btn-primary fixed left-4 top-4 z-50 -translate-y-24 focus:translate-y-0">
        Skip to the enquiry form
      </a>
      <Header content={content} current="/" />
      <main>
        <Hero content={content} />
        <BrowseBy />
        <Buildings content={content} />
        <OffPlan content={content} />
        <GuidePreview content={content} />
        <GuidesPreview />
        <LandlordBand content={content} />
        <Contact content={content} />
      </main>
      <Footer content={content} />
      <Analytics id={content.analytics.ga4Id} />
    </>
  );
}
