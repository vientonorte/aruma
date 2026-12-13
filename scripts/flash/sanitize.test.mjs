// Prueba del saneo de SVG: node --test scripts/flash/sanitize.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { minifySvg, sanitizeSvg } from "./lib.mjs";

const malicious = readFileSync(new URL("./fixtures/malicious.svg", import.meta.url), "utf8");

test("quita todo el contenido activo del SVG malicioso", () => {
  const r = sanitizeSvg(malicious);
  assert.equal(r.problem, null);
  const out = r.svg.toLowerCase();
  for (const bad of ["<script", "foreignobject", "<iframe", "onload", "onclick", "onmouseover", "javascript:", "evil.example", "data:text/html", "<set"]) {
    assert.ok(!out.includes(bad), "quedó: " + bad);
  }
  assert.ok(r.removed.length >= 8, "se esperaba quitar varios elementos, quitados: " + r.removed.length);
});

test("conserva el dibujo y las referencias internas seguras", () => {
  const out = sanitizeSvg(malicious).svg;
  assert.match(out, /<path d="M70 70 C 80 80, 90 90, 100 100"/);
  assert.match(out, /<path d="M10 10h20v20z"/);
  assert.match(out, /href="#ok"/);
  assert.match(out, /data:image\/png;base64/);
  assert.match(out, /url\(#grad\)/);
});

test("rechaza lo que no es SVG", () => {
  assert.ok(sanitizeSvg("<html><body>hola</body></html>").problem);
  assert.ok(sanitizeSvg("").problem);
});

test("los  SVG del catálogo actual no cambian al sanearlos", () => {
  const dir = new URL("../../public/flash/img/", import.meta.url);
  const files = readdirSync(dir).filter((f) => f.endsWith(".svg"));
  assert.ok(files.length > 0);
  for (const f of files) {
    const s = readFileSync(new URL(f, dir), "utf8");
    const r = sanitizeSvg(s);
    assert.equal(r.problem, null, f);
    assert.equal(r.removed.length, 0, f + " perdió: " + r.removed.join(", "));
    assert.equal(minifySvg(r.svg), s, f + " cambió de formato");
  }
});
