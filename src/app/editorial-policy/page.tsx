import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "@/components/InfoPage";
import { getContent } from "@/lib/content";

const title = "Editorial policy";
const description = "How Reem Island Apartments researches, sources, dates and corrects the information on its tower, project, price and guide pages.";

export const metadata: Metadata = {
  title: { absolute: "Editorial Policy | Reem Island Apartments" },
  description,
  alternates: { canonical: "/editorial-policy/" },
  openGraph: { type: "website", url: "/editorial-policy/", locale: "en_AE", title, description, images: [{ url: "/images/og/home.jpg", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title, description, images: ["/images/og/home.jpg"] },
};

export default async function EditorialPolicy() {
  const { contact } = await getContent();
  return (
    <InfoPage path="/editorial-policy/" type="WebPage" title={title} intro="How we research, source, date and correct the information on this site.">
      <h2>Sources</h2>
      <ul>
        <li><strong>Towers and projects</strong>: developers&apos; announcements and websites, cross-checked against the main property portals.</li>
        <li><strong>Prices and rents</strong>: average asking figures published by property portals. We say which portal and the date we checked, and we round the figures. Asking prices are what sellers and landlords advertise, not what is finally agreed.</li>
        <li><strong>Off-plan prices</strong>: the developer&apos;s published launch price. Units still for sale and resales can cost more.</li>
        <li><strong>Rules and procedures</strong>: Abu Dhabi Global Market (ADGM), which registers leases and property on Al Reem Island, and other official UAE sources.</li>
      </ul>
      <h2>Dates</h2>
      <p>
        Guides show the date they were last updated. Price tables show the date the figures were checked, and off-plan pages show when the project
        details were last checked.
      </p>
      <h2>What we do not know for certain</h2>
      <p>
        Where sources disagree, or a detail could not be confirmed, we say so on the page or leave it out. Rules, fees and prices change, so
        confirm anything important with the developer, the authority or an agent before you rely on it. Nothing on this site is legal, tax or
        financial advice.
      </p>
      <h2>Images</h2>
      <p>
        Pictures of towers, projects and homes on this site are illustrations, not photographs of the actual buildings or units. Off-plan images
        are marked as illustrative and are not the final design.
      </p>
      <h2>Corrections</h2>
      <p>
        If you spot something wrong or out of date, tell us through the <Link href="/contact/" className="text-link">contact page</Link>
        {contact.email && (
          <>
            {" "}or at <a href={`mailto:${contact.email}`} className="text-link">{contact.email}</a>
          </>
        )}{" "}
        and we will check and correct it.
      </p>
    </InfoPage>
  );
}
