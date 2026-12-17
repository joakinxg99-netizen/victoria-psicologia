import { config } from "@/app/content/supervisao-clinica";
import { ServiceLandingPage } from "@/app/service-landing-page";
import { pageMetadata } from "@/app/seo";

const path = "/supervisao-clinica";
export const metadata = pageMetadata(path, "pt");

export default function Page() {
  return <ServiceLandingPage lang="pt" path={path} config={config} />;
}
