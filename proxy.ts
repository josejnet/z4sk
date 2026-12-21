import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { contentSecurityPolicy, reportingEndpoints, trustedTypesReportOnlyPolicy } from "./app/lib/security-headers";
import { availableLocales, localizedPath, matchPublicPath } from "./app/lib/public-routes";
import { site } from "./app/lib/site";

export function proxy(request: NextRequest) {
  const original = request.nextUrl;
  const page = matchPublicPath(original.pathname);
  const target = original.clone();
  const host = request.headers.get("host")?.toLowerCase().split(":")[0] ?? original.hostname;
  const isAlias = ["www.z4sk.xyz", "z4sk.vercel.app", "z4sk-josejcoy-9481s-projects.vercel.app"].includes(host)
    || (process.env.VERCEL_ENV === "production" && host === process.env.VERCEL_URL);
  const requestedLocale = original.searchParams.get("lang");
  if (page && requestedLocale && availableLocales(page.path).some((item) => item === requestedLocale)) {
    target.pathname = localizedPath(page.path, requestedLocale);
    target.searchParams.delete("lang");
  } else if (page && original.pathname.startsWith("/en")) {
    target.pathname = page.path;
  }
  if (isAlias) {
    const canonical = new URL(site.url);
    canonical.pathname = target.pathname;
    canonical.search = target.search;
    return NextResponse.redirect(canonical, 308);
  }
  if (target.href !== original.href) return NextResponse.redirect(target, 308);

  const indexKey = process.env.INDEXNOW_KEY?.trim() ?? "";
  if (process.env.VERCEL_ENV === "production" && /^[a-zA-Z0-9-]{8,128}$/.test(indexKey) && original.pathname === `/${indexKey}.txt`) {
    return new NextResponse(indexKey, { headers: { "content-type": "text/plain; charset=utf-8", "x-robots-tag": "noindex" } });
  }

  const nonce = randomBytes(16).toString("base64");
  const csp = contentSecurityPolicy(nonce, process.env.NODE_ENV !== "production");
  const requestHeaders = new Headers(request.headers);
  requestHeaders.delete("x-z4sk-public-path");
  requestHeaders.delete("x-z4sk-public-locale");
  if (page) {
    requestHeaders.set("x-z4sk-public-path", page.path);
    const machineView = requestedLocale === "machine" && page.path !== "/audit" && !page.path.startsWith("/guides");
    requestHeaders.set("x-z4sk-public-locale", machineView ? "machine" : page.locale);
  }
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  if (page) target.pathname = page.path;
  const response = page && target.pathname !== original.pathname
    ? NextResponse.rewrite(target, { request: { headers: requestHeaders } })
    : NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  response.headers.set("Content-Security-Policy-Report-Only", trustedTypesReportOnlyPolicy());
  response.headers.set("Reporting-Endpoints", reportingEndpoints(request.nextUrl.origin));
  if (process.env.VERCEL_ENV === "preview" || requestedLocale === "machine" || /^\/(?:founder|g|p|cancel|promo)(?:\/|$)/.test(original.pathname)) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return response;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js).*)"],
};
