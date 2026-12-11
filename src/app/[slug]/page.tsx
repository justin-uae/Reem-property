import type { Metadata } from "next";
import { LandingPage, landingMetadata } from "@/components/LandingPage";
import { topLevel } from "@/lib/landing";

export const dynamicParams = false;

/** Single pages such as /luxury-apartments/ and /property-valuation/. */
export function generateStaticParams() {
  return topLevel().map((l) => ({ slug: l.path.split("/")[1] }));
}

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  return landingMetadata(`/${(await params).slug}/`);
}

export default async function Page({ params }: PageProps<"/[slug]">) {
  return <LandingPage path={`/${(await params).slug}/`} />;
}
