import { createHash } from "node:crypto";
import { parse, type DefaultTreeAdapterTypes } from "parse5";
import { getDatabase } from "../../db/runtime";
import { availableLocales, publicPaths, publicUrl } from "./public-routes";
import { site } from "./site";

type Job = { url: string; fingerprint: string; attempts: number };
const maxAttempts = 8;

export function indexNowKey() {
  const key = process.env.INDEXNOW_KEY?.trim() ?? "";
  return process.env.VERCEL_ENV === "production" && /^[a-zA-Z0-9-]{8,128}$/.test(key) ? key : "";
}

function contentFingerprint(html: string) {
  const pieces: string[] = [];
  let hasMain = false;
  function collect(node: DefaultTreeAdapterTypes.Node, inContent = false) {
    if ("tagName" in node) {
      if (["script", "style", "noscript", "template"].includes(node.tagName)) return;
      const attribute = (name: string) => node.attrs.find((item) => item.name === name)?.value ?? "";
      if (attribute("class").split(/\s+/).includes("audit-commit")) return;
      if (node.tagName === "meta" && attribute("name") === "description") pieces.push(attribute("content"));
      if (inContent && node.tagName === "a") pieces.push(attribute("href"));
      if (inContent && node.tagName === "img") pieces.push(attribute("src"), attribute("alt"));
      if (node.tagName === "main") hasMain = true;
      inContent ||= node.tagName === "main" || node.tagName === "title";
    }
    if (inContent && "value" in node) pieces.push(node.value);
    if ("childNodes" in node) for (const child of node.childNodes) collect(child, inContent);
  }
  collect(parse(html));
  if (!hasMain) return null;
  return createHash("sha256").update(pieces.join(" ").replace(/\s+/g, " ").trim()).digest("hex");
}

async function observe(url: string) {
  const observedAt = new Date().toISOString();
  const response = await fetch(url, {
    cache: "no-store", redirect: "error", signal: AbortSignal.timeout(6000),
    headers: { "user-agent": "Z4SK content monitor", accept: "text/html" },
  });
  if (!response.ok || response.headers.get("x-robots-tag")?.includes("noindex")) return false;
  const fingerprint = contentFingerprint(await response.text());
  if (!fingerprint) return false;
  await getDatabase().prepare(`
    INSERT INTO seo_indexnow_queue (url, fingerprint, observed_at) VALUES (?, ?, ?)
    ON CONFLICT (url) DO UPDATE SET
      observed_at = EXCLUDED.observed_at,
      fingerprint = EXCLUDED.fingerprint,
      state = CASE WHEN seo_indexnow_queue.fingerprint <> EXCLUDED.fingerprint THEN 'pending' ELSE seo_indexnow_queue.state END,
      attempts = CASE WHEN seo_indexnow_queue.fingerprint <> EXCLUDED.fingerprint THEN 0 ELSE seo_indexnow_queue.attempts END,
      next_attempt_at = CASE WHEN seo_indexnow_queue.fingerprint <> EXCLUDED.fingerprint THEN NOW() ELSE seo_indexnow_queue.next_attempt_at END,
      last_http_status = CASE WHEN seo_indexnow_queue.fingerprint <> EXCLUDED.fingerprint THEN NULL ELSE seo_indexnow_queue.last_http_status END
    WHERE seo_indexnow_queue.observed_at < EXCLUDED.observed_at
  `).bind(url, fingerprint, observedAt).run();
  return true;
}

export async function scanPublicContent() {
  const urls = publicPaths.flatMap((path) => availableLocales(path).map((locale) => publicUrl(path, locale)));
  let observed = 0;
  for (let index = 0; index < urls.length; index += 12) {
    const batch = await Promise.allSettled(urls.slice(index, index + 12).map(observe));
    observed += batch.filter((result) => result.status === "fulfilled" && result.value).length;
  }
  return { observed, observationErrors: urls.length - observed };
}

export async function submitQueuedUrls(key: string) {
  const db = getDatabase();
  const lease = crypto.randomUUID();
  const jobs = await db.prepare(`
    WITH due AS (
      SELECT url FROM seo_indexnow_queue WHERE state = 'pending' AND next_attempt_at <= NOW()
      ORDER BY next_attempt_at, url LIMIT 100 FOR UPDATE SKIP LOCKED
    )
    UPDATE seo_indexnow_queue AS queue SET next_attempt_at = NOW() + INTERVAL '15 minutes', attempts = attempts + 1, lease = ?
    FROM due WHERE queue.url = due.url RETURNING queue.url, queue.fingerprint, queue.attempts
  `).bind(lease).all<Job>();
  const rows = jobs.results;
  if (!rows.length) return { submitted: 0 };
  const origin = new URL(site.url);
  let status: number | null = null;
  let retryAfter = 0;
  try {
    const response = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000),
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: origin.host, key, keyLocation: new URL(`/${key}.txt`, origin).href, urlList: rows.map(({ url }) => url) }),
    });
    status = response.status;
    const retry = response.headers.get("retry-after");
    if (retry) retryAfter = /^\d+$/.test(retry) ? Number(retry) : Math.max(0, (Date.parse(retry) - Date.now()) / 1000) || 0;
  } catch {
    // Transport failures are retried without logging credentials or provider response bodies.
  }
  const accepted = status === 200 || status === 202;
  const retryable = status === null || status === 403 || status === 429 || status >= 500;
  const statements = rows.map(({ url, fingerprint, attempts }) => {
    const state = accepted ? "sent" : retryable && attempts < maxAttempts ? "pending" : "failed";
    const delay = Math.min(7 * 86400, Math.max(retryAfter, 900 * 2 ** (attempts - 1)));
    return db.prepare(`
      UPDATE seo_indexnow_queue SET state = ?, last_result_at = NOW(), last_http_status = ?,
        next_attempt_at = NOW() + (? * INTERVAL '1 second')
      WHERE url = ? AND fingerprint = ? AND attempts = ? AND lease = ?
    `).bind(state, status, delay, url, fingerprint, attempts, lease);
  });
  await db.batch(statements);
  return { submitted: rows.length, accepted, status };
}
