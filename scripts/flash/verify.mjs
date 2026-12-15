#!/usr/bin/env node
/**
 * Verifica el árbol public/flash/ (sin dependencias, sin npm). Corre en los dos jobs de la Action (validate y publish)
 * y a mano:  node scripts/flash/verify.mjs [carpeta-public-flash]
 *
 *  - Solo archivos regulares (nada de enlaces simbólicos) con extensión .svg (en img/) o .json (raíz).
 *  - Nombres de archivo válidos (id seguro) y sin subcarpetas fuera de img/.
 *  - Cada SVG pasa el saneador (parser XML estricto + allowlist).
 *  - catalog.json coherente: ids únicos, refs únicas con el código de su tema, imagen existente, sin huérfanos, sin Ghibli,
 *    códigos de tema válidos y sin colisión.
 */
import { lstatSync, readdirSync, readFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { checkThemeCodes, formatCatalog, isValidId, sanitizeSvg } from "./lib.mjs";

const FLASH = resolve(process.argv[2] ?? fileURLToPath(new URL("../../public/flash", import.meta.url)));
const errors = [];
const err = (m) => errors.length < 50 && errors.push(m);

const ROOT_FILES = new Set(["catalog.json", "config.json", "sync-state.json"]);
for (const name of readdirSync(FLASH)) {
  const st = lstatSync(join(FLASH, name));
  if (name === "img") { if (!st.isDirectory()) err("img no es una carpeta"); continue; }
  if (!st.isFile()) err("no es un archivo regular: " + name);
  else if (!name.endsWith(".json") || !ROOT_FILES.has(name)) err("archivo inesperado en public/flash/: " + name + " (solo .json conocidos)");
}

const IMG = join(FLASH, "img");
const svgIds = new Set();
for (const name of readdirSync(IMG)) {
  const st = lstatSync(join(IMG, name));
  if (!st.isFile()) { err("no es un archivo regular: img/" + name); continue; }
  const m = /^(.+)\.svg$/.exec(name);
  if (!m || !isValidId(m[1])) { err("nombre no permitido en img/: " + name + " (solo <id>.svg)"); continue; }
  svgIds.add(m[1]);
  const r = sanitizeSvg(readFileSync(join(IMG, name), "utf8"));
  if (r.problem) err("img/" + name + ": " + r.problem);
}

let catalog = [];
const config = JSON.parse(readFileSync(join(FLASH, "config.json"), "utf8"));
if (existsSync(join(FLASH, "sync-state.json"))) JSON.parse(readFileSync(join(FLASH, "sync-state.json"), "utf8"));
try { catalog = JSON.parse(readFileSync(join(FLASH, "catalog.json"), "utf8")); } catch (e) { err("catalog.json inválido: " + e.message); }
if (!Array.isArray(catalog) || !catalog.length) err("catalog.json vacío");
else {
  const ids = new Set(), refs = new Set();
  const themes = [...new Set(catalog.map((c) => c.theme))];
  try { checkThemeCodes(themes, config.theme_codes); } catch (e) { err(e.message); }
  for (const c of catalog) {
    if (!isValidId(c.id)) err("id no válido en catálogo: " + c.id);
    if (/ghibli/.test(c.id) || /ghibli/.test(c.theme)) err("Ghibli en el catálogo: " + c.id);
    if (ids.has(c.id)) err("id repetido: " + c.id);
    ids.add(c.id);
    if (!/^[A-Z]{3}-\d{3,}$/.test(c.ref ?? "")) err("ref inválida en " + c.id);
    else {
      if (refs.has(c.ref)) err("ref repetida: " + c.ref);
      refs.add(c.ref);
      if (config.theme_codes && c.ref.slice(0, 3) !== config.theme_codes[c.theme]) err("el código de la ref no corresponde al tema en " + c.id);
    }
    if (c.image !== "flash/img/" + c.id + ".svg") err("image inesperada en " + c.id + ": " + c.image);
    if (!/^\d+:\d+$/.test(c.node ?? "")) err("node no válido en " + c.id + ": " + String(c.node));
    if (!c.size || !Number.isFinite(c.size.w_mm) || !Number.isFinite(c.size.h_mm) || c.size.w_mm <= 0 || c.size.h_mm <= 0 || c.size.w_mm > 1000 || c.size.h_mm > 1000) err("size no válido en " + c.id);
    if (!svgIds.has(c.id)) err("falta el SVG de " + c.id);
  }
  for (const id of svgIds) if (!ids.has(id)) err("SVG huérfano (no está en el catálogo): " + id);
  const raw = readFileSync(join(FLASH, "catalog.json"), "utf8");
  if (formatCatalog(catalog) !== raw) err("catalog.json no está en formato canónico (orden de claves / una línea por diseño)");
}

if (errors.length) {
  for (const e of errors) console.log("::error::" + e);
  console.log("verify: " + errors.length + " problema(s).");
  process.exit(1);
}
console.log("verify: OK · " + catalog.length + " diseños · " + svgIds.size + " SVG");
