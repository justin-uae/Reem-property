import Link from "next/link";
import { getLandings } from "@/lib/landing";

/** Homepage links to the rent, buy and commercial pages. */
export function BrowseBy() {
  const pages = getLandings();
  const groups: [string, string, string, typeof pages][] = [
    ["Apartments for rent", "/apartments-for-rent/", "All apartments for rent", pages.filter((p) => p.group === "rent" && p.path !== "/apartments-for-rent/")],
    ["Apartments for sale", "/apartments-for-sale/", "All apartments for sale", pages.filter((p) => p.group === "buy" && p.path !== "/apartments-for-sale/")],
    ["Homes and commercial space", "/commercial-property/", "Commercial property", pages.filter((p) => p.group === "other")],
  ];
  return (
    <section aria-labelledby="browse" className="wrap band">
      <h2 id="browse" className="title-lg max-w-3xl">Rent or buy on Reem Island</h2>
      <p className="lead mt-4 max-w-2xl">Start with the size or type of home you need, with average asking prices for each.</p>
      <div className="mt-10 grid gap-8 md:grid-cols-3">
        {groups.map(([title, href, all, items]) => (
          <nav key={href} aria-label={title} className="rounded-3xl bg-tint p-6 sm:p-7">
            <h3 className="text-2xl leading-tight">
              <Link href={href} className="hover:text-action">{title}</Link>
            </h3>
            <ul className="mt-4">
              {items.map((p) => (
                <li key={p.path} className="border-b border-line last:border-0">
                  <Link href={p.path} className="flex min-h-12 items-center font-medium text-ink hover:text-action">
                    {p.label}
                  </Link>
                </li>
              ))}
            </ul>
            <Link href={href} className="text-link mt-3 inline-flex min-h-11 items-center font-semibold">
              {all}
            </Link>
          </nav>
        ))}
      </div>
    </section>
  );
}
