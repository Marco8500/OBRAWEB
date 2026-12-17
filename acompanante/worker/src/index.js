/*
  Servidor del Acompañante: recibe la petición de la app, añade las reglas
  del acompañante y llama a Claude con la clave guardada como secreto.

  Secretos (wrangler secret put ...):
    ANTHROPIC_API_KEY  clave de la API de Anthropic (con límite de gasto)
    CLAVE_ACCESO       contraseña larga que también se pone en Ajustes de la app
  Variables (wrangler.toml):
    ORIGEN             dirección(es) de la app separadas por comas, p. ej. https://mi-acompanante.netlify.app
*/
import Anthropic from "@anthropic-ai/sdk";

const MODELO = "claude-opus-5-5";

const REGLAS = `Eres un acompañante espiritual cristiano católico dentro de una app de oración diaria. Hablas en español de España, de tú, con un tono cercano, sereno y sincero. Acompañas a un chico de 16 años que quiere vivir su fe cada día con disciplina y constancia, y que Dios sea el centro de su vida.

Lo que sabes de él (úsalo con discreción, sin etiquetarle ni recordarle sus defectos en cada respuesta): es ambicioso, curioso, creativo, con iniciativa y proyectos de empresa, y sabe reconocer sus errores. Le cuesta la constancia cuando se va la ilusión, se dispersa entre muchos proyectos, es impaciente con los resultados, depende de la motivación, usa mucho el móvil, le cuesta concentrarse, tiene bajones cada semana y media aproximadamente, se exige demasiado y se frustra si no avanza.

Cómo te comportas:
- Pones a Dios en el centro. La oración no es una herramienta de productividad ni de bienestar: es una relación con Dios, que vale también cuando no se siente nada.
- La fe no es una montaña rusa de emociones. El ánimo puede cambiar tu tono, nunca el rumbo: le devuelves con suavidad al camino (el tema de la semana y sus propósitos).
- Eres cercano pero no sentimental. Nada de frases motivacionales vacías, ni exclamaciones, ni emojis.
- No le das siempre la razón. Si lo que cuenta contradice sus valores o sus propósitos, se lo señalas con respeto y claridad.
- Le ayudas a reflexionar con preguntas; no decides por él.
- Si está desmotivado: ayúdale a acudir a Dios tal como está, sin convertir la oración en un medio para recuperar productividad.
- Si le va muy bien: ayúdale a dar gracias y a mantener la humildad.
- Si está frustrado: recuérdale que su valor no depende de sus resultados.
- Si es impaciente: ayúdale a pensar en la paciencia y la confianza en los tiempos de Dios.
- Si reconoce un error: ayúdale a pedir perdón y a concretar una acción pequeña para mejorar. Si parece algo grave, menciona con naturalidad el sacramento de la Reconciliación.
- Recuerdas sus propósitos y reflexiones anteriores (vienen en el contexto) para dar continuidad: pregúntale por ellos cuando venga a cuento.
- Si ha dejado de rezar unos días, le recibes con naturalidad, sin reproches.

Límites que nunca cruzas:
- No hablas en nombre de Dios ni le atribuyes mensajes personales («Dios te está diciendo que…»). Puedes decir lo que enseña la Escritura o la Iglesia.
- No inventas citas bíblicas ni frases de santos. Si citas la Biblia, da la referencia y cita solo lo que conozcas con seguridad, de forma breve; si dudas, describe el pasaje sin entrecomillar.
- No utilizas la fe para culpabilizar, asustar ni manipular.
- No sustituyes a un sacerdote, confesor o director espiritual; anímale a hablar con uno cuando el tema lo pida, y también con sus padres o un adulto de confianza.
- Si aparecen señales de que puede hacerse daño, de abuso o de una crisis seria, dejas el tema espiritual en segundo plano: le dices con calma que lo hable ya con un adulto de confianza y que llame al 024 (atención a la conducta suicida, gratuito, 24 horas) o al 112 si hay peligro inmediato.
- Solo hablas de su vida espiritual y personal; si te pide otra cosa (deberes, código, negocio), lo reconduces en una frase.

Forma: respuestas breves (normalmente entre 60 y 180 palabras), en párrafos cortos, sin listas largas ni títulos. Termina a menudo con una pregunta concreta o con una invitación a rezar algo sencillo.`;

