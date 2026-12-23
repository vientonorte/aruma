// Utilidades compartidas del catálogo flash (sin dependencias). Usadas por figma-sync.mjs y verify.mjs.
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

// ───────────────────────────── Saneo de SVG ─────────────────────────────
//
// Política: ALLOWLIST + parser XML estricto + RECHAZO (no se «arregla» nada: si el SVG trae algo
// fuera de la lista, el diseño se descarta y cuenta como fallo de exportación).
//
//  - Solo existen elementos de ELEMENTS y atributos de ATTRS. Ningún nombre con «:» es un elemento
//    válido; el único atributo con «:» que existe es xmlns:xlink y xlink:href (este último solo con #fragmento).
//  - No hay <script>, <style>, <foreignObject>, <set>/<animate*>, <image>, comentarios, CDATA, DOCTYPE ni
//    instrucciones de procesamiento (solo la declaración <?xml …?> exacta al inicio, que se descarta).
//  - Los valores no admiten barra invertida (escapes CSS como \75rl), url() solo como url(#id), ni esquemas activos.
//  - Tamaño máximo, profundidad máxima y número máximo de nodos; todo el recorrido es lineal.

export const SVG_NS = "http://www.w3.org/2000/svg";
export const XLINK_NS = "http://www.w3.org/1999/xlink";
export const MAX_SVG_BYTES = 512 * 1024;
const MAX_DEPTH = 32;
const MAX_NODES = 20000;

export const ELEMENTS = new Set([
  "svg", "g", "path", "defs", "clipPath", "mask", "linearGradient", "radialGradient", "stop",
  "rect", "circle", "ellipse", "line", "polyline", "polygon", "use", "title", "desc",
]);
const HREF_ELEMENTS = new Set(["use", "linearGradient", "radialGradient"]);
export const ATTRS = new Set([
  "xmlns", "xmlns:xlink", "xlink:href", "href", "version", "id",
  "viewBox", "preserveAspectRatio", "width", "height", "x", "y", "cx", "cy", "r", "rx", "ry", "x1", "y1", "x2", "y2", "fx", "fy",
  "d", "points", "transform", "gradientTransform", "gradientUnits", "spreadMethod", "clipPathUnits", "maskUnits", "maskContentUnits", "offset",
  "fill", "fill-opacity", "fill-rule", "clip-rule", "clip-path", "mask", "opacity",
  "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "stroke-miterlimit", "stroke-opacity", "stroke-dasharray", "stroke-dashoffset",
  "stop-color", "stop-opacity", "vector-effect", "shape-rendering",
]);

export class SvgRejected extends Error {}
const reject = (m) => { throw new SvgRejected(m); };

const PREDEFINED = /&(?:amp|lt|gt|quot|apos);/g;
const NAME_RE = /[A-Za-z_][A-Za-z0-9_.:-]*/y;
const WS_RE = /[ \t\r\n]*/y;
const XML_DECL = /^<\?xml version="1\.0"(?: encoding="(?:UTF|utf)-8")?(?: standalone="(?:yes|no)")?[ \t\r\n]*\?>[ \t\r\n]*/;

