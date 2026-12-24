---
tipo: contenido
fecha: 2026-10-21
origen: sesión "Sitio web: eliminar precios y agregar presupuesto/WhatsApp"
---
# web obraweb

**obraweb.es** (dominio propio desde diciembre de 2026; antes obratuweb.netlify.app). El código está en `web/`. Desde el 22/12 se publica en Cloudflare (ver [[web-en-cloudflare]]); antes, Netlify al subir a `main`. Ya tiene los precios fijos y habla en plural.
- **Desde el 09/12**: diseño sencillo con la marca (ver [[web-con-estilo-de-plantilla-ia]]). Secciones: portada con precio y captura real, sectores, antes/después con la ficha de Google, dos precios (450 € y 550 € + IVA), trabajos, cómo trabajamos, quién hay detrás, preguntas y formulario `presupuesto` (pide la muestra gratis).
- Solo web y web + asistente: sin automatizaciones. Botón flotante de WhatsApp y asistente virtual (Make) encima.
- Datos editables en `datos.js` (WhatsApp, chatbot, legales, portfolio). Sección Opiniones oculta hasta tener reseñas reales.

Relacionado: [[web-con-estilo-de-plantilla-ia]], [[sin-precios-en-la-web]], [[portfolio]], [[paleta-de-marca]], [[chatbot-con-make]], [[pendientes-obraweb]]

**22/12**: en "Trabajos" entran **SERMAK** (sermak.netlify.app; el proyecto de Netlify `sermak-s2wo` está vacío y no es esa web) y **Entra** (entra.entraia.workers.dev), con capturas en `web/img/trabajos/`. Entra no se presenta como proyecto propio: lo lleva otra persona y cuenta como cliente. La sección de opiniones ya se ve, con las de SERMAK, Distintivo y Entra, tal cual las mandaron (en `web/datos.js`).

**24/12**: Marco pidió presumir de lo que va incluido. Nueva sección "Incluido en tu web, por el mismo precio" (fondo azul, entre "Cómo trabajamos" y "Precios"): **editor propio**, **cursos en vídeo** y **SEO local**, con un teaser de los tres cursos (sin voz, en bucle; Marco no quería el curso entero en la web). También sale en el plan de 540 €, en el servicio 01 y en las preguntas (nueva: "¿Tengo que pagar aparte el editor o los cursos?" → no). El SEO se vende como "lo que Google mira para ponerte arriba", pero **sin prometer el primer puesto**: nadie puede garantizarlo y lo dejamos dicho en las preguntas.
