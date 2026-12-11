import { getContent, siteUrl } from "@/lib/content";
import { getGuides, guidePath } from "@/lib/guides";
import { getLandings } from "@/lib/landing";
import { getProjects, projectPath } from "@/lib/offplan";
import { getTowers, towerPath } from "@/lib/towers";

export const dynamic = "force-static";

/** A plain-text map of the site for AI assistants (llmstxt.org). Optional; not a ranking factor. */
export async function GET() {
  const { brand, seo } = await getContent();
  const line = (name: string, path: string, note = "") => `- [${name}](${siteUrl}${path})${note ? `: ${note}` : ""}`;
  const text = [
    `# ${brand.name}`,
    "",
    `> ${seo.description}`,
    "",
    "Prices on this site are average asking prices from property portals, shown with their source and the date checked. Leases and property on Al Reem Island are registered with the ADGM Registration Authority.",
    "",
    "## Rent and buy",
    ...getLandings().map((l) => line(l.title, l.path, l.description)),
    "",
    "## Towers",
    line("All Reem Island towers", "/towers/"),
    ...(await getTowers()).map((t) => line(t.name, towerPath(t.slug), `${t.district}${t.homes ? `. ${t.homes}` : ""}`)),
    "",
    "## Off-plan projects",
    line("All off-plan projects", "/off-plan/"),
    ...getProjects().map((p) => line(p.name, projectPath(p.slug), `${p.developer}. Launch price from ${p.priceFrom}; handover ${p.handover}.`)),
    "",
    "## Guides",
    line("Reem Island area guide", "/area-guide/"),
    ...getGuides().map((g) => line(g.title, guidePath(g.slug), g.description)),
    "",
    "## About",
    line("About us", "/about/"),
    line("Editorial policy", "/editorial-policy/"),
    line("Contact", "/contact/"),
    "",
  ].join("\n");
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
