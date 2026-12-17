import { config } from "@/app/content/intervencao-em-crise";
import { ServiceLandingPage } from "@/app/service-landing-page";
import { pageMetadata } from "@/app/seo";

const path = "/intervencao-em-crise";
export const metadata = pageMetadata(path, "es");

export default function Page() {
  return <ServiceLandingPage lang="es" path={path} config={config} />;
}
