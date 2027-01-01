import SeoLandingPage, { buildSeoMetadata } from "@/components/SeoLanding/SeoLandingPage";

export const metadata = buildSeoMetadata("shimla-taxi");

export default function Page() {
  return <SeoLandingPage slug="shimla-taxi" />;
}
