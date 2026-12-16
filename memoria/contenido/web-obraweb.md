---
tipo: contenido
fecha: 2026-10-21
origen: sesión "Sitio web: eliminar precios y agregar presupuesto/WhatsApp"
---
# web obraweb

**obraweb.es** (dominio propio desde diciembre de 2026; antes obratuweb.netlify.app). El código está en `web/` y se publica en Netlify cada vez que se sube a `main`. Ya tiene los precios fijos y habla en plural.
- **Desde el 09/12**: diseño sencillo con la marca (ver [[web-con-estilo-de-plantilla-ia]]). Secciones: portada con precio y captura real, sectores, antes/después con capturas (búsqueda de Google de "Reformas Albor", empresa inventada sin web, frente a la muestra de reformas; se regeneran con `node dev/capturas-antes-despues.js`), dos precios (450 € y 550 € + IVA), trabajos, cómo trabajamos, quién hay detrás, preguntas y formulario `presupuesto` (pide la muestra gratis).
- Solo web y web + asistente: sin automatizaciones. Botón flotante de WhatsApp y asistente virtual (Make) encima.
- Datos editables en `datos.js` (WhatsApp, chatbot, legales, portfolio). Sección Opiniones oculta hasta tener reseñas reales.

Relacionado: [[web-con-estilo-de-plantilla-ia]], [[sin-precios-en-la-web]], [[portfolio]], [[paleta-de-marca]], [[chatbot-con-make]], [[pendientes-obraweb]]
