import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/content";
import { getGuides, guidePath } from "@/lib/guides";
import { getLandings } from "@/lib/landing";
import { getProjects, projectPath } from "@/lib/offplan";
import { getTowers, towerPath } from "@/lib/towers";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const towers = await getTowers();
  const guides = getGuides();
  const latest = guides.map((g) => g.updated).sort().at(-1);
  return [
    { url: `${siteUrl}/` },
    ...getLandings().map((l) => ({ url: siteUrl + l.path, lastModified: l.updated, images: [siteUrl + l.image.og] })),
    { url: `${siteUrl}/towers/` },
    ...towers.map((t) => ({ url: siteUrl + towerPath(t.slug), images: [`${siteUrl}/images/og/tower-${t.slug}.jpg`] })),
    { url: `${siteUrl}/off-plan/` },
    ...getProjects().map((p) => ({
      url: siteUrl + projectPath(p.slug),
      lastModified: p.updated,
      images: [siteUrl + p.image.og],
    })),
    { url: `${siteUrl}/area-guide/` },
    { url: `${siteUrl}/contact/` },
    { url: `${siteUrl}/landlords/` },
    { url: `${siteUrl}/guides/`, lastModified: latest },
    ...guides.map((g) => ({
      url: siteUrl + guidePath(g.slug),
      lastModified: g.updated,
      images: [siteUrl + g.image.og],
    })),
    { url: `${siteUrl}/about/` },
    { url: `${siteUrl}/editorial-policy/` },
    { url: `${siteUrl}/privacy/` },
  ];
}
