import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "@/components/InfoPage";
import { getContent } from "@/lib/content";

const title = "About Reem Island Apartments";
const description =
  "Who we are and how we help people rent, buy, let and sell apartments and commercial property on Al Reem Island, Abu Dhabi.";

export const metadata: Metadata = {
  title: { absolute: "About Us | Reem Island Apartments" },
  description,
  alternates: { canonical: "/about/" },
  openGraph: { type: "website", url: "/about/", locale: "en_AE", title, description, images: [{ url: "/images/og/home.jpg", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title, description, images: ["/images/og/home.jpg"] },
};

export default async function About() {
  const { brand, contact } = await getContent();
  const details = [
    ["Company", brand.companyName],
    ["Licence", brand.licence],
    ["Office", brand.address],
    ["Phone", contact.phone],
    ["WhatsApp", contact.whatsapp],
  ].filter(([, v]) => v);
  return (
    <InfoPage path="/about/" type="AboutPage" title={title} intro="We help people find apartments and commercial space to rent or buy on Al Reem Island, and help owners let and sell their property.">
      <h2>What we do</h2>
      <p>
        Reem Island Apartments focuses on one place: Al Reem Island in Abu Dhabi. Tell us what you need, whether that is a studio to rent, a family
        apartment to buy, an off-plan unit or an office, and an agent will contact you with options that match. Owners can{" "}
        <Link href="/landlords/" className="text-link">register a property to rent out or sell</Link> and ask for a{" "}
        <Link href="/property-valuation/" className="text-link">free valuation</Link>.
      </p>
      <h2>What you will find on this site</h2>
      <ul>
        <li>A page for <Link href="/towers/" className="text-link">every residential tower on Reem Island</Link>, by district.</li>
        <li><Link href="/off-plan/" className="text-link">Off-plan projects</Link> with developers, launch prices, payment plans and handover dates.</li>
        <li>Average asking rents and prices by size on our <Link href="/apartments-for-rent/" className="text-link">rent</Link> and <Link href="/apartments-for-sale/" className="text-link">buy</Link> pages, with sources and dates.</li>
        <li><Link href="/guides/" className="text-link">Guides</Link> to renting, buying, the island&apos;s districts and the rest of Abu Dhabi.</li>
      </ul>
      <h2>How we check information</h2>
      <p>
        We take building and project details from developers&apos; own announcements and the main property portals, and rules on registration from
        Abu Dhabi Global Market (ADGM), which now covers Al Reem Island. Every price shows its source and the date we checked it. Read our{" "}
        <Link href="/editorial-policy/" className="text-link">editorial policy</Link> for the details.
      </p>
      {details.length > 0 && (
        <>
          <h2>Company details</h2>
          <dl className="grid gap-x-8 gap-y-2 sm:grid-cols-[10rem_1fr]">
            {details.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="font-semibold text-ink">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
      <h2>Contact us</h2>
      <p>
        Use the <Link href="/contact/" className="text-link">contact page</Link>
        {contact.email && (
          <>
            {" "}or email <a href={`mailto:${contact.email}`} className="text-link">{contact.email}</a>
          </>
        )}
        .
      </p>
    </InfoPage>
  );
}
