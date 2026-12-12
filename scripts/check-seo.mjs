#!/usr/bin/env node
/**
 * Verifica canonical, hreflang, sitemap y vercel.json sobre el export estático (out/).
 *
 *   npm run build && node scripts/check-seo.mjs          # build de producción
 *   NEXT_PUBLIC_BASE_PATH=/aruma/qa NEXT_PUBLIC_NOINDEX=1 npm run build \
 *     && SEO_MODE=qa node scripts/check-seo.mjs          # build de QA
 *
 * Reglas:
 *  - og:url == canonical en cada página (Hackdr, #36); en QA ninguno apunta a /aruma/qa/.
 *  - Cada index.html lleva <link rel="canonical"> absoluto a https://vientonorte.io/aruma/<ruta>/
 *    (en QA es la misma ruta bajo producción, nunca /qa/ ni vercel.app).
 *  - Home es/pt: hreflang es, pt-BR y x-default canónicos y recíprocos.
 *  - Producción: out/sitemap.xml solo con URLs canónicas, cada una con página indexable y
 *    canonical igual a su <loc>. QA: robots noindex,nofollow en todas las páginas y sitemap sin URLs.
 *  - vercel.json: 301 (solo 301) de los alias de producción de Vercel a vientonorte.io/aruma/ y
 *    X-Robots-Tag: noindex en el resto.
 */
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, sep } from "node:path";

const ORIGIN = "https://vientonorte.io/aruma";
const OUT = process.env.SEO_OUT ?? "out";
const QA = process.env.SEO_MODE === "qa";
const PROD_HOSTS = [
  "aruma-sand.vercel.app",
  "aruma-khuromutups-projects.vercel.app",
  "aruma-git-main-khuromutups-projects.vercel.app",
];

const errors = [];
const fail = (m) => errors.push(m);

