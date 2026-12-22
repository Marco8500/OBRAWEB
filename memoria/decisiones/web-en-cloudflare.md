---
tipo: decision
fecha: 2026-12-22
origen: sesión del 22/12/2026 (Netlify dejó de publicar)
---
# web-en-cloudflare

**Contexto**: el 22/12 Netlify dejó de publicar desde las 18:03 (probablemente se acabaron los créditos del plan gratis por publicar muchas veces). Marco ya había pedido antes pasar a Cloudflare y no se hizo: error nuestro.
**Qué se hizo**:
- Worker **obraweb** en la cuenta de Cloudflare infoentraia, con la web como archivos estáticos. Código y cabeceras en `cloudflare/` (ver su README).
- Prueba: https://obraweb.entraia.workers.dev
- Zona obraweb.es creada en Cloudflare con los registros de IONOS copiados (MX, SPF, DKIM s1/s2, DMARC, autodiscover, verificación de Google). Worker conectado a obraweb.es y www.
- **Hecho (22/12, 21:50 UTC)**: DNS en `melina/tadeo.ns.cloudflare.com`; obraweb.es, www (301 a obraweb.es), /clientes, /equipo y /api responden desde Cloudflare con HTTPS válido. Las webs de clientes van en `<slug>.obraweb.es` (comodín `*` proxied).
- **Panel y área de clientes también en Cloudflare (22/12)**: datos copiados de Netlify Blobs a D1 `obraweb-panel` (533 registros, 391 leads). Mismo código con un adaptador (`cloudflare/almacen-d1.js`). Se eligió D1 y no KV porque KV gratis solo permite 1.000 escrituras al día y el panel apunta actividad a menudo.
- Códigos del equipo copiados de Netlify sin pasar por el chat. La firma de sesión es nueva: todos vuelven a entrar una vez.
- Netlify no deja leer sus secretos (los devuelve tapados): la clave de Groq hay que crearla de nuevo y añadirla en Cloudflare (Workers → obraweb → Settings → Variables and Secrets → `GROQ_API_KEY`).
- **El código del cliente que ya existía deja de valer** (se guardaba con la firma vieja): regenerarlo en el panel y mandárselo.
- **El formulario de presupuesto nunca guardó nada en Netlify** (0 formularios y 0 envíos): las solicitudes se perdían. Desde el 22/12 cada envío es un lead nuevo en el panel, asignado al administrador (`cloudflare/formulario.js`).
- `cloudflare/sincronizar-blobs.py` ejecutado tras el cambio de DNS (22/12): 0 nuevas, 0 actualizadas. Ya no hace falta.

**Regla**:
- Publicar = Cloudflare, no Netlify.
- Agrupar cambios: no publicar diez veces al día.
- Desde la nube, subir con el KV intermedio: el proxy pisa el JWT de subida de wrangler.

Código del paso 2 (herramienta MCP de Cloudflare `execute`): leer `__manifest`, `__headers` y `__worker` del KV `9ea85c47bb3b433fb17792de119d5cec`; luego:
- `POST /accounts/{id}/workers/scripts/obraweb/assets-upload-session` con `{manifest}`;
- por cada bucket, `POST /accounts/{id}/workers/assets/upload?base64=true` con un FormData (clave = hash, valor = el base64 del KV), con `Authorization: Bearer <jwt de la sesión>`;
- `PUT /accounts/{id}/workers/scripts/obraweb` con un FormData, que lleva:
  - metadata `{main_module:"worker.js", compatibility_date:"2025-06-01", bindings:[{type:"assets",name:"ASSETS"}], assets:{jwt, config:{html_handling:"auto-trailing-slash", not_found_handling:"none", run_worker_first:true, _headers}}}`;
  - el archivo `worker.js`.

Relacionado: [[publicar-en-netlify]], [[web-obraweb]], [[seguridad-web-checklist]]