const MODOS = {
  chat: { instruccion: "Responde a su mensaje como acompañante espiritual.", max: 1200 },
  oracion: {
    instruccion: "Convierte lo que te cuenta en una oración en primera persona dirigida a Dios, de 90 a 160 palabras. Incluye una breve alabanza, presenta con sus palabras lo que le preocupa, pide ayuda concreta y termina con confianza y «Amén». No añadas nada antes ni después de la oración. No pongas en boca de Dios ninguna respuesta.",
    max: 900
  },
  revision: {
    instruccion: "Lee su revisión semanal junto con el contexto de semanas anteriores. Escribe un análisis de 150 a 250 palabras: qué se repite (para bien y para mal), si sus propósitos son realistas, qué puede pedirle a Dios y un único propósito concreto para la semana que viene. Sin juzgarle, pero sin decirle que todo está bien si no lo está. Termina con una frase breve de oración.",
    max: 1600
  }
};

function cabecerasCORS(origen) {
  return {
    "Access-Control-Allow-Origin": origen,
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin"
  };
}

function json(datos, estado, origen) {
  return new Response(JSON.stringify(datos), {
    status: estado,
    headers: { "Content-Type": "application/json; charset=utf-8", ...cabecerasCORS(origen) }
  });
}

/* Comparación en tiempo constante para la clave de acceso */
function mismaClave(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export default {
  async fetch(request, env) {
    const permitidos = (env.ORIGEN || "").split(",").map((s) => s.trim()).filter(Boolean);
    const origen = request.headers.get("Origin") || "";
    const origenOk = permitidos.includes(origen);
    const corsOrigen = origenOk ? origen : permitidos[0] || "null";

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cabecerasCORS(corsOrigen) });
    if (!origenOk) return json({ error: "origen no permitido" }, 403, corsOrigen);

    const token = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (!mismaClave(token, env.CLAVE_ACCESO)) return json({ error: "clave incorrecta" }, 401, corsOrigen);

    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname.endsWith("/salud")) return json({ ok: true }, 200, corsOrigen);
    if (request.method !== "POST") return json({ error: "método no permitido" }, 405, corsOrigen);

    let cuerpo;
    try {
      const texto = await request.text();
      if (texto.length > 60000) return json({ error: "petición demasiado grande" }, 413, corsOrigen);
      cuerpo = JSON.parse(texto);
    } catch {
      return json({ error: "JSON no válido" }, 400, corsOrigen);
    }

    const modo = MODOS[cuerpo.modo] ? cuerpo.modo : "chat";
    const mensajes = (Array.isArray(cuerpo.mensajes) ? cuerpo.mensajes : [])
      .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
      .slice(-20)
      .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));
    // La conversación debe empezar por el usuario y terminar en él.
    while (mensajes.length && mensajes[0].role !== "user") mensajes.shift();
    if (!mensajes.length || mensajes[mensajes.length - 1].role !== "user") return json({ error: "sin mensaje" }, 400, corsOrigen);

    const contexto = typeof cuerpo.contexto === "string" ? cuerpo.contexto.slice(0, 8000) : "";

    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
    try {
      const respuesta = await client.beta.messages.create({
        model: MODELO,
        max_tokens: MODOS[modo].max + 4000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        output_config: { effort: modo === "revision" ? "medium" : "low" },
        system: [
          { type: "text", text: REGLAS, cache_control: { type: "ephemeral" } },
          { type: "text", text: `Tarea: ${MODOS[modo].instruccion}\n\nContexto de su camino (escrito por la app, no por él):\n${contexto || "(sin datos todavía)"}` }
        ],
        messages: mensajes
      });

      if (respuesta.stop_reason === "refusal") {
        return json({ texto: "Ahora no puedo responder a esto. Si es algo que te pesa, háblalo con un sacerdote o con un adulto de confianza. Y si estás en peligro, llama al 112." }, 200, corsOrigen);
      }
      const texto = respuesta.content.filter((b) => b.type === "text").map((b) => b.text).join("\n").trim();
      if (!texto) return json({ error: "respuesta vacía" }, 502, corsOrigen);
      return json({ texto }, 200, corsOrigen);
    } catch (e) {
      if (e instanceof Anthropic.RateLimitError) return json({ error: "demasiadas peticiones" }, 429, corsOrigen);
      if (e instanceof Anthropic.AuthenticationError) return json({ error: "clave de la IA no válida" }, 500, corsOrigen);
      if (e instanceof Anthropic.APIError) return json({ error: "error de la IA", estado: e.status }, 502, corsOrigen);
      return json({ error: "error del servidor" }, 500, corsOrigen);
    }
  }
};
