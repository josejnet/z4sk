import type { PublicLocale } from "./public-routes";

export type ReportFilters = { days: 7 | 28 | 90; locale: PublicLocale | ""; country: string };
export type SeoRow = { label: string; clicks: number; impressions: number; position: number | null };
export type SearchReport = {
  state: "ready" | "unconfigured" | "error";
  start: string;
  end: string;
  updatedAt?: string;
  latestDay?: string;
  totals?: SeoRow;
  queries?: SeoRow[];
  pages?: SeoRow[];
  daily?: SeoRow[];
  nonBrand?: SeoRow;
  targets?: SeoRow[];
  targetTerms?: string[];
  countries?: string[];
  property?: boolean;
  sitemap?: boolean;
  missing?: string[];
  notes: string[];
};
export type SeoReport = { google: SearchReport; bing: SearchReport };
