import { NextResponse } from "next/server";
import { authorizeFounder } from "../../../lib/founder-auth";
import { isPublicLocale } from "../../../lib/public-routes";
import { bingReport, googleReport } from "../../../lib/search-report";
import type { ReportFilters } from "../../../lib/seo-report-types";

const headers = { "cache-control": "private, no-store", "x-robots-tag": "noindex, nofollow" };

export async function GET(request: Request) {
  if (!request.headers.get("authorization")?.match(/^Bearer\s+\S/i)) {
    return NextResponse.json({ error: "Se necesita la clave Founder." }, { status: 401, headers });
  }
  try {
    const denied = await authorizeFounder(request, "founder-seo");
    if (denied) {
      for (const [name, value] of Object.entries(headers)) denied.headers.set(name, value);
      return denied;
    }
    const query = new URL(request.url).searchParams;
    const days = Number(query.get("days") ?? 28);
    const locale = query.get("locale") ?? "";
    const country = (query.get("country") ?? "").toLowerCase();
    if ((days !== 7 && days !== 28 && days !== 90) || (locale && !isPublicLocale(locale)) || (country && !/^[a-z]{3}$/.test(country))) {
      return NextResponse.json({ error: "Periodo, idioma o país no válido." }, { status: 400, headers });
    }
    const filters: ReportFilters = { days, locale: isPublicLocale(locale) ? locale : "", country };
    const [google, bing] = await Promise.all([googleReport(filters), bingReport(filters)]);
    return NextResponse.json({ google, bing }, { headers });
  } catch {
    return NextResponse.json({ error: "No se pudo cargar el informe SEO." }, { status: 503, headers });
  }
}
