# Catálogo flash

Páginas: `/aruma/flash/` (ES) y `/aruma/pt/flash/` (PT). Datos en `public/flash/`.

> Este PR agrega la sincronización automática desde Figma (Action nocturna + script + saneador de SVG) sobre el catálogo estático de #41. Sin la Action, el catálogo se mantiene a mano en estos mismos archivos.

| Archivo | Qué es |
|---|---|
| `public/flash/catalog.json` | Un diseño por línea: `id, theme, ref, image, size{w_mm,h_mm}, name_es, name_pt, alt_es, alt_pt, node`. |
| `public/flash/img/<id>.svg` | Un SVG por diseño (marco de 240×240 de Figma). Solo se muestran con `<img>`. |
| `public/flash/sync-state.json` | Solo lo escribe la sync: versión de Figma vista y **marca de agua de referencias** por tema (`ref_high_water`). No editar a mano. |
| `public/flash/config.json` | Precio base (`price.base`, CLP), tramos por tamaño (`price.tiers`, vacío), nombres de los temas, códigos de tema (`theme_codes`) y los ids de Figma de origen. |

## Operación

- **Precio**: editar `price.base` en `config.json`. Para tramos por tamaño: `"tiers": [{ "max_mm": 50, "price": 15000 }]` (lado mayor de referencia, en mm). Con `tiers` vacío no se muestran tramos.
- **Referencia corta** («Ref. BOT-001»): código de 3 letras del tema (`theme_codes`) + número dentro del tema. Está guardada en `catalog.json` (`ref`) y es estable: no se recalcula al reordenar. El id completo sigue en el correo de cotización y en los atributos `data-design-id` de cada tarjeta. No cambiar los códigos de tema ya publicados.
- **Alt y nombres**: se generan desde el id del diseño (no desde una revisión visual). Se pueden editar a mano en `catalog.json` (`alt_es`, `alt_pt`, `name_es`, `name_pt`).
- **Secciones de origen**: las del Figma `9qC19XZwmYCZz0SbGnlSlH`, página 58:2, secciones 58:3–58:10. «Personajes Ghibli — apartado» (58:11) está excluida.
- **Tamaño de referencia**: 200 px de alto en Figma = 50 mm (`size.px_per_mm = 4`). Es referencia de catálogo, no medida de piel.
- **Agregar o quitar un diseño a mano**: SVG en `public/flash/img/` (sin `<script>`, `<foreignObject>`, atributos `on*` ni enlaces externos), una línea en `catalog.json` con la siguiente referencia libre del tema, y el conteo sale solo de los datos.

## Sincronización desde Figma (Action nocturna)

Archivos: `.github/workflows/figma-flash-sync.yml`, `scripts/flash/` (`figma-sync.mjs`, `lib.mjs`, `verify.mjs`, `guard-staged.mjs`, `browser-check.mjs`, `e2e/`).
Corre a las 06:00 UTC (03:00 en horario de verano de Chile, 02:00 en invierno) y a mano (`gh workflow run figma-flash-sync.yml`; **solo desde main**). Nunca empuja a main: deja un commit en la rama fija `chore/flash-sync` y abre o actualiza un PR a main. Si falta algún secreto termina en verde con un aviso, sin abrir PR.

### Qué hace, en tres jobs

| Job | Permisos | Qué corre | Qué ve |
|---|---|---|---|
| `preflight` | ninguno (`permissions: {}`) | **Sin checkout y sin npm**: solo comprueba que exista `FLASH_SYNC_PUSH_TOKEN` y publica `ok=true/false`; si falta, avisa y termina en verde | El PAT, solo para saber si existe (nunca corre código del repo ni de dependencias) |
| `validate` | `contents: read` | checkout sin credenciales persistidas → sync → guardias → `npm ci --ignore-scripts`, lint, tests, build, seo:check (prod y QA) → sube `public/flash/` como artefacto | `FIGMA_TOKEN` (solo lectura de archivos) solo en el paso de sync, antes de npm, aunque el job lo sigue teniendo mientras corre npm; **no ve el PAT** (`FLASH_SYNC_PUSH_TOKEN`). Necesita `preflight`. |
| `publish` | `contents: read` (GITHUB_TOKEN solo lectura) | **sin npm**: baja el artefacto, repite las guardias, commit, push y PR | `FLASH_SYNC_PUSH_TOKEN` solo en el paso de push/PR, como variable de entorno efímera (`GIT_CONFIG_*` → `http.extraheader`; nada en `.git/config` ni en argumentos) |

Los tres jobs usan el Environment `figma-sync`; `validate` y `publish` hacen checkout con `persist-credentials: false`. **El PAT lo leen solo `preflight` (sin código del repo ni de dependencias) y `publish` (sin npm; solo scripts del propio repo, sin dependencias); el job que corre `npm ci`, lint y build no lo ve.** `publish` hace checkout del mismo SHA de main que validó `validate`.
Nota sobre permisos: TL pidió `contents`+`pull-requests` de escritura en el job de publicación; se dejó el GITHUB_TOKEN en solo lectura porque la escritura la hace el PAT (que además es el que dispara el CI). Es más estricto, no menos.

