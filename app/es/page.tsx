import Home from "@/app/home";
import { pageMetadata } from "@/app/seo";

const path = "/";
export const metadata = pageMetadata(path, "es");

export default function Page() {
  return <Home lang="es" />;
}
