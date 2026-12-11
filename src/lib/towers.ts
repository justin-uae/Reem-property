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
  const homes = t.homes && t.homes.length < 70 && /bed|studio|villa|penthouse/i.test(t.homes) ? t.homes.replace(/\.$/, "").replace(/ by .*$/, "") : "";
  const options = [
    homes && `${t.name}, ${t.district}, Reem Island: ${homes.charAt(0).toLowerCase() + homes.slice(1)} for rent and sale. Location, facilities and how renting or buying works.`,
    homes && `${t.name}, Reem Island: ${homes.charAt(0).toLowerCase() + homes.slice(1)} for rent and sale. Location, facilities and how to rent or buy.`,
    `Apartments for rent and sale in ${t.name}, ${t.location}, Reem Island. See the tower's district, nearby amenities and how renting or buying works.`,
    `Apartments for rent and sale in ${t.name}, ${t.district}, Reem Island, Abu Dhabi. Location, amenities and how renting or buying works.`,
  ];
  return options.find((d) => d && d.length >= 80 && d.length <= 160) ?? options[3].slice(0, 160);
}
