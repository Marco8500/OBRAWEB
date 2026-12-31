// Webs de clientes editables ("Editar mi web").
// - Cada web vive en <slug>.obraweb.es (en local, <slug>.localhost) y sus archivos están en D1.
// - Las páginas HTML guardan versiones (historial); el resto de archivos, la última copia.
// - El editor está en <slug>.obraweb.es/__editor. Se entra con un "ticket" de 2 minutos que
//   da obraweb.es (área de clientes o panel "Webs"); así el panel y cada web tienen orígenes
//   distintos y el código de una web no puede leer la sesión del panel ni de otras webs.
import { createHmac, timingSafeEqual, randomBytes } from "node:crypto";

const MAX_VERSIONES = 30;
const MAX_ARCHIVO = 1_900_000;           // D1 admite filas de hasta 2 MB
const RESERVADOS = new Set(["www", "api", "mail", "admin", "panel", "obraweb", "app", "ftp", "autodiscover", "editor", "smtp", "imap", "pop", "webmail", "cpanel", "ns1", "ns2"]);
const SLUG = /^[a-z0-9](?:[a-z0-9-]{0,40}[a-z0-9])?$/;
const TIPOS = {
  html: "text/html; charset=utf-8", htm: "text/html; charset=utf-8", css: "text/css; charset=utf-8", js: "application/javascript; charset=utf-8",
  mjs: "application/javascript; charset=utf-8", json: "application/json; charset=utf-8", txt: "text/plain; charset=utf-8", xml: "application/xml; charset=utf-8",
  svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", avif: "image/avif", ico: "image/x-icon",
  woff: "font/woff", woff2: "font/woff2", ttf: "font/ttf", otf: "font/otf", mp4: "video/mp4", webm: "video/webm", mp3: "audio/mpeg", pdf: "application/pdf",
  webmanifest: "application/manifest+json",
};
const tipoDe = (ruta) => TIPOS[(ruta.split(".").pop() || "").toLowerCase()] || "application/octet-stream";
const bytes = (d) => d instanceof ArrayBuffer ? d : new Uint8Array(d || []);   // D1 devuelve los BLOB como lista de números
const esTexto = (tipo) => /^(text\/|application\/(javascript|json|xml|manifest)|image\/svg)/.test(tipo);
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
const ahora = () => new Date().toISOString();

