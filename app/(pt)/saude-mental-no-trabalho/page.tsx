import { config } from "@/app/content/saude-mental-no-trabalho";
import { ServiceLandingPage } from "@/app/service-landing-page";
import { pageMetadata } from "@/app/seo";

const path = "/saude-mental-no-trabalho";
export const metadata = pageMetadata(path, "pt");

export default function Page() {
  return <ServiceLandingPage lang="pt" path={path} config={config} />;
}
