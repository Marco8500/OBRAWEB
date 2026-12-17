# Acompañante — diseño y uso

Aplicación web personal para mantener cada día una relación constante con Dios.
**Dios en el centro. Fe, disciplina y constancia.**

No es una app de frases, ni un diario de emociones, ni un contador de rachas. Es un rato diario con un orden fijo, dentro de un camino que avanza por temas, y que enseña a rezar también fuera de la pantalla.

---

## 1. La experiencia

### Principios que mandan sobre todo lo demás

| Principio | Cómo se nota en la app |
|---|---|
| La fe no es una montaña rusa | El tema de la semana no cambia según el ánimo. El ánimo («¿cómo llegas hoy?») solo cambia una frase de tono al empezar y otra en la oración final. |
| Sin culpa por los días malos | No hay rachas, puntos ni medallas. Si pasan varios días sin entrar: «No hay nada que recuperar ni que compensar. Retomamos el camino donde lo dejaste.» |
| El camino avanza por recorridos, no por fechas | Si faltas tres días, no te saltas tres días de contenido: sigues en el siguiente. |
| Constancia sin perfeccionismo | Recorrido breve de 3 minutos para los días difíciles. Mejor poco que nada. |
| Dios, no la app | Cada recorrido termina con algo que hacer fuera de la pantalla. La pestaña «Sin pantalla» enseña a rezar sin la app (examen de la noche, oración de la mañana, misa, confesión). |
| No inventar | Pasajes con referencia exacta y nota de traducción. Ninguna frase de Jesús o de santos sin fuente. |

### El recorrido diario (≈10 minutos)

| Paso | Qué hace |
|---|---|
| 0. Antes de empezar | «¿Cómo llegas hoy?» (opcional) y revisión del propósito anterior: lo cumplí / en parte / no, y qué ayudó o lo impidió. |
| A. Presencia | Invitación a dejar el móvil y frenar, oración breve y un minuto de silencio opcional. |
| B. Glorificar | Una frase sobre quién es Dios (ligada al tema) y la oración de alabanza de la semana. |
| C. Agradecer | Tres preguntas que rotan entre seis áreas: personas, familia, oportunidades, salud y vida, dificultades, lo pequeño. |
| D. Examen y perdón | Una pregunta del tema + tres del examen (inspirado en San Ignacio) que rotan entre nueve áreas. Hueco para pedir perdón y recordatorio del sacramento de la Reconciliación. |
| E. Pedir ayuda | Paso con más peso: doce dificultades reales para marcar, texto libre y botón «Convertir en oración» (con plantilla, o con la IA si está conectada). La oración se puede editar. |
| F. La Palabra | Referencia, fragmento, contexto, qué dice, para tu vida y una pregunta. En la segunda vuelta enseña lo que escribiste la vez anterior. |
| G. Propósito | El del día + tres del tema, o uno propio. Pequeño, realista y comprobable. Se ven los últimos propósitos y cómo fueron. |
| H. Oración final | Se compone sola con las respuestas (alabanza, gracias, perdón, petición, propósito, confianza) y se puede retocar antes del «Amén». |

**Recorrido breve (≈3 min)**: antes de empezar, presencia, Palabra, propósito y oración final.

### La línea espiritual: 8 temas × 7 días

1. La confianza en Dios
2. La disciplina y la constancia
3. La humildad
4. El dominio de uno mismo
5. La paciencia
6. El agradecimiento
7. El perdón
8. La voluntad de Dios

Cada tema dice de dónde viene y a qué prepara (la confianza sostiene la disciplina; la disciplina sin humildad se vuelve orgullo; la humildad muestra dónde hace falta dominio…). El último día termina en el Padre nuestro y el camino vuelve a empezar (vuelta 2, 3…), con lo escrito en la vuelta anterior a la vista.

56 pasajes en total, con libros deuterocanónicos (Eclesiástico, Daniel 3). La numeración de los salmos aparece doble, como en las biblias católicas: Sal 23 (22).

### Revisión semanal

Se ofrece cuando ha pasado una semana (o siete recorridos). Primero un resumen automático (días con recorrido, agradecimientos, propósitos y su estado, dificultades presentadas), luego las 8 preguntas, después **«Lo que se repite»**: patrones de las últimas cuatro semanas detectados sin IA (temas que vuelven, propósitos cumplidos frente a no cumplidos, motivos que se repiten, fidelidad en días sin ganas). Con la IA conectada, además un análisis de la semana junto con el contexto anterior.

---

## 2. Navegación

```
Hoy ─────────── oración del día · empezar / breve · último propósito · aviso de revisión semanal
 └─ Recorrido   (pantalla completa, pasos 0 → H, se puede salir y seguir luego)
Camino ──────── 8 temas · calendario de días con Dios · propósitos · revisión semanal
 ├─ Tema        intro, conexión, oración de la semana, 7 pasajes
 └─ Revisión    resumen · 8 preguntas · patrones · análisis IA
Hablar ──────── chat con el acompañante (si la IA está conectada)
Biblia ──────── pasajes (buscador) · oraciones de la Iglesia · sin pantalla
Diario ──────── todo · oraciones · agradecimientos · propósitos · reflexiones → día concreto
Ajustes ─────── hora + añadir al calendario · IA · PIN · copia de seguridad · borrar
```

Barra de pestañas con iconos abajo (en el ordenador, flotante). Inicio funciona como menú principal: tarjeta «Rezar ahora» con la Palabra del día y una cuadrícula con Tema de la semana, Propósitos, Revisión semanal, Hablar, Biblia, Oraciones, Diario, Sin pantalla y Días con Dios.

