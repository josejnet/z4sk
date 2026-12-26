// Connects Google Search Console to the Founder SEO panel.
// Usage: node scripts/google-seo-connect.mjs "C:\path\to\client_secret.json"
// The file is the "Desktop app" OAuth client downloaded from Google Cloud.
// Credentials go straight to Vercel (production) and are never printed or saved here.
import { spawn } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";

const scope = "https://www.googleapis.com/auth/webmasters.readonly";
const file = process.argv[2];

function fail(message) {
  console.error(message);
  process.exit(1);
}

if (!file) fail("Indica la ruta del archivo JSON del cliente OAuth.");
const client = JSON.parse(await readFile(file, "utf8")).installed;
if (!client?.client_id || !client?.client_secret) fail("El archivo no es de un cliente OAuth de tipo «App de escritorio».");

const state = randomBytes(24).toString("base64url");
const verifier = randomBytes(48).toString("base64url");
const challenge = createHash("sha256").update(verifier).digest("base64url");

const server = createServer();
await new Promise((resolve, reject) => {
  server.once("error", reject);
  server.listen(0, "127.0.0.1", resolve);
});
const redirect = `http://127.0.0.1:${server.address().port}`;

const authorization = new URL("https://accounts.google.com/o/oauth2/v2/auth");
authorization.search = new URLSearchParams({
  client_id: client.client_id, redirect_uri: redirect, response_type: "code", scope, state,
  code_challenge: challenge, code_challenge_method: "S256", access_type: "offline", prompt: "consent",
}).toString();
console.log(`Abre esta dirección y autoriza la cuenta que ve z4sk.xyz en Search Console:\n\n${authorization.href}\n`);

const code = await new Promise((resolve) => {
  const timer = setTimeout(() => fail("Se agotó el tiempo de espera (10 minutos)."), 600_000);
  server.on("request", (request, response) => {
    const params = new URL(request.url, redirect).searchParams;
    response.setHeader("content-type", "text/plain; charset=utf-8");
    if (params.get("state") !== state || !(params.get("code") || params.get("error"))) {
      response.writeHead(400).end("Solicitud no válida.");
      return;
    }
    response.end("Listo. Vuelve a la terminal.", () => {
      clearTimeout(timer);
      server.close();
      server.closeAllConnections();
      if (params.get("error")) fail("Google no concedió el acceso.");
      resolve(params.get("code"));
    });
  });
});

const exchange = await fetch("https://oauth2.googleapis.com/token", {
  method: "POST",
  body: new URLSearchParams({
    client_id: client.client_id, client_secret: client.client_secret, code,
    code_verifier: verifier, grant_type: "authorization_code", redirect_uri: redirect,
  }),
});
if (!exchange.ok) fail(`Google rechazó el intercambio del código (HTTP ${exchange.status}).`);
const tokens = await exchange.json();
if (!tokens.refresh_token) fail("Google no devolvió un refresh token. Vuelve a ejecutar el comando.");

const response = await fetch("https://www.googleapis.com/webmasters/v3/sites", { headers: { authorization: `Bearer ${tokens.access_token}` } });
if (!response.ok) fail(`Search Console API no respondió (HTTP ${response.status}). Comprueba que está habilitada en el proyecto de Google Cloud.`);
const properties = ((await response.json()).siteEntry ?? [])
  .filter(({ siteUrl, permissionLevel }) => permissionLevel !== "siteUnverifiedUser" && ["sc-domain:z4sk.xyz", "https://z4sk.xyz/"].includes(siteUrl))
  .map(({ siteUrl }) => siteUrl);
if (!properties.length) fail("Esta cuenta no tiene acceso a z4sk.xyz en Search Console. No se ha guardado nada.");

function save(name, value) {
  return new Promise((resolve, reject) => {
    // Only fixed names reach the shell. The value travels through stdin.
    const child = spawn(`vercel env add ${name} --environment production --sensitive --force`, { shell: true, stdio: ["pipe", "ignore", "inherit"] });
    child.once("error", reject);
    child.once("close", (status) => status === 0 ? resolve() : reject(new Error(`Vercel no guardó ${name}.`)));
    child.stdin.end(value);
  });
}

await save("GOOGLE_SEO_CLIENT_ID", client.client_id);
await save("GOOGLE_SEO_CLIENT_SECRET", client.client_secret);
await save("GOOGLE_SEO_REFRESH_TOKEN", tokens.refresh_token);
console.log(`Credenciales guardadas en Vercel. Propiedades accesibles: ${properties.join(", ")}.`);
console.log("GOOGLE_SEO_PROPERTY debe coincidir con una de ellas. Vuelve a desplegar para que el panel las use.");
