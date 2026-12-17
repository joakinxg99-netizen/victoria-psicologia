import { GoogleAnalytics } from "@next/third-parties/google";
import { Analytics } from "@vercel/analytics/next";
import { languages, type Lang } from "./site";
import "./globals.css";

export function SiteLayout({ children, lang }: {
  children: React.ReactNode;
  lang: Lang;
}) {
  return (
    <html lang={languages[lang]} className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        {children}
        <Analytics />
        <GoogleAnalytics gaId="G-5HYM52GMVY" />
      </body>
    </html>
  );
}
