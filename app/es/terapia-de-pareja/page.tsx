import { config } from "@/app/content/terapia-de-casal";
import { ServiceLandingPage } from "@/app/service-landing-page";
import { pageMetadata } from "@/app/seo";

const path = "/terapia-de-casal";
export const metadata = pageMetadata(path, "es");

export default function Page() {
  return <ServiceLandingPage lang="es" path={path} config={config} />;
}
