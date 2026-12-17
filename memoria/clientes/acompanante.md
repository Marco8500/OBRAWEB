---
tipo: cliente
fecha: 2026-12-17
origen: sesión "Acompañante espiritual diario"
---
# acompanante

**Contexto**: proyecto personal (no es de un cliente): app web de oración diaria católica para un chico de 16 años. Lema: «Dios en el centro. Fe, disciplina y constancia». Código y diseño en `acompanante/` (ver su `README.md`).
**Qué se hizo**: HTML + CSS + JS sin compilación, datos solo en `localStorage`. Recorrido diario de 8 pasos (+ versión breve), camino de 8 temas × 7 días que avanza por recorridos y no por fechas, propósitos con revisión al día siguiente, revisión semanal con patrones sin IA, diario, biblioteca, PIN y copia en JSON. IA opcional detrás de un Cloudflare Worker (`acompanante/worker/`) con las reglas del acompañante en el servidor.
**Diseño**: siempre oscuro, como una capilla de noche (negro cálido #0C0907, luz de vela #D6A24F / #F0C477, marfil #F2E6CF), con pestañas con iconos y menú en Inicio; lo pidió así sobre la primera versión clara, que le parecía «demasiado web».
**Regla**: nada de rachas, puntos ni mensajes de culpa; el ánimo cambia el tono, nunca el tema. No inventar citas: los pasajes van con referencia y nota de traducción, y cualquier pasaje nuevo se comprueba antes de añadirlo a `js/contenido.js`. La cuenta de la API de la IA debe ser de un adulto y con límite de gasto. Pendiente: probar con la IA real, publicarla y probar el `.ics` en un móvil.

Relacionado: [[ia-de-pago-detras-de-un-servidor]], [[entra]], [[publicar-en-netlify]]

**Página privada de Claude** (2026-12-17): la app está también como página privada en claude.ai. Allí no hay fetch a otros dominios, ni service worker, ni confirm(): los datos van al espacio privado de la página, la IA es Claude con la cuenta del usuario y las rutas son `#nombre-parte`. Ver la sección del README.

**Icono y app móvil** (2026-12-17): icono de vela con resplandor dorado; se instala desde la versión de Netlify («Añadir a pantalla de inicio»). La página de Claude no se puede instalar con icono propio. Comprobado con Chrome: instalable y funciona sin conexión.
