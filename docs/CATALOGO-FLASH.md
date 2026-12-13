# Catálogo flash

Páginas: `/aruma/flash/` (ES) y `/aruma/pt/flash/` (PT). Datos en `public/flash/`.

| Archivo | Qué es |
|---|---|
| `public/flash/catalog.json` | Un diseño por línea: `id, theme, image, size{w_mm,h_mm}, name_es, name_pt, alt_es, alt_pt, node`. |
| `public/flash/img/<id>.svg` | Un SVG por diseño (marco de 240×240 de Figma). |
| `public/flash/config.json` | Precio base (`price.base`, CLP), tramos por tamaño (`price.tiers`, vacío), nombres de los temas, ids de Figma (página y secciones incluidas/excluidas). |
| `scripts/flash/figma-sync.mjs` | Sincroniza desde Figma (REST API). Sin `FIGMA_TOKEN` avisa y sale en verde. |
| `.github/workflows/figma-flash-sync.yml` | Corre todas las noches (06:00 UTC ≈ 03:00 Chile en verano) y a mano; hace commit solo si hay cambios. |

## Operación

- **Secreto**: `FIGMA_TOKEN` (Settings → Secrets and variables → Actions). Solo lectura de archivos basta. Nunca va en el código ni en el chat.
- **Precio**: editar `price.base` en `config.json`. Para tramos por tamaño: `"tiers": [{ "max_mm": 50, "price": 15000 }]` (lado mayor de referencia, en mm). Con `tiers` vacío no se muestran tramos.
- **Alt y nombres**: se generan desde el id del diseño. Si se edita a mano un `alt_es`/`alt_pt`/`name_*` en `catalog.json`, la sincronización lo conserva (se respeta por id).
- **Secciones**: solo las de `figma.section_ids`. «Personajes Ghibli — apartado» (`58:11`) está excluida y además se descartan ids `ghibli-*`.
- **Seguridad**: antes de escribir en `public/flash/img/`, `sanitizeSvg` quita `<script>`, `<foreignObject>`, `<iframe>` / `<embed>` / `<object>`, atributos `on*`, `href`/`xlink:href` externos, `data:` que no sea imagen raster o `javascript:`, y `url()` externos. Pruebas: `npm run flash:test` (incluye un SVG malicioso de ejemplo en `scripts/flash/fixtures/malicious.svg`). El SVG se usa solo como `<img>`.
- **Tamaño de referencia**: 200 px de alto en Figma = 50 mm (`size.px_per_mm = 4`). Es referencia de catálogo, no medida de piel.
- **Publicación**: la Action **nunca escribe en main**. Hace commit solo en la rama fija `chore/flash-sync` (`force-with-lease` únicamente sobre esa rama) y abre o actualiza un PR `chore/flash-sync` → `main`; si ya hay uno abierto, solo lo actualiza. El merge sigue el flujo normal (TL + Hackdr + CI).
- **Validación inline**: antes de abrir el PR, el mismo job corre `npm ci`, `lint`, las pruebas del saneo, `build` y `seo:check` (producción y QA), igual que `ci.yml`. Si el sync toca cualquier ruta fuera de `public/flash/**`, el job falla.
- **Permisos**: el job usa solo `contents: write` y `pull-requests: write`.
- **Ajuste del repositorio (Rö)**: activar **«Allow GitHub Actions to create and approve pull requests»** en Settings → Actions → General → Workflow permissions. Sin eso, `GITHUB_TOKEN` no puede crear el PR.
- **Secreto opcional `FLASH_SYNC_PUSH_TOKEN`**: token fine-grained limitado al repo aruma, con Contents y Pull requests en escritura. Se usa solo para empujar `chore/flash-sync` y crear/actualizar el PR, de modo que el PR dispare el CI normal (un PR creado con `GITHUB_TOKEN` no dispara workflows). Sin él, la validación inline cubre esa revisión.

Prueba local: `FIGMA_TOKEN=… npm run flash:sync -- --dry-run`.
