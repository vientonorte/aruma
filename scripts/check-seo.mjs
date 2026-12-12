#!/usr/bin/env node
/**
 * Verifica canonical, og:url y robots sobre el export estático (out/). Rama qa.
 *
 *   build QA  → SEO_MODE=qa node scripts/check-seo.mjs
 *   build prod → node scripts/check-seo.mjs
 *
 * Reglas:
 *  - Cada index.html lleva 1 canonical absoluto a https://vientonorte.io/aruma/<ruta>/.
 *  - og:url == canonical en cada página (Hackdr, #36).
 *  - En el build de QA, ni canonical ni og:url contienen /aruma/qa/, y todas las páginas
 *    llevan noindex, nofollow.
 */
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, sep } from "node:path";

const ORIGIN = "https://vientonorte.io/aruma";
const OUT = process.env.SEO_OUT ?? "out";
const QA = process.env.SEO_MODE === "qa";
const errors = [];
const fail = (m) => errors.push(m);

function walk(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const attr = (t, name) => (t.match(new RegExp(`${name}="([^"]*)"`, "i")) ?? [])[1];

if (!existsSync(OUT)) {
  console.error(`No existe ${OUT}/. Corre npm run build antes.`);
  process.exit(2);
}

let count = 0;
for (const file of walk(OUT).filter((f) => f.endsWith("index.html"))) {
  const rel = relative(OUT, file).split(sep).slice(0, -1).join("/");
  if (rel === "404" || rel === "_not-found") continue;
  const expected = `${ORIGIN}/${rel ? `${rel}/` : ""}`;
  const html = readFileSync(file, "utf8");
  const canon = [...html.matchAll(/<link[^>]*rel="canonical"[^>]*>/gi)].map((m) => attr(m[0], "href"));
  const og = [...html.matchAll(/<meta[^>]*property="og:url"[^>]*>/gi)].map((m) => attr(m[0], "content"));
  const robots = [...html.matchAll(/<meta[^>]*name="robots"[^>]*>/gi)].map((m) => attr(m[0], "content")).join(",");
  count++;
  if (canon.length !== 1) { fail(`${file}: se esperaba 1 canonical y hay ${canon.length}`); continue; }
  if (canon[0] !== expected) fail(`${file}: canonical ${canon[0]} ≠ ${expected}`);
  if (og.length !== 1) { fail(`${file}: se esperaba 1 og:url y hay ${og.length}`); continue; }
  if (og[0] !== canon[0]) fail(`${file}: og:url ${og[0]} ≠ canonical ${canon[0]}`);
  if (QA) {
    if (/\/qa(\/|$)/.test(canon[0])) fail(`${file}: canonical de QA apunta a /aruma/qa/: ${canon[0]}`);
    if (/\/qa(\/|$)/.test(og[0])) fail(`${file}: og:url de QA apunta a /aruma/qa/: ${og[0]}`);
    if (!/noindex/.test(robots) || !/nofollow/.test(robots)) fail(`${file}: QA sin noindex,nofollow (robots="${robots}")`);
  }
  // openGraph completo en todas las páginas: un openGraph parcial pierde og:site_name, og:locale… (Bugbot, #36).
  for (const prop of ["og:site_name", "og:locale", "og:title", "og:type"]) {
    const n = [...html.matchAll(new RegExp(`<meta[^>]*property="${prop}"[^>]*>`, "gi"))].length;
    if (n < 1) fail(`${file}: falta ${prop}`);
  }
}
if (count === 0) fail("no hay páginas index.html en el export");

if (errors.length) {
  console.error(`✗ check-seo (${QA ? "qa" : "prod"}): ${errors.length} problema(s)`);
  for (const e of errors) console.error(" - " + e);
  process.exit(1);
}
console.log(`✓ check-seo (${QA ? "qa" : "prod"}): ${count} páginas, canonical = og:url OK`);