Estética: siempre oscura, con los colores de una capilla de noche (negro cálido, luz de vela, dorado del altar, marfil de la cera).

---

## 3. Arquitectura

```
acompanante/
  index.html            esqueleto (cabecera + vista)
  css/app.css           diseño (oscuro, luz de vela)
  js/contenido.js       todo el contenido espiritual (temas, pasajes, preguntas, oraciones)
  js/app.js             rutas, recorrido, memoria, revisión, chat, ajustes
  sw.js                 funciona sin conexión
  manifest.webmanifest  se puede instalar en el móvil como app
  _headers              cabeceras de seguridad para Netlify
  worker/               servidor opcional para la IA (Cloudflare Worker)
```

- **Sin compilación**: HTML + CSS + JS. Se publica arrastrando la carpeta a Netlify Drop.
- **Datos**: todo en el `localStorage` del dispositivo, en un único objeto versionado:
  - `indice`: posición en el camino (recorridos completos). Tema = `⌊indice/7⌋ mod 8`, día = `indice mod 7`, vuelta = `⌊indice/56⌋ + 1`.
  - `sesiones[]`: cada recorrido (ánimo, gratitudes, examen, perdón, ayuda, reflexión, oración final).
  - `propositos[]`: texto, fecha, estado (`pendiente`, `cumplido`, `en_parte`, `no`) y nota.
  - `revisiones[]`, `chat[]`, `ajustes`, `borrador` (recorrido a medias).
- **Continuidad de la IA**: en cada llamada la app envía un resumen corto del camino (tema actual, últimos 7 recorridos, últimos propósitos con su estado, última revisión y patrones). Así la IA «recuerda» sin guardar nada en el servidor.
- **IA**: la app llama a un Worker propio; el Worker lleva las reglas del acompañante (orientación católica, no hablar en nombre de Dios, no inventar citas, no sustituir al sacerdote, protocolo si hay riesgo: 024 / 112), comprueba origen y clave de acceso, y llama a Claude con la clave guardada como secreto. Ver [`worker/README.md`](worker/README.md).
- **Privacidad**: sin cuentas ni analítica. Solo sale del dispositivo lo que se manda a la IA, y solo si está activada. PIN opcional (bloquea la pantalla, no cifra). Copia de seguridad en JSON.
- **Recordatorio**: un evento diario en el calendario del móvil (`.ics`) a la hora elegida. Es lo único fiable en una web sin servidor de notificaciones, y es solo un aviso al día.

---

## 4. Publicarla

1. Entra en Netlify → *Add new site* → *Deploy manually* y arrastra la carpeta `acompanante/` **sin** la carpeta `worker/`.
2. Abre la dirección en el móvil → menú del navegador → «Añadir a pantalla de inicio».
3. En Ajustes, elige la hora y pulsa «Añadir al calendario».
4. (Opcional) Monta el Worker de la IA siguiendo `worker/README.md` y pon su dirección y la clave de acceso en Ajustes.

Para probarla en el ordenador: `python3 -m http.server 8080` dentro de `acompanante/` y abrir `http://localhost:8080`.

## 5. Qué está probado y qué no

- Probado en navegador (Chromium) a 390 px y 1440 px, claro y oscuro: recorrido completo y breve, revisión del propósito al día siguiente, regreso tras varios días, calendario, propósitos, revisión semanal, diario, PIN, chat con una IA simulada.
- El Worker se ha probado en local: rechaza otros orígenes y claves incorrectas, valida la petición y llega a la API de Anthropic (con una clave falsa, que devuelve el error esperado).
- **No probado**: respuestas reales de la IA (no hay clave), la app publicada en Netlify, la instalación en un iPhone/Android real y la importación del `.ics` en el calendario de un móvil.

## Versión como página privada de Claude

La misma app se abre también como página privada en claude.ai (solo la ve su dueño). `js/puente.js` detecta la plataforma y entonces:

- **Datos**: se guardan en el espacio privado de la página (`data/users/<id>/…`), que solo lee esa persona, y se sincronizan entre sus dispositivos. localStorage queda como copia rápida.
- **IA**: el acompañante es Claude con la cuenta de quien la usa (capacidad `sample`), con las mismas reglas que el Worker (`js/reglas.js` es copia de `worker/src/index.js`: si cambias una, cambia la otra). La primera vez pide permiso.
- **Descargas** (.ics y copia) pasan por el permiso de la plataforma; `confirm()` se sustituye por un diálogo propio.
- Rutas con almohadilla simple (`#tema-3`, `#camino-propositos`); las antiguas (`#/tema/3`) siguen valiendo.

Fuera de Claude (Netlify) nada de esto se activa y todo funciona como antes.

## Instalarla en el móvil como app

El icono es una vela encendida con resplandor dorado (`icono.svg`; los PNG se generan a partir de él, incluido `icono-maskable-512.png` para Android). La app es instalable (manifiesto sin errores, service worker activo) y funciona sin conexión.

1. Sube a Netlify Drop (app.netlify.com/drop) la carpeta con `index.html`, `_headers`, `manifest.webmanifest`, `sw.js`, los iconos, `css/` y `js/`. No hace falta `worker/`.
2. En el móvil, abre la dirección que te dé Netlify:
   - **iPhone (Safari)**: botón Compartir → «Añadir a pantalla de inicio».
   - **Android (Chrome)**: menú ⋮ → «Instalar aplicación» (o «Añadir a pantalla de inicio»).
3. Se abre a pantalla completa, sin barra del navegador, con su icono.

Ojo: en la versión de Netlify los datos se guardan en el móvil (no en la cuenta de Claude). Haz una copia de vez en cuando desde Ajustes.
