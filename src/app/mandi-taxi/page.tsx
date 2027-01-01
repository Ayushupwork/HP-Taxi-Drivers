import SeoLandingPage, { buildSeoMetadata } from "@/components/SeoLanding/SeoLandingPage";

export const metadata = buildSeoMetadata("mandi-taxi");

export default function Page() {
  return <SeoLandingPage slug="mandi-taxi" />;
}
