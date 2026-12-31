import { readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(path.join(root, "package.json"));
const ts = require("typescript");
const cache = new Map();

/** Carga los módulos TypeScript reales del catálogo sin añadir dependencias. */
export function load(name, from = path.join(root, "index.js")) {
  if (!name.startsWith("@/") && !name.startsWith(".")) return require(name);
  const base = name.startsWith("@/") ? path.join(root, name.slice(2)) : path.resolve(path.dirname(from), name);
  const file = [base, base + ".ts", base + ".tsx", path.join(base, "index.ts")].find(
    (p) => existsSync(p) && /\.(ts|tsx|json)$/.test(p),
  );
  if (!file) throw new Error("No se encontró " + name);
  if (cache.has(file)) return cache.get(file).exports;
  const source = readFileSync(file, "utf8");
  const mod = { exports: {} };
  cache.set(file, mod);
  if (file.endsWith(".json")) {
    const data = JSON.parse(source);
    mod.exports = { __esModule: true, default: data };
    return mod.exports;
  }
  const { outputText } = ts.transpileModule(source, {
    fileName: file,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  });
  new Function("require", "module", "exports", outputText)((n) => load(n, file), mod, mod.exports);
  return mod.exports;
}