function walk(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const tag = (html, re) => [...html.matchAll(re)].map((m) => m[0]);
const attr = (t, name) => (t.match(new RegExp(`${name}="([^"]*)"`, "i")) ?? [])[1];

if (!existsSync(OUT)) {
  console.error(`No existe ${OUT}/. Corre npm run build antes.`);
  process.exit(2);
}

const pages = new Map(); // url canónica esperada → { robots, canonical, file }
for (const file of walk(OUT).filter((f) => f.endsWith("index.html"))) {
  const rel = relative(OUT, file).split(sep).slice(0, -1).join("/");
  if (rel === "404" || rel === "_not-found") continue; // páginas de error: sin canonical
  const expected = `${ORIGIN}/${rel ? `${rel}/` : ""}`;
  const html = readFileSync(file, "utf8");
  const canon = tag(html, /<link[^>]*rel="canonical"[^>]*>/gi);
  if (canon.length !== 1) {
    fail(`${file}: se esperaba 1 canonical y hay ${canon.length}`);
    continue;
  }
  const href = attr(canon[0], "href");
  if (href !== expected) fail(`${file}: canonical ${href} ≠ ${expected}`);
  if (/\/qa(\/|$)|vercel\.app/.test(href ?? "")) fail(`${file}: canonical con qa o vercel.app: ${href}`);
  // og:url == canonical (Hackdr, #36); en QA ninguno puede apuntar a /aruma/qa/.
  const og = tag(html, /<meta[^>]*property="og:url"[^>]*>/gi);
  if (og.length !== 1) fail(`${file}: se esperaba 1 og:url y hay ${og.length}`);
  else {
    const ogUrl = attr(og[0], "content");
    if (ogUrl !== href) fail(`${file}: og:url ${ogUrl} ≠ canonical ${href}`);
    if (QA && /\/qa(\/|$)/.test(ogUrl ?? "")) fail(`${file}: og:url de QA apunta a /aruma/qa/: ${ogUrl}`);
  }
  // openGraph completo en todas las páginas: una página con openGraph parcial pierde og:image (Bugbot, #38).
  for (const prop of ["og:image", "og:site_name", "og:locale", "og:title"]) {
    const n = tag(html, new RegExp(`<meta[^>]*property="${prop}"[^>]*>`, "gi")).length;
    if (n < 1) fail(`${file}: falta ${prop}`);
  }
  const robots = tag(html, /<meta[^>]*name="robots"[^>]*>/gi).map((t) => attr(t, "content")).join(",");
  if (QA && !/noindex/.test(robots) ) fail(`${file}: QA sin noindex (robots="${robots}")`);
  if (QA && !/nofollow/.test(robots)) fail(`${file}: QA sin nofollow (robots="${robots}")`);
  pages.set(expected, { robots, canonical: href, file, html });
}
if (pages.size === 0) fail("no hay páginas index.html en el export");

// hreflang de las homes es/pt
{
  for (const [url, p] of pages) {
    const alts = tag(p.html, /<link[^>]*rel="alternate"[^>]*hrefLang="[^"]*"[^>]*>/gi);
    if (url === `${ORIGIN}/` || url === `${ORIGIN}/pt/`) {
      const map = Object.fromEntries(alts.map((t) => [attr(t, "hrefLang"), attr(t, "href")]));
      const want = { es: `${ORIGIN}/`, "pt-BR": `${ORIGIN}/pt/`, "x-default": `${ORIGIN}/` };
      for (const [k, v] of Object.entries(want)) {
        if (map[k] !== v) fail(`${p.file}: hreflang ${k} = ${map[k]} (esperado ${v})`);
      }
    }
    for (const t of alts) {
      const h = attr(t, "href");
      if (!h.startsWith(`${ORIGIN}/`) || /\/qa(\/|$)|vercel\.app/.test(h)) fail(`${p.file}: hreflang no canónico ${h}`);
    }
  }
}

// Páginas internas que deben ser noindex (TL, review aruma-seo): /brand, /design-system, /social-media.
for (const sub of ["brand", "design-system", "social-media"]) {
  const url = `${ORIGIN}/${sub}/`;
  const p = pages.get(url);
  if (!p) { fail(`falta la página ${url}`); continue; }
  if (!/noindex/.test(p.robots)) fail(`${p.file}: ${url} debe ser noindex (robots="${p.robots}")`);
  if (!/nofollow/.test(p.robots)) fail(`${p.file}: ${url} debe ser nofollow (robots="${p.robots}")`);
}

// sitemap
const sm = join(OUT, "sitemap.xml");
if (!existsSync(sm)) fail(`falta ${sm}`);
else {
  const xml = readFileSync(sm, "utf8");
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (QA) {
    if (locs.length) fail(`sitemap de QA debe estar vacío y lista ${locs.length} URLs`);
  } else {
    if (!locs.length) fail("sitemap sin URLs");
    if (new Set(locs).size !== locs.length) fail("sitemap con URLs repetidas");
    for (const loc of locs) {
      if (!loc.startsWith(`${ORIGIN}/`)) fail(`sitemap: ${loc} no es canónica`);
      if (/\/qa(\/|$)|vercel\.app/.test(loc)) fail(`sitemap: ${loc} incluye qa o vercel.app`);
      const p = pages.get(loc);
      if (!p) fail(`sitemap: ${loc} no tiene página en el export`);
      else {
        if (p.canonical !== loc) fail(`sitemap: ${loc} con canonical ${p.canonical}`);
        if (/noindex/.test(p.robots)) fail(`sitemap: ${loc} es noindex`);
      }
    }
    for (const [url, p] of pages) {
      if (!/noindex/.test(p.robots) && !locs.includes(url)) {
        console.warn(`aviso: ${url} es indexable y no está en el sitemap (${p.file})`);
      }
    }
  }
  if (/\/qa(\/|[<])|vercel\.app/.test(xml)) fail("sitemap menciona qa o vercel.app");
}

// vercel.json
const cfg = JSON.parse(readFileSync("vercel.json", "utf8"));
const redirects = cfg.redirects ?? [];
const HOST_RE = "^(aruma-sand|aruma-khuromutups-projects|aruma-git-main-khuromutups-projects)\\.vercel\\.app$";
const EXPECTED = [
  ["/", `${ORIGIN}/`],
  ["/aruma", `${ORIGIN}/`],
  ["/aruma/", `${ORIGIN}/`],
  ["/aruma/:path+/", `${ORIGIN}/:path+/`],
  ["/aruma/:path+", `${ORIGIN}/:path+`],
];
for (const [source, destination] of EXPECTED) {
  const r = redirects.find((x) => x.source === source);
  if (!r) { fail(`vercel.json: falta redirect ${source}`); continue; }
  if (r.destination !== destination) fail(`vercel.json: ${source} → ${r.destination} (esperado ${destination})`);
  if (r.statusCode !== 301) fail(`vercel.json: ${source} debe tener statusCode 301`);
}
if (redirects.length !== EXPECTED.length) fail(`vercel.json: se esperaban ${EXPECTED.length} redirects y hay ${redirects.length}`);
for (const r of redirects) {
  const hosts = (r.has ?? []).filter((h) => h.type === "host");
  if (hosts.length !== 1 || hosts[0].value !== HOST_RE) {
    fail(`vercel.json: ${r.source} debe llevar has.host = ${HOST_RE} (si no, redirigiría también las previews)`);
    continue;
  }
  const re = new RegExp(`^${hosts[0].value}$`);
  for (const h of PROD_HOSTS) if (!re.test(h)) fail(`vercel.json: el regex de host no cubre ${h}`);
  for (const h of [
    "aruma-git-feat-i18n-pt-br-khuromutups-projects.vercel.app",
    "aruma-git-qa-khuromutups-projects.vercel.app",
    "aruma-75pjl887y-khuromutups-projects.vercel.app",
    "evil-aruma-sand.vercel.app",
    "vientonorte.io",
  ]) if (re.test(h)) fail(`vercel.json: el regex de host redirige ${h} (debe quedar sin redirigir)`);
}
const xr = (cfg.headers ?? []).find((x) => x.source === "/(.*)" && x.headers?.some((h) => h.key === "X-Robots-Tag" && h.value === "noindex"));
if (!xr) fail("vercel.json: falta header X-Robots-Tag: noindex");

if (errors.length) {
  console.error(`✗ check-seo (${QA ? "qa" : "prod"}): ${errors.length} problema(s)`);
  for (const e of errors) console.error(" - " + e);
  process.exit(1);
}
console.log(`✓ check-seo (${QA ? "qa" : "prod"}): ${pages.size} páginas, canonical/hreflang/sitemap/vercel.json OK`);
