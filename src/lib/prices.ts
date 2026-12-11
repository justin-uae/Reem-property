import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod";

/** Asking prices from the property portals, in content/prices.json. Each figure is shown with its source and date. */

const table = z.object({
  label: z.string(),
  source: z.string(),
  url: z.url(),
  beds: z.record(z.string(), z.number()),
  districts: z.record(z.string(), z.number()),
  all: z.number().optional(),
});

const schema = z.object({ checkedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), rent: table, sale: table });

export type PriceKind = "rent" | "sale";
export type Prices = z.infer<typeof schema>;

let cache: Prices | undefined;
export const getPrices = () => (cache ??= schema.parse(JSON.parse(readFileSync(path.join(process.cwd(), "content", "prices.json"), "utf8"))));

export const bedLabel = (b: string) => (b === "studio" ? "Studio" : `${b} bedroom${b === "1" ? "" : "s"}`);

/** 1515000 becomes "AED 1.52 million", 92000 becomes "AED 92,000". */
export const aed = (n: number) => (n >= 1_000_000 ? `AED ${(n / 1_000_000).toFixed(2).replace(/0$/, "")} million` : `AED ${n.toLocaleString("en-US")}`);

export const longDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
