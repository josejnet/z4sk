import { availableLocales, localizedPath, matchPublicPath, publicPaths, type PublicLocale } from "./public-routes";
import type { ReportFilters, SearchReport, SeoRow } from "./seo-report-types";
import { site } from "./site";

const targets: Record<PublicLocale, string[]> = {
  en: ["private questionnaire", "whatsapp questionnaire", "whatsapp quiz", "questions for whatsapp", "encrypted questionnaire"],
  es: ["cuestionario privado", "cuestionario para whatsapp", "preguntas para whatsapp", "quiz para whatsapp", "cuestionario sin registro"],
  it: ["questionario privato", "questionario whatsapp", "domande per whatsapp"],
  fr: ["questionnaire privé", "questionnaire whatsapp", "questions pour whatsapp"],
  de: ["privater fragebogen", "fragebogen für whatsapp", "fragen für whatsapp"],
  nl: ["privévragenlijst", "vragenlijst voor whatsapp", "vragen voor whatsapp"],
  eo: ["privata demandaro", "demandaro por whatsapp"],
  pt: ["questionário privado", "questionário para whatsapp", "perguntas para whatsapp"],
  zh: ["私密问卷", "whatsapp 问卷", "加密问卷"],
  hi: ["निजी प्रश्नावली", "whatsapp प्रश्नावली", "whatsapp के लिए सवाल"],
  ja: ["非公開の質問票", "whatsapp アンケート", "非公開アンケート"],
  tr: ["özel soru formu", "whatsapp anketi", "whatsapp için sorular"],
};

const brandVariants: Partial<Record<PublicLocale, string[]>> = {
  en: ["z4 ask", "z ask", "z four ask", "zee four ask"],
  es: ["zeta cuatro ask"], it: ["zeta quattro ask"], fr: ["z quatre ask"], de: ["zett vier ask"],
  nl: ["zet vier ask"], eo: ["zo kvar ask"], pt: ["z quatro ask"],
  zh: ["z四ask"], hi: ["ज़ेड फोर आस्क"], ja: ["ゼットフォーアスク"], tr: ["ze dört ask"],
};

const DAY = 86_400_000;
const googleRoot = "https://www.googleapis.com/webmasters/v3";
const limit = 1000;

function range(days: number, lag: number, timeZone: string) {
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const end = Date.parse(today) - lag * DAY;
  const iso = (date: number) => new Date(date).toISOString().slice(0, 10);
  return { start: iso(end - (days - 1) * DAY), end: iso(end) };
}

function aggregate(label: string, rows: SeoRow[]): SeoRow {
  const result = { label, clicks: 0, impressions: 0, position: null as number | null };
  let positionWeight = 0;
  let positionedImpressions = 0;
  for (const row of rows) {
    result.clicks += row.clicks;
    result.impressions += row.impressions;
    if (row.position !== null) {
      positionWeight += row.position * row.impressions;
      positionedImpressions += row.impressions;
    }
  }
  if (positionedImpressions) result.position = positionWeight / positionedImpressions;
  return result;
}

function normalize(query: string) {
  return query.toLowerCase().normalize("NFKC").replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
}

function queryGroups(rows: SeoRow[], locale: ReportFilters["locale"]) {
  const terms = locale ? targets[locale] : Object.values(targets).flat();
  const brands = Object.values(brandVariants).flat();
  const nonBrand = rows.filter(({ label }) => {
    const query = normalize(label);
    return !/(?:^| )(?:z4sk|z4ask|zask|z ?4 ?(?:a ?)?s ?k)(?: |$)/u.test(query)
      && !brands.some((variant) => ` ${query} `.includes(` ${normalize(variant)} `));
  });
  return {
    nonBrand: nonBrand.length ? aggregate("Sin marca", nonBrand) : undefined,
    targets: nonBrand.filter(({ label }) => terms.some((term) => normalize(label).includes(normalize(term)))).slice(0, 25),
    targetTerms: terms,
  };
}

function missingSettings(names: string[]) {
  return names.filter((name) => !process.env[name]);
}

async function providerJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { ...init, redirect: "error", cache: "no-store", signal: AbortSignal.timeout(7000) });
  if (!response.ok) throw new Error(`Provider HTTP ${response.status}`);
  return response.json() as Promise<T>;
}

