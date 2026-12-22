// OBRAWEB en Cloudflare: sirve la web estática (carpeta web/), el panel del
// equipo y el área de clientes (/api/equipo/*, datos en D1). El formulario de
// presupuesto (POST /) se guarda como lead en el panel (formulario.js).
import { manejar } from "../web/netlify/functions/equipo.mjs";
import { almacenD1 } from "./almacen-d1.js";
import { formulario } from "./formulario.js";
import { servirSitio, apiAdminSitios, slugDeHost } from "./sitios.js";
const ORIGEN_NETLIFY = "https://obratuweb.netlify.app";

async function aNetlify(request, url) {
  const cabeceras = new Headers(request.headers);
  cabeceras.delete("host");
  const r = await fetch(ORIGEN_NETLIFY + url.pathname + url.search, {
    method: request.method, headers: cabeceras, redirect: "manual",
    body: ["GET", "HEAD"].includes(request.method) ? undefined : request.body,
  });
  return new Response(r.body, r);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === "www.obraweb.es") { url.hostname = "obraweb.es"; return Response.redirect(url.toString(), 301); }
    // Webs de clientes: <slug>.obraweb.es
    // SITIO_FIJO: un Worker de prueba que sirve una sola web (p. ej. editor-obraweb.<sub>.workers.dev)
    const slug = env.SITIO_FIJO || slugDeHost(url.hostname);
    if (slug) {
      try { return await servirSitio(request, env, slug); }
      catch (e) { console.error(e); return new Response("Error interno, prueba otra vez.", { status: 500 }); }
    }
    if (url.pathname.startsWith("/api/sitios")) {
      try { return await apiAdminSitios(request, env); }
      catch (e) { console.error(e); return new Response(JSON.stringify({ error: "Error interno, prueba otra vez." }), { status: 500, headers: { "content-type": "application/json; charset=utf-8" } }); }
    }
    if (url.pathname.startsWith("/api/")) {
      // PANEL_EN_D1 = "1": el panel funciona aquí; si no, sigue en Netlify.
      if (env.PANEL_EN_D1 === "1" && url.pathname.startsWith("/api/equipo/")) {
        try { return await manejar(request, { store: almacenD1(env.DB), env }); }
        catch (e) { console.error(e); return new Response(JSON.stringify({ error: "Error interno, prueba otra vez." }), { status: 500, headers: { "content-type": "application/json; charset=utf-8" } }); }
      }
      return aNetlify(request, url);
    }
    if (request.method === "POST" && ["/", "/gracias", "/gracias.html"].includes(url.pathname)) {
      try { return await formulario(request, env, env.DB); }
      catch (e) { console.error(e); return new Response("No se ha podido enviar. Escríbenos por WhatsApp al +34 641 409 181.", { status: 500 }); }
    }
    return env.ASSETS.fetch(request);
  },
};
