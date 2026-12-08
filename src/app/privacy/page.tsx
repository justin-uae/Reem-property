import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Wordmark } from "@/components/Wordmark";
import { getContent } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const { seo, brand } = await getContent();
  return {
    title: seo.privacyTitle,
    description: seo.privacyDescription,
    alternates: { canonical: "/privacy/" },
    openGraph: {
      type: "website",
      url: "/privacy/",
      siteName: brand.name,
      locale: "en_AE",
      title: seo.privacyTitle,
      description: seo.privacyDescription,
      images: [{ url: "/images/og/home.jpg", width: 1200, height: 630 }],
    },
    twitter: { card: "summary", title: seo.privacyTitle, description: seo.privacyDescription },
  };
}

export default async function Privacy() {
  const content = await getContent();
  const { privacy, brand, contact } = content;
  return (
    <>
      <header className="border-b border-line">
        <div className="wrap flex min-h-20 items-center justify-between gap-6">
          <Wordmark brand={brand} />
          <Link href="/" className="text-link inline-flex min-h-11 items-center">
            Back to home
          </Link>
        </div>
      </header>
      <main>
        <div className="bg-tint">
          <div className="wrap py-14 lg:py-20">
            <h1 className="title-xl">Privacy notice</h1>
            <p className="lead mt-5 max-w-2xl">{privacy.intro}</p>
            <p className="mt-4 text-sm">Last updated {privacy.updatedOn}</p>
          </div>
        </div>
        <div className="wrap py-12 lg:py-16">
          {brand.companyName && <p className="mb-8 max-w-2xl">This website is operated by {brand.companyName}.</p>}
          {privacy.sections.map((s) => (
            <section key={s.title} className="grid gap-x-10 gap-y-2 border-b border-line py-7 first:pt-0 md:grid-cols-[16rem_minmax(0,40rem)]">
              <h2 className="text-2xl">{s.title}</h2>
              <p className="whitespace-pre-line">{s.body}</p>
            </section>
          ))}
          {contact.email && (
            <p className="mt-8">
              Contact:{" "}
              <a className="text-link" href={`mailto:${contact.email}`}>
                {contact.email}
              </a>
            </p>
          )}
        </div>
      </main>
      <Footer content={content} />
    </>
  );
}
