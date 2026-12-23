---
tipo: decision
fecha: 2026-12-23
origen: sesión "revisa todo y tres vídeos de formación"
---
# mini-formacion-en-video

Tres vídeos cortos para clientes (editor, área de cliente, asistente), guiones e instrucciones de grabación en `formacion/README.md`.
Marco graba cara (y pantalla si puede); la edición la hace `formacion/editar.py`: subtítulos palabra a palabra con faster-whisper, zoom a la acción, intro con golpe, cierre con logo, sonidos sintetizados y −14 LUFS.

- Fuente de marca Plus Jakarta Sans en `formacion/fuentes/` (de fontsource por jsdelivr; GitHub raw de google/fonts sí funciona, el de github.com no).
- faster-whisper falla con la versión de PyAV del contenedor si se le pasa un archivo: pasarle el audio ya leído (array a 16 kHz).
- Se publican en el área de cliente con la sección Recursos (YouTube oculto, filtro por plan). El 3 solo para plan con asistente.
- Falta: montar el plano de cara cuando llegue la grabación.

Relacionado: [[editor-de-webs]], [[linea-editorial-instagram]], [[sin-promesas-de-resultados]]
