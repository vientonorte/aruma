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

/** Entidades XML/HTML y escapes CSS → texto, para detectar esquemas ofuscados (jav&#x61;script:). */
function decodeEntities(s) {
  return s
    .replace(/&#x([0-9a-f]+);?/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);?/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&colon;/gi, ":")
    .replace(/&Tab;|&NewLine;/g, "")
    .replace(/\\([0-9a-f]{1,6})\s?/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)));
}

const compact = (s) => decodeEntities(s).replace(/[\s\u0000-\u001f\u007f]+/g, "").toLowerCase();

/** ¿El valor de un href/src es seguro? Solo fragmentos internos (#id) o imágenes raster en data:. */
function safeRef(value) {
  const v = compact(value);
  if (v.startsWith("#")) return true;
  if (/^data:image\/(png|jpe?g|gif|webp)[;,]/.test(v)) return true;
  return false;
}

/**
 * Sanea un SVG antes de escribirlo en public/flash/img/. Quita:
 *  - <script>, <foreignObject>, <iframe>, <embed>, <object>, <handler>, <set>/<animate*> que cambien href o eventos,
 *    <!DOCTYPE>/<!ENTITY> e instrucciones de procesamiento;
 *  - atributos on* (onclick, onload…) y xml:base;
 *  - href / xlink:href / src externos, data: distintos de imágenes raster o javascript:;
 *  - url(…) externos o javascript: en atributos y en <style>; expresiones y @import en <style>.
 * Devuelve { svg, removed: string[], problem: string|null }. problem ≠ null → el archivo se descarta.
 */
