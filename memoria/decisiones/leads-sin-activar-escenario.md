---
tipo: decision
fecha: 2027-01-01
origen: sesión tanda de 100 leads para Albert
---
# leads sin activar escenario

**Contexto**: Marco pidió 100 leads para Albert (setter nuevo). El escenario "Captación" de Make (7968622) no se puede activar mientras estén activos los dos chatbots (OBRAWEB y SERMAK), porque el plan gratis solo deja 2 activos, y pausar un chatbot no es una opción.
**Qué se hizo**: se ejecutó solo el módulo de SerpApi con `scenario_module_run` (no hace falta que el escenario esté activo; gasta 1 crédito por búsqueda). La respuesta de Make llega cortada, pero trae `json_endpoint` (serpapi.com/searches/…/….json), que se descarga sin clave y tiene los 20 resultados. El filtro se hizo en el contenedor: sin web o solo redes/directorio, móvil español, entre 1 y 60 reseñas, nota 4,3 o más, en España, abierto y sin cadenas. Luego se importaron con `POST /api/equipo/leads/importar` (cuenta del fundador y `closer: "albert"`; esa ruta ya quita los teléfonos repetidos).
**Resultado**: con unas 30 búsquedas (estética, podólogos, pilates, fisios y baile en 18 ciudades medianas) salieron unos 6 leads válidos por búsqueda. De 122 candidatos, 15 ya estaban en el panel y se subieron 100.
**Reglas**:
- Lanzar como mucho 3 o 4 búsquedas seguidas, porque Make devuelve "Too Many Requests".
- Poner "Cartagena, Murcia" y no "Cartagena", que sale Colombia.
- No guardar en el repo la lista con teléfonos, porque es público.

Relacionado: [[captacion-sectores-que-pagan]], [[prospectos-en-toda-espana]], [[creditos-make]], [[productor-de-ventas]]
