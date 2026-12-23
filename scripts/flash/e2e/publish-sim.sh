#!/usr/bin/env bash
# Simula los pasos «Commit local» y «Push … y PR» del job publish con un origin local (repo bare) y un gh de mentira.
# Extrae los bloques run: tal cual del workflow, así que prueba el YAML real.
#   bash scripts/flash/e2e/publish-sim.sh [carpeta-de-salida]
set -uo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; REPO="$(cd "$HERE/../../.." && pwd)"
OUT="${1:-}"; [ -z "$OUT" ] && OUT=/workspace/aruma-flash-sync-e2e
mkdir -p "$OUT/logs"; LOG="$OUT/logs/publish-sim.log"; : > "$LOG"; RES="$OUT/results-publish.txt"; : > "$RES"
W="$(mktemp -d)"; pass=0; fail=0
python3 - "$REPO/.github/workflows/figma-flash-sync.yml" "$W" <<'PY'
import sys, yaml
d = yaml.safe_load(open(sys.argv[1])); w = sys.argv[2]
for step in d["jobs"]["publish"]["steps"]:
    n = step.get("name", "")
    if n == "Commit local": open(w + "/commit.sh", "w").write(step["run"])
    if n.startswith("Push a chore/flash-sync"): open(w + "/push.sh", "w").write(step["run"])
PY
ok() { if eval "$2" >> "$LOG" 2>&1; then echo "PASS  $1" | tee -a "$RES"; pass=$((pass+1)); else echo "FAIL  $1" | tee -a "$RES"; fail=$((fail+1)); fi; }
mkdir -p "$W/bin"; cat > "$W/bin/gh" <<'EOF'
#!/usr/bin/env bash
echo "gh $*" >> "$GH_LOG"
if [ "$1 $2" = "pr list" ]; then
  if [ -f "$GH_FAIL" ]; then echo "gh: simulado: fallo de red" >&2; exit 1; fi
  if [ -f "$GH_STATE" ]; then
    case "$*" in *body*) cat "$GH_BODY" ;; *) echo 7 ;; esac
  fi
  exit 0
