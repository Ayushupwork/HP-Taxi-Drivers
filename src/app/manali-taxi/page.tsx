import SeoLandingPage, { buildSeoMetadata } from "@/components/SeoLanding/SeoLandingPage";

export const metadata = buildSeoMetadata("manali-taxi");

export default function Page() {
  return <SeoLandingPage slug="manali-taxi" />;
}
