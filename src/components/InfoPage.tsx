import type { ReactNode } from "react";
import { Analytics } from "@/components/Analytics";
import { breadcrumbJsonLd, Breadcrumbs } from "@/components/Breadcrumbs";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/GuideCard";
import { Header } from "@/components/Header";
import { getContent, siteUrl } from "@/lib/content";

/** A plain text page such as About us, with breadcrumbs and structured data. */
export async function InfoPage({ path, type, title, intro, children }: { path: string; type: string; title: string; intro: string; children: ReactNode }) {
  const content = await getContent();
  const { brand, contact } = content;
  const crumbs: [string, string][] = [["Home", "/"], [title, path]];
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": type,
              url: siteUrl + path,
              name: title,
              description: intro,
              isPartOf: { "@id": `${siteUrl}/#website` },
              about: {
                "@type": "RealEstateAgent",
                "@id": `${siteUrl}/#agent`,
                name: brand.companyName || brand.name,
                url: `${siteUrl}/`,
                ...(contact.email ? { email: contact.email } : {}),
                ...(contact.phone ? { telephone: contact.phone.replace(/\s/g, "") } : {}),
                ...(brand.address ? { address: brand.address } : {}),
              },
            },
            breadcrumbJsonLd(crumbs),
          ],
        }}
      />
      <Header content={content} home={false} />
      <main>
        <div className="bg-tint">
          <div className="wrap pb-12 pt-6 sm:pt-8 lg:pb-16">
            <Breadcrumbs items={crumbs} />
            <h1 className="title-xl mt-8 max-w-3xl lg:mt-10">{title}</h1>
            <p className="lead mt-5 max-w-2xl">{intro}</p>
          </div>
        </div>
        <div className="wrap max-w-[48rem] space-y-5 py-12 text-[1.0625rem] leading-relaxed lg:py-16 [&_h2]:title-md [&_h2]:pt-6 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6">
          {children}
        </div>
      </main>
      <Footer content={content} />
      <Analytics id={content.analytics.ga4Id} />
    </>
  );
}
