# obraweb.es en Cloudflare

La web (`web/`) se sirve desde el Worker **obraweb** de Cloudflare (cuenta infoentraia), con dominio obraweb.es y www.

- `worker.js`: sirve los archivos y pasa a Netlify (`obratuweb.netlify.app`) lo que todavía vive allí: `/api/*` (panel del equipo y área de clientes, con datos en Netlify Blobs) y el formulario (`POST /`, Netlify Forms).
- `_headers`: cabeceras de seguridad, sacadas de `web/netlify.toml`. Si cambias una CSP allí, cámbiala aquí también.

## Publicar un cambio

Desde una máquina normal (con un token de Cloudflare en `CLOUDFLARE_API_TOKEN`):

```sh
cloudflare/publicar.sh
```

Desde una sesión de Claude en la nube, wrangler no puede subir los archivos (el proxy cambia la cabecera de autorización de la subida). Por eso se hace en dos pasos:

1. `cd cloudflare && rm -rf dist && mkdir dist && (cd ../web && tar cf - --exclude=node_modules --exclude=netlify --exclude=netlify.toml --exclude=package.json --exclude=package-lock.json .) | (cd dist && tar xf -) && cp _headers dist/ && python3 subir-kv.py 9ea85c47bb3b433fb17792de119d5cec` (deja los archivos en el KV `obraweb-subida`).
2. Con la herramienta MCP de Cloudflare (`execute`), crear la sesión de subida con `__manifest`, subir los archivos que pida leyendo el KV y hacer `PUT` del script con `__worker` y `__headers`. El código exacto está en la nota `memoria/decisiones/web-en-cloudflare.md`.
