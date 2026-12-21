---
tipo: decision
fecha: 2026-12-21
origen: "Revisión crítica y rediseño profesional de OBRAWEB" (sesión del 21/12/2026)
---
# direccion-diseno-web

**Contexto**: Marco quería que obraweb.es impresionara a un cliente en los primeros segundos y dejara de parecer una plantilla hecha con IA. Pidió analizar silverostudios.com y luvalia.com y posicionar OBRAWEB como empresa de servicios digitales, no solo de webs, manteniendo el naranja ([[paleta-de-marca]]).
**Qué se tomó de las referencias**:
- De Silvero: base blanca con un solo color de acento, una ceja pequeña en mayúsculas encima de cada título, titulares enormes y apretados, una fila de datos, servicios numerados (01–05) con el número grande y tenue, una frase que se rellena al bajar, mucho aire (unos 128 px por sección) y el contacto en bloque oscuro.
- De Luvalia: cabecera flotante tipo píldora, una palabra del titular que se escribe sola, demos en pestañas (asistente, automatización, lista de clientes), un proceso con círculos numerados y línea que avanza, dos tarjetas de precio (la destacada en oscuro) y bloques que aparecen pasando de borrosos a nítidos.
**Qué se hizo** (`web/index.html`, `web/css/estilos.css`, `web/js/app.js`, sin librerías y con la CSP `script-src 'self'`):
- La portada enseña el sistema que vendemos, animado: web → asistente → aviso por WhatsApp → lista de clientes.
- Cinco servicios, todos reales: webs, chatbots con IA, automatizaciones, captación y gestión de clientes, y digitalización de procesos comerciales.
- Cada animación explica algo y se apaga con "reducir movimiento". El titular reserva su alto para que no salte al escribirse.
**Regla**:
- No añadir efectos de relleno (partículas, gotas, degradados morados, brillos).
- Los ejemplos de la demo llevan "ejemplo" o "datos de muestra" y nunca datos inventados presentados como reales.
- Probar a 390 y 1440 px antes de publicar.

Relacionado: [[paleta-de-marca]], [[web-con-estilo-de-plantilla-ia]], [[web-obraweb]]
