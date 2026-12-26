"use client";

import { useEffect, useState } from "react";
import { LOCALES } from "../lib/i18n";
import type { ReportFilters, SearchReport, SeoReport, SeoRow } from "../lib/seo-report-types";
import "./seo.css";

const number = new Intl.NumberFormat("es", { maximumFractionDigits: 2 });
const displayNames = new Intl.DisplayNames(["es"], { type: "region" });
// Search Console uses alpha-3 codes. The API remains the source of available filters.
const countries: Record<string, string> = { esp: "ES", usa: "US", gbr: "GB", mex: "MX", fra: "FR", ita: "IT", deu: "DE", can: "CA", bra: "BR", prt: "PT", ind: "IN", chn: "CN", jpn: "JP", tur: "TR", nld: "NL", arg: "AR", col: "CO", chl: "CL", per: "PE" };
const fmt = (value: number | null | undefined) => value == null ? "—" : number.format(value);
const ctr = (row: SeoRow) => row.impressions ? `${fmt(100 * row.clicks / row.impressions)} %` : "—";

function Rows({ title, label, rows }: { title: string; label: string; rows?: SeoRow[] }) {
  return <section>
    <h3>{title}</h3>
    {rows?.length ? <div className="seo-table"><table>
      <thead><tr><th scope="col">{label}</th><th scope="col">Impresiones</th><th scope="col">Clics</th><th scope="col">CTR</th><th scope="col">Posición media</th></tr></thead>
      <tbody>{rows.map((row) => <tr key={row.label}><th scope="row">{row.label}</th><td>{fmt(row.impressions)}</td><td>{fmt(row.clicks)}</td><td>{ctr(row)}</td><td>{fmt(row.position)}</td></tr>)}</tbody>
    </table></div> : <p>Sin datos suficientes para esta vista.</p>}
  </section>;
}

function Provider({ name, report }: { name: string; report: SearchReport }) {
  return <section className="seo-provider">
    <h2>{name}</h2>
    <p>{report.start} a {report.end}</p>
    {report.state === "unconfigured" && <p role="status">Conexión pendiente de configuración. Faltan en el servidor: {report.missing?.join(", ")}.</p>}
    {report.state === "error" && <p>Datos no disponibles. Revisa la propiedad, los permisos y las credenciales.</p>}
    {report.state === "ready" && <>
      <p>Consultado el {new Date(report.updatedAt!).toLocaleString("es-ES")}. Último día con datos {report.latestDay ?? "sin datos"}.</p>
      <p>Propiedad {report.property === undefined ? "sin comprobar" : report.property ? "verificada" : "pendiente"} · Sitemap {report.sitemap === undefined ? "sin comprobar" : report.sitemap ? "detectado" : "pendiente"}.</p>
      <Rows title="Resumen" label="Periodo" rows={report.totals ? [{ ...report.totals, label: "Total del periodo" }] : []} />
      <Rows title="Evolución diaria" label="Día" rows={report.daily} />
      <Rows title="Consultas principales" label="Consulta" rows={report.queries} />
      <Rows title="Páginas principales" label="URL" rows={report.pages} />
      <Rows title="Consultas visibles sin marca" label="Segmento" rows={report.nonBrand ? [report.nonBrand] : []} />
      <Rows title="Consultas objetivo sin marca" label="Consulta" rows={report.targets} />
      {!!report.targetTerms?.length && <details><summary>Ver términos objetivo</summary><p>{report.targetTerms.join(" · ")}</p></details>}
    </>}
    <ul className="seo-notes">{report.notes.map((note) => <li key={note}>{note}</li>)}</ul>
  </section>;
}

const initialFilters: ReportFilters = { days: 28, locale: "", country: "" };

async function fetchReport(filters: ReportFilters, founderKey: string, signal?: AbortSignal) {
  const params = new URLSearchParams({ days: String(filters.days), locale: filters.locale, country: filters.country });
  const response = await fetch(`/api/founder/seo?${params}`, { cache: "no-store", signal, headers: { authorization: `Bearer ${founderKey}` } });
  if (!response.ok) throw new Error("No se pudo consultar el informe SEO.");
  return await response.json() as SeoReport;
}

export function SeoPanel({ founderKey }: { founderKey: string }) {
  const [filters, setFilters] = useState<ReportFilters>(initialFilters);
  const [data, setData] = useState<SeoReport>();
  const [submitted, setSubmitted] = useState<ReportFilters>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    fetchReport(initialFilters, founderKey, controller.signal).then((report) => {
      setData(report);
      setSubmitted(initialFilters);
      setLoading(false);
    }).catch((error) => {
      if (controller.signal.aborted) return;
      setError(error instanceof Error ? error.message : "Informe no disponible.");
      setLoading(false);
    });
    return () => controller.abort();
  }, [founderKey]);

  async function load() {
    setLoading(true);
    setError("");
    try {
      setData(await fetchReport(filters, founderKey));
      setSubmitted(filters);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Informe no disponible.");
    } finally {
      setLoading(false);
    }
  }

  const countryOptions = Array.from(new Set([...(data?.google.countries ?? []), ...(filters.country ? [filters.country] : [])]));
  return <section className="seo-panel" aria-label="Rendimiento de búsqueda orgánica">
    <h2>Rendimiento de búsqueda orgánica</h2>
    <p>Los clics de búsqueda se consultan en cada buscador. Las visitas, los cuestionarios creados y las respuestas se muestran en el resumen de actividad del producto.</p>
    <form className="seo-filters" onSubmit={(event) => { event.preventDefault(); void load(); }}>
      <label>Periodo<select value={filters.days} onChange={(event) => setFilters({ ...filters, days: Number(event.target.value) as ReportFilters["days"] })}>
        <option value="7">7 días</option><option value="28">28 días</option><option value="90">90 días</option>
      </select></label>
      <label>Idioma de la página<select value={filters.locale} onChange={(event) => setFilters({ ...filters, locale: event.target.value as ReportFilters["locale"] })}>
        <option value="">Todos</option>{LOCALES.filter(({ id }) => id !== "machine").map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
      </select></label>
      <label>País del visitante (Google)<select value={filters.country} onChange={(event) => setFilters({ ...filters, country: event.target.value })}>
        <option value="">Todos</option>{countryOptions.map((code) => <option key={code} value={code}>{countries[code] ? displayNames.of(countries[code]) : code.toUpperCase()}</option>)}
      </select></label>
      <button disabled={loading} type="submit">{loading ? "Consultando…" : "Consultar"}</button>
    </form>
    {error && <p role="alert">{error}</p>}
    {data && submitted && <>
      <p>Informe consultado para {submitted.days} días · Idioma {submitted.locale || "todos"} · País de Google {submitted.country.toUpperCase() || "todos"}.</p>
      <Provider name="Google Search Console" report={data.google} />
      <Provider name="Bing Webmaster Tools" report={data.bing} />
    </>}
  </section>;
}
