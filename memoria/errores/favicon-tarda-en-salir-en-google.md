---
tipo: error
fecha: 2026-12-10
---
# El logo no sale en Google aunque el favicon está bien

En Google salía un globo gris al lado de obraweb.es en vez del logo OW.

Revisado el 10/12: el favicon está bien hecho y se sirve correctamente.
- `favicon.ico` (16/32/48/64), `favicon-48.png`, `favicon-96.png`, `icon-192.png` y `favicon.svg` dan 200.
- Están enlazados en el `<head>` de la portada, y robots.txt no los bloquea.
- Se ve claro a 48 px: círculo navy con "OW" blanco y naranja.
- Se añadió también el enlace al SVG.

La causa es que Google no ha vuelto a rastrear la portada desde que se puso el favicon (25/11), o desde el cambio de dominio. Google tarda de días a semanas en cambiar el icono.

**Lección:** no hay que tocar más el favicon. Se acelera desde Google Search Console: Inspección de URL → `https://obraweb.es/` → "Solicitar indexación". Lo tiene que hacer Marco con su cuenta.

Relacionado: [[web-obraweb]] · [[pendientes-obraweb]]
