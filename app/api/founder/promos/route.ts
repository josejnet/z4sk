import { NextResponse } from "next/server";
import { ensureSchema, getDatabase, randomToken } from "../../../../db/runtime";
import { authorizeFounder } from "../../../lib/founder-auth";
import { makePublicPromoQr } from "../../../lib/public-promo-qr";

const THEMES = new Set(["original", "nightlife", "creator", "ocean", "solar", "aurora", "copper"]);
const pageSize = 25;

function clean(value: unknown, maximum: number, fallback = "") {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, maximum) : fallback;
}

function normalizeTheme(value: unknown) {
  const theme = clean(value, 24, "original");
  return THEMES.has(theme) ? theme : "original";
}

function normalizeLocale(value: unknown) {
  const locale = clean(value, 12, "en");
  return /^[a-z]{2,3}(?:-[A-Z]{2})?$/.test(locale) ? locale : "en";
}

export async function GET(request: Request) {
  try {
    await ensureSchema();
    const denied = await authorizeFounder(request, "founder-public-messages");
    if (denied) return denied;
    const database = getDatabase();
    const query = new URL(request.url).searchParams;
    const archived = query.get("archived") === "1";
    const page = Number(query.get("page") ?? 1);
    if (!Number.isSafeInteger(page) || page < 1 || page > Math.floor(Number.MAX_SAFE_INTEGER / pageSize)) {
      return NextResponse.json({ error: "Página no válida." }, { status: 400 });
    }
    const rows = await database.prepare(`SELECT id, title, message, locale, theme, questions_json, active, created_at, updated_at, archived_at, qr_url, qr_png
      FROM founder_public_messages WHERE (archived_at IS NOT NULL) = ? ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`)
      .bind(archived, pageSize + 1, (page - 1) * pageSize).all<PromoRow>();
    const selected = rows.results.slice(0, pageSize);
    const ids = selected.map(({ id }) => id);
    if (!ids.length) return NextResponse.json({ messages: [], hasNext: false }, { headers: { "cache-control": "no-store" } });
    const responseRows = await database.prepare(`SELECT id, message_id, respondent_name, answers_json, locale, country, device, created_at FROM founder_public_message_responses WHERE message_id = ANY(?::text[]) ORDER BY created_at DESC`).bind(ids).all<PromoResponseRow>();
    const accessRows = await database.prepare(`SELECT message_id, day, locale, country, device, referrer_host, access_count, last_access_at FROM founder_public_message_access_daily WHERE message_id = ANY(?::text[]) ORDER BY day DESC, access_count DESC`).bind(ids).all<PromoAccessRow>();
    const accessByMessage = new Map<string, PromoAccessRow[]>();
    for (const access of accessRows.results) {
      const current = accessByMessage.get(access.message_id) || [];
      current.push(access);
      accessByMessage.set(access.message_id, current);
    }
    const responsesByMessage = new Map<string, PromoResponseRow[]>();
    for (const response of responseRows.results) responsesByMessage.set(response.message_id, [...(responsesByMessage.get(response.message_id) || []), response]);
    const messages = await Promise.all(selected.map(async ({ questions_json, qr_url, qr_png, ...message }) => {
      let qr = qr_url && qr_png ? { url: qr_url, png: qr_png } : null;
      if (!qr) {
        const generated = await makePublicPromoQr(message.id);
        const saved = await database.prepare(`UPDATE founder_public_messages SET
          qr_url = COALESCE(qr_url, ?), qr_png = COALESCE(qr_png, ?) WHERE id = ? RETURNING qr_url, qr_png`)
          .bind(generated.url, generated.png, message.id).first<{ qr_url: string; qr_png: string }>();
        if (!saved) throw new Error("Fixed QR record is missing.");
        qr = { url: saved.qr_url, png: saved.qr_png };
      }
      return { ...message, qr, questions: parseQuestions(questions_json), access: summarizeAccess(accessByMessage.get(message.id) || []), responses: (responsesByMessage.get(message.id) || []).map((response) => ({ id: response.id, name: response.respondent_name, answers: parseQuestions(response.answers_json), locale: response.locale, country: response.country, device: response.device, createdAt: response.created_at })) };
    }));
    return NextResponse.json({ messages, hasNext: rows.results.length > pageSize }, { headers: { "cache-control": "no-store" } });
  } catch (error) {
    console.error("founder-public-messages-list", error);
    return NextResponse.json({ error: "Public messages unavailable." }, { status: 500 });
  }
}

type PromoRow = { id: string; title: string; message: string; locale: string; theme: string; questions_json: string; active: number; created_at: string; updated_at: string; archived_at: string | null; qr_url: string | null; qr_png: string | null };
type PromoResponseRow = { id: string; message_id: string; respondent_name: string; answers_json: string; locale: string; country: string; device: string; created_at: string };
type PromoAccessRow = { message_id: string; day: string; locale: string; country: string; device: string; referrer_host: string; access_count: number; last_access_at: string };
type AccessItem = { label: string; count: number };
type AccessSummary = { views: number; activeDays: number; lastAccessAt: string | null; countries: AccessItem[]; languages: AccessItem[]; devices: AccessItem[]; referrers: AccessItem[] };

function parseQuestions(value: string) {
  try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string").slice(0, 12) : []; } catch { return []; }
}

function normalizeQuestions(value: unknown) {
  const raw = Array.isArray(value) ? value : typeof value === "string" ? value.split(/\r?\n/) : [];
  return [...new Set(raw.map((item) => clean(item, 180)).filter(Boolean))].slice(0, 12);
}

