import type { MetadataRoute } from "next";
import { alternates, spanishPaths, type PagePath } from "./site";

export default function sitemap(): MetadataRoute.Sitemap {
  return (Object.keys(spanishPaths) as PagePath[]).flatMap((path) => {
    const languages = alternates(path);
    return [languages["pt-BR"], languages.es].map((url) => ({
      url,
      alternates: { languages },
    }));
  });
}
