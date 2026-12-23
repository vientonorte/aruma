// Pruebas del saneador y de las utilidades del catálogo: node --test scripts/flash/
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { sanitizeSvg, parseSvgXml, ELEMENTS, ATTRS, assignRefs, highWaterFrom, checkThemeCodes, formatCatalog, canonicalItem } from "./lib.mjs";
import { malicious, benign } from "./fixtures/payloads.mjs";

const IMG = new URL("../../public/flash/img/", import.meta.url);

for (const [name, svg] of Object.entries(malicious)) {
  test("rechaza: " + name, () => {
    const r = sanitizeSvg(svg);
    assert.ok(r.problem, "debió rechazarse y salió: " + r.svg.slice(0, 120));
    assert.equal(r.svg, "");
  });
}

test("rechaza el fixture malicious.svg original (ahora se descarta entero, no se «arregla»)", () => {
  const r = sanitizeSvg(readFileSync(new URL("./fixtures/malicious.svg", import.meta.url), "utf8"));
  assert.ok(r.problem);
});

for (const [name, svg] of Object.entries(benign)) {
  test("acepta: " + name, () => {
    const r = sanitizeSvg(svg);
    assert.equal(r.problem, null);
    // El resultado solo contiene elementos y atributos de la allowlist (reparseado y recorrido).
    const walk = (n) => {
      assert.ok(ELEMENTS.has(n.name), n.name);
      for (const a of n.attrs.keys()) assert.ok(ATTRS.has(a), a);
      n.children.forEach(walk);
    };
    walk(parseSvgXml(r.svg));
    assert.ok(!/[\s"'\/]on[a-z]+\s*=/i.test(r.svg));
  });
}

test("los 438 SVG actuales pasan sin ningún cambio", () => {
  const files = readdirSync(IMG).filter((f) => f.endsWith(".svg"));
  assert.ok(files.length >= 438, "hay " + files.length);
  for (const f of files) {
    const s = readFileSync(new URL(f, IMG), "utf8");
    const r = sanitizeSvg(s);
    assert.equal(r.problem, null, f);
    assert.equal(r.svg, s, f + " cambió");
  }
});

test("tiempo lineal: 200 KB de '<a ' repetido se rechaza al instante (sin regex cuadrática)", () => {
  const t = performance.now();
  const r = sanitizeSvg('<svg xmlns="http://www.w3.org/2000/svg">' + "<a ".repeat(60000) + "</svg>");
  assert.ok(r.problem);
  assert.ok(performance.now() - t < 500, "tardó " + (performance.now() - t) + " ms");
});


test("bomba de <use>: se rechaza al instante, no se expande", () => {
  const t = performance.now();
  const r = sanitizeSvg(malicious["bomba de <use> (10^8 nodos, ~1,6 KB)"]);
  assert.match(r.problem, /demasiado grande/);
  assert.ok(Buffer.byteLength(malicious["bomba de <use> (10^8 nodos, ~1,6 KB)"]) < 2500);
  assert.ok(performance.now() - t < 500, "tardó " + (performance.now() - t) + " ms");
});

test("cadena larga de <use> (profunda): se rechaza o se acepta sin lanzar excepción", () => {
  let s = '<rect id="l0" width="1" height="1"/>';
  for (let i = 1; i <= 9000; i++) s += '<use id="l' + i + '" href="#l' + (i - 1) + '"/>';
  const r = sanitizeSvg('<svg xmlns="http://www.w3.org/2000/svg">' + s + "</svg>");
  assert.ok(r.problem === null || typeof r.problem === "string");
});

test("use con destino válido y cadena corta se acepta", () => {
  const r = sanitizeSvg('<svg xmlns="http://www.w3.org/2000/svg"><rect id="a" width="1" height="1"/><use id="b" href="#a"/><use href="#b"/></svg>');
  assert.equal(r.problem, null);
});

test("bomba de mask 6×6 y lineal: se rechazan al instante", () => {
  for (const k of ["bomba de mask 6×6 (2,4 KB)", "bomba de clipPath 6×6", "bomba lineal de mask (~466 KB)"]) {
    const t = performance.now();
    const r = sanitizeSvg(malicious[k]);
    assert.ok(r.problem, k);
    assert.ok(performance.now() - t < 1000, k + " tardó " + (performance.now() - t) + " ms");
  }
  assert.ok(Buffer.byteLength(malicious["bomba de mask 6×6 (2,4 KB)"]) < 3000);
  const lin = Buffer.byteLength(malicious["bomba lineal de mask (~466 KB)"]);
  assert.ok(lin > 400000 && lin < 512 * 1024, "lineal: " + lin);
});

test("mask y clip-path moderados se aceptan; fill/stroke con url(#id) válido se aceptan", () => {
  assert.equal(sanitizeSvg('<svg xmlns="http://www.w3.org/2000/svg"><mask id="m"><rect width="4" height="4" fill="white"/></mask><rect width="4" height="4" mask="url(#m)"/><clipPath id="c"><rect width="2" height="2"/></clipPath><rect width="2" height="2" clip-path="url(#c)"/></svg>').problem, null);
  assert.equal(sanitizeSvg('<svg xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g"><stop offset="0" stop-color="#000"/></linearGradient></defs><path d="M0 0h1" fill="url(#g)" stroke="url(#g)"/></svg>').problem, null);
});

test("use con href y xlink:href iguales se acepta", () => {
  assert.equal(sanitizeSvg('<svg xmlns="http://www.w3.org/2000/svg"><rect id="a" width="1" height="1"/><use xmlns:xlink="http://www.w3.org/1999/xlink" href="#a" xlink:href="#a"/></svg>').problem, null);
});

test("assignRefs: conserva, no reutiliza (marca de agua) y no rellena huecos", () => {
  const codes = { botanica: "BOT", cafe: "CAF" };
  const prev = [
    { id: "a", theme: "botanica", ref: "BOT-001" },
    { id: "b", theme: "botanica", ref: "BOT-002" },
    { id: "c", theme: "botanica", ref: "BOT-003" },
  ];
  // c desaparece y llega d: d NO hereda BOT-003 si ya estaba en la marca de agua
  const hw = highWaterFrom(prev);
  assert.equal(hw.botanica, 3);
  const r1 = assignRefs([{ id: "b", theme: "botanica" }, { id: "a", theme: "botanica" }, { id: "d", theme: "botanica" }], prev, codes, hw);
  assert.equal(r1.refs.get("a"), "BOT-001");
  assert.equal(r1.refs.get("b"), "BOT-002");
  assert.equal(r1.refs.get("d"), "BOT-004");
  // segunda sync solo con el catálogo nuevo (sin c): la marca de agua guardada impide BOT-003 y BOT-004
  const prev2 = [{ id: "a", theme: "botanica", ref: "BOT-001" }, { id: "d", theme: "botanica", ref: "BOT-004" }];
  const r2 = assignRefs([{ id: "a", theme: "botanica" }, { id: "e", theme: "botanica" }], prev2, codes, r1.highWater);
  assert.equal(r2.refs.get("e"), "BOT-005");
  // retiran el último (BOT-005) y llega otro: con marca de agua guardada no se reutiliza
  const r3 = assignRefs([{ id: "a", theme: "botanica" }, { id: "f", theme: "botanica" }], [{ id: "a", theme: "botanica", ref: "BOT-001" }], codes, r2.highWater);
  assert.equal(r3.refs.get("f"), "BOT-006");
  assert.deepEqual(r3.highWater, { botanica: 6 });
});

test("checkThemeCodes: falta o colisión → error", () => {
  assert.throws(() => checkThemeCodes(["a", "b"], { a: "AAA" }), /no tiene código/);
  assert.throws(() => checkThemeCodes(["a", "b"], { a: "AAA", b: "AAA" }), /Colisión/);
  assert.throws(() => checkThemeCodes(["a"], { a: "aa" }), /3 letras/);
  checkThemeCodes(["a", "b"], { a: "AAA", b: "BBB" });
});

test("catálogo: orden de claves estable sin importar cómo se construyó el objeto", () => {
  const a = { node: "1:1", alt_pt: "p", alt_es: "e", name_pt: "p", name_es: "e", size: { h_mm: 50, w_mm: 30 }, image: "flash/img/x.svg", ref: "BOT-001", theme: "botanica", id: "x" };
  const b = canonicalItem({ id: "x", theme: "botanica", ref: "BOT-001", image: "flash/img/x.svg", size: { w_mm: 30, h_mm: 50 }, name_es: "e", name_pt: "p", alt_es: "e", alt_pt: "p", node: "1:1" });
  assert.equal(formatCatalog([a]), formatCatalog([b]));
  assert.deepEqual(Object.keys(canonicalItem(a)), ["id", "theme", "ref", "image", "size", "name_es", "name_pt", "alt_es", "alt_pt", "node"]);
});

test("el catálogo actual ya está en formato canónico (formatCatalog no produce diff)", () => {
  const raw = readFileSync(new URL("../../public/flash/catalog.json", import.meta.url), "utf8");
  assert.equal(formatCatalog(JSON.parse(raw)), raw);
});

import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, symlinkSync, chmodSync, renameSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const GUARD = fileURLToPath(new URL("./guard-staged.mjs", import.meta.url));
function repo() {
  const d = mkdtempSync(join(tmpdir(), "guard-"));
  const g = (...a) => execFileSync("git", a, { cwd: d, encoding: "utf8" });
  g("init", "-q");
  mkdirSync(join(d, "public/flash/img"), { recursive: true });
  mkdirSync(join(d, "app"), { recursive: true });
  writeFileSync(join(d, "public/flash/img/a-01.svg"), "<svg/>");
  writeFileSync(join(d, "public/flash/catalog.json"), "[]");
  writeFileSync(join(d, "public/flash/config.json"), "{}");
  writeFileSync(join(d, "app/page.tsx"), "x");
  g("add", "-A"); g("-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qm", "base");
  return d;
}
const run = (d) => spawnSync("node", [GUARD, "--stage"], { cwd: d, encoding: "utf8" });

test("guard-staged: cambio normal en public/flash → OK", () => {
  const d = repo();
  writeFileSync(join(d, "public/flash/img/b-01.svg"), "<svg/>");
  writeFileSync(join(d, "public/flash/catalog.json"), "[1]");
  const r = run(d); assert.equal(r.status, 0, r.stdout); assert.match(r.stdout, /OK/);
  rmSync(d, { recursive: true });
});
test("guard-staged: sin cambios → OK sin changed", () => {
  const d = repo(); const r = run(d); assert.equal(r.status, 0); assert.match(r.stdout, /sin cambios/); rmSync(d, { recursive: true });
});
test("guard-staged: cambio fuera de public/flash → falla", () => {
  const d = repo(); writeFileSync(join(d, "app/page.tsx"), "y"); writeFileSync(join(d, "public/flash/catalog.json"), "[1]");
  const r = run(d); assert.equal(r.status, 1); assert.match(r.stdout, /fuera de public\/flash/); rmSync(d, { recursive: true });
});
test("guard-staged: archivo nuevo sin seguimiento fuera de public/flash → falla", () => {
  const d = repo(); writeFileSync(join(d, ".github-evil.yml"), "x"); const r = run(d); assert.equal(r.status, 1); rmSync(d, { recursive: true });
});
test("guard-staged: config.json no se puede tocar", () => {
  const d = repo(); writeFileSync(join(d, "public/flash/config.json"), '{"a":1}'); const r = run(d); assert.equal(r.status, 1); assert.match(r.stdout, /ruta no permitida/); rmSync(d, { recursive: true });
});
test("guard-staged: extensión o subcarpeta no permitida → falla", () => {
  const d = repo(); writeFileSync(join(d, "public/flash/img/x.html"), "x"); assert.equal(run(d).status, 1);
  rmSync(join(d, "public/flash/img/x.html")); mkdirSync(join(d, "public/flash/img/sub")); writeFileSync(join(d, "public/flash/img/sub/x-01.svg"), "<svg/>"); assert.equal(run(d).status, 1);
  rmSync(d, { recursive: true });
});
test("guard-staged: renombre desde/hacia fuera de public/flash → falla", () => {
  const d = repo(); renameSync(join(d, "app/page.tsx"), join(d, "public/flash/img/page-01.svg")); const r = run(d); assert.equal(r.status, 1); rmSync(d, { recursive: true });
});
test("guard-staged: enlace simbólico o ejecutable → falla", () => {
  let d = repo(); symlinkSync("/etc/passwd", join(d, "public/flash/img/link-01.svg")); let r = run(d); assert.equal(r.status, 1); assert.match(r.stdout, /modo de archivo/); rmSync(d, { recursive: true });
  d = repo(); writeFileSync(join(d, "public/flash/img/exe-01.svg"), "<svg/>"); chmodSync(join(d, "public/flash/img/exe-01.svg"), 0o755); r = run(d); assert.equal(r.status, 1); rmSync(d, { recursive: true });
});
test("guard-staged: borrar un SVG es válido", () => {
  const d = repo(); rmSync(join(d, "public/flash/img/a-01.svg")); const r = run(d); assert.equal(r.status, 0, r.stdout); rmSync(d, { recursive: true });
});
