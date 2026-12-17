# Servidor de la IA del Acompañante (opcional)

La app funciona entera sin IA. Este Worker solo hace falta para el chat «Hablar», para convertir lo que escribes en oración con la IA y para el análisis de la revisión semanal.

**Por qué un servidor**: la clave de la IA no puede ir dentro de la web, porque cualquiera la copiaría. Aquí se guarda como secreto en Cloudflare, y el Worker solo acepta peticiones desde la dirección de tu app y con tu clave de acceso.

## Antes de nada

- La cuenta de la API de Anthropic la tiene que abrir un adulto (las condiciones de Anthropic exigen mayoría de edad), por ejemplo tu padre o tu madre. En la consola (console.anthropic.com) ponedle un **límite de gasto mensual** bajo.
- Una cuenta gratuita de Cloudflare.
- Node.js instalado.

## Pasos

```bash
cd acompanante/worker
npm install
npx wrangler login
```

En `wrangler.toml`, cambia `ORIGEN` por la dirección donde está publicada la app (por ejemplo `https://mi-acompanante.netlify.app`, sin barra al final).

Guarda los dos secretos (te los pide por pantalla, no se escriben en ningún archivo):

```bash
npx wrangler secret put ANTHROPIC_API_KEY
```

```bash
npx wrangler secret put CLAVE_ACCESO
```

`CLAVE_ACCESO` es una contraseña larga inventada por ti (20 caracteres o más). Es la misma que pondrás en Ajustes de la app.

Publica:

```bash
npx wrangler deploy
```

Copia la dirección que te da (`https://acompanante.<tu-cuenta>.workers.dev`) y en la app ve a **Ajustes → Acompañante con IA**: dirección, clave de acceso, marca «Usar el acompañante con IA» y pulsa «Probar conexión».

## Qué hace

- Rechaza peticiones de otros orígenes (403) o sin la clave de acceso (401).
- Admite tres modos: `chat`, `oracion` y `revision`, con instrucciones propias para cada uno.
- Las reglas del acompañante están en `src/index.js` (`REGLAS`): orientación católica, sin sentimentalismo ni frases vacías, no dar siempre la razón, no hablar en nombre de Dios, no inventar citas, no culpabilizar, no sustituir al sacerdote y, si hay señales de riesgo, remitir a un adulto de confianza y al 024 / 112.
- No guarda nada: la memoria viene en cada petición desde la app (resumen de los últimos recorridos y propósitos).
- Modelo: Claude Opus 5.5 con esfuerzo bajo para el chat y medio para la revisión, y con el respaldo automático del servidor activado (`fallbacks: "default"`) por si el modelo principal declina una respuesta.

## Coste orientativo

Cada mensaje envía las reglas y el resumen del camino (unos 2.000–3.000 tokens) y recibe una respuesta corta. Las reglas se guardan en caché entre mensajes. Con un uso diario normal el gasto es bajo, pero ponle siempre un límite en la consola.
