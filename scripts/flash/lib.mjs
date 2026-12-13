// Utilidades compartidas del catálogo flash (sin dependencias). Usadas por figma-sync.mjs.
import { readFileSync } from "node:fs";

/** minúsculas, sin tildes, solo [a-z0-9-]. «Matemática / geometría» → «matematica-geometria». */
export function slugify(s) {
  return String(s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** «Botánica · 22» → «botanica». */
export function themeFromSectionName(name) {
  return slugify(String(name).replace(/\s*·\s*\d+\s*$/, ""));
}

/** Id de diseño válido = nombre de archivo seguro. */
export function isValidId(id) {
  return /^[a-z0-9][a-z0-9-]{0,80}$/.test(id);
}

let glossary = null;
function getGlossary() {
  if (!glossary) {
    glossary = JSON.parse(readFileSync(new URL("./glossary.json", import.meta.url), "utf8"));
  }
  return glossary;
}

const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

/**
 * Nombre legible desde el id: se quita el prefijo de tema (primer segmento), el número de
 * variante final («-01») y un índice numérico inicial («mat-002-e» → «e»).
 * Palabras fuera del glosario quedan tal cual (no se inventa traducción).
 */
export function namesFromId(id) {
  const g = getGlossary();
  let parts = id.split("-").slice(1);
  if (parts.length && /^\d{1,2}$/.test(parts[parts.length - 1])) parts = parts.slice(0, -1);
  if (parts.length > 1 && /^\d{2,4}$/.test(parts[0])) parts = parts.slice(1);
  if (!parts.length) parts = [id];
  const es = parts.map((w) => (g[w] ? g[w][0] : w)).join(" ");
  const pt = parts.map((w) => (g[w] ? g[w][1] : w)).join(" ");
  return { es: cap(es), pt: cap(pt) };
}

/** Alt por defecto (derivado del nombre, no de una revisión visual). Se conserva si ya existe en el catálogo. */
export function altsFor(themeLabels, name) {
  return {
    alt_es: `Diseño flash a línea · ${themeLabels.es}: ${name.es}.`,
    alt_pt: `Desenho flash em traço · ${themeLabels.pt}: ${name.pt}.`,
  };
}

const round1 = (n) => Math.round(n * 10) / 10;
/** px de Figma → mm de referencia. */
export function sizeFromPx(wPx, hPx, pxPerMm) {
  return { w_mm: round1(wPx / pxPerMm), h_mm: round1(hPx / pxPerMm) };
}

/** Rechaza SVG con contenido activo. Devuelve null si es seguro. */
export function svgProblem(svg) {
  if (!/^\s*(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*<svg[\s>]/i.test(svg)) return "no es un SVG";
  if (/<script|<foreignObject|<iframe|<embed|<object|<!ENTITY|javascript:|\son[a-z]+\s*=/i.test(svg)) return "contenido activo";
  if (/(?:href|src)\s*=\s*["'](?!#|data:image\/)/i.test(svg)) return "referencia externa";
  return null;
}

/** Minificado simple y seguro (quita cabecera XML, comentarios y espacios entre etiquetas). */
export function minifySvg(svg) {
  return (
    svg
      .replace(/<\?xml[\s\S]*?\?>/g, "")
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/>\s+</g, "><")
      .replace(/\s{2,}/g, " ")
      .trim() + "\n"
  );
}

/** Un objeto por línea: diffs pequeños en git. */
export function formatCatalog(items) {
  return "[\n" + items.map((i) => "  " + JSON.stringify(i)).join(",\n") + "\n]\n";
}
