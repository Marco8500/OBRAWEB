# obraweb.es en Cloudflare

La web (`web/`) se sirve desde el Worker **obraweb** de Cloudflare (cuenta infoentraia), con dominio obraweb.es y www.

- `worker.js`: sirve los archivos, el panel del equipo y el área de clientes (`/api/equipo/*`) y el formulario de presupuesto.
- El panel usa el mismo código que antes (`web/netlify/functions/equipo.mjs`) con `almacen-d1.js`, que imita Netlify Blobs sobre la base de datos D1 **obraweb-panel** (tabla `kv`). Al empaquetar, `@netlify/blobs` se cambia por `netlify-blobs-vacio.js`.
- `formulario.js`: cada solicitud del formulario se guarda como lead nuevo en el panel, asignado al administrador.
- Secretos del Worker (no están en el repo): `EQUIPO_USUARIOS` (copiado de Netlify), `EQUIPO_SECRET` (nuevo). Falta `GROQ_API_KEY` para la IA de candidatos.
- `migrar-blobs.py` copió los datos de Netlify a D1; `sincronizar-blobs.py` trae lo que se guarde en Netlify después (nuevo o más reciente).
- Para empaquetar: `npx wrangler@3.114.0 deploy --dry-run --outdir build` (desde esta carpeta, con `npm install` hecho en `web/`). El paso 2 de la subida usa `build/worker.js`.
- `_headers`: cabeceras de seguridad, sacadas de `web/netlify.toml`. Si cambias una CSP allí, cámbiala aquí también.

## Publicar un cambio

Desde una máquina normal (con un token de Cloudflare en `CLOUDFLARE_API_TOKEN`):

```sh
cloudflare/publicar.sh
```

Desde una sesión de Claude en la nube, wrangler no puede subir los archivos (el proxy cambia la cabecera de autorización de la subida). Por eso se hace en dos pasos:

1. `cd cloudflare && rm -rf dist && mkdir dist && (cd ../web && tar cf - --exclude=node_modules --exclude=netlify --exclude=netlify.toml --exclude=package.json --exclude=package-lock.json .) | (cd dist && tar xf -) && cp _headers dist/ && python3 subir-kv.py 9ea85c47bb3b433fb17792de119d5cec` (deja los archivos en el KV `obraweb-subida`).
2. Con la herramienta MCP de Cloudflare (`execute`), crear la sesión de subida con `__manifest`, subir los archivos que pida leyendo el KV y hacer `PUT` del script con `__worker` y `__headers`. El código exacto está en la nota `memoria/decisiones/web-en-cloudflare.md`.
