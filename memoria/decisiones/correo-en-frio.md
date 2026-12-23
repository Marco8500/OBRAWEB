---
tipo: decision
fecha: 2026-12-23
---
# correo-en-frio

**Decisión**: Marco quiere captar con correo en frío para agendar llamadas (pidió 10.000 de golpe). Se le avisó de que en España la LSSI (art. 21) prohíbe el correo comercial sin consentimiento, también a empresas, y que pedir una llamada cuenta como comercial; lo asume él.

**Cómo se hace para bajar el riesgo y que llegue**:
- Se recomendó un dominio y buzón aparte; **Marco decidió (23/12) enviar desde infoobraweb@gmail.com**. Por eso: empezar con 15-20 al día y no pasar de 40-50, y parar unos días si entran rebotes o avisos de Google.
- Solo correos de negocio publicados (web o ficha), nunca listas compradas ni particulares.
- Correo corto y personal, sin vender, con línea de baja. Un recordatorio como mucho. Quien dice no, fuera para siempre.
- Las listas no van al repo (es público): Drive de Marco.
- Textos y plan: `ventas/correo-en-frio.md`.

Primera lista (23/12): negocios de peluquería, estética, masaje, fisio y oficios de toda España sacados de OpenStreetMap + su web.

Relacionado: [[sin-promesas-de-resultados]]

**Envíos**:
- 23/12: primera tanda de 19 desde infoobraweb@gmail.com (enviados por Claude con el conector de Gmail; negocios sin web de varias ciudades). 1 rebote (dominio inexistente). Antes de cada tanda: comprobar que el dominio del correo tiene MX (se quitaron 51 así) y mirar `from:mailer-daemon` después.
- El registro de a quién se escribió es la carpeta Enviados de Gmail: buscar `in:sent to:<correo>` antes de volver a escribir a alguien.
- La lista vive en D1 `obraweb-panel`, tabla `frio_correos` (con estado, fechas, respuesta y baja). No en el repo.
- Envío automático: tarea programada de lunes a viernes a las 10:37 (Madrid) desde el 7/1/2027, 20 al día contando recordatorios. Lee respuestas y rebotes, pero no contesta a nadie: las llamadas son de Marco.
