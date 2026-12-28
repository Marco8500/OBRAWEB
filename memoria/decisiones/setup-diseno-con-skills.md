---
tipo: decision
fecha: 2026-12-28
---
# setup-diseno-con-skills

Marco vio un reel con un "setup" para que Claude haga webs que no parezcan hechas con IA y pidió montarlo. Quedó así:

1. **Referencias reales** — skill `design-taste` (DesignTaste, MIT). Su MCP de referencias (designtaste.wtf) pide cuenta: sin ella, la skill trabaja con las webs que le pasemos y con su extractor de estilos.
2. **Espaciados, tipografía y jerarquía** — `impeccable` (Paul Bakaus, Apache 2.0) y `emil-design-eng` + `apple-design` (Emil Kowalski, MIT). Copiadas en `.claude/skills/` para que estén en todas las sesiones en la nube.
3. **Figma** — conectado el 28/12 (conector de claude.ai, plan Starter con asiento "View"). Ojo: con ese plan Figma da muy pocas llamadas al mes por MCP; para usarlo a diario hace falta un asiento Dev o Full de pago.
4. **Playwright** — `dev/probar-web.js`: prueba móvil y escritorio, botones, WhatsApp, teléfonos, formularios, enlaces, imágenes y scroll horizontal, y saca capturas.

Notas:
- La telemetría de impeccable se apaga con `impeccable telemetry off` (se guarda fuera del repo: hay que repetirlo en cada sesión nueva si pregunta).
- Su detector marcó cosas en obraweb.es y el 28/12 Marco dio el visto bueno a los **arreglos seguros**: fuera las etiquetas pequeñas encima de los títulos que solo repetían el menú (se quedan las 3 que dicen algo: la de la portada, "Incluido en tu web…" y "Mantenimiento…"), fuera el fondo de cuadrícula de la portada, y el gris de texto pasa a #5F6F86 (ver [[paleta-de-marca]]). Se dejaron a propósito: los puntitos de "escribiendo" del chat de ejemplo (tienen sentido ahí), la línea punteada del proceso (une los pasos) y la sombra azul marino (es una sombra normal; el detector la confunde con un brillo). Naranja, azul y letra, sin tocar.
- Tras publicar en Cloudflare, la portada puede seguir saliendo vieja por la caché: purgar `https://obraweb.es/` y el CSS (zona obraweb.es, purge_cache) y subir el `?v=` del CSS.
- Las skills proponen; las reglas de CLAUDE.md mandan.

Relacionado: [[sin-promesas-de-resultados]] [[web-obraweb]]
