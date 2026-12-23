---
tipo: decision
fecha: 2026-12-23
origen: sesión "EVOLVE"
---
# evolve es una app aparte de obraweb, con marca propia

**Contexto**: Marco pidió EVOLVE, una app personal de hábitos, nutrición, entreno, cuidado facial, presencia y comunicación, con identidad independiente (salvia #A3E4C1 sobre #111827).
**Qué se hizo**: está en `evolve/`, en HTML + CSS + JS sin compilación. Guarda en localStorage y, abierta dentro de Claude, también en la cuenta privada del usuario. Supabase queda pendiente (punto de conexión: `Cloud` en `evolve/js/store.js`). Detalles en `evolve/README.md`.
**Regla**: no mezclarla con la marca ni la web de OBRAWEB. A menores de 18 no se les muestran calorías, déficits ni gráfica de peso. Al sincronizar, no reiniciar la espera de guardado con cada aviso remoto: dejaba de guardar.

Relacionado: [[paleta-de-marca]], [[publicar-en-netlify]]
