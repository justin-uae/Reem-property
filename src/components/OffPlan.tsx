import Link from "next/link";
import type { Content } from "@/lib/schema";
import { getProjects, projectPath, type Project } from "@/lib/offplan";
import { Arrow, Photo } from "./Photo";

export function OffPlan({ content }: { content: Content }) {
  const { title, intro } = content.offPlan;
  const projects = getProjects();
  return (
    <section id="off-plan" aria-labelledby="off-plan-title" className="band border-t border-line">
      <div className="wrap">
        <h2 id="off-plan-title" className="title-lg">{title}</h2>
        <p className="lead mt-4 max-w-3xl text-balance">{intro}</p>
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3 lg:gap-8">
          {projects.slice(0, 6).map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </ul>
        <div className="mt-12 text-center">
          <Link href="/off-plan/" className="btn btn-primary group min-h-13 gap-3 px-8 text-lg">
            View all {projects.length} off-plan projects <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function ProjectCard({ project: p, preload }: { project: Project; preload?: boolean }) {
  return (
    <li className="group relative flex flex-col overflow-hidden rounded-3xl bg-card shadow-card">
      <div className="relative aspect-[3/2] overflow-hidden bg-line">
        <Photo
          image={p.image}
          preload={preload}
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"
          className="transition-transform duration-700 motion-safe:group-hover:scale-105"
        />
        <span className="absolute left-4 top-4 rounded-full bg-accent px-3 py-1 text-sm font-semibold text-[#0c1a4b]">
          {handoverBadge(p.handover)}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <p className="text-sm font-semibold uppercase tracking-wide text-action">
          {p.district} · {p.developer}
        </p>
        <h3 className="mt-2 text-[1.625rem] leading-tight">
          <Link href={projectPath(p.slug)} className="after:absolute after:inset-0">
            {p.name}
          </Link>
        </h3>
        <p className="mt-2">{p.summary}</p>
        <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-5 text-[0.9375rem]">
          <div>
            <dt>Launch price from</dt>
            <dd className="font-semibold text-ink">{p.priceFrom.replace(/ \(.*\)$/, "")}</dd>
          </div>
          <div>
            <dt>Payment plan</dt>
            <dd className="font-semibold text-ink">{p.paymentPlan}</dd>
          </div>
        </dl>
        <span className="mt-auto flex items-center gap-2.5 pt-5 font-semibold text-action">
          View project <Arrow />
        </span>
      </div>
    </li>
  );
}

/** "Phase 1: Q3 2029. Phase 2: Q2 2030" becomes "Handover from Q3 2029". */
export function handoverBadge(handover: string) {
  const dates = handover.match(/Q[1-4] \d{4}/g) ?? [handover];
  return `Handover ${dates.length > 1 ? "from " : ""}${dates[0]}`;
}
