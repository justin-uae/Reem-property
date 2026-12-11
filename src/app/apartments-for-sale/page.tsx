import { LandingPage, landingMetadata } from "@/components/LandingPage";

export const metadata = landingMetadata("/apartments-for-sale/");

export default function Page() {
  return <LandingPage path="/apartments-for-sale/" />;
}
