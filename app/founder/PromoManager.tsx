"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { jsPDF } from "jspdf";

type AccessItem = { label: string; count: number };
type AccessSummary = { views: number; activeDays: number; lastAccessAt: string | null; countries: AccessItem[]; languages: AccessItem[]; devices: AccessItem[]; referrers: AccessItem[] };
type PublicResponse = { id: string; name: string; answers: string[]; locale: string; country: string; device: string; createdAt: string };
type PromoFields = { title: string; message: string; locale: string; theme: string; questions: string[]; updated_at: string };
type Promo = PromoFields & { id: string; active: number; archived_at: string | null; qr: { url: string; png: string }; access: AccessSummary; responses: PublicResponse[] };
type Props = { founderKey: string };

const themes = ["original", "nightlife", "creator", "ocean", "solar", "aurora", "copper"];
const themeNames: Record<string, string> = { original: "Original", nightlife: "Noche", creator: "Creador", ocean: "Océano", solar: "Solar", aurora: "Aurora", copper: "Cobre" };
const flyerPhrases = ["No me atrevía a decírtelo por WhatsApp.", "Te lo dejo aquí porque decirlo en persona cuesta.", "Hay una pregunta que prefiero que leas tú.", "Si te atreves, escanea.", "Esto no sabía cómo enviártelo.", "Una pregunta. Una respuesta. Sin registro.", "Lo que quiero preguntarte no cabe en un mensaje.", "Quizá esto te saque una sonrisa.", "Abre esto cuando estés a solas.", "Una pequeña señal para ti.", "No es spam. Es una pregunta.", "Te toca responder."];
const flyerColors = ["#ff5a1f", "#ff3b9d", "#7dffbf", "#52c7ff", "#ff8066", "#4fe0c0", "#e8a15d"];

