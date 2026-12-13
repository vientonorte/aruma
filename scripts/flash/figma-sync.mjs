#!/usr/bin/env node
/**
 * Sincroniza el Catálogo flash desde Figma (REST API) → public/flash/.
 *
 *   FIGMA_TOKEN=… node scripts/flash/figma-sync.mjs [--force] [--dry-run]
 *
 * - Sin FIGMA_TOKEN: avisa y sale con código 0 (no es un error: Rö agrega el secreto).
 * - Lee la página de config.json (figma.page_id) y toma los frames de las secciones de
 *   figma.section_ids. Las secciones de excluded_section_ids (Ghibli) nunca se leen.
 * - Exporta cada frame a SVG (/v1/images, lotes de 50), valida que no tenga contenido activo,
 *   y escribe public/flash/img/<id>.svg + public/flash/catalog.json.
 * - Conserva de catalog.json lo ya existente por id (alt, tamaño): editar a mano un alt no se pisa.
 * - Solo escribe archivos que cambian; si no hay diff, git no tiene nada que commitear.
 * - FIGMA_API_BASE existe solo para probar con un servidor de prueba local.
 */
import { mkdir, readFile, readdir, rm, writeFile, appendFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  altsFor, formatCatalog, isValidId, minifySvg, namesFromId, sizeFromPx, sanitizeSvg, assignRefs, themeFromSectionName,
} from "./lib.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const FLASH = join(ROOT, "public/flash");
const IMG = join(FLASH, "img");
const API = (process.env.FIGMA_API_BASE || "https://api.figma.com").replace(/\/+$/, "");
const FORCE = process.argv.includes("--force") || process.env.FORCE === "true";
const DRY = process.argv.includes("--dry-run");
const BATCH = 50;
const CONCURRENCY = 6;

const out = (m) => console.log(m);
async function summary(md) {
  if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, md + "\n");
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const token = process.env.FIGMA_TOKEN;
if (!token) {
  const msg = "FIGMA_TOKEN no está configurado como secreto del repositorio: no se sincroniza nada (no es un error). Rö debe agregarlo en Settings → Secrets and variables → Actions → New repository secret → FIGMA_TOKEN.";
  out("::notice title=Catálogo flash::" + msg);
  await summary("### Catálogo flash\n" + msg);
  process.exit(0);
}

async function api(path, { retries = 4 } = {}) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(API + path, { headers: { "X-Figma-Token": token } });
    if (res.ok) return res.json();
    if ((res.status === 429 || res.status >= 500) && attempt < retries) {
      const wait = Math.min(60, Number(res.headers.get("retry-after")) || 2 ** attempt * 2);
      out("Figma " + res.status + ", reintento en " + wait + " s");
      await sleep(wait * 1000);
      continue;
    }
    // Nunca se imprime el token ni cabeceras.
    throw new Error("Figma API " + res.status + " en " + path.split("?")[0]);
  }
}

async function download(url) {
  // https siempre; http solo contra el servidor de prueba local (FIGMA_API_BASE=http://127.0.0.1:…).
  const local = API.startsWith("http://127.0.0.1") && url.startsWith("http://127.0.0.1");
  if (!/^https:\/\//.test(url) && !local) throw new Error("URL de exportación no https");
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url);
    if (res.ok) return res.text();
    if (res.status >= 500 && attempt < 3) { await sleep(2 ** attempt * 1000); continue; }
    throw new Error("descarga " + res.status);
  }
}

const config = JSON.parse(await readFile(join(FLASH, "config.json"), "utf8"));
const { file_key: FILE, page_id: PAGE, section_ids: SECTION_IDS, excluded_section_ids: EXCLUDED = [] } = config.figma;
const PX_PER_MM = config.size.px_per_mm;

let oldCatalog = [];
try { oldCatalog = JSON.parse(await readFile(join(FLASH, "catalog.json"), "utf8")); } catch {}
const oldById = new Map(oldCatalog.map((i) => [i.id, i]));
let state = {};
try { state = JSON.parse(await readFile(join(FLASH, "sync-state.json"), "utf8")); } catch {}

// 1) Estructura de la página (página → sección → frame → hijo).
const nodes = await api("/v1/files/" + FILE + "/nodes?ids=" + encodeURIComponent(PAGE) + "&depth=3");
const page = nodes.nodes?.[PAGE]?.document;
if (!page?.children) throw new Error("No se encontró la página " + PAGE + " en el archivo de Figma.");
const version = String(nodes.version ?? "");
const lastModified = String(nodes.lastModified ?? "");

