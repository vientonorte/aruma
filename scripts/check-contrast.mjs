#!/usr/bin/env node
/**
 * Contraste WCAG 2.1 AA de los pares de color del tema (valores de Figma + derivados).
 * Uso: npm run a11y:contrast  — sale con código 1 si algún par falla.
 */
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lin = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const L = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a, b) => {
  const [x, y] = [L(a), L(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
/** Mezcla fg con opacidad `a` sobre bg (equivale a rgb(fg / a) pintado encima de bg). */
const over = (fg, a, bg) => fg.map((c, i) => Math.round(c * a + bg[i] * (1 - a)));

const N = hex('#000000'), W = hex('#ffffff'), G = hex('#333333'), C = hex('#f5f0e8');
const B6 = hex('#2d764b'), B7 = hex('#245d3c'), BT = hex('#dcefe1'), B3 = hex('#8bcaa0');
const DANGER = hex('#b91c1c'), INFO = hex('#1e40af'), WARN = hex('#d97706');

const pairs = [
  // [nombre, fg, bg, mínimo]  (4.5 texto normal · 3 texto grande / componentes UI)
  ['Tema crema · texto principal (negro) / fondo crema', N, C, 4.5],
  ['Tema crema · texto secundario (#333) / fondo crema', G, C, 4.5],
  ['Tema crema · texto (negro) / superficie blanca', N, W, 4.5],
  ['Tema crema · texto secundario (#333) / superficie blanca', G, W, 4.5],
  ['Tema crema · placeholder (#333 al 80 %) / blanco', over(G, 0.8, W), W, 4.5],
  ['Panel negro del hero · blanco / negro', W, N, 4.5],
  ['Banda CTA · negro / crema', N, C, 4.5],
  ['Verde 600 (#2D764B) texto / crema', B6, C, 4.5],
  ['Verde 600 (#2D764B) texto / blanco', B6, W, 4.5],
  ['Botón verde · blanco / verde 600', W, B6, 4.5],
  ['Verde 700 (#245D3C) texto / crema', B7, C, 4.5],
  ['Verde 700 (#245D3C) texto / blanco', B7, W, 4.5],
  ['Insignia éxito · verde 700 / verde-tinte (#DCEFE1)', B7, BT, 4.5],
  ['Error (#B91C1C) texto / crema', DANGER, C, 4.5],
  ['Error (#B91C1C) texto / blanco', DANGER, W, 4.5],
  ['Info (#1E40AF) texto / crema', INFO, C, 4.5],
  ['Aviso (#D97706) solo ícono / blanco', WARN, W, 3],
  // Verde como texto sobre fondo OSCURO (panel negro del hero): el verde 300 (#8BCAA0) pasa AA; el 600 no (ver REF).
  ['Verde 300 (#8BCAA0) texto / negro', B3, N, 4.5],
  ['Tarjetas «Cuatro artes» · verde 700 (summary y detalle) / blanco', B7, W, 4.5],
  ['Foco negro / blanco en summary de tarjeta (no texto)', N, W, 3],
  ['Foco negro / crema (no texto)', N, C, 3],
  ['Foco negro / blanco (no texto)', N, W, 3],
  ['Foco blanco / panel negro (no texto)', W, N, 3],
  ['Borde de campo (negro 50 %) / blanco (no texto)', over(N, 0.5, W), W, 3],
  ['Borde de campo (negro 50 %) / crema (no texto)', over(N, 0.5, C), C, 3],
];
let fail = 0;
for (const [name, fg, bg, min] of pairs) {
  const r = ratio(fg, bg);
  const ok = r >= min;
  if (!ok) fail++;
  console.log(`${ok ? 'OK  ' : 'FALLA'} ${r.toFixed(2).padStart(5)}:1 (mín ${min})  ${name}`);
}
// Referencia: pares prohibidos / tema oscuro opcional
const ref = [
  ['REF · blanco / #3D9461 (verde antiguo, texto normal)', W, hex('#3d9461')],
  ['REF · tema oscuro: verde 600 texto / negro', B6, N],
  ['REF · tema oscuro: botón verde (blanco / verde 600) sin cambios', W, B6],
  ['REF · tema oscuro: crema / negro', C, N],
  ['REF · tema oscuro: crema / #333', C, G],
  ['REF · tema oscuro: blanco / #333', W, G],
];
console.log('— referencia —');
for (const [name, fg, bg] of ref) console.log(`      ${ratio(fg, bg).toFixed(2).padStart(5)}:1  ${name}`);
process.exit(fail ? 1 : 0);