export function sanitizeSvg(input) {
  let svg = String(input).replace(/^\uFEFF/, "");
  const removed = [];
  const drop = (what) => removed.push(what);

  if (!/^\s*(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*<svg[\s>]/i.test(svg)) return { svg: "", removed, problem: "no es un SVG" };
  if (/<\s*svg[\s>][\s\S]*<\s*svg[\s>]/i.test(svg.replace(/^\s*(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*/i, "").slice(4))) {
    // SVG anidados (marco 240×240 + dibujo) son válidos; no es un problema.
  }

  svg = svg.replace(/<\?xml[\s\S]*?\?>/gi, "");
  svg = svg.replace(/<!--[\s\S]*?-->/g, "");
  svg = svg.replace(/<\?[^>]*\?>/g, () => (drop("instrucción de procesamiento"), ""));
  svg = svg.replace(/<!DOCTYPE[\s\S]*?(\[[\s\S]*?\]\s*)?>/gi, () => (drop("DOCTYPE"), ""));
  svg = svg.replace(/<!ENTITY[\s\S]*?>/gi, () => (drop("ENTITY"), ""));

  const kill = ["script", "foreignObject", "iframe", "embed", "object", "handler", "audio", "video"];
  for (const tag of kill) {
    const paired = new RegExp("<\\s*" + tag + "\\b[\\s\\S]*?<\\s*/\\s*" + tag + "\\s*>", "gi");
    const lone = new RegExp("<\\s*/?\\s*" + tag + "\\b[^>]*>", "gi");
    svg = svg.replace(paired, () => (drop("<" + tag + ">"), ""));
    svg = svg.replace(lone, () => (drop("<" + tag + ">"), ""));
  }
  // Animaciones que reescriben enlaces o eventos.
  svg = svg.replace(/<\s*(set|animate|animateTransform|animateMotion)\b([^>]*)\/?>(?:[\s\S]*?<\s*\/\s*\1\s*>)?/gi, (m, tag, attrs) => {
    const a = compact(attrs);
    if (/attributename=["']?(href|xlink:href|src|on[a-z]+|style)/.test(a) || /javascript:/.test(a)) { drop("<" + tag + ">"); return ""; }
    return m;
  });

  // Atributos.
  svg = svg.replace(/<([a-zA-Z][\w:.-]*)((?:\s+[^\s=>\/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]+))?)*)\s*(\/?)>/g, (m, tag, attrs, close) => {
    const kept = attrs.replace(/\s+([^\s=>\/]+)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s"'>]+))?/g, (am, name, raw) => {
      const n = name.toLowerCase();
      const val = raw === undefined ? "" : raw.replace(/^["']|["']$/g, "");
      if (/^on/i.test(n)) { drop(name); return ""; }
      if (n === "xml:base") { drop(name); return ""; }
      if (n === "href" || n === "xlink:href" || n === "src" || n.endsWith(":href")) {
        if (!safeRef(val)) { drop(name + " externo"); return ""; }
      }
      if (/url\s*\(/i.test(decodeEntities(val))) {
        let bad = false;
        const cleaned = val.replace(/url\s*\(\s*(["']?)([^"')]*)\1\s*\)/gi, (u, q, ref) => {
          if (compact(ref).startsWith("#")) return u;
          bad = true; return "none";
        });
        if (/javascript:|expression\s*\(/i.test(compact(val))) bad = true;
        if (bad) { drop("url() en " + name); return " " + name + '="' + cleaned.replace(/"/g, "") + '"'; }
      }
      if (/javascript:|vbscript:|expression\s*\(/i.test(compact(val)) && n !== "d") { drop(name + " con esquema activo"); return ""; }
      return am;
    });
    if (kept === attrs) return m; // sin cambios: se conserva el formato original
    return "<" + tag + kept + (close ? "/" : "") + ">";
  });

  // <style>: sin @import, expression() ni url() externos.
  svg = svg.replace(/(<\s*style\b[^>]*>)([\s\S]*?)(<\s*\/\s*style\s*>)/gi, (m, open, css, closeTag) => {
    let c = css;
    c = c.replace(/@import[^;]*;?/gi, () => (drop("@import"), ""));
    c = c.replace(/expression\s*\([^)]*\)/gi, () => (drop("expression()"), "none"));
    c = c.replace(/url\s*\(\s*(["']?)([^"')]*)\1\s*\)/gi, (u, q, ref) => (compact(ref).startsWith("#") ? u : (drop("url() en style"), "none")));
    if (/javascript:/i.test(compact(c))) { drop("javascript: en style"); c = c.replace(/javascript:/gi, ""); }
    return open + c + closeTag;
  });

  // Verificación final: nada activo puede quedar.
  const flat = compact(svg.replace(/\sd="[^"]*"/gi, ""));
  if (/<script|<foreignobject|<iframe|<embed|<object|javascript:|vbscript:|<!entity/.test(flat)) return { svg: "", removed, problem: "contenido activo tras sanear" };
  if (/\son[a-z]+=/.test(svg.toLowerCase())) return { svg: "", removed, problem: "atributo on* tras sanear" };
  if (!/<svg[\s>]/i.test(svg)) return { svg: "", removed, problem: "SVG vacío tras sanear" };
  return { svg, removed, problem: null };
}

/** Compatibilidad: null si el SVG es seguro tal cual; si no, el motivo. */
export function svgProblem(svg) {
  const r = sanitizeSvg(svg);
  if (r.problem) return r.problem;
  return r.removed.length ? "contenido no permitido: " + [...new Set(r.removed)].join(", ") : null;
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

/**
 * Referencias cortas «BOT-001»: código de 3 letras del tema + número dentro del tema.
 * Estables: una referencia ya asignada (catálogo anterior) se conserva aunque cambie el orden en Figma;
 * los diseños nuevos reciben el siguiente número libre del tema, en el orden en que aparecen.
 * Los números de diseños que salen del catálogo no se reutilizan mientras sigan en el catálogo anterior.
 */
export function assignRefs(items, previous, codes) {
  const refRe = /^[A-Z]{3}-\d{3,}$/;
  const used = new Map(); // theme -> Set(números ya usados, incluidos los del catálogo anterior)
  const mark = (theme, ref) => {
    const n = Number(ref.split("-")[1]);
    if (!used.has(theme)) used.set(theme, new Set());
    used.get(theme).add(n);
  };
  for (const p of previous) if (p.ref && refRe.test(p.ref)) mark(p.theme, p.ref);
  const prevById = new Map(previous.map((p) => [p.id, p]));
  const out = new Map();
  for (const it of items) {
    const prev = prevById.get(it.id);
    if (prev?.ref && refRe.test(prev.ref) && prev.theme === it.theme) out.set(it.id, prev.ref);
  }
  for (const it of items) {
    if (out.has(it.id)) continue;
    const code = codes[it.theme] ?? it.theme.replace(/[^a-z]/gi, "").slice(0, 3).toUpperCase().padEnd(3, "X");
    if (!used.has(it.theme)) used.set(it.theme, new Set());
    const set = used.get(it.theme);
    let n = 1;
    while (set.has(n)) n++;
    set.add(n);
    out.set(it.id, code + "-" + String(n).padStart(3, "0"));
  }
  return out;
}
