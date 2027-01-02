#!/usr/bin/env node
// CMA 7n9lt5EZ: revisa el HTML completo del export estático, incluidos meta, JSON-LD y datos de Next.
// npm run build && npm run booking:check
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";

const QA = process.env.SEO_MODE === "qa";
const OUT = resolve(process.env.SEO_OUT ?? "out");
const BASE = QA ? "/aruma/qa" : "/aruma";
const required = ["", "pt", "flash", "pt/flash", "terminos", "privacidad", "pt/termos", "pt/privacidad"];
const errors = [];
const files = new Set();

function fail(message) {
  errors.push(message);
  console.error(message);
}

if (!existsSync(OUT)) {
  console.error("No existe el directorio de salida. Corre npm run build antes.");
  process.exit(2);
}

const normalize = (file) => relative(OUT, file).split(sep).join("/");
const excluded = (rel) => rel === "brand" || rel.startsWith("brand/") || rel === "brand.html";

function addRoute(route) {
  const clean = decodeURIComponent(route).replace(/^\/+|\/+$/g, "");
  const index = resolve(OUT, clean, "index.html");
  const flat = resolve(OUT, clean + ".html");
  if (index !== OUT && !index.startsWith(OUT + sep)) {
    fail("Ruta fuera del directorio de salida: " + route);
    return;
  }
  if (excluded(normalize(index))) return;
  if (existsSync(index)) files.add(index);
  else if (clean && existsSync(flat)) files.add(flat);
  else fail("Falta la página requerida: /" + (clean ? clean + "/" : ""));
}

for (const route of required) addRoute(route);

const sitemap = join(OUT, "sitemap.xml");
if (!existsSync(sitemap)) {
  fail("Falta sitemap.xml.");
} else {
  const locations = [...readFileSync(sitemap, "utf8").matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((m) => m[1]);
  if (!QA && locations.length === 0) fail("El sitemap de producción está vacío.");
  for (const location of locations) {
    const pathname = new URL(location.replaceAll("&amp;", "&")).pathname;
    if (pathname === "/aruma" || pathname.startsWith("/aruma/")) {
      addRoute(pathname.slice("/aruma".length));
    } else {
      fail("URL del sitemap fuera de /aruma: " + location);
    }
  }
}

// Incluye además cualquier otra página HTML generada, salvo /brand.
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const file = join(dir, name);
    const rel = normalize(file);
    if (excluded(rel)) continue;
    if (statSync(file).isDirectory()) walk(file);
    else if (name.endsWith(".html")) files.add(file);
  }
}
walk(OUT);

const namedEntities = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
function decode(html) {
  return html
    .replace(/&#(x[0-9a-f]+|[0-9]+);/gi, (whole, code) => {
      const value = code[0].toLowerCase() === "x" ? parseInt(code.slice(1), 16) : parseInt(code, 10);
      return value <= 0x10ffff ? String.fromCodePoint(value) : whole;
    })
    .replace(/&(amp|lt|gt|quot|apos|nbsp);/gi, (_, name) => namedEntities[name.toLowerCase()])
    .replace(/\\u([0-9a-f]{4})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
}

let failures = 0;
for (const file of [...files].sort()) {
  const rel = normalize(file);
  const html = decode(readFileSync(file, "utf8"));
  // También detecta frases separadas por etiquetas HTML contiguas.
  const visible = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<\/?(?:span|strong|em|b|i|a|small|mark)\b[^>]*>/gi, "")
    .replace(/<[^>]+>/g, " ");
  const pattern = /google\s+calendar|calendar|(?<![\p{L}\p{M}\p{N}\p{Pc}])agenda(?![\p{L}\p{M}\p{N}\p{Pc}])|reserva\s+online/giu;
  const raw = [...html.matchAll(pattern)];
  const text = [...visible.matchAll(pattern)];
  const content = raw.length >= text.length ? html : visible;
  const found = raw.length >= text.length ? raw : text;
  const route = BASE + "/" + rel;

  if (found.length === 0) {
    console.log(route + ": OK");
    continue;
  }
  failures++;
  console.error(route + ": " + found.length + " coincidencias prohibidas.");
  const contexts = new Set();
  for (const match of found) {
    const context = content.slice(Math.max(0, match.index - 65), Math.min(content.length, match.index + match[0].length + 75))
      .replace(/\s+/g, " ").trim();
    // Evita repetir el mismo fragmento serializado en los datos de Next.
    const decodedContext = context.replace(/\\/g, "");
    if (!contexts.has(decodedContext)) {
      contexts.add(decodedContext);
      console.error("  " + decodedContext);
    }
  }
}

if (errors.length || failures) {
  console.error("Falló la revisión del HTML público: " + failures + " páginas con coincidencias; " + errors.length + " errores de archivos.");
  process.exit(1);
}
console.log("HTML público correcto: " + files.size + " páginas revisadas.");
