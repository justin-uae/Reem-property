import type { Metadata } from "next";
import { Analytics } from "@/components/Analytics";
import { Buildings } from "@/components/Buildings";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { Guide } from "@/components/Guide";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Transport } from "@/components/Transport";
import { getContent } from "@/lib/content";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const content = await getContent();

  return (
    <>
      <a href="#enquiry" className="btn btn-primary fixed left-4 top-4 z-50 -translate-y-24 focus:translate-y-0">
        Skip to the enquiry form
      </a>
      <Header content={content} />
      <main>
        <Hero content={content} />
        <Buildings content={content} />
        <div id="area-guide">
          <Guide content={content} />
          <Transport content={content} />
        </div>
        <Contact content={content} />
      </main>
      <Footer content={content} />
      <Analytics id={content.analytics.ga4Id} />
    </>
  );
}
