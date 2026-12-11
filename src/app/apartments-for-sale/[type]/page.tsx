import type { Metadata } from "next";
import { LandingPage, landingMetadata } from "@/components/LandingPage";
import { children } from "@/lib/landing";

export const dynamicParams = false;

export function generateStaticParams() {
  return children("/apartments-for-sale/").map((l) => ({ type: l.path.split("/")[2] }));
}

export async function generateMetadata({ params }: PageProps<"/apartments-for-sale/[type]">): Promise<Metadata> {
  return landingMetadata(`/apartments-for-sale/${(await params).type}/`);
}

export default async function Page({ params }: PageProps<"/apartments-for-sale/[type]">) {
  return <LandingPage path={`/apartments-for-sale/${(await params).type}/`} />;
}
