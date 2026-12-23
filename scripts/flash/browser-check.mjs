#!/usr/bin/env node
/**
 * Comprobación en navegador real (Chromium y Firefox headless, vía Playwright) de que el saneador
 * nunca deja pasar un SVG que ejecute script.  Uso manual (no corre en CI; Playwright no es dependencia del repo):
 *
 *   PLAYWRIGHT_MODULE=/ruta/a/node_modules/playwright node scripts/flash/browser-check.mjs [--out carpeta]
 *
 * Cada carga maliciosa (fixtures/payloads.mjs) pinta un atributo data-pwn en el documento si su script corre.
 *  1. CONTROL: el SVG crudo abierto directamente (como en /flash/img/<id>.svg) → hay cargas que SÍ ejecutan
 *     (si ninguna ejecuta, el arnés no sirve y el script falla).
 *  2. SANEADO: lo que devuelve sanitizeSvg para cada carga se abre igual → debe ser siempre «sin ejecución»
 *     (hoy el saneador las rechaza: no hay salida que abrir; si alguna se aceptara, se abre y se mide).
 *  3. Los SVG buenos (benignos + los de public/flash/img) se abren y deben renderizar sin ejecutar nada.
 */
import http from "node:http";
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { sanitizeSvg } from "./lib.mjs";
import { malicious, benign } from "./fixtures/payloads.mjs";

const modPath = process.env.PLAYWRIGHT_MODULE || "playwright";
let pw;
try { pw = await import(modPath); pw = pw.default ?? pw; } catch { console.log("Playwright no disponible (" + modPath + "); se omite la comprobación en navegador."); process.exit(0); }
const outIdx = process.argv.indexOf("--out");
const OUT = outIdx > 0 ? process.argv[outIdx + 1] : null;
if (OUT) mkdirSync(OUT, { recursive: true });

const docs = new Map();
const srv = http.createServer((req, res) => {
  const body = docs.get(decodeURIComponent(req.url.slice(1)));
  if (body === undefined) { res.statusCode = 404; return res.end(); }
  res.setHeader("content-type", "image/svg+xml");
  res.end(body);
});
await new Promise((r) => srv.listen(0, "127.0.0.1", r));
const base = "http://127.0.0.1:" + srv.address().port + "/";

const IMG = new URL("../../public/flash/img/", import.meta.url);
const good = readdirSync(IMG).filter((f) => f.endsWith(".svg"));
const lines = [];
const log = (s) => { lines.push(s); console.log(s); };
let failed = false;

for (const type of [pw.chromium, pw.firefox]) {
  let browser;
  try { browser = await type.launch({ headless: true }); } catch (e) { log("[" + type.name() + "] no se pudo lanzar: " + String(e.message).split("\n")[0]); continue; }
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  page.on("dialog", (d) => d.dismiss().catch(() => {}));
  async function runs(key, svg) {
    docs.set(key, svg);
    try { await page.goto(base + encodeURIComponent(key), { waitUntil: "load", timeout: 8000 }); } catch {}
    await page.waitForTimeout(60);
    return page.evaluate(() => document.documentElement.getAttribute("data-pwn") === "1" || document.querySelector("[data-pwn]") !== null).catch(() => false);
  }
  let controlsFired = 0, sanitizedRan = 0, accepted = 0, n = 0;
  for (const [name, svg] of Object.entries(malicious)) {
    n++;
    const ctl = await runs("ctl-" + n, svg);
    if (ctl) controlsFired++;
    const r = sanitizeSvg(svg);
    let after = "rechazado (sin salida)";
    if (!r.problem) { accepted++; const ran = await runs("san-" + n, r.svg); after = ran ? "EJECUTA" : "no ejecuta"; if (ran) { sanitizedRan++; failed = true; } }
    log("[" + type.name() + "] " + (ctl ? "CONTROL ejecuta   " : "control no ejecuta") + " | saneado: " + after + " | " + name);
  }
  if (controlsFired < 3) { failed = true; log("[" + type.name() + "] ARNÉS INVÁLIDO: solo " + controlsFired + " controles ejecutaron."); }
  let goodRan = 0, goodN = 0;
  for (const svg of Object.values(benign)) {
    const r = sanitizeSvg(svg); goodN++;
    if (await runs("b-" + goodN, r.svg)) { goodRan++; failed = true; }
  }
  for (const f of good) {
    goodN++;
    if (await runs("g-" + f, readFileSync(new URL(f, IMG), "utf8"))) { goodRan++; failed = true; }
  }
  log("[" + type.name() + "] RESUMEN: cargas=" + n + " controles que ejecutan=" + controlsFired + " aceptadas por el saneador=" + accepted + " saneadas que ejecutan=" + sanitizedRan + " | SVG buenos abiertos=" + goodN + " que ejecutan=" + goodRan);
  await browser.close();
}
srv.close();
if (OUT) writeFileSync(OUT + "/browser-check.log", lines.join("\n") + "\n");
process.exit(failed ? 1 : 0);
