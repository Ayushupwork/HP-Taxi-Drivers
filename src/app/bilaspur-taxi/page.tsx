import SeoLandingPage, { buildSeoMetadata } from "@/components/SeoLanding/SeoLandingPage";

export const metadata = buildSeoMetadata("bilaspur-taxi");

export default function Page() {
  return <SeoLandingPage slug="bilaspur-taxi" />;
}