fi
save_body() { prev=""; for a in "$@"; do [ "$prev" = "--body" ] && printf '%s' "$a" > "$GH_BODY"; prev="$a"; done; }
if [ "$1 $2" = "pr create" ]; then touch "$GH_STATE"; save_body "$@"; echo "https://example.invalid/pull/7"; fi
if [ "$1 $2" = "pr edit" ]; then save_body "$@"; fi
exit 0
EOF
chmod +x "$W/bin/gh"
export PATH="$W/bin:$PATH" GH_LOG="$W/gh.log" GH_STATE="$W/gh.state" GH_BODY="$W/gh.body" GH_FAIL="$W/gh.fail" GITHUB_REPOSITORY=vientonorte/aruma SYNC_BRANCH=chore/flash-sync GITHUB_ENV="$W/env" RUNNER_TEMP="$W"
git init -q --bare "$W/origin.git"
mkdir "$W/w" && cd "$W/w" && git init -q -b main && mkdir -p public/flash/img && echo '[]' > public/flash/catalog.json && echo '<svg/>' > public/flash/img/a-01.svg
git add -A && git -c user.name=t -c user.email=t@t commit -qm base && git remote add origin "$W/origin.git" && git push -q origin main
newstate() { git checkout -q -f main; git clean -qfd; echo "$1" > public/flash/catalog.json; git add -A -- public/flash; }
runpub() {  # $1 = SEEN_SHA
  : > "$W/env"
  ( export SEEN_SHA="$1" PUSH_TOKEN="ghp_FAKETOKEN123"; git branch -D chore/flash-sync -q 2>/dev/null; bash -e "$W/commit.sh" && set -a && . "$W/env" && set +a && bash -e "$W/push.sh" )
}
echo "== A: la rama no existe: push + PR nuevo =="
newstate '[1]'; runpub ""; code=$?
ok "A exit 0" "[ $code -eq 0 ]"
ok "A la rama quedó en origin" "git --git-dir=$W/origin.git rev-parse refs/heads/chore/flash-sync"
ok "A se creó el PR (gh pr create)" "grep -q 'pr create' $GH_LOG"
ok "A el token no quedó en .git/config del checkout" "! grep -rq FAKETOKEN .git/config"
SEEN=$(git --git-dir="$W/origin.git" rev-parse refs/heads/chore/flash-sync)
echo "== B: mismo árbol otra vez: no se empuja, el PR se edita =="
: > "$GH_LOG"; newstate '[1]'; runpub "$SEEN"; code=$?
ok "B exit 0" "[ $code -eq 0 ]"
ok "B la rama de origin no cambió" "[ \"\$(git --git-dir=$W/origin.git rev-parse refs/heads/chore/flash-sync)\" = \"$SEEN\" ]"
ok "B PR editado (gh pr edit), no creado" "grep -q 'pr edit' $GH_LOG && ! grep -q 'pr create' $GH_LOG"
echo "== C: árbol distinto, nadie tocó la rama: force-with-lease actualiza =="
newstate '[1,2]'; runpub "$SEEN"; code=$?
ok "C exit 0 y la rama avanzó" "[ $code -eq 0 ] && [ \"\$(git --git-dir=$W/origin.git rev-parse refs/heads/chore/flash-sync)\" != \"$SEEN\" ]"
SEEN2=$(git --git-dir="$W/origin.git" rev-parse refs/heads/chore/flash-sync)
echo "== D3: un humano hace amend del commit del bot (conserva autor y asunto, cambia committer y SHA): NO se pisa =="
git fetch -q origin chore/flash-sync; git checkout -q -f -B amd FETCH_HEAD; echo '[5]' > public/flash/catalog.json
git -c user.name=tl -c user.email=t@t commit -q --amend -a --no-edit
AMD=$(git rev-parse HEAD); git push -q origin amd:refs/heads/sim-amd && git --git-dir="$W/origin.git" update-ref refs/heads/chore/flash-sync "$AMD"
git checkout -q -f main; : > "$GH_LOG"
newstate '[1,2,3,4,5]'; runpub "$AMD" > "$W/d3.log" 2>&1; code=$?; cat "$W/d3.log" >> "$LOG"
ok "D3 el amend cambió el committer pero no el autor" "[ \"\$(git --git-dir=$W/origin.git log -1 --format='%ae|%ce' $AMD)\" = \"41898282+github-actions[bot]@users.noreply.github.com|t@t\" ]"
ok "D3 el job falla (exit distinto de 0)" "[ $code -ne 0 ]"
ok "D3 el amend humano sigue intacto en origin" "[ \"\$(git --git-dir=$W/origin.git rev-parse refs/heads/chore/flash-sync)\" = \"$AMD\" ]"
ok "D3 no se creó ni editó ningún PR" "! grep -q '^gh pr \(create\|edit\)' $GH_LOG"
git --git-dir="$W/origin.git" update-ref refs/heads/chore/flash-sync "$SEEN2"
echo "== D4: commit con autor, committer y asunto del bot falsificados (SHA distinto del último push del bot): NO se pisa =="
git fetch -q origin chore/flash-sync; git checkout -q -f -B fk FETCH_HEAD; echo '[6]' > public/flash/catalog.json
GIT_COMMITTER_NAME="github-actions[bot]" GIT_COMMITTER_EMAIL="41898282+github-actions[bot]@users.noreply.github.com" git -c user.name="github-actions[bot]" -c user.email="41898282+github-actions[bot]@users.noreply.github.com" commit -qam "chore(flash): sincroniza catálogo desde Figma"
FK=$(git rev-parse HEAD); git push -q origin fk:refs/heads/sim-fk && git --git-dir="$W/origin.git" update-ref refs/heads/chore/flash-sync "$FK"
git checkout -q -f main; : > "$GH_LOG"
newstate '[1,2,3,4,5,6]'; runpub "$FK" > "$W/d4.log" 2>&1; code=$?; cat "$W/d4.log" >> "$LOG"
ok "D4 el job falla (exit distinto de 0)" "[ $code -ne 0 ]"
ok "D4 el mensaje dice que no es el commit del último push del bot" "grep -q 'último push del bot' $W/d4.log"
ok "D4 el commit falsificado sigue intacto en origin" "[ \"\$(git --git-dir=$W/origin.git rev-parse refs/heads/chore/flash-sync)\" = \"$FK\" ]"
git --git-dir="$W/origin.git" update-ref refs/heads/chore/flash-sync "$SEEN2"

