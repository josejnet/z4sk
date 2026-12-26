import { site } from "./site";

export const publicLocales = ["en", "es", "it", "fr", "de", "nl", "eo", "pt", "zh", "hi", "ja", "tr"] as const;
export type PublicLocale = typeof publicLocales[number];
export const guidePaths = ["/guides/private-whatsapp-questionnaire", "/guides/questions-for-whatsapp"] as const;
export type GuidePath = typeof guidePaths[number];
export const publicPaths = ["/", "/privacy", "/terms", "/safety", "/audit", "/guides", ...guidePaths] as const;
export type PublicPath = typeof publicPaths[number];

export function isPublicLocale(value: string): value is PublicLocale {
  return publicLocales.some((locale) => locale === value);
}

export function isPublicPath(value: string): value is PublicPath {
  return publicPaths.some((path) => path === value);
}

export function availableLocales(path: PublicPath): readonly PublicLocale[] {
  if (path === "/audit") return ["en"];
  if (path === "/guides/questions-for-whatsapp") return ["en", "es"];
  return publicLocales;
}

export const guideLabels: Record<PublicLocale, string> = {
  en: "Guides", es: "Guías", it: "Guide", fr: "Guides", de: "Anleitungen", nl: "Handleidingen",
  eo: "Gvidiloj", pt: "Guias", zh: "指南", hi: "मार्गदर्शिकाएँ", ja: "ガイド", tr: "Rehberler",
};

export function localizedPath(path: PublicPath, locale: string) {
  if (locale === "machine") return `${path}?lang=machine`;
  if (locale === "en" || !availableLocales(path).some((item) => item === locale)) return path;
  return `/${locale}${path === "/" ? "" : path}`;
}

export function languageTag(locale: PublicLocale) {
  return locale === "en" ? "en-US" : locale === "zh" ? "zh-Hans" : locale;
}

const openGraphLocales: Record<PublicLocale, string> = {
  en: "en_US", es: "es_ES", it: "it_IT", fr: "fr_FR", de: "de_DE", nl: "nl_NL",
  eo: "eo_EO", pt: "pt_PT", zh: "zh_CN", hi: "hi_IN", ja: "ja_JP", tr: "tr_TR",
};

export function openGraphLocale(locale: PublicLocale) {
  return openGraphLocales[locale];
}

// Update a date only when the visible content or metadata of that page changes.
export const publicLastModified: Record<PublicPath, string> = {
  "/": "2026-12-26",
  "/privacy": "2026-12-26",
  "/terms": "2026-12-26",
  "/safety": "2026-12-26",
  "/audit": "2026-12-21",
  "/guides": "2026-12-26",
  "/guides/private-whatsapp-questionnaire": "2026-12-26",
  "/guides/questions-for-whatsapp": "2026-12-26",
};

export function publicUrl(path: PublicPath, locale: PublicLocale) {
  const localized = localizedPath(path, locale);
  return localized === "/" ? site.url : new URL(localized, site.url).href;
}

export function alternateUrls(path: PublicPath) {
  return Object.fromEntries([
    ...availableLocales(path).map((locale) => [languageTag(locale), publicUrl(path, locale)]),
    ["x-default", publicUrl(path, "en")],
  ]);
}

export function matchPublicPath(pathname: string) {
  if (isPublicPath(pathname)) return { path: pathname, locale: "en" as const };
  const [, locale, ...segments] = pathname.split("/");
  const path = `/${segments.join("/")}`;
  if (isPublicLocale(locale) && isPublicPath(path) && availableLocales(path).includes(locale)) return { path, locale };
  return null;
}
