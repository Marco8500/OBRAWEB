// OBRAWEB en Cloudflare: sirve la web estática (carpeta web/) y, mientras se
// migra, pasa a Netlify el panel/área de clientes (/api/*) y el formulario
// (POST /), que guardan sus datos en Netlify Blobs y Netlify Forms.
const ORIGEN_NETLIFY = "https://obratuweb.netlify.app";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // www → dominio principal
    if (url.hostname === "www.obraweb.es") {
      url.hostname = "obraweb.es";
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname.startsWith("/api/") || (request.method === "POST" && (url.pathname === "/" || url.pathname === "/gracias.html"))) {
      const destino = ORIGEN_NETLIFY + url.pathname + url.search;
      const cabeceras = new Headers(request.headers);
      cabeceras.delete("host");
      const r = await fetch(destino, {
        method: request.method,
        headers: cabeceras,
        body: ["GET", "HEAD"].includes(request.method) ? undefined : request.body,
        redirect: "manual",
      });
      return new Response(r.body, r);
    }
    return env.ASSETS.fetch(request);
  },
};