// ---------- tokens (mismo formato que el panel: base64url(JSON).firma) ----------
const b64u = (s) => Buffer.from(s).toString("base64url");
function firmar(p, secret) { const body = b64u(JSON.stringify(p)); return body + "." + createHmac("sha256", secret).update(body).digest("base64url"); }
function verificar(token, secret) {
  if (!token || !token.includes(".")) return null;
  const [body, sig] = token.split(".");
  const a = Buffer.from(sig || ""), b = Buffer.from(createHmac("sha256", secret).update(body).digest("base64url"));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try { const p = JSON.parse(Buffer.from(body, "base64url").toString()); return p.exp > Date.now() ? p : null; } catch { return null; }
}
const bearer = (req) => (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
function equipo(env) { const leer = (v) => { try { const x = JSON.parse(v || "[]"); return Array.isArray(x) ? x : []; } catch { return []; } }; return [...leer(env.EQUIPO_USUARIOS), ...leer(env.EQUIPO_USUARIOS_2)]; }
function esAdmin(env, u) { return equipo(env).some((x) => x && x.id === u && x.rol === "admin"); }

// ---------- rutas de archivo ----------
export function limpiarRuta(r) {
  let s = String(r || "").replace(/\\/g, "/").replace(/^\/+/, "").trim();
  try { s = decodeURIComponent(s); } catch {}
  if (!s || s.length > 200 || s.split("/").some((p) => p === ".." || p === "." || p === "") || /[\u0000-\u001f<>"|?*#]/.test(s)) return null;
  return s;
}

// ---------- tablas ----------
let preparado = false;
async function preparar(db) {
  if (preparado) return;
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS sitios (slug TEXT PRIMARY KEY, nombre TEXT NOT NULL, cliente TEXT, creado TEXT, actualizado TEXT)"),
    db.prepare("CREATE TABLE IF NOT EXISTS paginas (slug TEXT NOT NULL, ruta TEXT NOT NULL, version INTEGER NOT NULL, html TEXT NOT NULL, fecha TEXT, autor TEXT, PRIMARY KEY (slug, ruta, version))"),
    db.prepare("CREATE TABLE IF NOT EXISTS archivos (slug TEXT NOT NULL, ruta TEXT NOT NULL, tipo TEXT, datos BLOB, tam INTEGER, fecha TEXT, PRIMARY KEY (slug, ruta))"),
  ]);
  preparado = true;
}
const leerSitio = (db, slug) => db.prepare("SELECT * FROM sitios WHERE slug = ?").bind(slug).first();
const ultimaVersion = async (db, slug, ruta) => (await db.prepare("SELECT MAX(version) AS v FROM paginas WHERE slug = ? AND ruta = ?").bind(slug, ruta).first())?.v || 0;

async function guardarPagina(db, slug, ruta, html, autor) {
  const v = (await ultimaVersion(db, slug, ruta)) + 1;
  await db.batch([
    db.prepare("INSERT INTO paginas (slug, ruta, version, html, fecha, autor) VALUES (?, ?, ?, ?, ?, ?)").bind(slug, ruta, v, html, ahora(), autor),
    db.prepare("DELETE FROM paginas WHERE slug = ? AND ruta = ? AND version <= ?").bind(slug, ruta, v - MAX_VERSIONES),
    db.prepare("UPDATE sitios SET actualizado = ? WHERE slug = ?").bind(ahora(), slug),
  ]);
  return v;
}
async function guardarArchivo(db, slug, ruta, datos, tipo) {
  if (/\.html?$/i.test(ruta)) return { version: await guardarPagina(db, slug, ruta, new TextDecoder().decode(datos), "subida") };
  await db.prepare("INSERT OR REPLACE INTO archivos (slug, ruta, tipo, datos, tam, fecha) VALUES (?, ?, ?, ?, ?, ?)")
    .bind(slug, ruta, tipo || tipoDe(ruta), datos, datos.byteLength, ahora()).run();
  await db.prepare("UPDATE sitios SET actualizado = ? WHERE slug = ?").bind(ahora(), slug).run();
  return { ok: true };
}

// ---------- ¿qué web es este host? ----------
export function slugDeHost(host) {
  const m = /^([a-z0-9-]+)\.(obraweb\.es|localhost)$/.exec(String(host || "").toLowerCase());
  return m && m[1] !== "www" ? m[1] : null;
}

// ======================================================================
// 1) En el subdominio de cada web: servirla + editor + su API
// ======================================================================
export async function servirSitio(req, env, slug) {
  const db = env.DB; await preparar(db);
  const url = new URL(req.url);
  let sitio = await leerSitio(db, slug);
  if (!sitio && env.SITIO_FIJO === slug) {
    await db.prepare("INSERT OR IGNORE INTO sitios (slug, nombre, creado, actualizado) VALUES (?, ?, ?, ?)").bind(slug, env.SITIO_NOMBRE || slug, ahora(), ahora()).run();
    sitio = await leerSitio(db, slug);
  }
  if (!sitio) return new Response("Esta web todavía no existe.", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });

  if (url.pathname === "/__editor" || url.pathname === "/__editor/") {
    const r = await env.ASSETS.fetch(new Request(new URL("/editor-sitio.html", url.origin)));
    const h = new Headers(r.headers);
    h.set("content-security-policy", "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https:; connect-src 'self'; frame-src 'self'; frame-ancestors 'none'; base-uri 'self'; object-src 'none'");
    h.set("x-robots-tag", "noindex, nofollow"); h.set("cache-control", "no-store");
    return new Response(r.body, { status: r.status, headers: h });
  }
  if (url.pathname.startsWith("/__api/")) return apiSitio(req, env, sitio, url);
  if (!["GET", "HEAD"].includes(req.method)) return new Response("Método no permitido", { status: 405 });

  // --- servir la web ---
  let ruta = url.pathname.replace(/^\/+/, "");
  try { ruta = decodeURIComponent(ruta); } catch {}
  if (ruta === "" || ruta.endsWith("/")) ruta += "index.html";
  const cab = (tipo, cache) => ({ "content-type": tipo, "cache-control": cache, "x-content-type-options": "nosniff", "content-security-policy": "frame-ancestors 'self'", "referrer-policy": "strict-origin-when-cross-origin" });
  const pagina = async (r) => {
    const v = parseInt(url.searchParams.get("__version"), 10);
    const fila = Number.isFinite(v)
      ? await db.prepare("SELECT html FROM paginas WHERE slug = ? AND ruta = ? AND version = ?").bind(slug, r, v).first()
      : await db.prepare("SELECT html FROM paginas WHERE slug = ? AND ruta = ? ORDER BY version DESC LIMIT 1").bind(slug, r).first();
    return fila ? new Response(req.method === "HEAD" ? null : fila.html, { headers: cab("text/html; charset=utf-8", "no-cache") }) : null;
  };
  if (/\.html?$/i.test(ruta)) { const p = await pagina(ruta); if (p) return p; }
  else {
    const a = await db.prepare("SELECT tipo, datos FROM archivos WHERE slug = ? AND ruta = ?").bind(slug, ruta).first();
    if (a) return new Response(req.method === "HEAD" ? null : bytes(a.datos), { headers: cab(a.tipo || tipoDe(ruta), "public, max-age=300") });
    const p = await pagina(ruta + ".html"); if (p) return p;
    if (await ultimaVersion(db, slug, ruta + "/index.html")) return Response.redirect(url.origin + "/" + ruta + "/", 301);
  }
  const no = await pagina("404.html");
  if (no) return new Response(no.body, { status: 404, headers: no.headers });
  return new Response("Página no encontrada", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
}

async function apiSitio(req, env, sitio, url) {
  const db = env.DB, slug = sitio.slug, secret = (env.SITIOS_SECRET || (env.EQUIPO_SECRET && env.EQUIPO_SECRET + ":sitios")), m = req.method;
  const accion = url.pathname.slice("/__api/".length);
  if (!secret) return json({ error: "No configurado" }, 503);

  if (accion === "demo" && m === "GET") return json({ demo: !!(env.SITIO_FIJO && env.DEMO_CODIGO) });
  if (accion === "entrar" && m === "POST") {
    const { ticket, codigo } = await req.json().catch(() => ({}));
    if (codigo !== undefined) {           // solo en el Worker de prueba (SITIO_FIJO + DEMO_CODIGO)
      const a = Buffer.from(String(codigo).trim().toUpperCase()), b = Buffer.from(String(env.DEMO_CODIGO || "").toUpperCase());
      if (!env.SITIO_FIJO || !env.DEMO_CODIGO || a.length !== b.length || !timingSafeEqual(a, b)) return json({ error: "Código incorrecto." }, 401);
      return json({ token: firmar({ t: "sitio", s: slug, u: "demo", n: "Prueba", exp: Date.now() + 12 * 3600e3 }, secret), nombre: sitio.nombre, sitio: { slug, nombre: sitio.nombre } });
    }
    const t = verificar(ticket, secret);
    if (!t || t.t !== "ticket" || t.s !== slug) return json({ error: "El enlace ha caducado. Vuelve a pulsar «Editar mi web»." }, 401);
    const nombre = t.u.startsWith("cli:") ? sitio.nombre : ((equipo(env).find((x) => x.id === t.u) || {}).nombre || "OBRAWEB");
    return json({ token: firmar({ t: "sitio", s: slug, u: t.u, n: nombre, exp: Date.now() + 12 * 3600e3 }, secret), nombre, sitio: { slug, nombre: sitio.nombre } });
  }
  const ses = verificar(bearer(req), secret);
  if (!ses || ses.t !== "sitio" || ses.s !== slug) return json({ error: "Tu sesión ha caducado. Vuelve a entrar desde tu área de clientes." }, 401);
  const autor = ses.n || ses.u;

  if (accion === "estado" && m === "GET") {
    const paginas = (await db.prepare("SELECT ruta, MAX(version) AS version, MAX(fecha) AS fecha FROM paginas WHERE slug = ? GROUP BY ruta ORDER BY ruta").bind(slug).all()).results;
    const archivos = (await db.prepare("SELECT ruta, tipo, tam, fecha FROM archivos WHERE slug = ? ORDER BY ruta").bind(slug).all()).results;
    return json({ sitio: { slug, nombre: sitio.nombre }, paginas, archivos, yo: autor });
  }
  if (accion === "versiones" && m === "GET") {
    const ruta = limpiarRuta(url.searchParams.get("ruta")); if (!ruta) return json({ error: "Página no válida" }, 400);
    const v = (await db.prepare("SELECT version, fecha, autor, LENGTH(html) AS tam FROM paginas WHERE slug = ? AND ruta = ? ORDER BY version DESC").bind(slug, ruta).all()).results;
    return json({ versiones: v });
  }
  if (accion === "guardar" && m === "POST") {
    const { ruta: r, html } = await req.json().catch(() => ({}));
    const ruta = limpiarRuta(r);
    if (!ruta || !/\.html?$/i.test(ruta)) return json({ error: "Página no válida" }, 400);
    if (typeof html !== "string" || html.length < 20 || html.length > MAX_ARCHIVO) return json({ error: "La página está vacía o es demasiado grande." }, 400);
    return json({ version: await guardarPagina(db, slug, ruta, html, autor) });
  }
  if (accion === "restaurar" && m === "POST") {
    const { ruta: r, version } = await req.json().catch(() => ({}));
    const ruta = limpiarRuta(r);
    const f = ruta && await db.prepare("SELECT html FROM paginas WHERE slug = ? AND ruta = ? AND version = ?").bind(slug, ruta, parseInt(version, 10)).first();
    if (!f) return json({ error: "Esa versión ya no existe." }, 404);
    return json({ version: await guardarPagina(db, slug, ruta, f.html, autor + " (restaurada v" + version + ")") });
  }
  if (accion === "pagina" && m === "DELETE") {
    const ruta = limpiarRuta(url.searchParams.get("ruta"));
    if (!ruta || ruta === "index.html") return json({ error: "La página principal no se puede borrar." }, 400);
    await db.prepare("DELETE FROM paginas WHERE slug = ? AND ruta = ?").bind(slug, ruta).run();
    return json({ ok: true });
  }
  if (accion === "archivo") {
    const ruta = limpiarRuta(url.searchParams.get("ruta")); if (!ruta) return json({ error: "Nombre de archivo no válido" }, 400);
    if (m === "PUT") {
      const datos = await req.arrayBuffer();
      if (!datos.byteLength || datos.byteLength > MAX_ARCHIVO) return json({ error: "El archivo está vacío o pesa más de 1,9 MB." }, 400);
      const ct = (req.headers.get("content-type") || "").split(";")[0].trim();
      return json(await guardarArchivo(db, slug, ruta, datos, tipoDe(ruta) !== "application/octet-stream" ? tipoDe(ruta) : (/^[a-z]+\/[a-z0-9.+-]+$/i.test(ct) && !/form|octet/.test(ct) ? ct : null)));
    }
    if (m === "GET") {
      const a = await db.prepare("SELECT tipo, datos FROM archivos WHERE slug = ? AND ruta = ?").bind(slug, ruta).first();
      return a ? new Response(bytes(a.datos), { headers: { "content-type": a.tipo, "cache-control": "no-store" } }) : json({ error: "No existe" }, 404);
    }
    if (m === "DELETE") { await db.prepare("DELETE FROM archivos WHERE slug = ? AND ruta = ?").bind(slug, ruta).run(); return json({ ok: true }); }
  }
  return json({ error: "No encontrado" }, 404);
}

// ======================================================================
// 2) En obraweb.es: administración de webs (/api/sitios/*)
// ======================================================================
export async function apiAdminSitios(req, env) {
  const db = env.DB; await preparar(db);
  // La sesión del panel se firma con EQUIPO_SECRET; tickets y sesiones del editor, con una
  // clave derivada, para que nunca valgan como sesión del panel.
  const secret = (env.SITIOS_SECRET || (env.EQUIPO_SECRET && env.EQUIPO_SECRET + ":sitios")), url = new URL(req.url), m = req.method;
  if (!secret) return json({ error: "No configurado" }, 503);
  const ruta = url.pathname.replace(/^\/api\/sitios\/?/, "").split("/").filter(Boolean);
  const ses = verificar(bearer(req), env.EQUIPO_SECRET);
  if (!ses || !ses.u || ses.t) return json({ error: "Vuelve a entrar." }, 401);
  const subdominio = (s) => {
    const host = url.hostname;
    if (host.endsWith("localhost") || host === "127.0.0.1") return `http://${s}.localhost${url.port ? ":" + url.port : ""}`;
    // Mientras obraweb.es no está en Cloudflare: la web de prueba vive en su propio Worker
    if (host.endsWith(".workers.dev") && env.SITIO_PRUEBA_URL && s === env.SITIO_PRUEBA) return env.SITIO_PRUEBA_URL;
    return `https://${s}.obraweb.es`;
  };
  const ticket = (s, u) => subdominio(s) + "/__editor#t=" + encodeURIComponent(firmar({ t: "ticket", s, u, exp: Date.now() + 120e3 }, secret));

  // Cliente: ¿tiene web editable?
  if (ruta[0] === "mio" && m === "GET") {
    if (!String(ses.u).startsWith("cli:")) return json({ tiene: false });
    const s = await db.prepare("SELECT slug FROM sitios WHERE cliente = ?").bind(String(ses.u).slice(4)).first();
    return json({ tiene: !!s });
  }
  // Cliente: su ticket para editar su web
  if (ruta[0] === "ticket" && m === "POST") {
    if (!String(ses.u).startsWith("cli:")) return json({ error: "Solo para clientes" }, 403);
    const id = String(ses.u).slice(4);
    const fila = await db.prepare("SELECT v FROM kv WHERE k = ?").bind("clientes/" + id).first();
    let cli = null; try { cli = fila && JSON.parse(fila.v); } catch {}
    if (!cli || cli.activo === false) return json({ error: "Tu acceso no está activo. Escríbenos por WhatsApp." }, 401);
    const s = await db.prepare("SELECT slug FROM sitios WHERE cliente = ?").bind(id).first();
    if (!s) return json({ error: "Todavía no tienes una web editable. Escríbenos y te la activamos." }, 404);
    return json({ url: ticket(s.slug, ses.u) });
  }
  if (!esAdmin(env, ses.u)) return json({ error: "Solo el administrador puede gestionar las webs." }, 403);

  if (!ruta[0] && m === "GET") {
    const sitios = (await db.prepare("SELECT s.slug, s.nombre, s.cliente, s.creado, s.actualizado, (SELECT COUNT(DISTINCT ruta) FROM paginas p WHERE p.slug = s.slug) AS paginas, (SELECT COUNT(*) FROM archivos a WHERE a.slug = s.slug) AS archivos FROM sitios s ORDER BY s.nombre").all()).results;
    const clientes = (await db.prepare("SELECT v FROM kv WHERE k LIKE 'clientes/%'").all()).results.map((r) => { try { const c = JSON.parse(r.v); return { id: c.id, negocio: c.negocio }; } catch { return null; } }).filter(Boolean);
    return json({ sitios: sitios.map((s) => ({ ...s, url: subdominio(s.slug) })), clientes });
  }
  if (!ruta[0] && m === "POST") {
    const b = await req.json().catch(() => ({}));
    const slug = String(b.slug || "").toLowerCase().trim();
    if (!SLUG.test(slug) || RESERVADOS.has(slug)) return json({ error: "La dirección solo puede tener letras minúsculas, números y guiones (por ejemplo: peluqueria-ana)." }, 400);
    if (await leerSitio(db, slug)) return json({ error: "Ya hay una web con esa dirección." }, 409);
    const nombre = String(b.nombre || slug).slice(0, 120).trim();
    await db.prepare("INSERT INTO sitios (slug, nombre, cliente, creado, actualizado) VALUES (?, ?, ?, ?, ?)").bind(slug, nombre, b.cliente || null, ahora(), ahora()).run();
    return json({ sitio: { slug, nombre, url: subdominio(slug) } });
  }
  const slug = ruta[0];
  const sitio = SLUG.test(slug || "") ? await leerSitio(db, slug) : null;
  if (!sitio) return json({ error: "Esa web no existe." }, 404);

  if (!ruta[1] && m === "POST") {
    const b = await req.json().catch(() => ({}));
    const nombre = b.nombre !== undefined ? String(b.nombre).slice(0, 120).trim() || sitio.nombre : sitio.nombre;
    const cliente = b.cliente !== undefined ? (b.cliente || null) : sitio.cliente;
    if (cliente) await db.prepare("UPDATE sitios SET cliente = NULL WHERE cliente = ? AND slug != ?").bind(cliente, slug).run(); // un cliente, una web
    await db.prepare("UPDATE sitios SET nombre = ?, cliente = ?, actualizado = ? WHERE slug = ?").bind(nombre, cliente, ahora(), slug).run();
    return json({ ok: true });
  }
  if (!ruta[1] && m === "DELETE") {
    await db.batch([
      db.prepare("DELETE FROM paginas WHERE slug = ?").bind(slug), db.prepare("DELETE FROM archivos WHERE slug = ?").bind(slug), db.prepare("DELETE FROM sitios WHERE slug = ?").bind(slug),
    ]);
    return json({ ok: true });
  }
  if (ruta[1] === "editar" && m === "POST") return json({ url: ticket(slug, ses.u) });
  if (ruta[1] === "archivo" && m === "PUT") {
    const r = limpiarRuta(url.searchParams.get("ruta")); if (!r) return json({ error: "Nombre de archivo no válido: " + url.searchParams.get("ruta") }, 400);
    const datos = await req.arrayBuffer();
    if (!datos.byteLength || datos.byteLength > MAX_ARCHIVO) return json({ error: r + ": vacío o de más de 1,9 MB" }, 400);
    return json(await guardarArchivo(db, slug, r, datos, null));
  }
  // Importar desde una web publicada: el navegador va pidiendo archivo a archivo
  if (ruta[1] === "traer" && m === "POST") {
    const b = await req.json().catch(() => ({}));
    const r = limpiarRuta(b.ruta); let origen;
    try { origen = new URL(b.url); } catch { return json({ error: "URL no válida" }, 400); }
    if (!r || !/^https?:$/.test(origen.protocol)) return json({ error: "URL o ruta no válida" }, 400);
    const resp = await fetch(origen.toString(), { headers: { "user-agent": "Mozilla/5.0 (OBRAWEB importador)" }, redirect: "follow" });
    if (!resp.ok) return json({ error: `${origen.pathname}: ${resp.status}` }, 502);
    const datos = await resp.arrayBuffer();
    if (datos.byteLength > MAX_ARCHIVO) return json({ error: r + ": pesa más de 1,9 MB" }, 400);
    const tipo = (resp.headers.get("content-type") || tipoDe(r)).split(";")[0].trim();
    const final = /\.[a-z0-9]{1,5}$/i.test(r) ? r : r.replace(/\/?$/, tipo === "text/html" ? "/index.html" : "");
    await guardarArchivo(db, slug, final, datos, tipo === "text/html" ? null : tipoDe(final) !== "application/octet-stream" ? tipoDe(final) : tipo);
    return json({ ruta: final, tipo, texto: esTexto(tipo) ? new TextDecoder().decode(datos) : undefined });
  }
  return json({ error: "No encontrado" }, 404);
}

export const _pruebas = { firmar, verificar, randomBytes };
