---
tipo: cliente
fecha: 2026-12-18
origen: sesión del 18/12 (idea de Marco y su padre)
---
# asistente-averias-carretillas

**Contexto**: el padre de Marco es mecánico de carretillas elevadoras y para encontrar una avería tiene que leerse manuales enteros. Quieren una IA de código abierto que diga qué le pasa a la máquina "conectándose a algo". Él contará más detalles.
**Qué se propuso** (sin hacer nada aún), en dos fases:
1. **Buscador en los manuales** (RAG): se cargan los PDF de los manuales, él escribe el código de error o el síntoma y la IA responde con la causa probable y la página del manual de donde lo saca. Modelo abierto (Llama, Qwen, Mistral…) con Ollama + AnythingLLM u Open WebUI en un PC del taller; funciona sin internet.
2. **Conexión a la máquina**: leer los códigos de error de la carretilla. Las eléctricas usan bus CAN (controladores Curtis, Zapi, Sevcon…); las de combustión muchas veces OBD-II o CAN. Haría falta un adaptador CAN-USB o OBD-Bluetooth, y los códigos de cada marca suelen ser propietarios (ahí entran los manuales de la fase 1).
**Preguntas abiertas**: marcas y modelos que más toca, si son eléctricas o diésel/gas, en qué formato están los manuales (PDF, papel, software de la marca), si tiene ya un equipo de diagnóstico y qué PC usa.
**Hecho (18/12)**: carpeta `carretillas/` con `convertir.py` (PDF → fichas código/causas/procedimiento con página, en `salida/<modelo>/`), `buscar.py` (búsqueda sin IA para comprobar) e `instrucciones-ia.md` (prompt para AnythingLLM + Ollama). Probado solo con un PDF inventado: falta probarlo con los PDF reales de cada marca y ajustar el patrón de códigos. Tiene programas de diagnosis con menús de códigos y pasará los PDF separados por modelo.
**Lo que tiene (vídeo del 18/12)**: documentación de servicio de **Jungheinrich** (versión "GB 4.35 - 11.18") en un portátil Panasonic Toughbook CF-52. Se abre en un visor de PDF: menú por familias (EFG, ETV, EJC, ECE…) → modelo (p. ej. EFG 213-220) → capítulos (instrucciones, descripción técnica, mantenimiento, manual de servicio, CAN bus, esquemas eléctricos e hidráulicos). Él cree que está "encriptado". Pendiente: que mande un PDF suelto para ver con `pdfinfo` si tiene contraseña o solo bloqueo de copia. No se quitan protecciones ni contraseñas; si está bloqueado, la vía es el permiso o la licencia (Jungheinrich o su empresa).
**Regla**: este repo es público: los manuales y `salida/` están en `.gitignore`; para guardarlos entre sesiones hace falta un repo privado aparte.  empezar por la fase 1 con 2-3 manuales reales y averías que él ya conozca para comprobar que acierta; no conectar nada a una máquina hasta que funcione eso. Los manuales de fabricante suelen tener copyright: solo para uso interno, no publicarlos.

Relacionado: [[ia-de-pago-detras-de-un-servidor]] · [[entra]]
