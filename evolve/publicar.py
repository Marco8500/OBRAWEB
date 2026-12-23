#!/usr/bin/env python3
"""Publica EVOLVE en Cloudflare: Worker «evolve» (https://evolve.entraia.workers.dev). No toca el Worker «obraweb».

Los archivos van dentro del propio Worker, así basta una petición y no hace falta el token de subida de assets,
que el proxy de las sesiones en la nube pisa. Fuera de ellas: CLOUDFLARE_API_TOKEN=... python3 evolve/publicar.py
"""
import hashlib, json, os, pathlib, subprocess, sys, tempfile

CUENTA, NOMBRE = "2ed758a9e9733f749069530482d2765e", "evolve"
API = f"https://api.cloudflare.com/client/v4/accounts/{CUENTA}/workers/scripts/{NOMBRE}"
RAIZ = pathlib.Path(__file__).parent
TIPOS = {".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
         ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json"}
archivos = sorted(p for p in RAIZ.rglob("*") if p.is_file() and p.suffix in TIPOS)

CSP = ("default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' blob: data:; "
       "media-src blob:; connect-src 'self'; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'")
imports, rutas, partes = [], [], []
for i, p in enumerate(archivos):
    ruta = p.relative_to(RAIZ).as_posix()
    etag = hashlib.sha256(p.read_bytes()).hexdigest()[:16]
    imports.append(f'import f{i} from "./f{i}.bin";')
    rutas.append(f'"/{ruta}":[f{i},{json.dumps(TIPOS[p.suffix])},\'"{etag}"\']')
    partes += ["-F", f"f{i}.bin=@{p};filename=f{i}.bin;type=application/octet-stream"]
worker = "\n".join(imports) + "\nconst R={" + ",\n".join(rutas) + "};\nconst CSP=" + json.dumps(CSP) + """;
export default{fetch(q){
 const u=new URL(q.url);if(q.method!=='GET'&&q.method!=='HEAD')return new Response('Método no permitido',{status:405});
 const r=R[u.pathname==='/'?'/index.html':u.pathname];if(!r)return new Response('No encontrado',{status:404});
 const h={'content-type':r[1],etag:r[2],'cache-control':'no-cache','content-security-policy':CSP,'x-content-type-options':'nosniff','referrer-policy':'no-referrer','x-robots-tag':'noindex','permissions-policy':'microphone=(self), camera=(), geolocation=()','strict-transport-security':'max-age=31536000'};
 if((q.headers.get('if-none-match')||'').replace('W/','')===r[2])return new Response(null,{status:304,headers:h});
 return new Response(q.method==='HEAD'?null:r[0],{headers:h});
}};
"""

def curl(*a):
    r = subprocess.run(["curl", "-sS", "-H", "Authorization: Bearer " + os.environ.get("CLOUDFLARE_API_TOKEN", "dummy"), *a], capture_output=True, text=True)
    d = json.loads(r.stdout or "{}")
    if not d.get("success"):
        sys.exit(f"Error: {d.get('errors') or r.stderr}")
    return d

with tempfile.TemporaryDirectory() as t:
    w, m = pathlib.Path(t, "worker.js"), pathlib.Path(t, "meta.json")
    w.write_text(worker)
    m.write_text(json.dumps({"main_module": "worker.js", "compatibility_date": "2025-06-01"}))
    curl("-X", "PUT", API, "-F", f"metadata=@{m};type=application/json", "-F", f"worker.js=@{w};filename=worker.js;type=application/javascript+module", *partes)
curl("-X", "POST", API + "/subdomain", "-H", "Content-Type: application/json", "-d", '{"enabled":true,"previews_enabled":false}')
print(len(archivos), "archivos publicados en https://evolve.entraia.workers.dev")