### Qué debe hacer Rö (una sola vez, antes de la primera corrida)

1. **Crear el Environment `figma-sync`** (Settings → Environments) con *Deployment branches and tags → Selected branches → `main`*. Hay que limitarlo **antes** de guardar secretos: así una rama con una copia modificada del workflow no puede leerlos (M3 de Hackdr). Opcional: *Required reviewers* = Rö.
2. En ese Environment, **secretos**:
   - `FIGMA_TOKEN` — token de Figma de solo lectura de archivos. Sin él, el sync termina en verde con un aviso.
   - `FLASH_SYNC_PUSH_TOKEN` — **obligatorio**. PAT *fine-grained*, de una cuenta bot (no la personal), solo el repo `vientonorte/aruma`, permisos **Contents: Read and write** y **Pull requests: Read and write**, expiración ≤ 90 días (anotar la fecha para rotarlo). Sin él, la Action avisa y termina sin sincronizar ni abrir PR. La cuenta bot debe ser colaboradora con permiso de **escritura** en el repo; si no, los runs de CI de su PR también quedarían esperando aprobación.
3. Settings → Actions → General → **«Allow GitHub Actions to create and approve pull requests»**: TL pidió documentarlo. Con el PAT (o con un token de GitHub App) **no es necesario**; solo se necesitaría si el PR se abriera con el `GITHUB_TOKEN`, que es justo el camino descartado (ver abajo). Hoy está apagado en el repo y puede seguir así.
4. Recomendado: Settings → Actions → General → exigir **SHA completo** en las Actions (`sha_pinning_required`; hoy está en `false`). Todas las Actions de este workflow ya están fijadas por SHA, así que no se rompe nada.

### Por qué un PAT (y por qué no solo `GITHUB_TOKEN`)

El ruleset `main-pr-only` exige el check `build` de GitHub Actions. Con `GITHUB_TOKEN`, GitHub (docs.github.com, «Triggering a workflow», consultado 13-dic-2026): los eventos que dispara el token **no crean nuevos runs**, con una excepción: un PR abierto/actualizado/reabierto por el `GITHUB_TOKEN` sí crea runs de `pull_request`, pero **en estado «requiere aprobación»**: una persona con escritura debe pulsar *Approve workflows to run* antes de que `build` corra. Es decir, el PR no se podría mergear solo; cerrar y reabrir no lo evita (el evento `reopened` también queda pendiente de aprobación). Los pushes hechos con `GITHUB_TOKEN` no disparan `push`. Esto es lo que dicen los docs; no se probó en este repo (no se abrió ningún PR real).
Con el PAT, el push y el PR salen como un usuario normal: el CI corre solo y el PR puede pasar el ruleset.

**Alternativa mejor: una GitHub App** (token de instalación de ~1 h, sin credencial de larga vida ni cuenta bot): crear la App con *Contents* y *Pull requests* de escritura solo sobre `aruma`, guardar su id y clave privada en el Environment y generar el token con `actions/create-github-app-token` (fijado por SHA) dentro del job `publish`, en lugar de leer `FLASH_SYNC_PUSH_TOKEN`. Cambio de ~6 líneas; queda como siguiente paso porque requiere que Rö cree la App.

### Saneador de SVG (`scripts/flash/lib.mjs`)

Parser XML estricto escrito sin dependencias + **allowlist** + **rechazo** (no se «arregla» nada: un SVG con algo fuera de la lista se descarta y cuenta como fallo de exportación; si fallan más de 5 %, la sync aborta sin tocar nada).

- Elementos permitidos: `svg g path defs clipPath mask linearGradient radialGradient stop rect circle ellipse line polyline polygon use title desc`. **Ningún elemento con «:» en el nombre** (nada de `s:script`, `svg:foreignObject`, `h:script`).
- Atributos: lista fija de geometría/presentación. Con «:» solo `xmlns:xlink` y `xlink:href`; `href`/`xlink:href` solo en `use`/gradientes y solo `#fragmento`; `xmlns` solo el de SVG; sin `style`, sin `on*`.
- Valores: sin barra invertida (escapes CSS como `\75rl(`), `url()` solo como `url(#id)`, sin esquemas activos ni entidades distintas de las cinco predefinidas.
- Sin comentarios, CDATA, DOCTYPE/ENTITY ni instrucciones de procesamiento (salvo la declaración `<?xml?>` inicial, que se descarta). Máximo 512 KB, 32 niveles y 20.000 nodos; recorrido lineal (sin regex cuadrática). **Expansión de `<use>` y de referencias `url(#id)`** (mask, clip-path, fill, stroke y, si aparecieran, filter/marker): se cuenta el tamaño del árbol ya expandido (memoizado) y se rechaza si pasa de 20.000 nodos, si hay ciclos, ids repetidos, un destino que no existe o un `<use>` con `href` y `xlink:href` distintos (también en cualquier otro elemento, p. ej. gradientes). Solo se acepta la forma exacta `url(#id)`: sin comillas, sin entidades (`&quot;`, `&#34;`, `&#x22;`), sin espacios y sin mayúsculas (evita la «bomba» de `<use>` anidados: ~1,6 KB que expandían 10^8 nodos y congelaban el navegador).
- Verificación final con `/[\s"'\/]on[a-z]+\s*=/i`.
- Los 438 SVG actuales pasan **sin ningún cambio** (prueba en `sanitize.test.mjs`). `verify.mjs` repite el saneador sobre todo `public/flash/img/`, y exige solo archivos regulares `.svg` / `.json`, ids únicos, refs únicas, sin huérfanos y sin Ghibli.

