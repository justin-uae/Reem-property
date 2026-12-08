import type { Metadata } from "next";
import Link from "next/link";
import { Analytics } from "@/components/Analytics";
import { breadcrumbJsonLd, Breadcrumbs } from "@/components/Breadcrumbs";
import { Faqs, faqJsonLd } from "@/components/Faqs";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/GuideCard";
import { Header } from "@/components/Header";
import { ProjectCard } from "@/components/OffPlan";
import { getContent, siteUrl } from "@/lib/content";
import { getProjects, projectPath } from "@/lib/offplan";

const title = "Off-Plan Projects in Al Reem Island, Abu Dhabi";
const description =
  "New off-plan apartments, townhouses and villas on Al Reem Island: developers, launch prices, payment plans and handover dates for every project.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/off-plan/" },
  openGraph: { type: "website", url: "/off-plan/", title, description, images: [{ url: "/images/og/offplan-riviera-residences.jpg", width: 1200, height: 630 }] },
};

const crumbs: [string, string][] = [
  ["Home", "/"],
  ["Off-plan", "/off-plan/"],
];

const questions = [
  {
    q: "Can foreigners buy off-plan property on Reem Island?",
    a: "Yes. Reem Island is an investment zone, so foreign nationals can buy freehold property there in their own name, including off-plan homes bought directly from developers.",
  },
  {
    q: "How do off-plan payment plans work?",
    a: "A plan such as 50/50 usually means about half the price is paid in instalments during construction and the rest on or around handover. Ask the developer for the full schedule in writing.",
  },
  {
    q: "Is my money protected when I buy off-plan in Abu Dhabi?",
    a: "Abu Dhabi requires developers to hold off-plan buyers' payments in a project escrow account and to register off-plan sales. Check the developer's track record and the delay terms in the sale agreement.",
  },
  {
    q: "Can I get a mortgage for an off-plan apartment?",
    a: "Banks lend less on off-plan homes than on ready ones, so most buyers pay construction instalments themselves and use a mortgage, if needed, for the handover payment.",
  },
];

export default async function OffPlanPage() {
  const content = await getContent();
  const projects = getProjects();

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "CollectionPage",
              name: "Off-plan developments on Reem Island",
              description,
              url: `${siteUrl}/off-plan/`,
              mainEntity: {
                "@type": "ItemList",
                numberOfItems: projects.length,
                itemListElement: projects.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: siteUrl + projectPath(p.slug) })),
              },
            },
            breadcrumbJsonLd(crumbs),
            faqJsonLd(questions),
          ],
        }}
      />
      <Header content={content} home={false} current="/off-plan/" />
      <main>
        <div className="bg-tint">
          <div className="wrap pb-12 pt-6 sm:pt-8 lg:pb-16">
            <Breadcrumbs items={crumbs} />
            <h1 className="title-xl mt-8 max-w-3xl lg:mt-10">Off-plan developments on Reem Island</h1>
            <p className="lead mt-5 max-w-3xl">{content.offPlan.intro}</p>
          </div>
        </div>
        <section aria-labelledby="projects" className="band">
          <div className="wrap">
            <h2 id="projects" className="title-lg">
              {projects.length} off-plan projects, soonest handover first
            </h2>
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {projects.map((p, i) => (
                <ProjectCard key={p.slug} project={p} preload={i === 0} />
              ))}
            </ul>
          </div>
        </section>
        <section aria-labelledby="how" className="bg-tint">
          <div className="wrap band grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-20">
            <div>
              <h2 id="how" className="title-lg">Buying off-plan on Reem Island</h2>
              <p className="mt-5 text-[1.0625rem]">
                Buying off-plan means reserving a home before it is built and paying in stages during construction. Prices are often lower than
                for similar ready homes, and payment plans spread the cost, but you wait for handover and depend on the developer delivering on
                time.
              </p>
              <p className="mt-4 text-[1.0625rem]">
                Each project page explains its payment plan, the district it is in and the questions to ask before you reserve. For costs,
                mortgages and the Golden Visa, read our{" "}
                <Link href="/guides/buying-an-apartment-on-reem-island/" className="text-link">
                  guide to buying on Reem Island
                </Link>
                , or browse <Link href="/towers/" className="text-link">ready apartments in every Reem Island tower</Link>.
              </p>
              <Link href="/contact/" className="btn btn-primary mt-8 min-h-13 px-8 text-lg">
                Ask about off-plan projects
              </Link>
            </div>
            <div className="-mt-14">
              <Faqs faqs={questions} />
            </div>
          </div>
        </section>
      </main>
      <Footer content={content} />
      <Analytics id={content.analytics.ga4Id} />
    </>
  );
}
