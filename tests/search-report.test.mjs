import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

// Node strips the types. Resolve the project's extensionless TypeScript imports
// the same way Next.js does, without installing a second test runtime.
const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL?.endsWith(".ts") && specifier.startsWith(".") && !/\.[a-z]+$/i.test(specifier)) {
      return next(`${specifier}.ts`, context);
    }
    return next(specifier, context);
  },
});
const { googleReport, bingReport } = await import("../app/lib/search-report.ts");
hooks.deregister();

test("Google requests final Search Console data by language and country and classifies visible queries", async (t) => {
  const requests = [];
  t.mock.method(globalThis, "fetch", async (input, init) => {
    const url = new URL(input);
    if (url.hostname === "oauth2.googleapis.com") {
      assert.equal(init.body.get("grant_type"), "refresh_token");
      return Response.json({ access_token: "mock-access" });
    }
    assert.equal(url.hostname, "www.googleapis.com");
    assert.equal(init.headers.authorization, "Bearer mock-access");
    if (url.pathname.endsWith("/sitemaps")) return Response.json({ sitemap: [{ path: "https://z4sk.xyz/sitemap.xml", errors: "0" }] });
    if (!url.pathname.endsWith("/query")) return Response.json({ permissionLevel: "siteRestrictedUser" });
    const body = JSON.parse(init.body);
    const [dimension] = body.dimensions;
    requests.push(body);
    const row = (label, clicks = 3, impressions = 30, position = 6) => ({ keys: [label], clicks, impressions, position });
    const rows = dimension === "query" ? [row("z4ask cuestionario", 6), row("cuestionario privado para whatsapp"), row("otro juego", 1, 10, 4)]
      : dimension === "country" ? [row("esp")] : dimension === "date" ? [row(body.endDate)] : [row("https://z4sk.xyz/es")];
    return Response.json({ rows });
  });
  const report = await googleReport({ days: 28, locale: "es", country: "esp" });
  assert.equal(report.state, "ready");
  assert.equal(report.property, true);
  assert.equal(report.sitemap, true);
  assert.equal(report.nonBrand.clicks, 4);
  assert.equal(report.nonBrand.position, 5.5);
  assert.deepEqual(report.targets.map(({ label }) => label), ["cuestionario privado para whatsapp"]);
  assert.deepEqual(report.countries, ["esp"]);
  assert.equal((Date.parse(report.end) - Date.parse(report.start)) / 86400000, 27);
  for (const body of requests) {
    assert.equal(body.dataState, "final");
    const filters = body.dimensionFilterGroups[0].filters;
    assert.equal(filters.some(({ dimension }) => dimension === "country"), body.dimensions[0] !== "country");
    const match = new RegExp(filters.find(({ dimension }) => dimension === "page").expression);
    assert.ok(match.test("https://z4sk.xyz/es/privacy"));
    assert.ok(!match.test("https://z4sk.xyz/fr/privacy"));
  }
});

test("Bing uses JSON, keeps global totals distinct and filters canonical page rows by language", async (t) => {
  const day = new Date(Date.now() - 3 * 86400000).toISOString().slice(0, 10);
  const row = (label, clicks = 3) => ({ Query: label, Date: `/Date(${Date.parse(day)}+0000)/`, Clicks: clicks, Impressions: 40, AvgImpressionPosition: 8 });
  t.mock.method(globalThis, "fetch", async (input) => {
    const url = new URL(input);
    assert.equal(url.origin, "https://ssl.bing.com");
    assert.equal(url.searchParams.get("siteUrl"), "https://z4sk.xyz/");
    assert.match(url.pathname, /\/json\//);
    const rows = {
      GetUserSites: [{ Url: "https://z4sk.xyz", IsVerified: true }],
      GetFeeds: [{ Url: "https://z4sk.xyz/sitemap.xml", Status: "Success" }],
      GetRankAndTrafficStats: [row(undefined, 20)],
      GetQueryStats: [row("zeta cuatro ask"), row("cuestionario privado")],
      GetPageStats: [row("https://z4sk.xyz/es"), row("https://z4sk.xyz/"), row("https://example.net/es")],
    };
    return Response.json({ d: rows[url.pathname.split("/").at(-1)] });
  });
  const report = await bingReport({ days: 7, locale: "es", country: "esp" });
  assert.equal(report.state, "ready");
  assert.equal(report.totals.clicks, 20);
  assert.equal(report.latestDay, day);
  assert.equal(report.nonBrand.clicks, 3);
  assert.deepEqual(report.pages.map(({ label }) => label), ["https://z4sk.xyz/es"]);
  assert.equal(report.sitemap, true);
});

test("names the missing Google settings without exposing configured values", async () => {
  const { GOOGLE_SEO_CLIENT_ID, GOOGLE_SEO_REFRESH_TOKEN } = process.env;
  delete process.env.GOOGLE_SEO_CLIENT_ID;
  delete process.env.GOOGLE_SEO_REFRESH_TOKEN;
  try {
    const report = await googleReport({ days: 28, locale: "", country: "" });
    assert.equal(report.state, "unconfigured");
    assert.deepEqual(report.missing, ["GOOGLE_SEO_CLIENT_ID", "GOOGLE_SEO_REFRESH_TOKEN"]);
    assert.doesNotMatch(JSON.stringify(report), /mock-/);
  } finally {
    Object.assign(process.env, { GOOGLE_SEO_CLIENT_ID, GOOGLE_SEO_REFRESH_TOKEN });
  }
});

test.before(() => {
  // These values are synthetic. Each test above replaces fetch before use.
  Object.assign(process.env, {
    GOOGLE_SEO_CLIENT_ID: "mock-client",
    GOOGLE_SEO_CLIENT_SECRET: "mock-secret",
    GOOGLE_SEO_REFRESH_TOKEN: "mock-refresh",
    GOOGLE_SEO_PROPERTY: "sc-domain:z4sk.xyz",
    BING_SEO_API_KEY: "mock-bing",
    BING_SEO_SITE: "https://z4sk.xyz/",
  });
});
