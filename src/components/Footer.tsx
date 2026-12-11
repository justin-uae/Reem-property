import Link from "next/link";
import { getProjects, projectPath } from "@/lib/offplan";
import type { Content } from "@/lib/schema";
import { getTowers, towerPath } from "@/lib/towers";

/** Links to every main page and a selection of towers, projects and guides, on every page. */
export async function Footer({ content: { brand, contact, area } }: { content: Content }) {
  const towers = (await getTowers()).slice(0, 6);
  const projects = getProjects().slice(0, 5);
  const groups: [string, [string, string][]][] = [
    [
      "Rent and buy",
      [
        ["Apartments for rent", "/apartments-for-rent/"],
        ["Apartments for sale", "/apartments-for-sale/"],
        ["Luxury apartments", "/luxury-apartments/"],
        ["Waterfront apartments", "/waterfront-apartments/"],
        ["Penthouses", "/penthouses/"],
        ["Commercial property", "/commercial-property/"],
        ["Offices for rent", "/offices-for-rent/"],
        ["Property valuation", "/property-valuation/"],
      ],
    ],
    ["Reem Island towers", [...towers.map((t): [string, string] => [t.name, towerPath(t.slug)]), ["All towers", "/towers/"]]],
    ["Off-plan projects", [...projects.map((p): [string, string] => [p.name, projectPath(p.slug)]), ["All off-plan projects", "/off-plan/"]]],
    [
      "Guides",
      [
        ["Reem Island area guide", "/area-guide/"],
        ["Renting on Reem Island", "/guides/renting-an-apartment-on-reem-island/"],
        ["Buying on Reem Island", "/guides/buying-an-apartment-on-reem-island/"],
        ["Shams Abu Dhabi", "/guides/shams-abu-dhabi/"],
        ["Marina Square", "/guides/marina-square-reem-island/"],
        ["All Abu Dhabi guides", "/guides/"],
      ],
    ],
  ];

  return (
    <footer className="border-t border-line">
      <div className="wrap grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_1fr_1fr] lg:py-16">
        <div>
          <p className="font-display text-2xl leading-tight text-ink">{brand.name}</p>
          <p className="mt-3 max-w-xs">
            Apartments for rent and sale on {area.name}, {area.emirate}.
          </p>
          <ul className="mt-3">
            {contact.email && (
              <li>
                <a href={`mailto:${contact.email}`} className="text-link inline-flex min-h-11 items-center">
                  {contact.email}
                </a>
              </li>
            )}
            <li>
              <Link href="/contact/" className="text-link inline-flex min-h-11 items-center">
                Contact us
              </Link>
            </li>
            <li>
              <Link href="/landlords/" className="text-link inline-flex min-h-11 items-center">
                Rent out or sell your property
              </Link>
            </li>
          </ul>
        </div>
        {groups.map(([title, links]) => (
          <nav key={title} aria-label={title}>
            <p className="font-semibold text-ink">{title}</p>
            <ul className="mt-2">
              {links.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="inline-flex min-h-10 items-center hover:text-action hover:underline">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className={`wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-line pt-5 text-[0.9375rem] ${contact.whatsapp ? "pb-24 sm:pb-28" : "pb-5"}`}>
        <p>
          © 2026 {brand.companyName || brand.name}
          {brand.licence && <span> · {brand.licence}</span>}
        </p>
        <ul className="flex flex-wrap gap-x-8">
          <li>
            <Link href="/contact/" className="text-link inline-flex min-h-11 items-center">
              Contact
            </Link>
          </li>
          <li>
            <Link href="/landlords/" className="text-link inline-flex min-h-11 items-center">
              Landlords
            </Link>
          </li>
          <li>
            <Link href="/about/" className="text-link inline-flex min-h-11 items-center">
              About us
            </Link>
          </li>
          <li>
            <Link href="/editorial-policy/" className="text-link inline-flex min-h-11 items-center">
              Editorial policy
            </Link>
          </li>
          <li>
            <Link href="/privacy/" className="text-link inline-flex min-h-11 items-center">
              Privacy notice
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