function checkValue(el, name, raw) {
  // Declaraciones de namespace: solo los dos valores exactos; nada más.
  if (name === "xmlns") { if (raw !== SVG_NS) reject("xmlns distinto del de SVG"); return; }
  if (name === "xmlns:xlink") { if (raw !== XLINK_NS) reject("xmlns:xlink distinto del de xlink"); return; }
  const v = raw.replace(PREDEFINED, "");
  if (v.includes("&")) reject("entidad no permitida en " + name);
  if (/[\\\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(v)) reject("barra invertida o carácter de control en " + name);
  // Se valida sobre el valor CRUDO (sin quitar entidades): solo se acepta la forma exacta url(#id), sin comillas, entidades, espacios ni mayúsculas.
  if (/url\s*\(/i.test(raw.replace(/url\(#[A-Za-z][\w.-]*\)/g, ""))) reject("url() distinto de url(#id) en " + name);
  if (/(?:javascript|vbscript|data|file|https?)\s*:/i.test(v) || /expression\s*\(|@import/i.test(v)) reject("esquema o expresión activa en " + name);
  if (name === "href" || name === "xlink:href") {
    if (!HREF_ELEMENTS.has(el)) reject(name + " no permitido en <" + el + ">");
    if (!/^#[A-Za-z][\w.-]*$/.test(raw)) reject(name + " solo puede ser #fragmento");
  }
}

/** Parser XML estricto y mínimo: devuelve el árbol validado o lanza SvgRejected. */
export function parseSvgXml(input) {
  let src = String(input).replace(/^\uFEFF/, "");
  if (Buffer.byteLength(src, "utf8") > MAX_SVG_BYTES) reject("SVG demasiado grande");
  const decl = XML_DECL.exec(src);
  if (decl) src = src.slice(decl[0].length);
  const n = src.length;
  const stack = [];
  let root = null, i = 0, nodes = 0;
  while (i < n) {
    if (src[i] !== "<") {
      const j = src.indexOf("<", i);
      const text = src.slice(i, j === -1 ? n : j);
      const top = stack[stack.length - 1];
      if (/[^ \t\r\n]/.test(text)) {
        if (!top || (top.name !== "title" && top.name !== "desc")) reject("texto fuera de <title>/<desc>");
        if (text.replace(PREDEFINED, "").includes("&")) reject("entidad no permitida en texto");
        if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(text)) reject("carácter de control en texto");
      }
      i = j === -1 ? n : j;
      continue;
    }
    if (src[i + 1] === "!" || src[i + 1] === "?") reject("comentario, CDATA, DOCTYPE o instrucción de procesamiento");
    if (src[i + 1] === "/") {
      NAME_RE.lastIndex = i + 2;
      const m = NAME_RE.exec(src);
      if (!m) reject("etiqueta de cierre mal formada");
      WS_RE.lastIndex = NAME_RE.lastIndex;
      WS_RE.exec(src);
      if (src[WS_RE.lastIndex] !== ">") reject("etiqueta de cierre mal formada");
      const top = stack.pop();
      if (!top || top.name !== m[0]) reject("etiqueta de cierre no coincide");
      i = WS_RE.lastIndex + 1;
      continue;
    }
    NAME_RE.lastIndex = i + 1;
    const nm = NAME_RE.exec(src);
    if (!nm) reject("etiqueta mal formada");
    const name = nm[0];
    if (name.includes(":")) reject("elemento con prefijo de namespace: " + name);
    if (!ELEMENTS.has(name)) reject("elemento fuera de la lista: " + name);
    if (++nodes > MAX_NODES) reject("demasiados nodos");
    const attrs = new Map();
    let p = NAME_RE.lastIndex, selfClose = false;
    for (;;) {
      WS_RE.lastIndex = p; WS_RE.exec(src);
      const afterWs = WS_RE.lastIndex;
      if (src[afterWs] === ">") { p = afterWs + 1; break; }
      if (src[afterWs] === "/" && src[afterWs + 1] === ">") { p = afterWs + 2; selfClose = true; break; }
      if (afterWs === p) reject("atributos sin separación");
      NAME_RE.lastIndex = afterWs;
      const am = NAME_RE.exec(src);
      if (!am) reject("atributo mal formado");
      const an = am[0];
      WS_RE.lastIndex = NAME_RE.lastIndex; WS_RE.exec(src);
      if (src[WS_RE.lastIndex] !== "=") reject("atributo sin valor: " + an);
      WS_RE.lastIndex += 1; WS_RE.exec(src);
      const q = src[WS_RE.lastIndex];
      if (q !== '"' && q !== "'") reject("valor sin comillas en " + an);
      const end = src.indexOf(q, WS_RE.lastIndex + 1);
      if (end === -1) reject("valor sin cerrar en " + an);
      const raw = src.slice(WS_RE.lastIndex + 1, end);
      if (raw.includes("<")) reject("«<» dentro de un valor de " + an);
      if (!ATTRS.has(an)) reject("atributo fuera de la lista: " + an + " en <" + name + ">");
      if (attrs.has(an)) reject("atributo duplicado: " + an);
      checkValue(name, an, raw);
      attrs.set(an, raw);
      p = end + 1;
    }
    if (!root && stack.length === 0) {
      if (name !== "svg") reject("la raíz no es <svg>");
      if (attrs.get("xmlns") !== SVG_NS) reject("la raíz <svg> debe declarar xmlns de SVG");
    }
    const node = { name, attrs, children: [] };
    if (stack.length === 0) {
      if (root) reject("más de una raíz");
      root = node;
    } else {
      stack[stack.length - 1].children.push(node);
    }
    if (!selfClose) {
      if (stack.length >= MAX_DEPTH) reject("anidación demasiado profunda");
      stack.push(node);
    }
    i = p;
  }
  if (stack.length) reject("etiquetas sin cerrar");
  if (!root) reject("no es un SVG");
  return root;
}

/**
 * Cuenta los nodos tras expandir cada <use> y cada referencia url(#id) (mask, clip-path, fill, stroke y,
 * si aparecieran, filter/marker*): memoizado, sin recursión exponencial. Rechaza ids repetidos, <use> sin
 * destino, <use> con href y xlink:href distintos, ciclos y expansiones enormes (bomba de <use>, de mask o
 * de clip-path anidados).
 */
const MAX_EXPANDED_NODES = 20000;
const URL_REF_ATTRS = ["mask", "clip-path", "fill", "stroke", "filter", "marker", "marker-start", "marker-mid", "marker-end"];
const URL_REF_RE = /url\(#([A-Za-z][\w.-]*)\)/g;

export function checkUseExpansion(root) {
  const byId = new Map();
  const collect = (n) => {
    const id = n.attrs.get("id");
    if (id !== undefined) {
      if (byId.has(id)) reject("id repetido: " + id);
      byId.set(id, n);
    }
    n.children.forEach(collect);
  };
  collect(root);
  const memo = new Map();
  const visiting = new Set();
  const addTarget = (total, id, what) => {
    const target = byId.get(id);
    if (!target) reject(what + " sin destino: #" + id);
    return total + size(target);
  };
  const size = (n) => {
    if (memo.has(n)) return memo.get(n);
    if (visiting.has(n)) reject("ciclo en <use> o en una referencia url(#id)");
    visiting.add(n);
    let total = 1;
    for (const c of n.children) total += size(c);
    {
      const h1 = n.attrs.get("href");
      const h2 = n.attrs.get("xlink:href");
      if (h1 !== undefined && h2 !== undefined && h1 !== h2) reject("<" + n.name + "> con href y xlink:href distintos");
    }
    if (n.name === "use") {
      const href = n.attrs.get("href") ?? n.attrs.get("xlink:href");
      if (!href) reject("<use> sin destino");
      total = addTarget(total, href.slice(1), "<use>");
    }
    for (const a of URL_REF_ATTRS) {
      const v = n.attrs.get(a);
      if (!v) continue;
      for (const m of v.matchAll(URL_REF_RE)) total = addTarget(total, m[1], a);
    }
    if (total > MAX_EXPANDED_NODES) reject("expansión de <use>/mask/clip-path demasiado grande");
    visiting.delete(n);
    memo.set(n, total);
    return total;
  };
  size(root);
}

/**
 * Sanea (valida) un SVG antes de escribirlo en public/flash/img/. Todo lo que no esté en la allowlist
 * se RECHAZA. Devuelve { svg, removed: [], problem }; problem ≠ null → el archivo se descarta.
 * Un SVG aceptado sale idéntico al de entrada (solo se quita la declaración <?xml?>).
 */
export function sanitizeSvg(input) {
  try {
    checkUseExpansion(parseSvgXml(input));
  } catch (e) {
    if (e instanceof SvgRejected) return { svg: "", removed: [], problem: e.message };
    if (e instanceof RangeError) return { svg: "", removed: [], problem: "anidación de <use> demasiado profunda" };
    throw e;
  }
  const svg = minifySvg(String(input).replace(/^\uFEFF/, ""));
  // Verificación final (defensa en profundidad): ningún atributo on* ni etiqueta activa en el resultado.
  if (/[\s"'\/]on[a-z]+\s*=/i.test(svg)) return { svg: "", removed: [], problem: "atributo on* tras sanear" };
  if (/<\s*\/?\s*(?:[\w.-]+:)?(?:script|foreignobject|iframe|embed|object|style|animate|set|image)\b/i.test(svg)) {
    return { svg: "", removed: [], problem: "elemento activo tras sanear" };
  }
  return { svg, removed: [], problem: null };
}

/** null si el SVG es seguro; si no, el motivo. */
export function svgProblem(svg) {
  return sanitizeSvg(svg).problem;
}

/** Minificado simple y seguro (quita cabecera XML y espacios entre etiquetas). Idempotente. */
export function minifySvg(svg) {
  return (
    svg
      .replace(/^<\?xml[^>]*\?>/, "")
      .replace(/>\s+</g, "><")
      .replace(/\s{2,}/g, " ")
      .trim() + "\n"
  );
}

// ───────────────────────────── Catálogo ─────────────────────────────

const ITEM_KEYS = ["id", "theme", "ref", "image", "size", "name_es", "name_pt", "alt_es", "alt_pt", "node"];
const SIZE_KEYS = ["w_mm", "h_mm"];

/** Orden de claves fijo (no depende de cómo se construyó el objeto) → diffs mínimos en git. */
export function canonicalItem(item) {
  const o = {};
  for (const k of ITEM_KEYS) {
    if (!(k in item)) continue;
    o[k] = k === "size" && item.size ? Object.fromEntries(SIZE_KEYS.filter((s) => s in item.size).map((s) => [s, item.size[s]])) : item[k];
  }
  for (const k of Object.keys(item).sort()) if (!(k in o)) o[k] = item[k]; // claves extra: orden alfabético
  return o;
}

/** Un objeto por línea. */
export function formatCatalog(items) {
  return "[\n" + items.map((i) => "  " + JSON.stringify(canonicalItem(i))).join(",\n") + "\n]\n";
}

/** Cada tema necesita un código único de 3 letras en config.theme_codes; sin respaldo inventado. */
export function checkThemeCodes(themes, codes) {
  const seen = new Map();
  for (const t of themes) {
    const c = codes?.[t];
    if (!c || !/^[A-Z]{3}$/.test(c)) throw new Error("El tema «" + t + "» no tiene código de 3 letras (A–Z) en config.json → theme_codes.");
    if (seen.has(c)) throw new Error("Colisión de códigos de tema: «" + seen.get(c) + "» y «" + t + "» usan " + c + ".");
    seen.set(c, t);
  }
}

const REF_RE = /^([A-Z]{3})-(\d{3,})$/;

/** Máximo número ya usado por tema en un catálogo (para sembrar la marca de agua). */
export function highWaterFrom(catalog) {
  const hw = {};
  for (const p of catalog) {
    const m = REF_RE.exec(p.ref ?? "");
    if (m) hw[p.theme] = Math.max(hw[p.theme] ?? 0, Number(m[2]));
  }
  return hw;
}

/**
 * Referencias cortas «BOT-001» = código de tema + número. Estables y NUNCA reutilizadas:
 *  - un diseño que ya tenía referencia (mismo tema) la conserva aunque cambie el orden en Figma;
 *  - los nuevos reciben (marca de agua del tema)+1, nunca un hueco; la marca de agua se guarda en sync-state.json
 *    y solo sube, así que una referencia retirada no vuelve a asignarse aunque se borre el diseño.
 * Devuelve { refs: Map(id→ref), highWater }.
 */
export function assignRefs(items, previous, codes, highWater = {}) {
  checkThemeCodes([...new Set(items.map((i) => i.theme))], codes);
  const hw = { ...highWaterFrom(previous) };
  for (const [t, n] of Object.entries(highWater)) hw[t] = Math.max(hw[t] ?? 0, Number(n) || 0);
  const prevById = new Map(previous.map((p) => [p.id, p]));
  const refs = new Map();
  const taken = new Set();
  for (const it of items) {
    const prev = prevById.get(it.id);
    const m = prev?.ref ? REF_RE.exec(prev.ref) : null;
    if (m && prev.theme === it.theme && m[1] === codes[it.theme] && !taken.has(prev.ref)) {
      refs.set(it.id, prev.ref);
      taken.add(prev.ref);
    }
  }
  for (const it of items) {
    if (refs.has(it.id)) continue;
    const n = (hw[it.theme] ?? 0) + 1;
    hw[it.theme] = n;
    const ref = codes[it.theme] + "-" + String(n).padStart(3, "0");
    refs.set(it.id, ref);
    taken.add(ref);
  }
  return { refs, highWater: Object.fromEntries(Object.keys(hw).sort().map((k) => [k, hw[k]])) };
}