type GoogleRow = { keys?: string[]; clicks: number; impressions: number; position: number };
type GoogleFilter = { dimension: string; operator: "equals" | "includingRegex"; expression: string };

export async function googleReport(filters: ReportFilters): Promise<SearchReport> {
  const window = range(filters.days, 3, "America/Los_Angeles");
  const notes = [
    "Google muestra fechas del Pacífico. Se excluyen los últimos tres días para reducir datos provisionales. La fecha más reciente con datos se indica por separado.",
    "Las consultas anonimizadas y las filas que Google omite quedan fuera de las tablas. El informe sin marca se calcula sobre un máximo de 1.000 consultas visibles y no equivale al total del sitio.",
  ];
  const { GOOGLE_SEO_CLIENT_ID: client, GOOGLE_SEO_CLIENT_SECRET: secret, GOOGLE_SEO_REFRESH_TOKEN: refresh, GOOGLE_SEO_PROPERTY: property } = process.env;
  if (!client || !secret || !refresh || !property) return { state: "unconfigured", ...window, missing: missingSettings(["GOOGLE_SEO_PROPERTY", "GOOGLE_SEO_CLIENT_ID", "GOOGLE_SEO_CLIENT_SECRET", "GOOGLE_SEO_REFRESH_TOKEN"]), notes };
  try {
    const tokens = await providerJson<{ access_token: string }>("https://oauth2.googleapis.com/token", {
      method: "POST",
      body: new URLSearchParams({ client_id: client, client_secret: secret, refresh_token: refresh, grant_type: "refresh_token" }),
    });
    const headers = { authorization: `Bearer ${tokens.access_token}`, "content-type": "application/json" };
    const endpoint = `${googleRoot}/sites/${encodeURIComponent(property)}`;
    const pageFilter: GoogleFilter[] = [];
    if (filters.locale) {
      const urls = publicPaths.filter((path) => availableLocales(path).includes(filters.locale as PublicLocale))
        .map((path) => new URL(localizedPath(path, filters.locale), site.url).href.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
      pageFilter.push({ dimension: "page", operator: "includingRegex", expression: `^(?:${urls.join("|")})$` });
    }
    const reportFilters: GoogleFilter[] = [...pageFilter];
    if (filters.country) reportFilters.push({ dimension: "country", operator: "equals", expression: filters.country });
    async function query(dimensions: string[], filterList = reportFilters, rowLimit = limit) {
      const result = await providerJson<{ rows?: GoogleRow[] }>(`${endpoint}/searchAnalytics/query`, {
        method: "POST", headers,
        body: JSON.stringify({ startDate: window.start, endDate: window.end, type: "web", dataState: "final", dimensions, rowLimit, dimensionFilterGroups: [{ filters: filterList }] }),
      });
      return (result.rows ?? []).map(({ keys, clicks, impressions, position }) => ({ label: keys?.[0] ?? "", clicks, impressions, position }));
    }
    const [total, daily, queries, pages, countries, verification, sitemaps] = await Promise.all([
      query([], reportFilters, 1), query(["date"]), query(["query"]), query(["page"]), query(["country"], pageFilter, 250),
      providerJson<{ permissionLevel: string }>(endpoint, { headers }).catch(() => undefined),
      providerJson<{ sitemap?: { path: string; isPending?: boolean; errors?: string }[] }>(`${endpoint}/sitemaps`, { headers }).catch(() => undefined),
    ]);
    daily.sort((a, b) => a.label.localeCompare(b.label));
    return {
      state: "ready", ...window, updatedAt: new Date().toISOString(), latestDay: daily.at(-1)?.label,
      totals: total[0], daily, queries: queries.slice(0, 25), pages: pages.slice(0, 25),
      ...queryGroups(queries, filters.locale), countries: countries.map(({ label }) => label).sort(),
      property: verification ? verification.permissionLevel !== "siteUnverifiedUser" : undefined,
      sitemap: sitemaps ? Boolean(sitemaps.sitemap?.some((entry) => entry.path === `${site.url}/sitemap.xml` && !entry.isPending && Number(entry.errors || 0) === 0)) : undefined,
      notes,
    };
  } catch {
    return { state: "error", ...window, notes: [...notes, "Google no respondió o rechazó las credenciales o la propiedad configurada."] };
  }
}

type BingRow = { Query?: string; Date: string; Clicks: number; Impressions: number; AvgImpressionPosition?: number };

function bingDate(value: string) {
  const milliseconds = /^\/Date\((-?\d+)([+-]\d{4})?\)\/$/.exec(value);
  if (!milliseconds) return /^\d{4}-\d{2}-\d{2}/.test(value) ? value.slice(0, 10) : "";
  const offset = milliseconds[2] ?? "+0000";
  const minutes = (Number(offset.slice(1, 3)) * 60 + Number(offset.slice(3))) * (offset.startsWith("-") ? -1 : 1);
  const date = new Date(Number(milliseconds[1]) + minutes * 60_000);
  return Number.isFinite(date.valueOf()) ? date.toISOString().slice(0, 10) : "";
}

function rollup(rows: SeoRow[]) {
  const groups = new Map<string, SeoRow[]>();
  for (const row of rows) {
    const group = groups.get(row.label) ?? [];
    group.push(row);
    groups.set(row.label, group);
  }
  return Array.from(groups, ([label, group]) => aggregate(label, group))
    .sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions);
}

