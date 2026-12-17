# TANCAT de NATURVIA · Ficha 07 (botellas reutilizables)

- `informe.pdf`: informe para entregar en Aules (portada, índice, 7 bloques, fuentes y anexos).
- `informe.html`: el mismo informe en HTML editable. Para regenerar el PDF: `node build.js` (requiere Playwright y poppler-utils).
- `assets/`: logotipo (SVG), diseños, capturas de la OEPM, TMview, Google Patents y eSearch, y fotos de los productos de la competencia.
- `assets/svg.py`: genera los diseños SVG (logotipo, botella antes y después, cierre, cobranding, caja y base).

Pendiente de completar por el equipo:
1. Curso, grupo y profesor/a en la portada.
2. Fotos reales de las etiquetas colgantes de CamelBak y Nalgene (bloque 5A).
3. Reflexiones individuales con vuestras palabras (bloque 7).
4. Presentación (Canva/PowerPoint), si se quiere partir de este informe.

## Presentación
- `presentacion_TANCAT.pptx`: 16 diapositivas editables (Canva: Crear diseño → Importar archivo). Notas del orador con el reparto Lautaro / Joan / Marco.
- `presentacion/`: generador (`build_pptx.js`, pptxgenjs) e imágenes PNG usadas.
- `presentacion_visual_TANCAT.pptx`: versión corta de 10 diapositivas, muy visual y con poco texto (el discurso va en las notas del orador). Generador: `presentacion/build_visual.js`.

## Versión solo texto
- `informe_solo_texto.docx` / `.pdf`: el informe completo en texto negro, sin imágenes ni colores (las tablas pasan a listas). Generador: `texto/html2docx.py`.
- `presentacion_canva_TANCAT.pptx` (+ `.pdf`): versión estilo Canva, 13 diapositivas con foto real de l'Albufera a sangre, bloques de color y poco texto. Generador: `presentacion/build_canva.js`. Foto: Fabio Gagliardi, CC BY-SA 4.0 (Wikimedia Commons).

## Vídeo
- `video_TANCAT.mp4`: anuncio de lanzamiento de 50 s, 1080p, con música original sintetizada. Se genera con `video/video.html` (animaciones), `video/render.js` (fotogramas), `video/musica.py` y ffmpeg.
- `informe_con_capturas.docx` / `.pdf`: el informe en texto negro con las 15 capturas y dibujos de las búsquedas (bloque 3 y anexos). Se genera con `python3 texto/html2docx.py informe.html informe_con_capturas.docx --capturas`.
