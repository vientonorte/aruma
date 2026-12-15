#!/usr/bin/env bash
# Prueba de punta a punta del sync contra un Figma simulado (sin red externa, sin token real).
#   bash scripts/flash/e2e/run-e2e.sh [carpeta-de-salida]     (por defecto /workspace/aruma-flash-sync-e2e)
# Copia scripts/flash y public/flash a una carpeta temporal con su propio git y corre cada escenario sobre esa copia.
set -uo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$HERE/../../.." && pwd)"
OUT="${1:-}"; [ -z "$OUT" ] && OUT=/workspace/aruma-flash-sync-e2e
WORK="$(mktemp -d)"
mkdir -p "$OUT/logs" "$OUT/diffs"
rm -f "$OUT"/logs/* "$OUT"/diffs/*
PORT=$((20000 + RANDOM % 20000))
pass=0; fail=0
RESULTS="$OUT/results.txt"; : > "$RESULTS"

setup() {  # copia limpia + commit base
  rm -rf "$WORK/r"; mkdir -p "$WORK/r/public" "$WORK/r/scripts"
  cp -r "$REPO/public/flash" "$WORK/r/public/flash"; cp -r "$REPO/scripts/flash" "$WORK/r/scripts/flash"
  rm -f "$WORK/r/public/flash/sync-state.json"
  ( cd "$WORK/r" && git init -q && git add -A && git -c user.name=e2e -c user.email=e2e@example.invalid commit -qm base )
}
start_mock() { MODE="$1" PORT=$PORT SVG_DIR="$REPO/public/flash/img" node "$HERE/mock-figma.mjs" > "$WORK/mock.log" 2>&1 & MOCK=$!; sleep 1; }
stop_mock() { kill "$MOCK" 2>/dev/null; wait "$MOCK" 2>/dev/null; }
run_sync() {  # $1=nombre $2=modo $3=token (vacío = sin token) $4..=variables extra
  local name="$1" mode="$2" tok="$3"; shift 3
  start_mock "$mode"
  ( cd "$WORK/r" && env FIGMA_API_BASE="http://127.0.0.1:$PORT" FIGMA_TOKEN="$tok" "$@" node scripts/flash/figma-sync.mjs ) > "$OUT/logs/$name.log" 2>&1
  local code=$?
  stop_mock
  echo "exit=$code" >> "$OUT/logs/$name.log"
  ( cd "$WORK/r" && git add -A && git diff --cached --stat | tail -40 > "$OUT/diffs/$name.stat"; git diff --cached --name-status | sed 's/\t/ /' > "$OUT/diffs/$name.names"; git diff --cached -- public/flash/catalog.json public/flash/sync-state.json > "$OUT/diffs/$name.patch"; git reset -q )
  return $code
}
check() {  # $1=descripción  $2=comando de comprobación (en $WORK/r)
  if ( cd "$WORK/r" && eval "$2" ) >> "$OUT/logs/checks.log" 2>&1; then echo "PASS  $1" | tee -a "$RESULTS"; pass=$((pass+1)); else echo "FAIL  $1" | tee -a "$RESULTS"; fail=$((fail+1)); fi
}
commit_state() { ( cd "$WORK/r" && git add -A && git -c user.name=e2e -c user.email=e2e@example.invalid commit -qm "$1" --allow-empty ); }
: > "$OUT/logs/checks.log"
L() { echo "$OUT/logs/$1.log"; }

echo "== 01 sin token: sale en 0 con aviso, sin cambios =="
setup; run_sync 01-sin-token same ""; code=$?
check "01 exit 0" "[ $code -eq 0 ]"
check "01 aviso claro (Environment figma-sync)" "grep -q 'figma-sync' '$(L 01-sin-token)'"
check "01 sin cambios en el árbol" "[ -z \"\$(git status --porcelain)\" ]"

echo "== 02 token inválido: falla sin escribir ni filtrar el token =="
setup; run_sync 02-token-invalido same wrong-token; code=$?
check "02 exit distinto de 0" "[ $code -ne 0 ]"
check "02 el token no aparece en el log" "! grep -q 'wrong-token' '$(L 02-token-invalido)'"
check "02 sin cambios en el árbol" "[ -z \"\$(git status --porcelain)\" ]"

echo "== 03 Figma igual al catálogo: 0 SVG cambiados; segunda corrida usa el atajo por versión =="
setup; run_sync 03a-igual same test-token; code=$?
check "03a exit 0 y 0 SVG escritos" "[ $code -eq 0 ] && grep -q 'SVG escritos/cambiados: 0' '$(L 03a-igual)'"
check "03a catalog.json idéntico (formato canónico)" "git diff --quiet -- public/flash/catalog.json"
check "03a solo aparece sync-state.json (primera corrida)" "[ \"\$(git status --porcelain | wc -l)\" -eq 1 ] && git status --porcelain | grep -q 'sync-state.json'"
commit_state "estado inicial"
run_sync 03b-igual-segunda same test-token; code=$?
check "03b atajo «Sin cambios en Figma» y árbol limpio" "[ $code -eq 0 ] && grep -q 'Sin cambios en Figma' '$(L 03b-igual-segunda)' && [ -z \"\$(git status --porcelain)\" ]"

echo "== 04 cambios: un diseño menos, uno nuevo, un SVG modificado, sin reutilizar refs =="
run_sync 04a-cambios change test-token; code=$?
check "04a exit 0" "[ $code -eq 0 ]"
check "04a el nuevo diseño recibe BOT-023 (marca de agua 22 + 1)" "grep -q '\"id\":\"botanica-nuevo-prueba-01\",\"theme\":\"botanica\",\"ref\":\"BOT-023\"' public/flash/catalog.json"
check "04a se borró el SVG del diseño quitado" "[ ! -e public/flash/img/botanica-amapola-01.svg ]"
check "04a el SVG modificado cambió" "grep -q 'version=\"1.1\"' public/flash/img/botanica-cactus-01.svg"
check "04a solo cambian rutas de public/flash/" "! git status --porcelain | cut -c4- | grep -v '^public/flash/'"
check "04a ningún diseño Ghibli" "! grep -qi ghibli public/flash/catalog.json && [ ! -e public/flash/img/ghibli-castillo-01.svg ]"
check "04a verify.mjs pasa sobre el resultado" "node scripts/flash/verify.mjs"
commit_state "sync 1"
run_sync 04b-cambios-2 change2 test-token; code=$?
check "04b el diseño BOT-023 retirado NO se reutiliza (nuevo = BOT-024)" "grep -q '\"id\":\"botanica-otro-prueba-01\",\"theme\":\"botanica\",\"ref\":\"BOT-024\"' public/flash/catalog.json && ! grep -q 'BOT-023' public/flash/catalog.json"
check "04b marca de agua guardada en sync-state.json" "grep -q '\"botanica\": 24' public/flash/sync-state.json"
check "04b verify.mjs pasa sobre el resultado" "node scripts/flash/verify.mjs"

for m in evil evil-prefixed evil-xhtml; do
  echo "== 05 $m: el SVG con script se rechaza, el resto sincroniza =="
  setup; run_sync 05-$m $m test-token; code=$?
  check "05 $m exit 0 y rechazo en el log" "[ $code -eq 0 ] && grep -q 'botanica-cactus-01: SVG rechazado' '$(L 05-$m)'"
  check "05 $m el SVG del diseño atacado queda como estaba (sin script)" "git diff --quiet -- public/flash/img/botanica-cactus-01.svg && ! grep -qi script public/flash/img/botanica-cactus-01.svg"
  check "05 $m ningún SVG del árbol contiene script" "! grep -rliE 'script' public/flash/img"
  check "05 $m verify.mjs pasa" "node scripts/flash/verify.mjs"
done

echo "== 06 host de exportación no permitido: aborta sin escribir =="
setup; run_sync 06-host-no-permitido badhost test-token; code=$?
check "06 exit distinto de 0 (todas las descargas rechazadas)" "[ $code -ne 0 ]"
check "06 motivo: host no permitido" "grep -q 'host de exportación no permitido' '$(L 06-host-no-permitido)'"
check "06 sin cambios en public/flash/img" "[ -z \"\$(git status --porcelain -- public/flash/img)\" ]"

echo "== 07 respuesta enorme (>512 KB): se rechaza ese diseño =="
setup; run_sync 07-demasiado-grande oversize test-token; code=$?
check "07 rechazado por tamaño y el resto sincroniza" "[ $code -eq 0 ] && grep -q 'botanica-cactus-01: respuesta demasiado grande' '$(L 07-demasiado-grande)'"

echo "== 08 content-type incorrecto: todo se rechaza, aborta =="
setup; run_sync 08-content-type ctype test-token; code=$?
check "08 exit distinto de 0 y motivo" "[ $code -ne 0 ] && grep -q 'content-type no es image/svg+xml' '$(L 08-content-type)'"

echo "== 09 descarga colgada: corta por timeout (2 s en la prueba) =="
setup; run_sync 09-timeout hang test-token FLASH_DOWNLOAD_TIMEOUT_MS=2000; code=$?
check "09 el diseño colgado falla por timeout y el resto sincroniza" "[ $code -eq 0 ] && grep -qiE 'botanica-cactus-01: .*(timeout|aborted|timed out)' '$(L 09-timeout)'"

echo "== 10 FIGMA_API_BASE no permitido: el token nunca sale hacia otro host =="
setup; ( cd "$WORK/r" && FIGMA_API_BASE="https://evil.example" FIGMA_TOKEN=test-token node scripts/flash/figma-sync.mjs ) > "$OUT/logs/10-api-base.log" 2>&1; code=$?
check "10 exit distinto de 0 y sin petición" "[ $code -ne 0 ] && grep -q 'FIGMA_API_BASE no permitido' '$(L 10-api-base)'"

rm -rf "$WORK"
echo "RESULTADO: $pass PASS, $fail FAIL" | tee -a "$RESULTS"
[ "$fail" -eq 0 ]