export async function bingReport(filters: ReportFilters): Promise<SearchReport> {
  const window = range(filters.days, 1, "UTC");
  const notes = [
    "La serie diaria es global y Bing puede incluir otras superficies, como Chat o Noticias. Consultas y páginas son filas limitadas por Bing, que las agrega semanalmente.",
    "Los periodos seleccionan por fecha reportada. Una fila semanal puede incluir días fuera del periodo y el intervalo disponible puede ser menor.",
    "La API no permite aplicar país a estas series ni relacionar el idioma de la página con las consultas. El selector de idioma solo filtra las URLs del listado de páginas.",
  ];
  const { BING_SEO_API_KEY: key, BING_SEO_SITE: property } = process.env;
  if (!key || !property) return { state: "unconfigured", ...window, missing: missingSettings(["BING_SEO_SITE", "BING_SEO_API_KEY"]), notes };
  try {
    async function read<T>(operation: string) {
      const url = new URL(`https://ssl.bing.com/webmaster/api.svc/json/${operation}`);
      url.search = new URLSearchParams({ siteUrl: property!, apikey: key! }).toString();
      const body = await providerJson<{ d: T[] }>(url.href);
      if (!Array.isArray(body.d)) throw new Error("Missing Bing rows");
      return body.d;
    }
    const [traffic, rawQueries, rawPages, sites, feeds] = await Promise.all([
      read<BingRow>("GetRankAndTrafficStats"), read<BingRow>("GetQueryStats"), read<BingRow>("GetPageStats"),
      read<{ Url: string; IsVerified: boolean }>("GetUserSites").catch(() => undefined),
      read<{ Url: string; Status: string }>("GetFeeds").catch(() => undefined),
    ]);
    function select(rows: BingRow[], useDate = false) {
      return rows.flatMap((row) => {
        const day = bingDate(row.Date);
        const label = useDate ? day : row.Query;
        if (!label || day < window.start || day > window.end) return [];
        return [{ label, clicks: row.Clicks, impressions: row.Impressions, position: row.AvgImpressionPosition || null }];
      });
    }
    const daily = rollup(select(traffic, true)).sort((a, b) => a.label.localeCompare(b.label));
    const queries = rollup(select(rawQueries));
    const pages = rollup(select(rawPages)).filter(({ label }) => {
      if (!filters.locale) return true;
      try {
        const url = new URL(label);
        return url.origin === site.url && matchPublicPath(url.pathname)?.locale === filters.locale;
      } catch {
        return false;
      }
    });
    return {
      state: "ready", ...window, updatedAt: new Date().toISOString(), latestDay: daily.at(-1)?.label,
      totals: daily.length ? aggregate("Total", daily) : undefined, daily,
      queries: queries.slice(0, 25), pages: pages.slice(0, 25), ...queryGroups(queries, ""),
      property: sites?.some((entry) => entry.Url.replace(/\/$/, "") === property.replace(/\/$/, "") && entry.IsVerified),
      sitemap: feeds?.some((entry) => entry.Url === `${site.url}/sitemap.xml` && entry.Status?.toLowerCase() === "success"),
      notes,
    };
  } catch {
    return { state: "error", ...window, notes: [...notes, "Bing no respondió o rechazó las credenciales o la propiedad configurada."] };
  }
}
