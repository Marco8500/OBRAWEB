---
tipo: error
fecha: 2026-10-22
origen: sesiones de Make e INVICTO
---
# web no se ve desde el contenedor

Desde las sesiones en la nube no se puede abrir `obratuweb.netlify.app` (el proxy lo rechaza o no resuelve) ni llamar a los webhooks de Make, Google Sheets o una IA real.
**Actualización 09/12**: desde esta sesión sí se pudo abrir obraweb.es, las webs de muestra en netlify.app, la API del panel del equipo y el webhook de Make. Depende de la red del entorno: probar primero con `curl` antes de darlo por imposible.
**Regla**: trabajar con el código o el zip que pasa Marco, probar en Chromium local a 390 px y 1440 px, y decir claramente qué no se ha podido probar de verdad (envío de Netlify Forms, chatbot real, Sheets, mapa, vídeos).

Relacionado: [[publicar-en-netlify]], [[calendario-reservas-por-barbero]]
