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
- **Seguridad**: el script rechaza SVG con `<script>`, `foreignObject`, `on*=`, `javascript:` o referencias externas; el SVG se usa solo como `<img>`.
- **Tamaño de referencia**: 200 px de alto en Figma = 50 mm (`size.px_per_mm = 4`). Es referencia de catálogo, no medida de piel.
- **Publicación**: un commit hecho con `GITHUB_TOKEN` no dispara CI ni Pages (regla de GitHub). Para que el commit de sincronización publique solo, definir el secreto opcional `FLASH_SYNC_PUSH_TOKEN`; sin él se publica con el flujo normal de PR/merge.

Prueba local: `FIGMA_TOKEN=… npm run flash:sync -- --dry-run`.