export function PromoManager({ founderKey }: Props) {
  const [promos, setPromos] = useState<Promo[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [title, setTitle] = useState("Z4SK");
  const [message, setMessage] = useState("¿Te atreves a responder una pregunta que puede cambiarlo todo?");
  const [questions, setQuestions] = useState("¿Qué te atreves a responder?\n¿Qué te gustaría que ocurriera?\n¿Qué no me has contado todavía?");
  const [count, setCount] = useState(1);
  const [theme, setTheme] = useState("original");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [archived, setArchived] = useState(false);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);

  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/founder/promos?archived=${Number(archived)}&page=${page}`, { signal, cache: "no-store", headers: { authorization: `Bearer ${founderKey}` } });
      const result = await response.json() as { messages?: Promo[]; hasNext?: boolean; error?: string };
      if (!response.ok) throw new Error(result.error || "Could not load public messages.");
      setPromos(result.messages || []);
      setHasNext(Boolean(result.hasNext));
    } catch (error) { if (!signal?.aborted) setStatus(error instanceof Error ? error.message : "No se pudieron cargar los QR."); }
    finally { if (!signal?.aborted) setLoading(false); }
  }, [founderKey, archived, page]);

  useEffect(() => {
    const request = new AbortController();
    const frame = window.requestAnimationFrame(() => { void load(request.signal); });
    return () => { window.cancelAnimationFrame(frame); request.abort(); };
  }, [load]);

  async function mutate<T>(method: "POST" | "PATCH" | "DELETE", body: object) {
    setBusy(true);
    setStatus("");
    try {
      const response = await fetch("/api/founder/promos", { method, headers: { authorization: `Bearer ${founderKey}`, "content-type": "application/json" }, body: JSON.stringify(body) });
      const result = await response.json() as T & { error?: string };
      if (!response.ok) throw new Error(result.error || "No se pudo guardar el cambio.");
      return result;
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "No se pudo guardar el cambio.");
      return null;
    } finally { setBusy(false); }
  }

  async function create() {
    const result = await mutate<{ created: number }>("POST", { title, message, questions, count, theme });
    if (!result) return;
    setStatus(`Se han creado ${result.created} QR público${result.created === 1 ? "" : "s"}.`);
    setSelectedId(null);
    if (archived || page !== 1) { setArchived(false); setPage(1); }
    else await load();
  }

  async function update(id: string, fields: PromoFields) {
    const result = await mutate<{ fields: PromoFields }>("PATCH", { id, ...fields });
    if (!result) return null;
    setPromos((current) => current.map((item) => item.id === id ? { ...item, ...result.fields } : item));
    setStatus("Cambios guardados. Se conserva el mismo QR.");
    return result.fields;
  }

  async function changeState(id: string, action: "activate" | "pause" | "archive" | "restore") {
    const result = action === "activate" || action === "restore"
      ? await mutate("PATCH", { id, action })
      : await mutate("DELETE", { id, archive: action === "archive" });
    if (!result) return;
    if (action === "archive" || action === "restore") {
      setSelectedId(null);
      setPromos((current) => current.filter((promo) => promo.id !== id));
      if (page > 1 && promos.length === 1) setPage(page - 1);
      setStatus(action === "archive" ? "QR archivado. Puedes recuperarlo con el mismo enlace." : "QR recuperado. Está pausado hasta que lo actives.");
    } else {
      setPromos((current) => current.map((promo) => promo.id === id ? { ...promo, active: action === "activate" ? 1 : 0 } : promo));
      setStatus(action === "activate" ? "QR activo con el mismo enlace." : "QR pausado. Puedes volver a activarlo.");
    }
  }

  async function deleteResponse(responseId: string) {
    if (!await mutate("DELETE", { responseId })) return;
    setPromos((current) => current.map((promo) => ({ ...promo, responses: promo.responses.filter((response) => response.id !== responseId) })));
    setStatus("Respuesta eliminada.");
  }

  const selected = promos.find((promo) => promo.id === selectedId) || null;
  return <div className="promo-manager">
    <div className="promo-manager-intro"><p>Genera cuestionarios públicos reutilizables para carteles, eventos o redes. Cada QR conserva su dirección aunque edites las preguntas.</p><small>Las respuestas se leen solo aquí. Las estadísticas de acceso son agregadas y no guardan direcciones IP.</small></div>
    <div className="promo-create-grid">
      <label>Título<input value={title} maxLength={80} onChange={(event) => setTitle(event.target.value)} /></label>
      <label>Tema<select value={theme} onChange={(event) => setTheme(event.target.value)}>{themes.map((item) => <option key={item} value={item}>{themeNames[item]}</option>)}</select></label>
      <label className="promo-count">Copias<input type="number" min={1} max={50} value={count} onChange={(event) => setCount(Math.min(50, Math.max(1, Number(event.target.value) || 1)))} /></label>
      <label className="promo-message-field">Mensaje público<textarea value={message} maxLength={320} rows={3} onChange={(event) => setMessage(event.target.value)} /></label>
      <label className="promo-questions-field">Preguntas opcionales · una por línea<textarea value={questions} maxLength={2200} rows={6} onChange={(event) => setQuestions(event.target.value)} /></label>
    </div>
    <button className="ad-save" type="button" onClick={() => void create()} disabled={busy || loading || !message.trim()}>Generar serie de QR</button>
    {status && <p className="ad-status" role="status">{status}</p>}
    {selected ? <PromoDetail key={selected.id} promo={selected} busy={busy} onBack={() => setSelectedId(null)} onUpdate={update} onStateChange={changeState} onDeleteResponse={deleteResponse} /> : <div className="promo-list">
      <div className="promo-detail-actions">
        <button type="button" disabled={busy} aria-pressed={!archived} onClick={() => { setArchived(false); setPage(1); }}>Mis QR</button>
        <button type="button" disabled={busy} aria-pressed={archived} onClick={() => { setArchived(true); setPage(1); }}>Archivados</button>
      </div>
      {loading ? <p>Cargando QR públicos…</p> : promos.length ? promos.map((promo) => <PromoListRow key={promo.id} promo={promo} onOpen={() => setSelectedId(promo.id)} />) : <p>{archived ? "No hay QR archivados en esta página." : "No hay QR en esta página."}</p>}
      {(page > 1 || hasNext) && <div className="promo-detail-actions">
        <button type="button" disabled={loading || page === 1} onClick={() => setPage(page - 1)}>Anterior</button>
        <span>Página {page}</span>
        <button type="button" disabled={loading || !hasNext} onClick={() => setPage(page + 1)}>Siguiente</button>
      </div>}
    </div>}
  </div>;
}

function promoStatus(promo: Promo) {
  if (promo.archived_at) return "ARCHIVADO";
  return promo.active ? "ACTIVO" : "PAUSADO";
}

function PromoListRow({ promo, onOpen }: { promo: Promo; onOpen: () => void }) {
  return <article className={`promo-row promo-list-row ${promo.active ? "" : "is-disabled"}`}>
    <button className="promo-row-select" type="button" onClick={onOpen}>
      <div className="promo-row-qr"><Image src={promo.qr.png} alt={`QR de ${promo.title}`} width={1200} height={1200} unoptimized /></div>
      <div><span className="promo-row-id">{promoStatus(promo)} · {promo.id}</span><h3>{promo.title}</h3><p>{promo.message}</p>
        <div className="promo-row-summary"><span>{promo.questions.length} preguntas</span><span>{promo.responses.length} respuestas</span><span>{promo.access.views} escaneos</span></div>
      </div>
      <span className="promo-row-open">Abrir datos →</span>
    </button>
  </article>;
}

type DetailProps = {
  promo: Promo;
  busy: boolean;
  onBack: () => void;
  onUpdate: (id: string, fields: PromoFields) => Promise<PromoFields | null>;
  onStateChange: (id: string, action: "activate" | "pause" | "archive" | "restore") => Promise<void>;
  onDeleteResponse: (id: string) => Promise<void>;
};

function PromoDetail({ promo, busy, onBack, onUpdate, onStateChange, onDeleteResponse }: DetailProps) {
  const [title, setTitle] = useState(promo.title);
  const [message, setMessage] = useState(promo.message);
  const [theme, setTheme] = useState(promo.theme);
  const [questions, setQuestions] = useState(promo.questions.join("\n"));
  const [copyStatus, setCopyStatus] = useState("");
  const { url, png } = promo.qr;
  const archived = Boolean(promo.archived_at);

  async function save() {
    const saved = await onUpdate(promo.id, { title, message, theme, locale: promo.locale, updated_at: promo.updated_at, questions: questions.split(/\r?\n/) });
    if (saved) {
      setTitle(saved.title);
      setMessage(saved.message);
      setTheme(saved.theme);
      setQuestions(saved.questions.join("\n"));
    }
  }

  return <section className="promo-detail">
    <div className="promo-detail-top"><button type="button" disabled={busy} onClick={onBack}>← Volver a QR públicos</button><span>{promoStatus(promo)}</span></div>
    <div className="promo-detail-head">
      <div className="promo-detail-qr"><Image src={png} alt={`QR de ${promo.title}`} width={1200} height={1200} unoptimized /></div>
      <div><span className="promo-row-id">{promo.id}</span><h3>{promo.title}</h3>
        <p>Enlace fijo. Puedes cambiar el contenido o dejarlo sin preguntas.</p><code>{url}</code>
        <div className="promo-detail-actions">
          <button type="button" onClick={() => void navigator.clipboard.writeText(url).then(() => setCopyStatus("Enlace copiado."), () => setCopyStatus("Selecciona el enlace para copiarlo."))}>Copiar enlace</button>
          <a href={png} download={`z4sk-qr-${promo.id}.png`}>Descargar PNG</a>
          <button type="button" onClick={() => void downloadFlyer(promo, png).catch(() => setCopyStatus("No se pudo descargar el PDF."))}>Descargar folio PDF · 12 tarjetas</button>
          {archived ? <button type="button" disabled={busy} onClick={() => void onStateChange(promo.id, "restore")}>Recuperar QR</button> : <>
            <button type="button" disabled={busy} onClick={() => void onStateChange(promo.id, promo.active ? "pause" : "activate")}>{promo.active ? "Pausar QR" : "Activar QR"}</button>
            <button type="button" disabled={busy} onClick={() => {
              if (window.confirm("¿Quitar este QR de Mis QR? Se guardará en Archivados y podrás usarlo de nuevo.")) void onStateChange(promo.id, "archive");
            }}>Borrar de la lista</button>
          </>}
        </div>
        {copyStatus && <p role="status">{copyStatus}</p>}
      </div>
    </div>
    {!archived && <>
      <div className="promo-detail-fields">
        <label>Título<input value={title} disabled={busy} maxLength={80} onChange={(event) => setTitle(event.target.value)} /></label>
        <label>Tema<select value={theme} disabled={busy} onChange={(event) => setTheme(event.target.value)}>{themes.map((item) => <option key={item} value={item}>{themeNames[item]}</option>)}</select></label>
        <label className="promo-message-field">Mensaje público<textarea value={message} disabled={busy} maxLength={320} rows={3} onChange={(event) => setMessage(event.target.value)} /></label>
        <label className="promo-questions-field">Preguntas opcionales · una por línea<textarea value={questions} disabled={busy} maxLength={2200} rows={8} onChange={(event) => setQuestions(event.target.value)} /></label>
      </div>
      <button className="ad-save" type="button" onClick={() => void save()} disabled={busy || !message.trim()}>Guardar cambios</button>
    </>}
    <div className="promo-access" aria-label="Datos de acceso agregados">
      <div className="promo-access-kpis"><span><b>{promo.access.views}</b> escaneos</span><span><b>{promo.access.activeDays}</b> días activos</span><span><b>{promo.access.lastAccessAt ? new Date(promo.access.lastAccessAt).toLocaleString() : "—"}</b> último acceso</span></div>
      <AccessBreakdown title="Países" rows={promo.access.countries} /><AccessBreakdown title="Idiomas" rows={promo.access.languages} /><AccessBreakdown title="Dispositivos" rows={promo.access.devices} /><AccessBreakdown title="Procedencia" rows={promo.access.referrers} />
    </div>
    <div className="promo-responses promo-detail-inbox">
      <div className="promo-inbox-heading"><h3>Bandeja · {promo.responses.length}</h3><span>Respuestas recibidas para este QR</span></div>
      {promo.responses.length ? promo.responses.map((response) => <article className="promo-response" key={response.id}>
        <div className="promo-response-head"><div><b>{response.name}</b><small>{new Date(response.createdAt).toLocaleString()} · {response.locale} · {response.country}</small></div>
          <button type="button" disabled={busy} onClick={() => {
            if (window.confirm("¿Eliminar esta respuesta definitivamente?")) void onDeleteResponse(response.id);
          }}>Eliminar</button>
        </div>
        {response.answers.map((answer, index) => <p key={`${response.id}-${index}`}><b>{String(index + 1).padStart(2, "0")}</b>{answer}</p>)}
      </article>) : <small>Todavía no hay respuestas.</small>}
    </div>
  </section>;
}

async function downloadFlyer(promo: Promo, qr: string) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const logo = await loadImageData("/icon-192.png");
  doc.setFillColor(10, 10, 10); doc.rect(0, 0, 210, 297, "F");
  const margin = 8, gap = 4, columns = 3, rows = 4, cardWidth = (210 - margin * 2 - gap * (columns - 1)) / columns, cardHeight = (297 - margin * 2 - gap * (rows - 1)) / rows;
  flyerPhrases.forEach((phrase, index) => { const color = flyerColors[index % flyerColors.length]; const x = margin + (index % columns) * (cardWidth + gap); const y = margin + Math.floor(index / columns) * (cardHeight + gap); const qrSize = 20; const qrX = x + cardWidth - qrSize - 5; const qrY = y + cardHeight - qrSize - 8; doc.setFillColor(22, 22, 22); doc.setDrawColor(color); doc.setLineWidth(0.6); doc.roundedRect(x, y, cardWidth, cardHeight, 2.5, 2.5, "FD"); if (logo) doc.addImage(logo, "PNG", x + 5, y + 5, 9, 9); doc.setTextColor(color); doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.text("Z4SK", x + 17, y + 12); doc.setTextColor(248, 243, 238); doc.setFontSize(10.5); doc.text(doc.splitTextToSize(phrase, cardWidth - 10), x + 5, y + 27, { lineHeightFactor: 1.25 }); doc.setFillColor(255, 255, 255); doc.rect(qrX - 1.5, qrY - 1.5, qrSize + 3, qrSize + 3, "F"); doc.addImage(qr, "PNG", qrX, qrY, qrSize, qrSize); doc.setTextColor(color); doc.setFont("helvetica", "bold"); doc.setFontSize(6); doc.text("ESCANEA · RESPONDE", x + 5, y + cardHeight - 10); doc.setDrawColor(color); doc.setLineWidth(0.4); doc.line(x + 5, y + cardHeight - 7, x + cardWidth - qrSize - 10, y + cardHeight - 7); doc.setTextColor(248, 243, 238); doc.setFontSize(8.5); doc.text("z4sk.xyz", x + 5, y + cardHeight - 2.5); });
  doc.save(`z4sk-folios-${promo.id}-12-tarjetas.pdf`);
}

async function loadImageData(path: string) { const response = await fetch(path); if (!response.ok) return ""; const blob = await response.blob(); return await new Promise<string>((resolve) => { const reader = new FileReader(); reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : ""); reader.onerror = () => resolve(""); reader.readAsDataURL(blob); }); }

function AccessBreakdown({ title, rows }: { title: string; rows: AccessItem[] }) { return <div className="promo-access-breakdown"><strong>{title}</strong>{rows.length ? rows.map((row) => <span key={row.label}><em>{row.label}</em><b>{row.count}</b></span>) : <small>Sin datos todavía</small>}</div>; }
