---
tipo: decision
fecha: 2026-12-14
origen: sesión "app estricta de hábitos"
---
# app modo duro: estricta pero sin castigo que haga abandonar

**Contexto**: Marco estaba desmotivado, sin entrenar ni leer, y pidió una app muy dura que le obligara a cumplir. Dice que es de "0 o 100".
**Qué se hizo**: `personal/modo-duro/index.html`, publicada como artifact privado "Modo duro" (claude.ai/artifact/B9B1yj82sH6DWZaHxvgNAW). Objetivos: entrenar ciertos días a una hora, X km a la semana y X páginas al día, todo editable en Ajustes. Tiene una alarma que suena y vibra sin parar desde la hora fijada hasta marcarlo hecho (solo con la página abierta y tras tocar "Activar alarmas"), una pantalla que no deja seguir sin escribir la excusa de cada día fallado, el aviso "ayer fallaste, hoy no se negocia", el parte semanal por WhatsApp a quien le vigila (con la penitencia) y un informe del mes: calendario en verde y rojo, cifras, mejor racha y lista de fallos con sus excusas. Botones a vídeos duros (Marpe, Llados): son búsquedas de YouTube porque el artifact no deja incrustar vídeos de otras webs; sus vídeos favoritos los pega él en Ajustes. Se abre con una portada roja (pesa rusa con "DURO", racha y botón Vamos); icono en `icon-192.png`/`icon-512.png` y portada para enlaces en `thumb.png`. En Android el acceso directo desde claude.ai sale con una letra, no con el icono: para tener icono propio se instala como app (manifest + sw.js) desde Netlify, proyecto `modo-duro-app` → https://modo-duro-app.netlify.app (ahí los datos van solo en el móvil). Se le quitó el "login de equipo" de Netlify con la opción "all-projects": revisar si eso abrió otros proyectos del equipo que debían estar cerrados. Los datos se guardan en su cuenta (db del artifact) y, si no, en el navegador.
**Regla**: para alguien de "0 o 100", lo peligroso es romper la racha y dejarlo todo. La regla es "nunca fallar dos días seguidos", no castigar más. Si pide endurecerla, mejor añadir rendir cuentas ante alguien que castigos. Una web no puede sonar con el móvil bloqueado: para eso hace falta una alarma del móvil o una app nativa.

Relacionado: [[pendientes-make]]
