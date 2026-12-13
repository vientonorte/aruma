# Catálogo flash

Páginas: `/aruma/flash/` (ES) y `/aruma/pt/flash/` (PT). Datos en `public/flash/`.

> **La sincronización automática desde Figma NO está en este PR.** La Action nocturna, su script y el saneador de SVG van en un PR aparte (`feat/flash-sync-action`). Mientras tanto el catálogo se mantiene a mano en estos archivos.

| Archivo | Qué es |
|---|---|
| `public/flash/catalog.json` | Un diseño por línea: `id, theme, ref, image, size{w_mm,h_mm}, name_es, name_pt, alt_es, alt_pt, node`. |
| `public/flash/img/<id>.svg` | Un SVG por diseño (marco de 240×240 de Figma). Solo se muestran con `<img>`. |
| `public/flash/config.json` | Precio base (`price.base`, CLP), tramos por tamaño (`price.tiers`, vacío), nombres de los temas, códigos de tema (`theme_codes`) y los ids de Figma de origen. |

## Operación

- **Precio**: editar `price.base` en `config.json`. Para tramos por tamaño: `"tiers": [{ "max_mm": 50, "price": 15000 }]` (lado mayor de referencia, en mm). Con `tiers` vacío no se muestran tramos.
- **Referencia corta** («Ref. BOT-001»): código de 3 letras del tema (`theme_codes`) + número dentro del tema. Está guardada en `catalog.json` (`ref`) y es estable: no se recalcula al reordenar. El id completo sigue en el correo de cotización y en los atributos `data-design-id` de cada tarjeta. No cambiar los códigos de tema ya publicados.
- **Alt y nombres**: se generan desde el id del diseño (no desde una revisión visual). Se pueden editar a mano en `catalog.json` (`alt_es`, `alt_pt`, `name_es`, `name_pt`).
- **Secciones de origen**: las del Figma `9qC19XZwmYCZz0SbGnlSlH`, página 58:2, secciones 58:3–58:10. «Personajes Ghibli — apartado» (58:11) está excluida.
- **Tamaño de referencia**: 200 px de alto en Figma = 50 mm (`size.px_per_mm = 4`). Es referencia de catálogo, no medida de piel.
- **Agregar o quitar un diseño a mano**: SVG en `public/flash/img/` (sin `<script>`, `<foreignObject>`, atributos `on*` ni enlaces externos), una línea en `catalog.json` con la siguiente referencia libre del tema, y el conteo sale solo de los datos.
