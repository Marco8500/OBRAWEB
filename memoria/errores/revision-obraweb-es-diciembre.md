---
tipo: error
fecha: 2026-12-23
origen: sesión "revisa todo"
---
# revision-obraweb-es-diciembre

Revisión completa de obraweb.es tras pasar a Cloudflare. Fallos encontrados y arreglados:
- La CSP bloqueaba la analítica de Cloudflare (beacon): añadido `static.cloudflareinsights.com` (script) y `cloudflareinsights.com` (connect) en `cloudflare/_headers`.
- `http://` no redirigía a `https://`: activado "Always use HTTPS", TLS mínimo 1.2 y cabecera HSTS.
- Enlace de teléfono sin prefijo (`tel:641…`): ahora `tel:+34…` en `web/js/app.js`.
- Sitemap con URLs `.html` que redirigen (307): cambiadas por las limpias; robots.txt también bloquea las rutas limpias privadas.
Comprobado bien: formulario → lead en el panel (prueba borrada), chatbot de la web contesta con los precios correctos, Make sin errores (240 de 1.000 créditos, 2 escenarios activos), SERMAK responde en móvil y escritorio, 0 enlaces rotos, sin desbordes a 390 y 1440 px.
Pendiente menor: /clientes tiene dos h1.

Relacionado: [[web-en-cloudflare]]