# --- Casos del marcador flash-sync-bot-sha (fail-closed). Cada caso: la punta es un commit con identidad del bot FALSIFICADA
# (autor, committer y asunto del bot, SHA distinto), así que solo el marcador puede frenarlo.
forge() {  # deja en origin un commit con identidad del bot falsificada; imprime su SHA
  git fetch -q origin chore/flash-sync; git checkout -q -f -B fg FETCH_HEAD; echo "[$RANDOM]" > public/flash/catalog.json
  GIT_COMMITTER_NAME="github-actions[bot]" GIT_COMMITTER_EMAIL="41898282+github-actions[bot]@users.noreply.github.com" git -c user.name="github-actions[bot]" -c user.email="41898282+github-actions[bot]@users.noreply.github.com" commit -qam "chore(flash): sincroniza catálogo desde Figma"
  local sha; sha=$(git rev-parse HEAD); git push -q origin fg:refs/heads/sim-fg-$sha; git --git-dir="$W/origin.git" update-ref refs/heads/chore/flash-sync "$sha"
  git checkout -q -f main; echo "$sha"
}
mcase() {  # $1 = nombre
  local name="$1" sha; sha=$(forge)
  if [ "$name" = "M2" ]; then sed -E "s/(flash-sync-bot-sha:)[0-9a-f]{40}/\1${SEEN2}/" "$W/body.ok" > "$GH_BODY"; grep -q "flash-sync-bot-sha:$SEEN2" "$GH_BODY" || echo "M2 no reemplazó"; fi
  : > "$GH_LOG"
  newstate "[$RANDOM$RANDOM]"; runpub "$sha" > "$W/m.log" 2>&1; code=$?; cat "$W/m.log" >> "$LOG"
  ok "$name el job falla (exit distinto de 0)" "[ $code -ne 0 ]"
  ok "$name el commit falsificado sigue intacto en origin" "[ \"\$(git --git-dir=$W/origin.git rev-parse refs/heads/chore/flash-sync)\" = \"$sha\" ]"
  ok "$name no se creó ni editó ningún PR" "! grep -q '^gh pr \(create\|edit\)' $GH_LOG"
  rm -f "$GH_FAIL"; git --git-dir="$W/origin.git" update-ref refs/heads/chore/flash-sync "$SEEN2"
}
cp "$GH_BODY" "$W/body.ok"
echo "== M1: marcador borrado del cuerpo del PR =="
grep -v 'flash-sync-bot-sha' "$W/body.ok" > "$GH_BODY"; mcase "M1"
echo "== M2: marcador reemplazado por otro SHA válido (el de la punta anterior del bot) =="
mcase "M2"
echo "== M3: marcador truncado =="
sed -E 's/(flash-sync-bot-sha:[0-9a-f]{20})[0-9a-f]{20}/\1/' "$W/body.ok" > "$GH_BODY"; mcase "M3"
echo "== M4: marcador en mayúsculas =="
python3 -c "import re,sys; s=open(sys.argv[1]).read(); print(re.sub(r'flash-sync-bot-sha:([0-9a-f]{40})', lambda m: 'flash-sync-bot-sha:'+m.group(1).upper(), s), end='')" "$W/body.ok" > "$GH_BODY"; mcase "M4"
echo "== M5: marcador duplicado =="
cat "$W/body.ok" > "$GH_BODY"; printf '\n' >> "$GH_BODY"; grep -o '<!-- flash-sync-bot-sha:[0-9a-f]* -->' "$W/body.ok" >> "$GH_BODY"; mcase "M5"
echo "== M6: no existe PR de sync pero la rama sí =="
rm -f "$GH_STATE"; mcase "M6"; touch "$GH_STATE"
echo "== M7: gh pr list falla =="
touch "$GH_FAIL"; mcase "M7"
cp "$W/body.ok" "$GH_BODY"
echo "== D1: alguien (TL/Hackdr) subió un arreglo ANTES de la corrida: se aborta y el arreglo NO se pisa =="
git fetch -q origin chore/flash-sync; git checkout -q -f -B fix FETCH_HEAD; echo '[9]' > public/flash/catalog.json; git -c user.name=tl -c user.email=t@t commit -qam "arreglo de TL"; git push -q origin fix:chore/flash-sync
FIX=$(git --git-dir="$W/origin.git" rev-parse refs/heads/chore/flash-sync)
git checkout -q -f main; : > "$GH_LOG"
newstate '[1,2,3]'; runpub "$FIX" > "$W/d1.log" 2>&1; code=$?; cat "$W/d1.log" >> "$LOG"
ok "D1 el job falla (exit distinto de 0)" "[ $code -ne 0 ]"
ok "D1 el mensaje dice que la punta no es del bot" "grep -q 'no es un commit del bot' $W/d1.log"
ok "D1 el arreglo de TL sigue intacto en origin (el commit humano NO se sobrescribe)" "[ \"\$(git --git-dir=$W/origin.git rev-parse refs/heads/chore/flash-sync)\" = \"$FIX\" ]"
ok "D1 no se creó ni editó ningún PR" "! grep -q '^gh pr \(create\|edit\)' $GH_LOG"
echo "== D2: la rama avanzó con otro commit del bot después de ver SEEN: el lease rechaza el push =="
git fetch -q origin chore/flash-sync; git checkout -q -f -B botx FETCH_HEAD; echo '[7]' > public/flash/catalog.json
git -c user.name="github-actions[bot]" -c user.email="41898282+github-actions[bot]@users.noreply.github.com" commit -qam "chore(flash): sincroniza catálogo desde Figma"
git push -q origin botx:chore/flash-sync
NEW=$(git --git-dir="$W/origin.git" rev-parse refs/heads/chore/flash-sync)
git checkout -q -f main
newstate '[1,2,3,4]'; runpub "$FIX"; code=$?
ok "D2 el push falla por el lease (exit distinto de 0)" "[ $code -ne 0 ]"
ok "D2 la rama de origin sigue donde estaba" "[ \"\$(git --git-dir=$W/origin.git rev-parse refs/heads/chore/flash-sync)\" = \"$NEW\" ]"
echo "== E: la rama de sync nunca es main =="
ok "E el paso rechaza SYNC_BRANCH=main" "! ( export SYNC_BRANCH=main; cd $W/w; git checkout -q -f main; bash -e $W/commit.sh )"
cd /; rm -rf "$W"
echo "RESULTADO publish: $pass PASS, $fail FAIL" | tee -a "$RES"
[ "$fail" -eq 0 ]
