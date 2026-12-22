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
- **Falta**: que Marco cambie en IONOS los servidores DNS a `melina.ns.cloudflare.com` y `tadeo.ns.cloudflare.com`.
- El panel del equipo, el área de clientes (`/api/*`) y el formulario siguen en Netlify: el Worker se lo pasa a `obratuweb.netlify.app`. Si Netlify pausa el proyecto entero, eso deja de funcionar: siguiente paso, pasar la función a un Worker con KV (los códigos de acceso están en la variable EQUIPO_USUARIOS de Netlify y hay que copiarlos a mano como secreto).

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
