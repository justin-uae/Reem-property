import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Analytics } from "@/components/Analytics";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Faqs, faqJsonLd } from "@/components/Faqs";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/GuideCard";
import { Header } from "@/components/Header";
import { ProjectCard } from "@/components/OffPlan";
import { Photo } from "@/components/Photo";
import { Prose } from "@/components/Prose";
import { getContent, siteUrl } from "@/lib/content";
import { getProject, getProjects, projectPath } from "@/lib/offplan";

export const dynamicParams = false;

export function generateStaticParams() {
  return getProjects().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/off-plan/[slug]">): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  const { brand } = await getContent();
  const url = projectPath(project.slug);
  const title = `${project.name}: off-plan on Reem Island`;
  return {
    title: { absolute: project.seoTitle },
    description: project.description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      siteName: brand.name,
      locale: "en_AE",
      title,
      description: project.description,
      images: [{ url: project.image.og, width: 1200, height: 630, alt: project.image.alt }],
    },
    twitter: { card: "summary_large_image", title, description: project.description, images: [project.image.og] },
  };
}

export default async function ProjectPage({ params }: PageProps<"/off-plan/[slug]">) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  const content = await getContent();
  const projects = getProjects();
  const at = projects.indexOf(project);
  const others = [1, 2, 3].map((n) => projects[(at + n) % projects.length]);
  const url = siteUrl + projectPath(project.slug);
  const facts = [
    ["Launch price from", project.priceFrom],
    ["Payment plan", project.paymentPlan],
    ["Handover", project.handover],
    ["Property types", project.types],
  ];

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "ApartmentComplex",
              "@id": `${url}#project`,
              name: project.name,
              description: project.description,
              url,
              image: [siteUrl + project.image.og],
              address: { "@type": "PostalAddress", addressLocality: project.district === "Reem Island" ? "Reem Island" : `${project.district}, Reem Island`, addressRegion: "Abu Dhabi", addressCountry: "AE" },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
                { "@type": "ListItem", position: 2, name: "Off-plan developments", item: `${siteUrl}/off-plan/` },
                { "@type": "ListItem", position: 3, name: project.name, item: url },
              ],
            },
            faqJsonLd(project.faqs),
          ],
        }}
      />
      <a href="#enquiry" className="btn btn-primary fixed left-4 top-4 z-50 -translate-y-24 focus:translate-y-0">
        Skip to the enquiry form
      </a>
      <Header content={content} home={false} current="/off-plan/" />
      <main>
        <div className="bg-tint">
          <div className="wrap pb-10 pt-6 sm:pt-8 lg:pb-14">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-x-2 text-[0.9375rem]">
                <li><Link href="/" className="text-link">Home</Link></li>
                <li aria-hidden>/</li>
                <li><Link href="/off-plan/" className="text-link">Off-plan</Link></li>
                <li aria-hidden>/</li>
                <li aria-current="page" className="line-clamp-1">{project.name}</li>
              </ol>
            </nav>
            <div className="mt-8 grid items-center gap-8 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-14">
              <header>
                <p className="text-sm font-semibold uppercase tracking-wide text-action">
                  Off-plan · {project.district === "Reem Island" ? "Reem Island" : `${project.district}, Reem Island`}
                </p>
                <h1 className="title-xl mt-3">{project.name}</h1>
                <p className="lead mt-4">{project.summary}</p>
                <p className="mt-3">
                  Developer: <strong className="font-semibold text-ink">{project.developer}</strong>
                </p>
                <dl className="mt-7 grid grid-cols-2 gap-3">
                  {facts.map(([label, value]) => (
                    <div key={label} className="rounded-2xl bg-card px-4 py-3.5">
                      <dt className="text-sm">{label}</dt>
                      <dd className="mt-0.5 font-semibold leading-snug text-ink">{value}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-3 text-sm">
                  The launch price is the developer&apos;s published starting price. Units still for sale, and resales, may cost more. Details checked{" "}
                  {new Date(`${project.updated}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}.
                </p>
                <a href="#enquiry" className="btn btn-primary mt-7 min-h-13 px-8 text-lg">
                  Enquire about {project.name}
                </a>
              </header>
              <figure>
                <div className="relative aspect-[3/2] overflow-hidden rounded-3xl bg-line">
                  <Photo image={project.image} preload sizes="(min-width: 1024px) 52vw, 92vw" />
                </div>
                <figcaption className="mt-2 text-sm">Illustrative image, not the final design.</figcaption>
              </figure>
            </div>
          </div>
        </div>

        <div className="wrap grid grid-cols-[minmax(0,1fr)] gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-16 lg:py-16 xl:gap-20">
          <article className="max-w-[44rem]">
            <Prose blocks={project.blocks} />
            <Faqs faqs={project.faqs} />
          </article>
          <aside id="enquiry" aria-label={`Enquire about ${project.name}`} className="scroll-mt-24 lg:sticky lg:top-28 lg:self-start">
            <EnquiryForm
              area={`${content.area.name}, ${content.area.emirate}`}
              options={content.form}
              preset={{ name: project.name, kind: "Project" }}
              initialIntent="buy"
            />
          </aside>
        </div>

        <section aria-labelledby="more" className="bg-tint">
          <div className="wrap band">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="more" className="title-md">More off-plan developments</h2>
              <Link href="/off-plan/" className="text-link inline-flex min-h-11 items-center font-semibold">
                All off-plan projects
              </Link>
            </div>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {others.map((p) => (
                <ProjectCard key={p.slug} project={p} />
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
