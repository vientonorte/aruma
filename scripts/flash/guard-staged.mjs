#!/usr/bin/env node
/**
 * Guardia previa al commit/push de la Action (sin npm). Se ejecuta en el repo, después de dejar el resultado del sync en public/flash/.
 *   node scripts/flash/guard-staged.mjs [--stage]      (--stage hace git add -A -- public/flash antes de revisar)
 * Falla (exit 1) si:
 *  - hay CUALQUIER cambio (sin/con staging, incluidos archivos nuevos) fuera de public/flash/;
 *  - algún cambio no es A (agregado), M (modificado) o D (borrado) — sin renombres, copias ni cambios de tipo;
 *  - una ruta tocada no es public/flash/img/<id>.svg, public/flash/catalog.json o public/flash/sync-state.json
 *    (en particular: ni config.json ni otras extensiones ni subcarpetas);
 *  - un archivo agregado/modificado no es regular 100644 (ni ejecutable, ni enlace simbólico, ni submódulo).
 * Imprime «changed=true|false» a GITHUB_OUTPUT si existe.
 */
import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";

const git = (...a) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const ALLOWED = /^public\/flash\/(?:img\/[a-z0-9][a-z0-9-]{0,80}\.svg|catalog\.json|sync-state\.json)$/;
const errors = [];

if (process.argv.includes("--stage")) git("add", "-A", "--", "public/flash");

// 1) Todo lo que git ve como distinto, esté o no en el índice.
const status = git("status", "--porcelain", "-z", "--untracked-files=all").split("\0").filter(Boolean);
for (let i = 0; i < status.length; i++) {
  const entry = status[i];
  const xy = entry.slice(0, 2), path = entry.slice(3);
  if (xy[0] === "R" || xy[0] === "C") i++; // -z: el origen del renombre viene como entrada aparte
  if (!path.startsWith("public/flash/")) errors.push("cambio fuera de public/flash/: " + JSON.stringify(path));
}

// 2) Lo que quedó en el índice: estados, rutas y modos.
const raw = git("diff", "--cached", "--raw", "--no-renames", "-z").split("\0").filter(Boolean);
let n = 0;
for (let i = 0; i < raw.length; i += 2) {
  const meta = raw[i].split(" "); // :oldmode newmode oldsha newsha STATUS
  const status = meta[4], newMode = meta[1], path = raw[i + 1];
  n++;
  if (!/^[AMD]$/.test(status)) errors.push("estado no permitido (" + status + "): " + JSON.stringify(path));
  if (!ALLOWED.test(path)) errors.push("ruta no permitida: " + JSON.stringify(path));
  if (status !== "D" && newMode !== "100644") errors.push("modo de archivo no permitido (" + newMode + "): " + JSON.stringify(path));
}
// 3) Nada sin stage dentro de public/flash (tras --stage no debería quedar nada).
if (process.argv.includes("--stage") && git("status", "--porcelain", "--untracked-files=all", "--", "public/flash").split("\n").some((l) => l && l[1] !== " ")) {
  errors.push("quedaron cambios sin agregar al índice en public/flash/");
}

const changed = errors.length === 0 && n > 0;
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, "changed=" + changed + "\n");
if (errors.length) {
  for (const e of errors.slice(0, 40)) console.log("::error::" + e);
  console.log("guard-staged: " + errors.length + " problema(s).");
  process.exit(1);
}
console.log(changed ? "guard-staged: OK · " + n + " archivo(s) cambiado(s), todos en public/flash/." : "guard-staged: sin cambios en public/flash/.");
