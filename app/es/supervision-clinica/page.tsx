import { config } from "@/app/content/supervisao-clinica";
import { ServiceLandingPage } from "@/app/service-landing-page";
import { pageMetadata } from "@/app/seo";

const path = "/supervisao-clinica";
export const metadata = pageMetadata(path, "es");

export default function Page() {
  return <ServiceLandingPage lang="es" path={path} config={config} />;
}
