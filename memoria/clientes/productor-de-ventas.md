---
tipo: cliente
fecha: 2026-11-09
origen: sesión principal de OBRAWEB
---
# productor de ventas

A Marco le cuesta cerrar ventas, así que busca un productor de ventas (comercial) que capte y cierre. Primera llamada con él el 10/11/2026.
**Qué se le dio**: el dossier visual `ventas/dossier-ventas.html` (publicado como artifact privado "Dossier de ventas OBRAWEB"; hay que compartirlo desde el menú Share). Lleva qué es OBRAWEB, cliente ideal, un día en un negocio, productos, beneficios, demos, proceso, objeciones, frases y condiciones. **Actualizado el 31/12**: precios con IVA incluido (540/660 €, 18 €/mes, mantenimiento desde 30 €/mes), editor, cursos, SEO local, área de cliente y placa NFC; público nuevo (oficios, salud, negocios que empiezan; ya no barberías, peluquerías ni restaurantes, ver [[captacion-sectores-que-pagan]] y [[negocios-nuevos-antes-que-veteranos]]); sin frases que prometan clientes ([[sin-promesas-de-resultados]]). El PDF (`ventas/dossier-ventas.pdf`) se saca del HTML con Playwright a escala 0,72 y sin cortar tarjetas.
**Alcance del dossier (decisión de Marco, 09/11)**: solo páginas web y chatbots; nada de automatizaciones ni captación de leads, para que no se busque problemas. Sectores en general, sin prioridades: él elige con cuáles se siente cómodo.
**Reparto propuesto**: él capta y cierra; Marco construye y mantiene. Falta acordar cómo cobra.

Relacionado: [[modelo-web-con-mantenimiento]], [[demo-antes-de-preguntar]], [[plantillas-de-mensajes]], [[pendientes-ventas]]

**Equipo del panel (09/12)**: fundador (admin), **Carlos** (id `closer2`), **Alex** (id `alex`, closer, alta 10/12) y **Cristian** (setter, rol `closer` en el panel; no hay rol de setter). Los códigos están en la variable `EQUIPO_USUARIOS` de Netlify (proyecto obratuweb, cuenta infoobraweb) y no se apuntan aquí. Error visto: pegar el usuario nuevo fuera del `]` rompe el acceso de todos. Al cambiar la variable hay que volver a publicar, y Netlify no publica si el commit no toca `web/` (solo `memoria/` no sirve).

**Disponibilidad de Cristian**: estudia en la universidad; hay días que está ocupado de 8:00 a 20:00 y no llama (p. ej. 18/12). Esos días sus leads se quedan a su nombre para el día siguiente; no se reparten a Carlos.
**Panel (09/12)**: el fundador ve una fila de pestañas Todos y una pestaña por cada persona del equipo con el número de leads de cada uno; al pulsar una salen solo sus leads (`web/equipo.html`, `#personas`).
**Cambio de equipo (09/12)**: Rocco dejó el equipo; se le quitó el acceso al panel y sus 51 leads quedaron a nombre del Fundador (Marco no quiso pasárselos a Carlos; se reparten desde la pestaña). Para setters: tienen que poder llamar a números de España y facturar en España.

**Cristian, audios del 22/12**: hace 30–35 llamadas al día (su mínimo es 30) y consigue 10–15 conversaciones, pero casi todas se cortan en cuanto dice "Hola, buenos días, soy Cristian" y suena a comercial: no le dejan ni explicar la oferta. Ha probado a cambiar el discurso y sigue igual. Le parece bien que se busque otro setter para apoyarse y darse feedback. Acepta grabarse. En diciembre y enero (exámenes) habrá días que no llegue a 30 llamadas. Ese día se publicó el anuncio de un segundo cold caller (10 % de cada venta que salga de una llamada que agende).

**Albert (31/12)**: setter nuevo, id `albert`, rol `closer` en el panel (no hay rol de setter). Su código va en el secreto **`EQUIPO_USUARIOS_2`** del worker `obraweb` de Cloudflare, no en `EQUIPO_USUARIOS`: los secretos de Cloudflare no se pueden leer, así que para dar de alta a alguien sin tocar (ni arriesgar) los códigos de los demás se usa esa segunda lista, que el panel suma a la principal (`usuarios()` en `web/netlify/functions/equipo.mjs`). Para la próxima alta: volver a escribir `EQUIPO_USUARIOS_2` con Albert **y** la persona nueva (o crear `_3`). El código se le dio a Marco por el chat; no se apunta aquí.

**Leads de Albert (1/1/2027)**: 100 leads subidos a su panel (estética 48, podólogos 25, pilates 19, fisios 5 y baile 3, en 18 ciudades). Son negocios sin web o solo con redes y con 1-60 reseñas. Ver [[leads-sin-activar-escenario]].
