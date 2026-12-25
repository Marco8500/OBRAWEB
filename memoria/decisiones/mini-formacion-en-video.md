---
tipo: decision
fecha: 2026-12-23
origen: sesión "revisa todo y tres vídeos de formación"
---
# mini-formacion-en-video

Tres vídeos para clientes (editor, área de cliente, asistente), guiones e instrucciones de grabación en `formacion/README.md`.
**Marco los quiere largos, bien explicados y en horizontal** (23/12): 3–5 min, por capítulos, 1920×1080. Los reels verticales cortos se sacan después de ellos.
Marco graba cara (y pantalla si puede); la edición la hace `formacion/editar.py`: subtítulos palabra a palabra con faster-whisper, zoom a la acción, intro con golpe, cierre con logo, sonidos sintetizados y −14 LUFS.

- Fuente de marca Plus Jakarta Sans en `formacion/fuentes/` (de fontsource por jsdelivr; GitHub raw de google/fonts sí funciona, el de github.com no).
- faster-whisper falla con la versión de PyAV del contenedor si se le pasa un archivo: pasarle el audio ya leído (array a 16 kHz).
- Se publican en el área de cliente con la sección Recursos (YouTube oculto, filtro por plan). El 3 solo para plan con asistente.
- Demo larga del editor: `guiones/1-editor-largo.json` + `guiones/marcas-1-editor.json` (marcas y cajas que salen de la grabación automática, `foco` y resaltado se calculan solos). Saca también los capítulos para la descripción de YouTube.
- La grabación automática usa Playwright sobre `obraweb-demo`; ojo: `elementHandle.boundingBox()` de un iframe ya da coordenadas de la página, no sumarle el desplazamiento del lienzo (si no, falla con botones pequeños).
- **Curso del editor de 15 min (24/12)**: Marco pidió más lento, que todo lo que se dice se vea hecho (cada botón de la barra, cada bloque de la columna izquierda, cada opción del panel). Método en `formacion/grabacion/`: `editor-curso.js` (93 pasos: texto + acción) → `voz-pasos.py` (voz de cada paso) → la grabación espera a que acabe la voz de cada paso → `hacer-guion.py` → `editar.py` en modo `sincro` (zooms suaves, sin empujes, whoosh solo entre capítulos).
- La grabación de Playwright empieza antes que las marcas: se sincroniza con un destello rojo al principio (`hacer-guion.py` lo busca en el vídeo).
- Falta: montar el plano de cara cuando llegue la grabación.

Relacionado: [[editor-de-webs]], [[linea-editorial-instagram]], [[sin-promesas-de-resultados]]
- **Dónde se ve (24/12)**: el curso está en `web/cursos/editor-1..4.mp4` (4 trozos por capítulos, porque Cloudflare no deja archivos de más de 25 MB y la subida va en base64 por KV). Sale el primero en el área de clientes como recurso de serie (`base-curso-editor` en `web/netlify/lib/clientes.mjs`), con la lista de capítulos que salta al minuto. El worker responde por trozos (Range) a `/cursos/*.mp4`; sin eso no se puede saltar a un capítulo. En la portada, la sección "Incluido" enseña el primer trozo.
- Sin R2 en la cuenta de Cloudflare (habría que activarlo en el panel) y sin acceso a YouTube desde aquí.
- **Cursos 2 y 3 hechos (24/12)**: "Tu área de cliente" (3:21, 7 capítulos, para todos) y "Tu asistente" (2:11, 5 capítulos, solo plan con asistente). Se graban con `grabacion/area-curso.js` y `grabacion/asistente-curso.js` (piezas comunes en `comun.js`) sobre obraweb.es con un negocio de ejemplo ("Barbería Ejemplo"): la API del área se simula, así no sale ningún cliente ni código real. El del asistente usa el asistente de verdad (unos 12 créditos de Make por grabación).
- Se graba a 1280x720 y se escala a 1080p (todo se ve más grande). Playwright NO escala el vídeo: deja la imagen en una esquina con el resto gris; `comun.js` lo recorta y escala solo.
- **En la web pública no va el curso** (a Marco no le gustó): va un teaser de 29 s sin voz, tipo lanzamiento de producto (`formacion/teaser.py` → `web/cursos/teaser.mp4`, se reproduce solo, en silencio y en bucle).
- **25/12**: Marco vio el del editor partido en 4 trozos y creyó que era el corto (el reproductor marcaba 3:31). Ahora es **un solo archivo** (`web/cursos/editor.mp4`, 12:01, 720p, 19 MB; cabe en el límite de 25 MB porque la subida va en base64). Los **3 cursos salen a todos los planes** (el del asistente también sirve para enseñarlo a quien aún no lo tiene).
