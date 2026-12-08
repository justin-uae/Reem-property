import "server-only";
import { getContent } from "./content";
import { districts } from "./districts";
import type { Content } from "./schema";

export type Tower = Content["buildings"]["items"][number] & { slug: string };

export const towerSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const towerPath = (slug: string) => `/towers/${slug}/`;

export async function getTowers(): Promise<Tower[]> {
  const { buildings } = await getContent();
  return buildings.items.map((b) => ({ ...b, slug: towerSlug(b.name) }));
}

export async function getTower(slug: string) {
  return (await getTowers()).find((t) => t.slug === slug);
}

/** Districts in the order their first tower appears. */
export async function getDistricts() {
  const towers = await getTowers();
  return [...new Set(towers.map((t) => t.district))].map((name) => ({
    ...(districts[name] ?? { name, slug: towerSlug(name), text: "", nearby: "" }),
    key: name,
    towers: towers.filter((t) => t.district === name),
  }));
}

/** A search title of up to 60 characters. */
export function towerTitle(name: string) {
  for (const t of [`${name}, Reem Island: Apartments for Rent & Sale`, `${name}, Reem Island: Rent or Buy`, `${name}, Al Reem Island`])
    if (t.length <= 60) return t;
  return name.slice(0, 60);
}

export function towerDescription(t: Tower) {
  const d = `Apartments for rent and sale in ${t.name}, ${t.location}, Reem Island. See the tower's district, nearby amenities and how renting or buying works.`;
  return d.length <= 160 ? d : `Apartments for rent and sale in ${t.name}, Reem Island, Abu Dhabi. Location, amenities and how renting or buying works.`.slice(0, 160);
}
