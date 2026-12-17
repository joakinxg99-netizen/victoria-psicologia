import { config } from "@/app/content/saude-mental-no-trabalho";
import { ServiceLandingPage } from "@/app/service-landing-page";
import { pageMetadata } from "@/app/seo";

const path = "/saude-mental-no-trabalho";
export const metadata = pageMetadata(path, "es");

export default function Page() {
  return <ServiceLandingPage lang="es" path={path} config={config} />;
}
