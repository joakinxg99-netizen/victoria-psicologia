import { config } from "@/app/content/terapia-de-casal";
import { ServiceLandingPage } from "@/app/service-landing-page";
import { pageMetadata } from "@/app/seo";

const path = "/terapia-de-casal";
export const metadata = pageMetadata(path, "pt");

export default function Page() {
  return <ServiceLandingPage lang="pt" path={path} config={config} />;
}
