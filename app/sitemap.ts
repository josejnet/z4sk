import type { MetadataRoute } from "next";
import { alternateUrls, availableLocales, publicPaths, publicUrl } from "./lib/public-routes";

export default function sitemap(): MetadataRoute.Sitemap {
  if (process.env.VERCEL_ENV === "preview") return [];
  return publicPaths.flatMap((path) => availableLocales(path).map((locale) => ({
    url: publicUrl(path, locale),
    alternates: { languages: alternateUrls(path) },
  })));
}