function summarizeAccess(rows: PromoAccessRow[]): AccessSummary {
  const sum = (field: keyof Pick<PromoAccessRow, "country" | "locale" | "device" | "referrer_host">) => {
    const counts = new Map<string, number>();
    for (const row of rows) counts.set(row[field], (counts.get(row[field]) || 0) + Number(row.access_count || 0));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([label, count]) => ({ label, count }));
  };
  return {
    views: rows.reduce((total, row) => total + Number(row.access_count || 0), 0),
    activeDays: new Set(rows.map((row) => row.day)).size,
    lastAccessAt: rows.map((row) => row.last_access_at).sort().at(-1) || null,
    countries: sum("country"),
    languages: sum("locale"),
    devices: sum("device"),
    referrers: sum("referrer_host"),
  };
}

export async function POST(request: Request) {
  try {
    await ensureSchema();
    const denied = await authorizeFounder(request, "founder-public-messages");
    if (denied) return denied;
    const body = await request.json() as Record<string, unknown>;
    const title = clean(body.title, 80, "Z4SK");
    const message = clean(body.message, 320);
    const questions = normalizeQuestions(body.questions);
    const locale = normalizeLocale(body.locale);
    const theme = normalizeTheme(body.theme);
    const count = Math.min(50, Math.max(1, Number.isFinite(Number(body.count)) ? Math.floor(Number(body.count)) : 1));
    if (!message) return NextResponse.json({ error: "Escribe un mensaje público." }, { status: 400 });
    const now = new Date().toISOString();
    const database = getDatabase();
    const statements = await Promise.all(Array.from({ length: count }, async () => {
      const id = randomToken(9);
      const qr = await makePublicPromoQr(id);
      return database.prepare(`INSERT INTO founder_public_messages (id, title, message, locale, theme, questions_json, active, created_at, updated_at, qr_url, qr_png)
        VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?)`).bind(id, title, message, locale, theme, JSON.stringify(questions), now, now, qr.url, qr.png);
    }));
    await database.batch(statements);
    return NextResponse.json({ ok: true, created: count }, { headers: { "cache-control": "no-store" } });
  } catch (error) {
    console.error("founder-public-messages-create", error);
    return NextResponse.json({ error: "Could not create public messages." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    await ensureSchema();
    const denied = await authorizeFounder(request, "founder-public-messages");
    if (denied) return denied;
    const body = await request.json() as Record<string, unknown>;
    const id = clean(body.id, 64);
    if (!id) return NextResponse.json({ error: "Falta el identificador del QR." }, { status: 400 });
    const database = getDatabase();
    const now = new Date().toISOString();
    if (body.action === "activate" || body.action === "restore") {
      const result = body.action === "restore"
        ? await database.prepare(`UPDATE founder_public_messages SET archived_at = NULL, active = 0, updated_at = ? WHERE id = ? AND archived_at IS NOT NULL`).bind(now, id).run()
        : await database.prepare(`UPDATE founder_public_messages SET active = 1, updated_at = ? WHERE id = ? AND archived_at IS NULL`).bind(now, id).run();
      if (!result.meta.changes) return NextResponse.json({ error: "El QR no se encuentra en ese estado." }, { status: 404 });
      return NextResponse.json({ ok: true }, { headers: { "cache-control": "no-store" } });
    }
    const title = clean(body.title, 80, "Z4SK");
    const message = clean(body.message, 320);
    const questions = normalizeQuestions(body.questions);
    const locale = normalizeLocale(body.locale);
    const theme = normalizeTheme(body.theme);
    if (!message) return NextResponse.json({ error: "Escribe un mensaje público." }, { status: 400 });
    const saved = await database.prepare(`UPDATE founder_public_messages SET title = ?, message = ?, locale = ?, theme = ?, questions_json = ?, updated_at = ?
      WHERE id = ? AND archived_at IS NULL RETURNING updated_at`).bind(title, message, locale, theme, JSON.stringify(questions), now, id).first<{ updated_at: string }>();
    if (!saved) return NextResponse.json({ error: "Recupera el QR del archivo antes de editarlo." }, { status: 404 });
    return NextResponse.json({ ok: true, fields: { title, message, locale, theme, questions, updated_at: saved.updated_at } }, { headers: { "cache-control": "no-store" } });
  } catch (error) {
    console.error("founder-public-messages-update", error);
    return NextResponse.json({ error: "Could not update the public message." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    await ensureSchema();
    const denied = await authorizeFounder(request, "founder-public-messages");
    if (denied) return denied;
    const body = await request.json() as Record<string, unknown>;
    const responseId = clean(body.responseId, 64);
    if (responseId) {
      const result = await getDatabase().prepare(`DELETE FROM founder_public_message_responses WHERE id = ?`).bind(responseId).run();
      if (!result.meta.changes) return NextResponse.json({ error: "Answer not found." }, { status: 404 });
      return NextResponse.json({ ok: true, deleted: "response" }, { headers: { "cache-control": "no-store" } });
    }
    const id = clean(body.id, 64);
    if (!id) return NextResponse.json({ error: "A message ID is required." }, { status: 400 });
    const result = await getDatabase().prepare(`UPDATE founder_public_messages SET active = 0,
      archived_at = CASE WHEN ? THEN COALESCE(archived_at, ?) ELSE archived_at END, updated_at = ? WHERE id = ?`)
      .bind(body.archive === true, new Date().toISOString(), new Date().toISOString(), id).run();
    if (!result.meta.changes) return NextResponse.json({ error: "Public message not found." }, { status: 404 });
    return NextResponse.json({ ok: true }, { headers: { "cache-control": "no-store" } });
  } catch (error) {
    console.error("founder-public-messages-disable", error);
    return NextResponse.json({ error: "Could not disable the public message." }, { status: 500 });
  }
}
