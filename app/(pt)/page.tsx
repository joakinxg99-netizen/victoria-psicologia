import Home from "@/app/home";
import { pageMetadata } from "@/app/seo";

const path = "/";
export const metadata = pageMetadata(path, "pt");

export default function Page() {
  return <Home lang="pt" />;
}