### Otras defensas

- **Descargas**: timeout de 30 s, tope de 512 KB por SVG (no confía en `content-length`), sin seguir redirecciones, solo `https` hacia `*.amazonaws.com`/`*.figma.com` y solo `image/svg+xml`. El token de Figma solo viaja a `api.figma.com` (`FIGMA_API_BASE` existe solo para el servidor de prueba en 127.0.0.1).
- **Guardia de cambios** (`guard-staged.mjs`, corre en los dos jobs): nada fuera de `public/flash/`; solo estados A/M/D (sin renombres, copias ni cambios de tipo); solo `img/<id>.svg`, `catalog.json`, `sync-state.json` (ni `config.json`); solo modo `100644` (sin ejecutables ni enlaces simbólicos).
- **Referencias («Ref. BOT-001»)**: estables y **nunca reutilizadas**: `sync-state.json` guarda por tema el número más alto ya asignado y un diseño nuevo recibe el siguiente, nunca un hueco. Cada tema necesita un código único de 3 letras en `config.json → theme_codes`; si falta o dos temas comparten código, la sync falla antes de escribir el catálogo.
- `catalog.json`: orden de claves fijo y un diseño por línea (formato canónico); orden de los diseños = el de Figma.
- **Sin cambios, sin PR**: si el árbol coincide con el de `chore/flash-sync`, no se empuja; un cambio de versión en Figma sin cambios de diseño no escribe nada.
- **Rama de bot** (`chore/flash-sync`): antes de empujar, el job `publish` revisa la punta de la rama; si no es el commit del bot (autor **y committer** `github-actions[bot]`, asunto «chore(flash): sincroniza catálogo desde Figma»; un `git commit --amend` humano cambia el committer) o si la punta no es el SHA que dejó el último push del bot (guardado como marcador `flash-sync-bot-sha` en el cuerpo del PR de sync; cubre amend, rebase y autor/committer falsificados). **Fail-closed**: si la rama existe, el PR de sync debe existir y su cuerpo debe tener exactamente un marcador válido (40 hex minúsculas); si falta, está truncado, en mayúsculas, duplicado, no hay PR o `gh` falla, el sync no empuja, por ejemplo un arreglo de TL, Hackdr o una persona, **el sync falla y no empuja**: hay que mergear o cherry-pickear ese arreglo y borrar la rama (el siguiente sync la recrea). Además `git push --force-with-lease=refs/heads/chore/flash-sync:<sha visto antes del sync>` protege contra un cambio que llegue durante la corrida. El cuerpo del PR sí se reescribe en cada corrida. Límite: el marcador vive en el cuerpo del PR de sync y lo puede editar cualquiera con permiso de escritura; es un seguro contra descuidos, no una barrera contra quien tiene escritura. Una protección más fuerte sería un ruleset sobre `chore/flash-sync` que solo deje empujar a la cuenta del bot; es decisión de Rö.

### Pruebas

- `npm run flash:test` — 90 pruebas (también corre en `ci.yml`, igual que `flash:verify`): ~50 cargas maliciosas rechazadas (incluye `<s:script xmlns:s=svg>`, foreignObject con prefijo, `<g/onload=…>`, `\75rl(`, `<svg:script>`, `<svg:style>@import`, `<h:script>`), aceptación de SVG válidos, los 438 SVG sin cambios, refs/marca de agua/códigos de tema, orden de claves y la guardia de cambios.
- `npm run flash:verify` — valida `public/flash/` (lo que corren los jobs).
- `node scripts/flash/browser-check.mjs` — manual: abre las cargas en Chromium y Firefox headless (Playwright, no es dependencia del repo; `PLAYWRIGHT_MODULE=…`) y comprueba que lo saneado nunca ejecuta script.
- `bash scripts/flash/e2e/run-e2e.sh` — el script de sync completo contra un Figma simulado (sin token, token inválido, sin cambios, cambios, SVG con script, host no permitido, respuesta enorme, content-type, timeout, base de API no permitida). `bash scripts/flash/e2e/publish-sim.sh` — los pasos de commit/push/PR del workflow contra un origin local (lease, omisión por árbol igual).

### Vercel (solo nota, no se tocó nada)

Cada rama del repo público se construye en el proyecto Vercel `aruma` (team `khuromutups-projects`) aunque la producción es GitHub Pages. Recomendación de Hackdr para Rö/TL en el panel: desconectar la integración Git de ese proyecto o poner un *Ignored Build Step* que solo construya `main`, y revisar que no haya variables compartidas del team expuestas a Preview. Esta Action no depende de Vercel.
