---
tipo: decision
fecha: 2026-12-21
origen: rediseño de obraweb.es (sesión del 21/12/2026); antes, sesión "Automatización Make: web a Instagram" (22/10)
---
# paleta de marca

**Contexto**: el 21/12 se probó a cambiar la marca a verde (con una portada negra con gotas) porque Marco veía el naranja "muy de Claude". No le gustó, y ese mismo día pidió volver: **el naranja es parte de la identidad de OBRAWEB y se mantiene**.
**Qué se hizo**: se recuperaron el logo, los favicons y las páginas legales en naranja (commit 64e62c1), y la web se rehízo con estos colores:
- Azul oscuro `#0B192C` para el texto y los bloques oscuros.
- Naranja `#F97316` (hover `#EA580C`) solo como acento: botones, palabra destacada y detalles.
- Blanco `#FFFFFF` de fondo, con `#F6F8FB` en las secciones alternas.
- Gris `#64748B` para el texto secundario; en obraweb.es (28/12, con permiso de Marco) se usa `#5F6F86`, el mismo gris un poco más oscuro, porque el otro no llegaba al contraste mínimo sobre los fondos claros. En redes e imágenes sigue valiendo `#64748B`. El WhatsApp mantiene su verde `#25D366`.
- Tipografía: **Plus Jakarta Sans**, con titulares grandes y apretados (800, letter-spacing −0,04 em).
**Regla**:
- No cambiar la identidad visual (colores, logo, tipografía) sin que Marco lo autorice. No sustituir el naranja por verde.
- Lo que hacía que pareciera "de IA" no era el color, sino los degradados, brillos y textos genéricos. Ver [[direccion-diseno-web]].
- La imagen para compartir (`web/og-obraweb.png`, 1200×630) se rehízo el 21/12 con este diseño; al cambiarla, subir el `?v=` del `og:image` (va por v=3) para que WhatsApp no tire de la vieja.

Relacionado: [[direccion-diseno-web]], [[linea-editorial-instagram]], [[web-obraweb]], [[pendientes-obraweb]]
