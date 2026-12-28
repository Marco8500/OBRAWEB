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
- Su detector marcó 28 cosas en obraweb.es (etiquetas pequeñas encima de los títulos, fondo de cuadrícula, punto que parpadea, gris #64748B justo por debajo del contraste mínimo…). **No se tocó nada**: cambia la identidad visual y Marco tiene que dar el visto bueno.
- Las skills proponen; las reglas de CLAUDE.md mandan.

Relacionado: [[sin-promesas-de-resultados]] [[web-obraweb]]
