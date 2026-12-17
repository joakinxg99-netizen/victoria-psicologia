import { SiteLayout } from "@/app/site-layout";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <SiteLayout lang="pt">{children}</SiteLayout>;
}
