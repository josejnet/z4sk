import { NextResponse } from "next/server";
import { indexNowKey, scanPublicContent, submitQueuedUrls } from "../../../lib/indexnow";

const headers = { "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" };
export const maxDuration = 60;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers });
  }
  const key = indexNowKey();
  if (!key) return NextResponse.json({ state: "disabled" }, { headers });
  try {
    const scan = await scanPublicContent();
    const submission = await submitQueuedUrls(key);
    console.info("indexnow", { ...scan, ...submission });
    return NextResponse.json({ ...scan, ...submission }, { headers });
  } catch {
    console.error("indexnow: queue unavailable");
    return NextResponse.json({ error: "IndexNow queue unavailable" }, { status: 503, headers });
  }
}