if (!FORCE && version && state.figma_version === version && oldCatalog.length && oldCatalog.every((i) => existsSync(join(FLASH, i.image.replace(/^flash\//, ""))))) {
  out("Sin cambios en Figma (versión " + version + "). Nada que sincronizar.");
  await summary("### Catálogo flash\nSin cambios en Figma (versión " + version + ").");
  process.exit(0);
}

// 2) Diseños de las secciones permitidas.
const items = [];
const seen = new Set();
const foundSections = new Set();
for (const section of page.children) {
  if (EXCLUDED.includes(section.id) || !SECTION_IDS.includes(section.id)) continue;
  foundSections.add(section.id);
  const theme = themeFromSectionName(section.name);
  for (const frame of section.children ?? []) {
    if (frame.type !== "FRAME") continue;
    const id = String(frame.name).trim();
    if (!isValidId(id)) { out("::warning::Frame omitido (nombre no válido como id): " + JSON.stringify(id)); continue; }
    if (/ghibli/.test(id)) { out("::warning::Frame omitido (Ghibli): " + id); continue; }
    if (seen.has(id)) { out("::warning::Id duplicado, se omite el segundo: " + id); continue; }
    seen.add(id);
    const inner = (frame.children ?? []).find((c) => c.absoluteBoundingBox);
    const box = inner?.absoluteBoundingBox;
    items.push({ node: frame.id, id, theme, box });
  }
}
const missing = SECTION_IDS.filter((s) => !foundSections.has(s));
if (missing.length) throw new Error("Faltan secciones configuradas en Figma: " + missing.join(", "));
if (!items.length) throw new Error("No se encontraron diseños.");
if (oldCatalog.length && items.length < oldCatalog.length * 0.5) {
  throw new Error("Hay " + items.length + " diseños y el catálogo tenía " + oldCatalog.length + ": parece un error de lectura; no se borra nada.");
}
out("Diseños en Figma: " + items.length);

// 3) Exportar SVG en lotes.
const urls = new Map();
for (let i = 0; i < items.length; i += BATCH) {
  const ids = items.slice(i, i + BATCH).map((x) => x.node).join(",");
  const res = await api("/v1/images/" + FILE + "?ids=" + encodeURIComponent(ids) + "&format=svg&svg_include_id=false&svg_simplify_stroke=true&svg_outline_text=true");
  if (res.err) throw new Error("Figma /v1/images: " + res.err);
  for (const [node, url] of Object.entries(res.images ?? {})) if (url) urls.set(node, url);
}

// 4) Descargar, validar y escribir.
await mkdir(IMG, { recursive: true });
const failures = [];
let written = 0;
const queue = [...items];
async function worker() {
  for (let item = queue.shift(); item; item = queue.shift()) {
    const file = join(IMG, item.id + ".svg");
    try {
      const url = urls.get(item.node);
      if (!url) throw new Error("sin URL de exportación");
      const svg = await download(url);
      // Saneo antes de escribir: quita scripts, foreignObject, on*, href externos/javascript:, etc.
      const clean = sanitizeSvg(svg);
      if (clean.problem) throw new Error("SVG rechazado: " + clean.problem);
      if (clean.removed.length) out("::warning::" + item.id + ": se quitó " + [...new Set(clean.removed)].join(", "));
      const body = minifySvg(clean.svg);
      const prev = existsSync(file) ? await readFile(file, "utf8") : null;
      if (prev !== body) {
        if (!DRY) await writeFile(file, body);
        written++;
      }
    } catch (e) {
      failures.push(item.id + ": " + e.message);
      if (!existsSync(file)) item.skip = true; // sin imagen no entra al catálogo
    }
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker));
if (failures.length > Math.max(5, items.length * 0.05)) {
  throw new Error(failures.length + " exportaciones fallaron (p. ej. " + failures.slice(0, 3).join(" | ") + ")");
}
for (const f of failures) out("::warning::" + f);

// 5) Catálogo (conserva alt/tamaño existentes por id).
const catalog = items.filter((i) => !i.skip).map((i) => {
  const prev = oldById.get(i.id);
  const labels = config.themes[i.theme] ?? { es: i.theme, pt: i.theme };
  const name = prev?.name_es ? { es: prev.name_es, pt: prev.name_pt } : namesFromId(i.id);
  const alts = altsFor(labels, name);
  const size = prev?.size ?? (i.box ? sizeFromPx(i.box.width, i.box.height, PX_PER_MM) : null);
  return {
    id: i.id,
    theme: i.theme,
    image: "flash/img/" + i.id + ".svg",
    size,
    name_es: name.es,
    name_pt: name.pt,
    alt_es: prev?.alt_es ?? alts.alt_es,
    alt_pt: prev?.alt_pt ?? alts.alt_pt,
    node: i.node,
    ref: "",
  };
});
// Referencias cortas estables («BOT-001»): se conservan por id desde el catálogo anterior.
{
  const refs = assignRefs(catalog, oldCatalog, config.theme_codes ?? {});
  for (const c of catalog) c.ref = refs.get(c.id);
}

// 6) Huérfanos: diseños que ya no están en Figma.
const keep = new Set(catalog.map((c) => c.id + ".svg"));
let removed = 0;
for (const f of await readdir(IMG)) {
  if (f.endsWith(".svg") && !keep.has(f)) { if (!DRY) await rm(join(IMG, f)); removed++; }
}

if (!DRY) {
  await writeFile(join(FLASH, "catalog.json"), formatCatalog(catalog));
  await writeFile(join(FLASH, "sync-state.json"), JSON.stringify({ figma_version: version, last_modified: lastModified }, null, 2) + "\n");
}
const byTheme = {};
for (const c of catalog) byTheme[c.theme] = (byTheme[c.theme] ?? 0) + 1;
const report = "Diseños: " + catalog.length + " · SVG escritos/cambiados: " + written + " · eliminados: " + removed + " · fallos: " + failures.length + (DRY ? " (dry-run)" : "");
out(report);
out("Por tema: " + JSON.stringify(byTheme));
await summary("### Catálogo flash\n" + report + "\n\n```json\n" + JSON.stringify(byTheme, null, 2) + "\n```");
