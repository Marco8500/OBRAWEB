---
tipo: decision
fecha: 2026-12-17
origen: sesión del 17/12/2026 (checklist de seguridad de un vídeo de TikTok)
---
# seguridad-web-checklist

**Contexto**: antes de seguir creciendo, se repasó la web (obraweb.es) y el panel del equipo/clientes con una lista de seguridad: accesos, claves, HTTPS, validación, ataques comunes, límite de intentos, archivos subidos, librerías y claves filtradas.
**Qué se hizo**:
- Ya estaba bien: HTTPS con HSTS; la API devuelve 401 sin sesión o con token falso; un closer no ve leads ajenos ni las rutas de admin (403); los datos se validan y recortan en el servidor; no hay pagos en la web (Stripe es un enlace externo); los códigos de cliente se guardan con hash; el formulario tiene honeypot; no hay claves en el historial de git.
- Arreglado: cabeceras de seguridad en `web/netlify.toml` (CSP por página, nosniff, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy); un límite de intentos en el login, de 10 códigos mal por IP y 30 en total, con bloqueo de 15 min (`web/netlify/functions/equipo.mjs`); la admisión solo acepta MP3 (`web/netlify/lib/admision.mjs`); librerías al día (`npm audit`: 0 vulnerabilidades).
- Queda asumido: los códigos del equipo están en claro en la variable EQUIPO_USUARIOS (solo en el servidor); los webhooks de Make del chatbot se ven en el JS, pero tienen el límite de 10/min y el bloque SEGURIDAD.
**Regla**:
- La CSP va **por página**, nunca en `/*` junto a otra: Netlify junta las dos y el navegador aplica la más estricta.
- Si una página nueva carga algo externo (script, fuente, iframe, fetch), hay que añadir el dominio a su CSP y probarla con Playwright buscando errores "Content Security Policy".
- Un límite solo por IP no basta: las IP rotan (este contenedor sale con una distinta en cada petición).
- Probar el límite de intentos en local con un store falso, no en la web: en la web bloquea el login de todo el equipo durante 15 min.

Relacionado: [[chatbots-blindados]] [[ia-de-pago-detras-de-un-servidor]] [[publicar-en-netlify]]
