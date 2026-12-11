import { LandingPage, landingMetadata } from "@/components/LandingPage";

export const metadata = landingMetadata("/apartments-for-rent/");

export default function Page() {
  return <LandingPage path="/apartments-for-rent/" />;
}
