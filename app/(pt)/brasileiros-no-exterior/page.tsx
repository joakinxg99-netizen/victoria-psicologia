import { config } from "@/app/content/brasileiros-no-exterior";
import { ServiceLandingPage } from "@/app/service-landing-page";
import { pageMetadata } from "@/app/seo";

const path = "/brasileiros-no-exterior";
export const metadata = pageMetadata(path, "pt");

export default function Page() {
  return <ServiceLandingPage lang="pt" path={path} config={config} />;
}
