import Link from "next/link";
import { siteUrl } from "@/lib/content";

type Crumb = [name: string, href: string];

/** Visible breadcrumbs. The last item is the current page. */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-x-2 text-[0.9375rem]">
        {items.map(([name, href], i) =>
          i < items.length - 1 ? (
            <li key={href} className="flex items-center gap-x-2">
              <Link href={href} className="text-link">
                {name}
              </Link>
              <span aria-hidden>/</span>
            </li>
          ) : (
            <li key={href} aria-current="page" className="line-clamp-1">
              {name}
            </li>
          ),
        )}
      </ol>
    </nav>
  );
}

export const breadcrumbJsonLd = (items: Crumb[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, href], i) => ({ "@type": "ListItem", position: i + 1, name, item: siteUrl + href })),
});
