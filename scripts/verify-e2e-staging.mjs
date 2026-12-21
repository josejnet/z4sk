import { spawn, spawnSync } from "node:child_process";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { neon } from "@neondatabase/serverless";
import { runMigrations } from "./migrations.mjs";

if (!process.env.Z4SK_STAGING_DATABASE_URL) {
  for (const file of [".env.staging.local", ".env.local"]) {
    try {
      process.loadEnvFile(file);
    } catch (error) {
      if (error?.code !== "ENOENT") throw error;
    }
    if (process.env.Z4SK_STAGING_DATABASE_URL || process.env.DATABASE_URL) break;
  }
}

const stagingDatabase = "z4sk_staging_e2e";
const stagingUrlValue = process.env.Z4SK_STAGING_DATABASE_URL || process.env.DATABASE_URL;
if (!stagingUrlValue) throw new Error("Z4SK_STAGING_DATABASE_URL or a staging-only DATABASE_URL is required.");
const stagingUrl = new URL(stagingUrlValue);
if (stagingUrl.pathname.replace(/^\//, "") !== stagingDatabase) throw new Error(`The E2E database must be named ${stagingDatabase}.`);
const stagingSql = neon(stagingUrl.toString());
const rows = await stagingSql.query("SELECT current_database() AS name");
if (rows[0]?.name !== stagingDatabase) throw new Error("The staging connection did not reach the isolated database.");
await runMigrations(stagingUrl.toString());

const port = process.env.Z4SK_STAGING_PORT || "3101";
const baseUrl = `http://127.0.0.1:${port}`;
const childEnvironment = {
  ...process.env,
  DATABASE_URL: stagingUrl.toString(),
  FOUNDER_DASHBOARD_KEY: randomBytes(32).toString("base64url"),
  RATE_LIMIT_HMAC_SECRET: process.env.RATE_LIMIT_HMAC_SECRET || randomBytes(32).toString("base64url"),
  PORT: port,
  Z4SK_VERIFY_URL: baseUrl,
};

const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", port], {
  cwd: process.cwd(),
  env: childEnvironment,
  stdio: ["ignore", "pipe", "pipe"],
  windowsHide: true,
});

let serverOutput = "";
for (const stream of [server.stdout, server.stderr]) {
  stream?.on("data", (chunk) => {
    serverOutput = `${serverOutput}${chunk}`.slice(-8_000);
  });
}

function stopServer() {
  if (!server.pid || server.exitCode !== null) return;
  if (process.platform === "win32") {
    spawnSync("taskkill", ["/pid", String(server.pid), "/t", "/f"], { stdio: "ignore", windowsHide: true });
  } else {
    server.kill("SIGTERM");
  }
}

async function waitForServer() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (server.exitCode !== null) throw new Error(`The staging server stopped before becoming ready.\n${serverOutput}`);
    try {
      const response = await fetch(baseUrl, { redirect: "manual" });
      if (response.status < 500) return;
    } catch {
      // The server is still starting.
    }
    await delay(1_000);
  }
  throw new Error(`The staging server did not become ready.\n${serverOutput}`);
}

async function verifyFixedPublicQr() {
  const title = `Fixed QR test ${randomBytes(8).toString("hex")}`;
  const message = "Fixture for reusable public QR.";
  const input = { title, message, questions: ["Which question would you pick?"], locale: "es", theme: "original" };
  async function founder(method = "GET", data, query = "") {
    const response = await fetch(`${baseUrl}/api/founder/promos${query}`, {
      method,
      headers: { authorization: `Bearer ${childEnvironment.FOUNDER_DASHBOARD_KEY}`, "content-type": "application/json" },
      body: data ? JSON.stringify(data) : undefined,
    });
    assert.equal(response.status, 200, `${method} founder promos`);
    return response.json();
  }
  try {
    await founder("POST", input);
    const created = (await founder()).messages.find((promo) => promo.title === title);
    assert.ok(created, "Fixed public QR exists");
    const { id, qr } = created;
    assert.equal(qr.url, `https://z4sk.xyz/promo/${id}`);
    assert.match(qr.png, /^data:image\/png;base64,/);
    const readPublic = () => fetch(`${baseUrl}/promo/${id}`);
    const revision = (await (await fetch(`${baseUrl}/api/promo/${id}`)).json()).revision;
    await founder("PATCH", { ...input, id, questions: [] });
    const cleared = await readPublic();
    assert.equal(cleared.status, 200);
    const html = await cleared.text();
    assert.match(html, /Fixture for reusable public QR/);
    assert.doesNotMatch(html, /class="promo-form"/);
    const outdated = await fetch(`${baseUrl}/api/promo/${id}`, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ revision, respondentName: "QR fixture", answers: ["Old answer"] }),
    });
    assert.equal(outdated.status, 409);
    const clearedRow = (await founder()).messages.find((promo) => promo.id === id);
    assert.deepEqual(clearedRow.qr, qr);
    assert.deepEqual(clearedRow.questions, []);
    await founder("DELETE", { id, archive: true });
    assert.equal((await readPublic()).status, 404);
    const archived = (await founder("GET", undefined, "?archived=1")).messages.find((promo) => promo.id === id);
    assert.deepEqual(archived.qr, qr);
    await founder("PATCH", { id, action: "restore" });
    assert.equal((await readPublic()).status, 404);
    await founder("PATCH", { ...input, id, questions: ["A new question?"] });
    await founder("PATCH", { id, action: "activate" });
    const reused = await readPublic();
    assert.equal(reused.status, 200);
    assert.match(await reused.text(), /A new question\?/);
    assert.deepEqual((await founder()).messages.find((promo) => promo.id === id).qr, qr);
    console.log("Public QR kept its exact URL and PNG after clearing questions, archiving, restoring and republishing.");
  } finally {
    await stagingSql`DELETE FROM founder_public_messages WHERE title = ${title}`;
  }
}

try {
  await waitForServer();
  await verifyFixedPublicQr();
  const verifier = spawn(process.execPath, ["scripts/verify-e2ee.mjs"], {
    cwd: process.cwd(),
    env: childEnvironment,
    stdio: "inherit",
    windowsHide: true,
  });
  const exitCode = await new Promise((resolve, reject) => {
    verifier.once("error", reject);
    verifier.once("exit", (code) => resolve(code ?? 1));
  });
  if (exitCode !== 0) throw new Error(`The staging E2E verifier exited with code ${exitCode}.\n${serverOutput}`);
  console.log(`Staging E2E completed successfully against ${stagingDatabase}.`);
} finally {
  stopServer();
}
