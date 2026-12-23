#!/usr/bin/env node
/**
 * Verifica que los tokens de Figma (colors.ts / spacing.ts) coincidan con el @theme
 * (figma-variables.css) y que no queden colores hardcodeados ni el verde #3D9461.
 * Uso: npm run tokens:check
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const read = (p) => readFileSync(join(root, p), 'utf8');
const code = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/([^:])\/\/.*$/gm, '$1');
let fail = 0;
const err = (m) => { fail++; console.error('FALLA ' + m); };

const css = read('lib/design-system/tokens/figma-variables.css');
const ts = read('lib/design-system/tokens/colors.ts');
const sp = read('lib/design-system/tokens/spacing.ts');

// Figma · ARUMA / Marca (leído del archivo Figma el 2026-12-09)
const FIGMA = { negro: '#000000', blanco: '#ffffff', 'gris-texto': '#333333', acento: '#f5f0e8' };
const TS_KEY = { negro: 'negro', blanco: 'blanco', 'gris-texto': 'grisTexto', acento: 'acento' };
for (const [name, val] of Object.entries(FIGMA)) {
  const c = css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!c || c[1].toLowerCase() !== val) err(`CSS --color-${name} ≠ Figma ${val} (${c?.[1]})`);
  const t = ts.match(new RegExp(`${TS_KEY[name]}:\\s*'(#[0-9a-fA-F]{6})'`));
  if (!t || t[1].toLowerCase() !== val) err(`TS figmaColors.${TS_KEY[name]} ≠ Figma ${val} (${t?.[1]})`);
}
// Figma · ARUMA / Espaciado
for (const n of [8, 16, 24, 32, 48, 64, 80, 96]) {
  if (!new RegExp(`--figma-space-${n}:\\s*${n}px`).test(css)) err(`CSS --figma-space-${n} ausente o distinto`);
  if (!new RegExp(`\\b${n}:\\s*${n},`).test(sp.split('export const spacing')[0])) err(`TS figmaSpace[${n}] ausente o distinto`);
}

// Sin hex hardcodeados fuera de tokens (y brand/social-media, que documentan paletas)
const ALLOWED_FILES = [/tokens\//, /app\/(?:\(es\)\/)?social-media\//, /README\.md$/];
const walk = (d) => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
for (const dir of ['app', 'components', 'lib']) {
  for (const f of walk(join(root, dir))) {
    const rel = relative(root, f);
    if (!/\.(tsx?|css)$/.test(f) || ALLOWED_FILES.some((r) => r.test(rel))) continue;
    const src = code(readFileSync(f, 'utf8'));
    for (const m of src.matchAll(/#[0-9a-fA-F]{6}\b/g)) err(`${rel}: color hardcodeado ${m[0]}`);
  }
}
// #3D9461 prohibido en todo el repo de código
for (const dir of ['app', 'components', 'lib']) {
  for (const f of walk(join(root, dir))) {
    if (!/\.(tsx?|css)$/.test(f)) continue;
    if (/#3d9461/i.test(code(readFileSync(f, 'utf8')))) err(`${relative(root, f)}: contiene #3D9461 (usar verde 600 #2D764B)`);
  }
}
// Fuente: sin «SF Pro» en la pila
for (const f of ['app/globals.css', 'lib/design-system/tokens/figma-variables.css', 'lib/design-system/tokens/typography.ts']) {
  const src = read(f).replace(/\/\/.*|\/\*[\s\S]*?\*\//g, '');
  if (/SF Pro/.test(src)) err(`${f}: «SF Pro» en la pila de fuentes`);
}
console.log(fail ? `\n${fail} problema(s)` : 'tokens OK: Figma ⇄ CSS/TS coinciden; sin hex hardcodeados; sin #3D9461; sin SF Pro');
process.exit(fail ? 1 : 0);
