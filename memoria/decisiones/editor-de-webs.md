---
tipo: decision
fecha: 2026-12-22
---
# editor-de-webs

Marco quiere que el cliente pueda editar **absolutamente todo** su web sin pedírnoslo. Hecho propio, sobre Cloudflare (Worker `obraweb` + D1), sin WordPress ni Webflow.

## Cómo funciona
- Cada web de cliente vive en `<slug>.obraweb.es`. Ruta del Worker `*.obraweb.es/*` y DNS comodín `*` (AAAA 100::, con proxy).
- Los archivos están en D1 (`cloudflare/sitios.js`):
  - tabla `sitios`;
  - tabla `paginas` (cada HTML con **historial de 30 versiones**);
  - tabla `archivos` (CSS, fotos, etc.; máx. 1,9 MB cada uno).
- **Panel → «Webs»** (`/webs`, solo el admin): crear una web desde el `.zip` que entregamos, copiando una web publicada o en blanco; enlazarla a un cliente; editar, renombrar o borrar.
- **Área de clientes → «Editar mi web»**: solo sale si el cliente tiene una web enlazada. Abre `<slug>.obraweb.es/__editor` con un ticket de 2 minutos.
- **Editor** (`web/editor-sitio.html`):
  - pinchar cualquier cosa y escribir con doble clic;
  - cambiar fotos (se comprimen a webp), fondos, enlaces (WhatsApp, llamar, email), color, tamaño, grosor, alineación y espacios;
  - subir, bajar, duplicar, ocultar o borrar, añadir bloques;
  - HTML de cada elemento y código de toda la página;
  - título y descripción para Google, imagen al compartir;
  - colores de marca (variables CSS de `:root`) y tipo de letra;
  - páginas nuevas, fotos y archivos (y editar el CSS);
  - deshacer y rehacer, historial, vista de móvil.

## Seguridad (no tocar sin pensarlo)
- La web se pinta en un iframe `sandbox="allow-same-origin"` **sin** `allow-scripts`: los scripts de la web no corren al editar y se guarda el HTML original.
- Cada web tiene su propio subdominio, así que su código no puede leer la sesión del panel ni la de otras webs.
- Tickets y sesiones del editor se firman con `EQUIPO_SECRET + ":sitios"`: nunca valen como sesión del panel, y la del panel no vale en el editor.
- Rutas con `..` se rechazan.

## Prueba mientras obraweb.es no está en Cloudflare
- Worker `editor-obraweb` (https://editor-obraweb.entraia.workers.dev) con `SITIO_FIJO=obraweb-demo`: sirve solo esa web, una copia de la de OBRAWEB.
- En obraweb.entraia.workers.dev/clientes, el cliente «Cliente de prueba» (código en el panel, se puede borrar) tiene enlazada esa web, y «Editar mi web» le abre ese Worker (`SITIO_PRUEBA`/`SITIO_PRUEBA_URL`).
- Los dos Workers comparten el secreto `SITIOS_SECRET` para los tickets. El de prueba tiene además `DEMO_CODIGO`, para entrar con código directamente en /__editor.

## Pendiente
- Probado entero en local (wrangler dev + Playwright, 1440 y 390 px). En producción probado el 22/12: desde obraweb.es/clientes el botón «Editar mi web» abre `https://obraweb-demo.obraweb.es/__editor`. Quedan clientes de prueba en el panel ("Cliente de prueba") que se pueden borrar.
- Dominio propio del cliente (p. ej. barberia.com) → hará falta Cloudflare for SaaS o añadir su zona.
- Formularios de las webs de clientes: los de Netlify Forms no funcionan aquí; habría que mandarlos a `formulario.js`.

Relacionado: [[web-en-cloudflare]] [[modelo-web-con-mantenimiento]]

## Editor estilo GemPages (dic 2026)

Marco pidió que fuera "como GemPages, muy sencillo". Así está ahora `web/editor-sitio.html`:
- **Opciones según el tipo** de lo que se pincha (título, texto, botón, imagen, icono, vídeo, mapa, lista, separador, espacio, campo, pregunta, sección/bloque), con pestañas Contenido / Estilo / Avanzado. El botón tiene "Al pulsarlo": WhatsApp (número + mensaje), llamar, email, ir a una sección, otra página u otra web.
- **Barra encima** de lo elegido: arrastrar, elegir el contenedor, subir, bajar, duplicar y borrar.
- **Arrastrar y soltar** dentro de la web (con línea azul que marca dónde cae) y desde el panel **+ Añadir** (18 bloques: básicos, multimedia y secciones). Los textos de ejemplo van como `[...]`, sin datos inventados.
- Lección técnica: en la página del sitio hay que cancelar `dragstart` (si no, el arrastre nativo de fotos/enlaces cuelga el editor) y capturar el puntero (`setPointerCapture`) en los bloques de la biblioteca para que el arrastre siga al pasar por encima del iframe.
- Pruebas en local: `t-gem.js` (tipos, barra, subir/deshacer, añadir por clic y arrastrando, guardar sin restos, móvil 390 px sin desbordes).

## Vídeos y mapas dentro del editor (24/12)
El lienzo del editor no deja ejecutar scripts (sandbox), así que YouTube y Google Maps salían como un recuadro negro con "An error occurred". Ahora el CSS del editor los tapa con un aviso ("Aquí va tu vídeo · se ve en la web publicada"); ese CSS lleva `data-obw` y no se guarda en la web.
