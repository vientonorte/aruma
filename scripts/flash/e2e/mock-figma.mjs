// Figma simulado para probar scripts/flash/figma-sync.mjs de punta a punta (solo 127.0.0.1).
//   MODE=same|change|change2|evil|evil-prefixed|evil-xhtml|badhost|oversize|ctype|hang  PORT=… SVG_DIR=carpeta con los SVG base  node mock-figma.mjs
import http from "node:http";
import { readFileSync } from "node:fs";
const frames = JSON.parse(readFileSync(new URL("./figma-structure.json", import.meta.url), "utf8"));
const MODE = process.env.MODE || "same";
const SRC = process.env.SVG_DIR;
const PORT = Number(process.env.PORT);
const TOKEN = "test-token";

const secs = new Map();
for (const f of frames) {
  if (!secs.has(f.section)) secs.set(f.section, { id: f.section, name: f.sectionName, type: "SECTION", children: [] });
  secs.get(f.section).children.push({ id: f.node, name: f.name, type: "FRAME", children: [{ id: f.inner.node, type: "FRAME", absoluteBoundingBox: { width: f.inner.w, height: f.inner.h } }] });
}
// Ghibli (58:11): nunca debe entrar al catálogo.
const ghibli = { id: "58:11", name: "Personajes Ghibli — apartado (no usar, revisar) · 41", type: "SECTION", children: [{ id: "99:1", name: "ghibli-castillo-01", type: "FRAME", children: [] }] };
const list = [...secs.values(), ghibli];
const NEW = (id, name) => ({ id, name, type: "FRAME", children: [{ id: id + "0", type: "FRAME", absoluteBoundingBox: { width: 100, height: 200 } }] });
if (MODE === "change") { // quita el primer diseño de Botánica y agrega uno nuevo (y cambia un SVG, ver abajo)
  list[0].children = list[0].children.slice(1);
  list[0].children.push(NEW("500:1", "botanica-nuevo-prueba-01"));
}
if (MODE === "change2") { // como change, pero además quita el diseño nuevo de antes y agrega otro: no debe heredar su referencia
  list[0].children = list[0].children.slice(1);
  list[0].children.push(NEW("500:3", "botanica-otro-prueba-01"));
}
const CLEAN_NEW = '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240"><path d="M0 0h10v10z"/></svg>';
const TARGET = "botanica-cactus-01";
const version = { same: "v1", change: "v2", change2: "v3" }[MODE] ?? "v9";

http.createServer((req, res) => {
  const u = new URL(req.url, "http://x");
  res.setHeader("content-type", "application/json");
  if (u.pathname.startsWith("/v1/") && req.headers["x-figma-token"] !== TOKEN) { res.statusCode = 403; return res.end("{}"); }
  if (u.pathname.startsWith("/v1/files/") && u.pathname.endsWith("/nodes")) {
    return res.end(JSON.stringify({ version, lastModified: "2026-12-13T00:00:00Z", nodes: { "58:2": { document: { id: "58:2", children: list } } } }));
  }
  if (u.pathname.startsWith("/v1/images/")) {
    const images = {};
    for (const id of u.searchParams.get("ids").split(",")) images[id] = (MODE === "badhost" ? "https://evil.example" : "http://127.0.0.1:" + PORT) + "/svg/" + encodeURIComponent(id);
    return res.end(JSON.stringify({ err: null, images }));
  }
  if (u.pathname.startsWith("/svg/")) {
    const id = decodeURIComponent(u.pathname.slice(5));
    const fr = frames.find((f) => f.node === id);
    res.setHeader("content-type", MODE === "ctype" ? "text/html" : "image/svg+xml");
    if (id === "500:1" || id === "500:3") return res.end(CLEAN_NEW);
    let svg = readFileSync(SRC + "/" + fr.name + ".svg", "utf8");
    const hit = fr.name === TARGET;
    if (MODE === "change" && hit) svg = svg.replace("<svg ", '<svg version="1.1" ');
    if (MODE === "evil" && hit) svg = svg.replace("</svg>", "<script>alert(1)<\/script></svg>");
    if (MODE === "evil-prefixed" && hit) svg = svg.replace("</svg>", '<svg:script xmlns:svg="http://www.w3.org/2000/svg">alert(1)</svg:script></svg>');
    if (MODE === "evil-xhtml" && hit) svg = svg.replace("</svg>", '<h:script xmlns:h="http://www.w3.org/1999/xhtml">alert(1)</h:script></svg>');
    if (MODE === "oversize" && hit) svg = svg.replace("</svg>", "<g>" + '<path d="M0 0h1"/>'.repeat(40000) + "</g></svg>");
    if (MODE === "hang" && hit) return; // nunca responde → debe cortar por timeout
    return res.end(svg);
  }
  res.statusCode = 404; res.end("{}");
}).listen(PORT, "127.0.0.1", () => console.log("mock up", MODE));
