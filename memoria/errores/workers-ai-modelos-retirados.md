---
tipo: error
fecha: 2026-12-18
origen: sesión del 18/12, web de diagnosis-carretillas
---
# workers-ai-modelos-retirados

**Contexto**: la web de [[asistente-averias-carretillas]] usaba `@cf/qwen/qwen3-30b-a3b-fp8` en Workers AI y siempre contestaba "Ha fallado la IA".
**Qué pasó**: Cloudflare retiró ese modelo el 20/11/2026 (error 5028, HTTP 410). Los modelos nuevos (Gemma 4 26B, Qwen 3.8 27B) razonan antes de contestar y se gastaban todo `max_tokens` pensando: `content` llegaba `null`.
**Qué se hizo**: lista de modelos con reserva (si uno falla, el siguiente), `chat_template_kwargs: { enable_thinking: false }` y Gemma 4 primero (gasta ~14 veces menos neuronas que Qwen 3.8).
**Regla**: antes de elegir un modelo de Workers AI, mirar el changelog de retiradas (salen cada ~6 meses) y probarlo de verdad desde el Worker; con modelos que razonan, desactivar el razonamiento o dar margen de tokens. La respuesta viene en `choices[0].message.content`.

Relacionado: [[ia-de-pago-detras-de-un-servidor]] · [[asistente-averias-carretillas]]
