/* Acompañante — lógica de la aplicación.
   Todo se guarda en este dispositivo (localStorage). Nada sale de aquí salvo
   lo que se envía a la IA, y solo si la activas en Ajustes. */
(function () {
  "use strict";

  const C = window.CONTENIDO;
  const CLAVE = "acompanante.v1";
  const DIAS_TEMA = 7;
  const TOTAL = C.TEMAS.length * DIAS_TEMA; // 56

  /* ============================================================
     Datos
     ============================================================ */
  const vacio = () => ({
    version: 1,
    creado: new Date().toISOString(),
    indice: 0,               // posición en el camino (sesiones completas)
    ajustes: { hora: "21:30", iaUrl: "", iaToken: "", iaActiva: false, pinHash: null, pinSal: null },
    sesiones: [],
    propositos: [],
    revisiones: [],
    chat: [],
    borrador: null
  });

  let D = cargar();

  function cargar() {
    try {
      const t = localStorage.getItem(CLAVE);
      if (!t) return vacio();
      return combinar(JSON.parse(t));
    } catch (e) {
      console.error(e);
      return vacio();
    }
  }
  const P = window.PUENTE || { enClaude: false, nubeLista: () => false, subir() {} };
  function combinar(d) {
    const base = vacio();
    return Object.assign(base, d, { ajustes: Object.assign(base.ajustes, d.ajustes || {}) });
  }
  function guardar() {
    D.actualizado = new Date().toISOString();
    if (D.chat.length > 80) D.chat = D.chat.slice(-80);
    let local = true;
    try { localStorage.setItem(CLAVE, JSON.stringify(D)); } catch (e) { local = false; }
    P.subir(D);
    if (!local && !P.nubeLista()) aviso("No se ha podido guardar. ¿Queda espacio en el dispositivo?");
  }

  /* Diálogo propio (en la página de Claude no hay confirm()) */
  function preguntar(texto, si = "Sí, seguir", no = "Cancelar") {
    return new Promise((ok) => {
      const fondo = document.createElement("div");
      fondo.className = "dialogo-fondo";
      fondo.innerHTML = `<div class="dialogo" role="alertdialog" aria-modal="true"><p>${esc(texto)}</p>
        <div class="fila"><button class="boton" data-r="1">${esc(si)}</button><button class="boton discreto" data-r="0">${esc(no)}</button></div></div>`;
      fondo.onclick = (e) => {
        const b = e.target.closest("[data-r]");
        if (!b && e.target !== fondo) return;
        fondo.remove(); ok(!!(b && b.dataset.r === "1"));
      };
      document.body.appendChild(fondo);
      fondo.querySelector("[data-r='1']").focus();
    });
  }

  /* ============================================================
     Utilidades
     ============================================================ */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad = (n) => String(n).padStart(2, "0");
  const clave = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const deClave = (k) => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
  const diasEntre = (a, b) => Math.round((deClave(b) - deClave(a)) / 86400000);
  const fechaLarga = (k) => { const t = deClave(k).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" }); return t.charAt(0).toUpperCase() + t.slice(1); };
  const fechaCorta = (k) => deClave(k).toLocaleDateString("es-ES", { day: "numeric", month: "short" });
  const recortar = (t, n) => { if (!t || t.length <= n) return t || ""; const c = t.slice(0, n); const i = c.lastIndexOf(" "); return (i > n * 0.6 ? c.slice(0, i) : c).replace(/[\s,;:.]+$/, "") + "…"; };
  const primeraMayus = (t) => t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
  const quitarPunto = (t) => (t || "").trim().replace(/[.\s]+$/, "");

  function aviso(texto) {
    const a = $("#aviso");
    a.textContent = texto;
    a.classList.add("visible");
    clearTimeout(aviso.t);
    aviso.t = setTimeout(() => a.classList.remove("visible"), 2600);
  }

  /* Posición en el camino */
  function posicion(indice = D.indice) {
    const enVuelta = indice % TOTAL;
    const t = Math.floor(enVuelta / DIAS_TEMA);
    const d = enVuelta % DIAS_TEMA;
    return { indice, enVuelta, temaN: t, diaN: d, tema: C.TEMAS[t], dia: C.TEMAS[t].dias[d], vuelta: Math.floor(indice / TOTAL) + 1 };
  }

  const completas = () => D.sesiones.filter((s) => s.completa);
  const sesionDeHoy = () => completas().find((s) => s.fecha === clave());
  const ultimaSesion = () => { const c = completas(); return c[c.length - 1] || null; };
  const sesionVueltaAnterior = (indice) => {
    if (indice < TOTAL) return null;
    return completas().filter((s) => s.indice % TOTAL === indice % TOTAL && s.indice < indice).pop() || null;
  };
  const propositoPendiente = () => {
    const hoy = clave();
    return D.propositos.filter((p) => p.estado === "pendiente" && p.fecha !== hoy).pop() || null;
  };

  function revisionDisponible() {
    const c = completas();
    if (!c.length) return false;
    const ult = D.revisiones[D.revisiones.length - 1];
    const desde = ult ? ult.fecha : c[0].fecha;
    const nuevas = c.filter((s) => (ult ? s.fecha > ult.fecha : true)).length;
    const dias = diasEntre(desde, clave());
    return (ult ? dias >= 7 : dias >= 6) && nuevas >= 1 || nuevas >= 7;
  }

  /* ============================================================
     Rutas
     ============================================================ */
  const rutas = {
    hoy: vistaHoy,
    camino: vistaCamino,
    tema: vistaTema,
    hablar: vistaHablar,
    biblia: vistaBiblia,
    diario: vistaDiario,
    sesion: vistaSesion,
    ajustes: vistaAjustes,
    revision: vistaRevision,
    revisionver: vistaRevisionVer
  };

  function router() {
    const partes = (location.hash.replace(/^#\/?/, "") || "hoy").split(/[\/-]/);
    const nombre = rutas[partes[0]] ? partes[0] : "hoy";
    $$("[data-ruta]").forEach((a) => {
      const activa = a.dataset.ruta === nombre || (nombre === "tema" && a.dataset.ruta === "camino") ||
        (nombre.startsWith("revision") && a.dataset.ruta === "camino") || (nombre === "sesion" && a.dataset.ruta === "diario");
      if (activa) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    const v = $("#vista");
    v.innerHTML = "";
    v.onclick = null;
    v.oninput = null;
    rutas[nombre](v, partes.slice(1));
    window.scrollTo(0, 0);
  }

  window.addEventListener("scroll", () => {
    $(".cabecera").classList.toggle("con-borde", window.scrollY > 4);
  }, { passive: true });

  /* ============================================================
     HOY
     ============================================================ */
  const ICONOS = {
    camino: '<svg viewBox="0 0 24 24"><path d="M6 20c2.5-1 3-4 6-5s6-2.5 6-6-3-5.5-6-5.5"/><circle cx="6" cy="20" r="1.4"/><circle cx="12" cy="3.5" r="1.4"/></svg>',
    propositos: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".6"/></svg>',
    revision: '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4M9.5 15l2 2 3.5-3.5"/></svg>',
    hablar: '<svg viewBox="0 0 24 24"><path d="M4.5 5.5h15v10h-9l-6 4.5z"/></svg>',
    biblia: '<svg viewBox="0 0 24 24"><path d="M5.5 4h11a2 2 0 0 1 2 2v14h-11a2 2 0 0 1-2-2z"/><path d="M5.5 18a2 2 0 0 1 2-2h11"/><path d="M12 6.8v5.4M10 8.8h4"/></svg>',
    oraciones: '<svg viewBox="0 0 24 24"><path d="M12 3v18M7 8.5h10"/></svg>',
    diario: '<svg viewBox="0 0 24 24"><path d="M7 3.5h10v17l-5-3.8-5 3.8z"/></svg>',
    sinpantalla: '<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
    breve: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    flecha: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    atras: '<svg viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>'
  };
  const LLAMA = '<svg class="llama" viewBox="-13 -8 52 56" aria-hidden="true"><defs><radialGradient id="halo"><stop offset="0" stop-color="#F0C477" stop-opacity=".45"/><stop offset="1" stop-color="#F0C477" stop-opacity="0"/></radialGradient></defs><circle cx="13" cy="16" r="24" fill="url(#halo)" stroke="none"/><path class="fuego" d="M13 2c4 6 7 10 7 15.5A7 7 0 0 1 13 25a7 7 0 0 1-7-7.5C6 12 9 8 13 2z"/><path class="mecha" d="M13 25v6"/><path class="mecha" d="M7 38h12"/></svg>';

  function tesela(href, ico, titulo, sub, extra = "") {
    return `<a class="tesela ${extra}" href="${href}"><span class="ico">${ICONOS[ico]}</span><span><strong>${esc(titulo)}</strong>${sub ? `<small>${esc(sub)}</small>` : ""}</span>${extra.includes("aviso") ? '<span class="punto"></span>' : ""}</a>`;
  }

  function vistaHoy(v) {
    const hoy = clave();
    const hecha = sesionDeHoy();
    const p = posicion(hecha ? hecha.indice : D.indice);
    const ult = ultimaSesion();
    const ausencia = ult && !hecha ? diasEntre(ult.fecha, hoy) : 0;
    const pendientes = D.propositos.filter((x) => x.estado === "pendiente");
    const revDisp = revisionDisponible();
    const continuar = D.borrador && D.borrador.fecha === hoy;

    let html = `
      <section class="saludo">
        <p class="fecha">${esc(fechaLarga(hoy))}</p>
        <h1>${saludo()}</h1>
      </section>`;

    if (!completas().length && !D.borrador) {
      html += `<div class="nota-vuelta">Un rato diario con Dios, con un orden: presencia, alabanza, gratitud, examen, petición, Palabra, propósito y oración. Sin rachas ni puntos. Lo que escribas se queda solo en este dispositivo.</div>`;
    } else if (ausencia >= 3) {
      html += `<div class="nota-vuelta">Hace ${ausencia} días desde tu último rato aquí. No hay nada que recuperar ni que compensar: Dios no ha dejado de estar. Retomamos donde lo dejaste.</div>`;
    }

    if (hecha) {
      const prop = D.propositos.find((x) => x.sesionId === hecha.id);
      html += `
        <section class="portada hecho">
          ${LLAMA}
          <p class="antetitulo">${esc(p.tema.nombre)} · día ${p.diaN + 1}</p>
          <h2>Hoy has estado con Dios</h2>
          ${prop ? `<p class="lectura" style="margin:14px 0 0">«${esc(prop.texto)}»</p><p class="tenue">Tu propósito de hoy</p>` : ""}
          <p class="suave pequeno" style="margin:16px 0 0">Ahora, fuera de la pantalla: ${esc(fueraDePantalla(hecha.indice))}</p>
          <a class="boton secundario ancho" href="#sesion-${hecha.id}">Releer lo de hoy</a>
        </section>`;
    } else {
      html += `
        <section class="portada">
          ${LLAMA}
          <p class="antetitulo">${esc(p.tema.nombre)} · día ${p.diaN + 1} de 7</p>
          <blockquote class="cita">${esc(recortar(p.dia.texto, 260))}</blockquote>
          <p class="ref">${esc(p.dia.ref)}</p>
          <button class="boton ancho" data-accion="empezar">${continuar ? "Continuar la oración" : "Rezar ahora"}</button>
          <button class="enlace" data-accion="breve">Hoy tengo poco tiempo · 3 min</button>
        </section>`;
    }

    html += `
      <div class="menu-titulo"><h2>Menú</h2><span class="tenue pequeno">Semana ${p.temaN + 1} de 8${p.vuelta > 1 ? ` · vuelta ${p.vuelta}` : ""}</span></div>
      <nav class="menu" aria-label="Menú de inicio">
        ${tesela(`#tema-${p.temaN}`, "camino", "Tema de la semana", p.tema.nombre)}
        ${tesela("#camino-propositos", "propositos", "Propósitos", pendientes.length ? `${pendientes.length} por revisar` : "Al día", pendientes.length ? "aviso" : "")}
        ${tesela("#revision", "revision", "Revisión semanal", revDisp ? "Disponible" : "Cada 7 días", revDisp ? "aviso" : "")}
        ${tesela("#hablar", "hablar", "Hablar", iaLista() ? "Con tu acompañante" : "Acompañante con IA")}
        ${tesela("#biblia-pasajes", "biblia", "Biblia", "56 pasajes")}
        ${tesela("#biblia-oraciones", "oraciones", "Oraciones", "De la Iglesia")}
        ${tesela("#diario", "diario", "Diario", completas().length ? "Tu historia con Dios" : "Aún vacío")}
        ${tesela("#biblia-sinpantalla", "sinpantalla", "Sin pantalla", "Rezar sin la app")}
        ${tesela("#camino-dias", "breve", "Días con Dios", "Calendario", "ancha")}
      </nav>`;

    v.innerHTML = html;
    v.onclick = (e) => {
      const b = e.target.closest("[data-accion]");
      if (!b) return;
      if (b.dataset.accion === "empezar") abrirRecorrido(false);
      if (b.dataset.accion === "breve") abrirRecorrido(true);
    };
  }

  function saludo() {
    const h = new Date().getHours();
    if (h < 6) return "Buenas noches";
    if (h < 13) return "Buenos días";
    if (h < 20) return "Buenas tardes";
    return "Buenas noches";
  }

  function fueraDePantalla(indice) {
    const ideas = [
      "rezar un Padre nuestro despacio antes de dormir.",
      "guardar el móvil y quedarte un minuto en silencio.",
      "repetir por dentro, durante el día, la frase de la Palabra que más te ha tocado.",
      "dar gracias a Dios en voz baja la próxima vez que algo te salga bien.",
      "hacer la señal de la cruz al salir de casa.",
      "esta noche, antes de dormir, repasar el día con Dios sin pantalla: gracias, perdón, ayuda.",
      "si puedes, pasar unos minutos ante el Santísimo en una iglesia esta semana."
    ];
    return ideas[indice % ideas.length];
  }

  /* ============================================================
     RECORRIDO DIARIO
     ============================================================ */
  const PASOS = [
    { id: "llegar", nombre: "Llegar" },
    { id: "presencia", nombre: "Presencia" },
    { id: "gloria", nombre: "Glorificar" },
    { id: "gracias", nombre: "Agradecer" },
    { id: "examen", nombre: "Examinar y pedir perdón" },
    { id: "ayuda", nombre: "Pedir ayuda" },
    { id: "palabra", nombre: "La Palabra" },
    { id: "proposito", nombre: "Propósito" },
    { id: "final", nombre: "Oración final" }
  ];
  const PASOS_BREVES = ["llegar", "presencia", "palabra", "proposito", "final"];

  let B = null; // borrador en curso
  let pasoActual = 0;

  function abrirRecorrido(breve) {
    const hoy = clave();
    if (D.borrador && D.borrador.fecha === hoy) {
      B = D.borrador;
      if (breve && !B.breve) { B.breve = true; }
    } else {
      const p = posicion();
      B = {
        id: id(), fecha: hoy, inicio: new Date().toISOString(), indice: p.indice,
        temaId: p.tema.id, diaN: p.diaN, vuelta: p.vuelta, breve: !!breve,
        animo: null, revision: null, gratitudes: ["", "", ""], examen: {}, perdon: "",
        ayuda: { temas: [], texto: "", oracion: "" }, palabra: "", proposito: "", oracionFinal: "", paso: 0
      };
    }
    pasoActual = B.paso || 0;
    if (pasoActual >= pasosDe(B).length) pasoActual = 0;
    $("#capa").hidden = false;
    document.body.style.overflow = "hidden";
    pintarPaso();
  }

  const pasosDe = (b) => b.breve ? PASOS.filter((x) => PASOS_BREVES.includes(x.id)) : PASOS;

  function guardarBorrador() {
    B.paso = pasoActual;
    D.borrador = B;
    guardar();
  }

  function cerrarRecorrido() {
    recogerCampos();
    guardarBorrador();
    $("#capa").hidden = true;
    $("#capa").innerHTML = "";
    document.body.style.overflow = "";
    router();
  }

  function pintarPaso() {
    const pasos = pasosDe(B);
    const paso = pasos[pasoActual];
    const p = posicion(B.indice);
    const capa = $("#capa");
    const progreso = pasos.map((_, i) => `<i class="${i < pasoActual ? "ok" : i === pasoActual ? "actual" : ""}"></i>`).join("");
    const ultimo = pasoActual === pasos.length - 1;

    capa.innerHTML = `
      <div class="recorrido">
        <div class="recorrido-cabecera">
          <div class="progreso" aria-label="Paso ${pasoActual + 1} de ${pasos.length}">${progreso}</div>
          <button class="cerrar" data-accion="cerrar" aria-label="Guardar y salir"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
        </div>
        <div class="paso">${PINTORES[paso.id](p)}</div>
        <div class="paso-pie">
          ${pasoActual > 0 ? `<button class="boton secundario" data-accion="atras" aria-label="Atrás">Atrás</button>` : ""}
          <button class="boton" data-accion="${ultimo ? "amen" : "siguiente"}">${ultimo ? "Amén" : "Seguir"}</button>
        </div>
      </div>`;
    capa.scrollTop = 0;
    capa.onclick = clickRecorrido;
    capa.oninput = () => { recogerCampos(); guardarBorrador(); };
    if (paso.id === "final" && !B.oracionFinal) {
      B.oracionFinal = componerOracionFinal(B);
      $("#oracion-final").value = B.oracionFinal;
    }
  }

  function clickRecorrido(e) {
    const b = e.target.closest("[data-accion]");
    if (!b) return;
    const a = b.dataset.accion;
    if (a === "cerrar") return cerrarRecorrido();
    if (a === "siguiente") { recogerCampos(); pasoActual++; guardarBorrador(); return pintarPaso(); }
    if (a === "atras") { recogerCampos(); pasoActual--; guardarBorrador(); return pintarPaso(); }
    if (a === "amen") { recogerCampos(); return terminarRecorrido(); }
    if (a === "animo") {
      B.animo = B.animo === b.dataset.valor ? null : b.dataset.valor;
      $$('[data-accion="animo"]').forEach((x) => x.setAttribute("aria-pressed", x.dataset.valor === B.animo));
      guardarBorrador();
    }
    if (a === "rev") {
      B.revision = Object.assign(B.revision || {}, { estado: b.dataset.valor });
      $$('[data-accion="rev"]').forEach((x) => x.setAttribute("aria-pressed", x.dataset.valor === b.dataset.valor));
      guardarBorrador();
    }
    if (a === "tema-ayuda") {
      const t = b.dataset.valor;
      const i = B.ayuda.temas.indexOf(t);
      if (i >= 0) B.ayuda.temas.splice(i, 1); else B.ayuda.temas.push(t);
      b.setAttribute("aria-pressed", i < 0);
      guardarBorrador();
    }
    if (a === "convertir") convertirEnOracion(b);
    if (a === "prop") {
      B.proposito = b.dataset.valor;
      $("#proposito-propio").value = B.proposito;
      $$('[data-accion="prop"]').forEach((x) => x.setAttribute("aria-pressed", x === b));
      guardarBorrador();
    }
    if (a === "silencio") silencio(b);
    if (a === "recomponer") {
      B.oracionFinal = componerOracionFinal(B);
      $("#oracion-final").value = B.oracionFinal;
      guardarBorrador();
    }
  }

  function recogerCampos() {
    const capa = $("#capa");
    $$("[data-campo]", capa).forEach((el) => {
      const c = el.dataset.campo;
      if (c.startsWith("gratitud-")) B.gratitudes[+c.split("-")[1]] = el.value;
      else if (c.startsWith("examen-")) B.examen[c.slice(7)] = el.value;
      else if (c === "rev-nota") B.revision = Object.assign(B.revision || {}, { nota: el.value });
      else if (c === "ayuda-texto") B.ayuda.texto = el.value;
      else if (c === "ayuda-oracion") B.ayuda.oracion = el.value;
      else B[c] = el.value;
    });
  }

  function silencio(boton) {
    let s = 60;
    boton.disabled = true;
    const r = $("#reloj");
    r.hidden = false;
    const t = setInterval(() => {
      s--;
      r.textContent = `0:${pad(s)}`;
      if (s <= 0 || !document.body.contains(r)) {
        clearInterval(t);
        if (document.body.contains(r)) { r.textContent = "Amén"; boton.disabled = false; }
      }
    }, 1000);
  }

  /* --- Pintores de cada paso --- */
  const PINTORES = {
    llegar(p) {
      const pend = propositoPendiente();
      const animos = Object.entries(C.ANIMOS).map(([k, a]) =>
        `<button class="chip" data-accion="animo" data-valor="${k}" aria-pressed="${B.animo === k}">${esc(a.nombre)}</button>`).join("");
      let html = `
        <p class="antetitulo">${esc(p.tema.nombre)} · día ${p.diaN + 1}</p>
        <h1>Antes de empezar</h1>
        <div class="apartado">
          <span class="pregunta">¿Cómo llegas hoy?</span>
          <p class="tenue">Cambia el tono de algunas palabras, no el camino. Puedes no elegir nada.</p>
          <div class="chips">${animos}</div>
        </div>`;
      if (pend) {
        const est = (B.revision && B.revision.estado) || "";
        const op = (v, t) => `<button class="opcion" data-accion="rev" data-valor="${v}" aria-pressed="${est === v}"><span class="marca-opcion"></span><span>${t}</span></button>`;
        html += `
          <hr class="separador">
          <div class="apartado">
            <span class="pregunta">El ${esc(fechaCorta(pend.fecha))} te propusiste:</span>
            <p class="lectura">«${esc(pend.texto)}»</p>
            <p class="tenue">No es un examen. Mirarlo con sinceridad ayuda a aprender.</p>
            <div class="opciones">${op("cumplido", "Lo cumplí")}${op("en_parte", "En parte")}${op("no", "No lo cumplí")}</div>
            <label class="campo" style="margin-top:14px"><span class="tenue">¿Qué te ayudó o qué te lo impidió? (opcional)</span>
              <textarea data-campo="rev-nota" rows="2">${esc((B.revision && B.revision.nota) || "")}</textarea></label>
          </div>`;
      }
      return html;
    },

    presencia(p) {
      const pr = C.PRESENCIA[p.indice % C.PRESENCIA.length];
      const tono = B.animo ? C.ANIMOS[B.animo].tono : "";
      return `
        <p class="antetitulo">Ponerme en presencia de Dios</p>
        <h1>Detente</h1>
        <p class="suave">${esc(pr.invitacion)}</p>
        ${tono ? `<p class="suave">${esc(tono)}</p>` : ""}
        <div class="ornamento">· · ·</div>
        <p class="oracion">${esc(pr.oracion)}</p>
        <div class="silencio">
          <div class="reloj" id="reloj" hidden>1:00</div>
          <button class="enlace" data-accion="silencio">Un minuto de silencio</button>
        </div>`;
    },

    gloria(p) {
      return `
        <p class="antetitulo">Glorificar a Dios</p>
        <h1>Quién es Dios</h1>
        <p class="lectura">${esc(p.dia.gloria)}</p>
        <p class="tenue">Antes de pedir nada, míralo a Él. No por lo que puede darte, sino por quien es.</p>
        <div class="ornamento">· · ·</div>
        <p class="antetitulo">Oración de alabanza</p>
        <p class="oracion">${esc(p.tema.alabanza)}</p>
        <p class="oracion">Gloria al Padre, y al Hijo, y al Espíritu Santo.</p>`;
    },

    gracias(p) {
      const preguntas = [0, 1, 2].map((k) => {
        const area = C.GRATITUD[(p.indice * 3 + k) % C.GRATITUD.length];
        const q = area.preguntas[Math.floor(p.indice / 2) % area.preguntas.length];
        return { area: area.area, q };
      });
      return `
        <p class="antetitulo">Agradecer</p>
        <h1>Gracias</h1>
        <p class="suave">No solo por lo bueno que ha pasado hoy: también por las personas, por lo que das por supuesto y por lo que te cuesta.</p>
        ${preguntas.map((x, i) => `
          <label class="campo">
            <span class="tenue pequeno">${esc(x.area)}</span>
            <span class="pregunta">${esc(x.q)}</span>
            <textarea data-campo="gratitud-${i}" rows="2" placeholder="Gracias por…">${esc(B.gratitudes[i] || "")}</textarea>
          </label>`).join("")}`;
    },

    examen(p) {
      const base = [0, 1, 2].map((k) => C.EXAMEN[(p.indice * 3 + k) % C.EXAMEN.length]);
      const preguntas = [{ clave: "tema", area: p.tema.nombre, pregunta: p.dia.examen }].concat(base.map((x) => ({ clave: x.area, area: x.area, pregunta: x.pregunta })));
      return `
        <p class="antetitulo">Examinar mi día y pedir perdón</p>
        <h1>Mirar el día con verdad</h1>
        <p class="suave">Pide primero luz: «Señor, que vea mi día como tú lo ves». No es una lista de culpas. Es mirar con sinceridad para pedir perdón y mejorar. Responde solo a lo que te diga algo.</p>
        ${preguntas.map((x) => `
          <label class="campo">
            <span class="tenue pequeno">${esc(x.area)}</span>
            <span class="pregunta">${esc(x.pregunta)}</span>
            <textarea data-campo="examen-${esc(x.clave)}" rows="2">${esc(B.examen[x.clave] || "")}</textarea>
          </label>`).join("")}
        <hr class="separador">
        <label class="campo">
          <span class="pregunta">¿Hay algo por lo que quieras pedir perdón?</span>
          <textarea data-campo="perdon" rows="3" placeholder="Señor, te pido perdón por…">${esc(B.perdon || "")}</textarea>
        </label>
        <p class="oracion">Señor, ten misericordia de mí. Gracias porque tu perdón es más grande que mis errores. Ayúdame a empezar de nuevo.</p>
        <p class="tenue">Si hay algo grave, el lugar para recibir el perdón de Dios es el sacramento de la Reconciliación. Esta app no lo sustituye.</p>`;
    },

    ayuda(p) {
      const chips = C.AYUDA.map((a) => `<button class="chip" data-accion="tema-ayuda" data-valor="${a.id}" aria-pressed="${B.ayuda.temas.includes(a.id)}">${esc(a.nombre)}</button>`).join("");
      const ia = iaLista();
      return `
        <p class="antetitulo">Pedir ayuda a Dios</p>
        <h1>Lo que llevas dentro</h1>
        <p class="suave">Presenta ante Dios tus dificultades reales, con tus palabras. No hace falta que suene bonito.</p>
        <div class="apartado">
          <span class="pregunta">¿Con qué necesitas ayuda hoy?</span>
          <div class="chips">${chips}</div>
        </div>
        <label class="campo">
          <span class="pregunta">¿Qué te preocupa? Escríbelo tal cual.</span>
          <textarea data-campo="ayuda-texto" class="alta" placeholder="Me preocupa…">${esc(B.ayuda.texto)}</textarea>
        </label>
        <button class="boton secundario" data-accion="convertir">Convertir en oración${ia ? " (con el acompañante)" : ""}</button>
        <label class="campo" style="margin-top:20px" ${B.ayuda.oracion ? "" : "hidden"} id="campo-oracion-ayuda">
          <span class="tenue">Tu oración. Puedes cambiarla.</span>
          <textarea data-campo="ayuda-oracion" class="oracion-editable" style="min-height:200px">${esc(B.ayuda.oracion)}</textarea>
        </label>`;
    },

    palabra(p) {
      const ant = sesionVueltaAnterior(p.indice);
      return `
        <p class="antetitulo">Reflexión bíblica</p>
        <p class="ref" style="margin-bottom:14px">${esc(p.dia.ref)}</p>
        <blockquote class="cita">${esc(p.dia.texto)}</blockquote>
        <p class="tenue pequeno">${esc(C.NOTA_TRADUCCION)}</p>
        <div class="apartado"><h3>Contexto</h3><p>${esc(p.dia.contexto)}</p></div>
        <div class="apartado"><h3>Qué dice</h3><p>${esc(p.dia.explicacion)}</p></div>
        <div class="apartado"><h3>Para tu vida</h3><p>${esc(p.dia.aplicacion)}</p></div>
        <hr class="separador">
        <label class="campo">
          <span class="pregunta">${esc(p.dia.pregunta)}</span>
          ${ant && ant.palabra ? `<div class="anterior">La vuelta anterior (${esc(fechaCorta(ant.fecha))}) escribiste: «${esc(recortar(ant.palabra, 220))}»</div>` : ""}
          <textarea data-campo="palabra" class="alta">${esc(B.palabra)}</textarea>
        </label>`;
    },

    proposito(p) {
      const opciones = [p.dia.proposito].concat(p.tema.propositos.filter((x) => x !== p.dia.proposito).slice(0, 3));
      const ultimos = D.propositos.slice(-3).reverse();
      return `
        <p class="antetitulo">Propósito</p>
        <h1>Un paso concreto</h1>
        <p class="suave">Pequeño, realista y que puedas comprobar mañana. Mejor uno pequeño cumplido que uno grande olvidado.</p>
        <div class="opciones">
          ${opciones.map((o) => `<button class="opcion" data-accion="prop" data-valor="${esc(o)}" aria-pressed="${B.proposito === o}"><span class="marca-opcion"></span><span>${esc(o)}</span></button>`).join("")}
        </div>
        <label class="campo" style="margin-top:18px">
          <span class="tenue">O escríbelo tú:</span>
          <textarea id="proposito-propio" data-campo="proposito" rows="2">${esc(B.proposito)}</textarea>
        </label>
        ${ultimos.length ? `<div class="apartado"><h3>Tus últimos propósitos</h3><ul class="lista-limpia">${ultimos.map((x) => `<li class="fila-entre"><span class="pequeno">${esc(x.texto)}</span>${etiquetaEstado(x.estado)}</li>`).join("")}</ul></div>` : ""}`;
    },

    final() {
      return `
        <p class="antetitulo">Oración final</p>
        <h1>Reunirlo todo</h1>
        <p class="suave">Esta oración recoge lo que has vivido hoy. Léela despacio. Puedes cambiar lo que quieras antes de decir amén.</p>
        <textarea id="oracion-final" data-campo="oracionFinal" class="oracion-editable">${esc(B.oracionFinal)}</textarea>
        <button class="enlace" data-accion="recomponer" style="margin-top:8px">Volver a componerla con mis respuestas</button>`;
    }
  };

  function etiquetaEstado(e) {
    const t = { pendiente: "Pendiente", cumplido: "Cumplido", en_parte: "En parte", no: "No cumplido" }[e] || e;
    return `<span class="estado-prop ${e}">${t}</span>`;
  }

  /* --- Composición de oraciones (sin IA) --- */
  function oracionAyudaLocal(b) {
    const temas = C.AYUDA.filter((a) => b.ayuda.temas.includes(a.id));
    const partes = ["Señor, vengo a ti con lo que me pesa."];
    if (temas.length) {
      partes.push(`Te presento ${temas.map((t) => t.nombre.toLowerCase()).join(", ").replace(/, ([^,]*)$/, " y $1")}.`);
      partes.push(primeraMayus(temas.map((t) => t.peticion).join("; ")) + ".");
    }
    if (b.ayuda.texto.trim()) {
      partes.push(`Esto es lo que me preocupa: «${quitarPunto(b.ayuda.texto)}».`);
      partes.push("No sé bien cómo resolverlo, pero sé que no lo llevo solo.");
    }
    partes.push("Dame luz para ver lo que está en mis manos, fuerza para hacerlo, y paz para dejarte lo que no depende de mí. Amén.");
    return partes.join("\n\n");
  }

  async function convertirEnOracion(boton) {
    recogerCampos();
    if (!B.ayuda.temas.length && !B.ayuda.texto.trim()) {
      aviso("Elige un tema o escribe lo que te preocupa.");
      return;
    }
    let texto = oracionAyudaLocal(B);
    if (iaLista()) {
      boton.disabled = true;
      boton.textContent = "Escribiendo la oración…";
      try {
        const temas = C.AYUDA.filter((a) => B.ayuda.temas.includes(a.id)).map((a) => a.nombre);
        texto = await pedirIA("oracion", [{ role: "user", content: `Temas: ${temas.join(", ") || "ninguno"}.\nLo que me preocupa: ${B.ayuda.texto || "(no he escrito nada)"}` }]);
      } catch (e) {
        aviso("El acompañante no responde. He escrito la oración sin él.");
      }
      boton.disabled = false;
      boton.textContent = "Convertir en oración (con el acompañante)";
    }
    B.ayuda.oracion = texto;
    $("#campo-oracion-ayuda").hidden = false;
    $('[data-campo="ayuda-oracion"]').value = texto;
    guardarBorrador();
  }

  function componerOracionFinal(b) {
    const p = posicion(b.indice);
    const partes = [];
    partes.push(`Señor, te alabo y te bendigo. ${p.dia.gloria}`);

    const gr = b.gratitudes.map(quitarPunto).filter(Boolean);
    if (gr.length) partes.push(`Te doy gracias por todo lo que me das, y hoy especialmente por esto: ${gr.join("; ")}.`);
    else partes.push("Te doy gracias por la vida, por mi familia y por todo lo que doy por supuesto y viene de ti.");

    if (b.perdon && b.perdon.trim()) partes.push(`Te pido perdón por esto: ${quitarPunto(b.perdon)}. Gracias porque tu misericordia es más grande que mis errores.`);
    else partes.push("Te pido perdón por mis faltas de hoy, las que veo y las que no veo.");

    const temas = C.AYUDA.filter((a) => b.ayuda.temas.includes(a.id));
    if (temas.length || (b.ayuda.texto && b.ayuda.texto.trim())) {
      let s = "Te pido ayuda";
      if (temas.length) s += ": " + temas.map((t) => t.peticion).join("; ");
      s += ".";
      if (b.ayuda.texto && b.ayuda.texto.trim()) s += ` Pongo en tus manos lo que me preocupa: ${recortar(quitarPunto(b.ayuda.texto), 200)}.`;
      partes.push(s);
    } else {
      partes.push("Te pido ayuda para vivir hoy según lo que creo.");
    }

    if (b.proposito && b.proposito.trim()) partes.push(`Me propongo esto: «${quitarPunto(b.proposito)}». No quiero hacerlo solo con mis fuerzas, sino con tu gracia.`);
    if (b.animo && C.ANIMOS[b.animo]) partes.push(C.ANIMOS[b.animo].final);
    partes.push(`${p.tema.confianza} Por Jesucristo, nuestro Señor. Amén.`);
    return partes.join("\n\n");
  }

  function terminarRecorrido() {
    const s = Object.assign({}, B, { completa: true, fin: new Date().toISOString() });
    delete s.paso;

    // Revisión del propósito anterior
    const pend = propositoPendiente();
    if (pend && B.revision && B.revision.estado) {
      pend.estado = B.revision.estado;
      pend.nota = B.revision.nota || "";
      pend.revisado = clave();
    }
    // Nuevo propósito
    if (B.proposito && B.proposito.trim()) {
      D.propositos.push({ id: id(), texto: B.proposito.trim(), fecha: B.fecha, sesionId: s.id, temaId: s.temaId, estado: "pendiente", nota: "" });
    }
    D.sesiones.push(s);
    D.indice = s.indice + 1;
    D.borrador = null;
    guardar();

    const capa = $("#capa");
    capa.innerHTML = `
      <div class="recorrido">
        <div class="paso" style="display:flex;flex-direction:column;justify-content:center;text-align:center">
          <p class="ornamento">· · ·</p>
          <h1>Amén</h1>
          <p class="suave">Gracias por este rato. Lo que importa no es la pantalla, sino lo que pase en tu día.</p>
          <p class="lectura">Fuera de la pantalla: ${esc(fueraDePantalla(s.indice))}</p>
          <p class="oracion" style="margin-top:20px">Gloria al Padre, y al Hijo, y al Espíritu Santo.<br>Como era en el principio, ahora y siempre,<br>por los siglos de los siglos. Amén.</p>
        </div>
        <div class="paso-pie"><button class="boton" data-accion="fin">Volver</button></div>
      </div>`;
    capa.onclick = (e) => {
      if (e.target.closest('[data-accion="fin"]')) {
        capa.hidden = true; capa.innerHTML = ""; document.body.style.overflow = "";
        location.hash = "#hoy"; router();
      }
    };
    capa.oninput = null;
    capa.scrollTop = 0;
  }

  /* ============================================================
     CAMINO
     ============================================================ */
  let mesCal = null;

  function vistaCamino(v, [seccion]) {
    const p = posicion();
    const pend = D.propositos.filter((x) => x.estado === "pendiente");
    const ultimaRev = D.revisiones[D.revisiones.length - 1];
    v.innerHTML = `
      <section class="saludo">
        <p class="antetitulo">Una línea, no una montaña rusa</p>
        <h1>El camino</h1>
        <p class="suave" style="margin-top:10px">Ocho temas de siete días que se apoyan unos en otros. Si un día no entras, no se salta nada: retomas donde lo dejaste. Al terminar, empieza otra vuelta con lo que escribiste la anterior.</p>
      </section>
      <ol class="temas">
        ${C.TEMAS.map((t, i) => {
          const hechos = completas().filter((s) => s.temaId === t.id && s.vuelta === p.vuelta).length;
          const actual = i === p.temaN;
          const est = actual ? `Ahora · día ${p.diaN + 1}` : hechos >= 7 ? "Recorrido" : "";
          return `<li class="${actual ? "actual" : ""}"><a href="#tema-${i}"><span class="num">${i + 1}</span><span class="nombre">${esc(t.nombre)}</span><span class="estado">${est}</span></a></li>`;
        }).join("")}
      </ol>
      ${p.vuelta > 1 ? `<p class="tenue" style="margin-top:10px">Vas por la vuelta ${p.vuelta}.</p>` : ""}

      <section class="seccion" id="dias">
        <h2>Días con Dios</h2>
        <p class="tenue">Sin rachas ni contadores. Solo un recuerdo de los días que le dedicaste tiempo.</p>
        <div id="calendario"></div>
      </section>

      <section class="seccion" id="propositos">
        <div class="fila-entre"><h2>Propósitos</h2></div>
        ${pend.length ? `<p class="tenue">Pendientes de revisar. Puedes marcarlos aquí o al empezar el recorrido.</p>
          <ul class="lista-limpia">${pend.slice().reverse().map((x) => `
            <li>
              <p style="margin:0 0 8px">${esc(x.texto)}</p>
              <div class="fila"><span class="tenue pequeno">${esc(fechaCorta(x.fecha))}</span>
                <span style="margin-left:auto" class="fila">
                  <button class="chip" data-prop="${x.id}" data-estado="cumplido">Cumplido</button>
                  <button class="chip" data-prop="${x.id}" data-estado="en_parte">En parte</button>
                  <button class="chip" data-prop="${x.id}" data-estado="no">No</button>
                </span></div>
            </li>`).join("")}</ul>` : `<p class="tenue">No tienes propósitos pendientes.</p>`}
        ${D.propositos.filter((x) => x.estado !== "pendiente").length ? `<details><summary>Propósitos revisados</summary><div><ul class="lista-limpia">${D.propositos.filter((x) => x.estado !== "pendiente").slice().reverse().slice(0, 40).map((x) => `<li class="fila-entre"><span class="pequeno">${esc(x.texto)}${x.nota ? `<br><span class="tenue">${esc(x.nota)}</span>` : ""}</span>${etiquetaEstado(x.estado)}</li>`).join("")}</ul></div></details>` : ""}
      </section>

      <section class="seccion">
        <h2>Revisión semanal</h2>
        <p class="suave">Cada siete días, un rato más largo para mirar la semana entera con Dios y ver qué se repite.</p>
        ${revisionDisponible() ? `<a class="boton" href="#revision">Hacer la revisión de esta semana</a>` : `<p class="tenue">${ultimaRev ? `La última fue el ${esc(fechaCorta(ultimaRev.fecha))}. ` : ""}La próxima estará disponible cuando pase una semana.</p><a class="enlace" href="#revision">Hacerla ahora de todos modos</a>`}
        ${D.revisiones.length ? `<ul class="lista-limpia" style="margin-top:14px">${D.revisiones.slice().reverse().map((r) => `<li><a href="#revisionver-${r.id}" class="fila-entre" style="text-decoration:none"><span>Semana hasta el ${esc(fechaCorta(r.fecha))}</span><span class="tenue">Ver</span></a></li>`).join("")}</ul>` : ""}
      </section>`;

    pintarCalendario($("#calendario"));
    if (seccion) setTimeout(() => { const el = document.getElementById(seccion); if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 70); }, 30);
    v.onclick = (e) => {
      const b = e.target.closest("[data-prop]");
      if (!b) return;
      const x = D.propositos.find((y) => y.id === b.dataset.prop);
      if (x) { x.estado = b.dataset.estado; x.revisado = clave(); guardar(); aviso("Anotado."); router(); }
    };
  }

  function pintarCalendario(cont) {
    if (!mesCal) { const h = new Date(); mesCal = new Date(h.getFullYear(), h.getMonth(), 1); }
    const dias = new Set(completas().map((s) => s.fecha));
    const y = mesCal.getFullYear(), m = mesCal.getMonth();
    const primero = (new Date(y, m, 1).getDay() + 6) % 7; // lunes = 0
    const total = new Date(y, m + 1, 0).getDate();
    const hoy = clave();
    let celdas = ["L", "M", "X", "J", "V", "S", "D"].map((d) => `<div class="cab">${d}</div>`).join("");
    for (let i = 0; i < primero; i++) celdas += `<div class="dia fuera"></div>`;
    for (let d = 1; d <= total; d++) {
      const k = `${y}-${pad(m + 1)}-${pad(d)}`;
      celdas += `<div class="dia ${dias.has(k) ? "con" : ""} ${k === hoy ? "hoy" : ""}">${d}</div>`;
    }
    cont.innerHTML = `
      <div class="bloque">
        <div class="cal-nav"><button data-cal="-1" aria-label="Mes anterior">‹</button><strong>${primeraMayus(mesCal.toLocaleDateString("es-ES", { month: "long", year: "numeric" }))}</strong><button data-cal="1" aria-label="Mes siguiente">›</button></div>
        <div class="calendario">${celdas}</div>
      </div>`;
    cont.onclick = (e) => {
      const b = e.target.closest("[data-cal]");
      if (!b) return;
      e.stopPropagation();
      mesCal = new Date(y, m + Number(b.dataset.cal), 1);
      pintarCalendario(cont);
    };
  }

  function vistaTema(v, [n]) {
    const i = Math.max(0, Math.min(C.TEMAS.length - 1, Number(n) || 0));
    const t = C.TEMAS[i];
    const p = posicion();
    v.innerHTML = `
      <section class="saludo">
        <a class="volver" href="#camino">${ICONOS.atras} El camino</a>
        <p class="antetitulo" style="margin-top:22px">Tema ${i + 1} de ${C.TEMAS.length}</p>
        <h1>${esc(t.nombre)}</h1>
        <p class="lectura" style="margin-top:6px;color:var(--oro)">${esc(t.lema)}</p>
      </section>
      <p class="lectura" style="font-size:1.18rem">${esc(t.intro)}</p>
      <p class="suave">${esc(t.conexion)}</p>
      <div class="ornamento">· · ·</div>
      <p class="antetitulo">Oración de la semana</p>
      <p class="oracion">${esc(t.alabanza)}</p>
      <section class="seccion">
        <h2>Los siete días</h2>
        <ul class="dias-tema">
          ${t.dias.map((d, k) => {
            const hecho = completas().some((s) => s.temaId === t.id && s.diaN === k && s.vuelta === p.vuelta);
            return `<li><span class="d">Día ${k + 1}</span><span><span class="ref">${esc(d.ref)}</span><br><span class="pequeno suave">${esc(d.pregunta)}</span></span>${hecho ? `<span class="hecho-dia">✓</span>` : ""}</li>`;
          }).join("")}
        </ul>
        <p class="tenue" style="margin-top:12px">Los textos completos están en la Biblia de la app.</p>
      </section>`;
  }

  /* ============================================================
     REVISIÓN SEMANAL
     ============================================================ */
  const PREGUNTAS_REV = [
    "¿He dedicado tiempo a Dios?",
    "¿Qué he agradecido esta semana?",
    "¿En qué he fallado?",
    "¿Qué comportamiento se ha repetido?",
    "¿He cumplido los propósitos que me marqué?",
    "¿Qué he aprendido?",
    "¿Qué necesito pedirle a Dios?",
    "¿Qué debo mejorar la próxima semana?"
  ];

  function datosSemana() {
    const hoy = clave();
    const desde = clave(new Date(Date.now() - 6 * 86400000));
    const ses = completas().filter((s) => s.fecha >= desde && s.fecha <= hoy);
    const props = D.propositos.filter((p) => p.fecha >= desde);
    const gratitudes = ses.flatMap((s) => (s.gratitudes || []).filter((g) => g && g.trim()).map((g) => ({ fecha: s.fecha, texto: g })));
    const temasAyuda = {};
    ses.forEach((s) => (s.ayuda && s.ayuda.temas || []).forEach((t) => { temasAyuda[t] = (temasAyuda[t] || 0) + 1; }));
    return { desde, hoy, ses, props, gratitudes, temasAyuda };
  }

  /* Detección de patrones a partir de lo escrito (sin IA). */
  const PALABRAS = {
    movil: ["móvil", "movil", "redes", "instagram", "tiktok", "youtube", "pantalla", "scroll", "vídeos", "videos"],
    impaciencia: ["impacien", "prisa", "ansia", "ya mismo", "tarda"],
    orgullo: ["orgullo", "presum", "tener razón", "por encima", "chulo"],
    comparacion: ["compar", "envidia", "mejor que yo"],
    disciplina: ["aplaz", "procrastin", "no he hecho", "dejé para", "pereza", "no cumplí", "no he cumplido"],
    relaciones: ["mis padres", "mi madre", "mi padre", "hermano", "hermana", "discut", "enfad", "grité", "contesté mal"],
    desmotivacion: ["sin ganas", "desmotiv", "bajón", "bajon", "no me apetece", "cansado"],
    futuro: ["futuro", "miedo", "preocup", "qué voy a", "no sé qué"],
    ambicion: ["dinero", "éxito", "exito", "seguidores", "ventas", "negocio"],
    dispersion: ["muchos proyectos", "demasiadas cosas", "empiezo", "a medias", "no termino"]
  };

  function patrones(dias = 28) {
    const desde = clave(new Date(Date.now() - (dias - 1) * 86400000));
    const ses = completas().filter((s) => s.fecha >= desde);
    const cuenta = {};
    const sumar = (k, n = 1) => { cuenta[k] = (cuenta[k] || 0) + n; };
    ses.forEach((s) => {
      (s.ayuda && s.ayuda.temas || []).forEach((t) => sumar(t));
      const texto = [Object.values(s.examen || {}).join(" "), s.perdon, s.ayuda && s.ayuda.texto].join(" ").toLowerCase();
      Object.entries(PALABRAS).forEach(([k, lista]) => { if (lista.some((w) => texto.includes(w))) sumar(k); });
    });
    const nombre = (k) => (C.AYUDA.find((a) => a.id === k) || {}).nombre || k;
    const top = Object.entries(cuenta).sort((a, b) => b[1] - a[1]).filter(([, n]) => n >= 2).slice(0, 3);

    const props = D.propositos.filter((p) => p.fecha >= desde && p.estado !== "pendiente");
    const est = { cumplido: 0, en_parte: 0, no: 0 };
    props.forEach((p) => { est[p.estado] = (est[p.estado] || 0) + 1; });

    const animos = {};
    ses.forEach((s) => { if (s.animo) animos[s.animo] = (animos[s.animo] || 0) + 1; });

    const frases = [];
    if (top.length) frases.push(`En las últimas cuatro semanas vuelve a aparecer: ${top.map(([k, n]) => `${nombre(k).toLowerCase()} (${n} días)`).join(", ")}. Merece la pena llevarlo a la oración de forma concreta, no solo como queja.`);
    if (props.length >= 3) {
      if (est.no > est.cumplido) frases.push(`De ${props.length} propósitos revisados, ${est.cumplido} se cumplieron, ${est.en_parte} en parte y ${est.no} no. Quizá estás eligiendo propósitos demasiado grandes: prueba con uno más pequeño y más concreto.`);
      else frases.push(`De ${props.length} propósitos revisados, ${est.cumplido} se cumplieron y ${est.en_parte} en parte. Sigue con propósitos pequeños; si te salen siempre, puedes pedirte un poco más.`);
    }
    const noCumplidos = props.filter((p) => p.estado === "no" && p.nota).map((p) => p.nota.toLowerCase());
    if (noCumplidos.some((n) => PALABRAS.movil.some((w) => n.includes(w)))) frases.push("Cuando un propósito no sale, a menudo el motivo que escribes tiene que ver con el móvil.");
    const bajos = (animos.sin_ganas || 0) + (animos.cansado || 0) + (animos.frustrado || 0);
    if (bajos >= 3) frases.push(`Has llegado ${bajos} veces sin ganas, cansado o frustrado, y aun así has rezado. Eso es fidelidad: la fe no depende de lo que sientes.`);
    if (!frases.length) frases.push("Todavía no hay suficientes datos para ver patrones claros. Con unas semanas más de recorrido aparecerán.");
    return { frases, ses: ses.length };
  }

  function vistaRevision(v) {
    const s = datosSemana();
    const borr = D.borradorRevision || { respuestas: {} };
    const diasSemana = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      diasSemana.push({ k: clave(d), l: d.toLocaleDateString("es-ES", { weekday: "short" }).slice(0, 2) });
    }
    const conSet = new Set(s.ses.map((x) => x.fecha));
    const nombreAyuda = (k) => (C.AYUDA.find((a) => a.id === k) || {}).nombre || k;
    const pat = patrones();

    v.innerHTML = `
      <section class="saludo">
        <a class="volver" href="#camino">${ICONOS.atras} El camino</a>
        <p class="antetitulo" style="margin-top:22px">Revisión semanal</p>
        <h1>Mirar la semana con Dios</h1>
        <p class="suave" style="margin-top:10px">Ponte primero en presencia de Dios. Esto no es una evaluación: es mirar con verdad para agradecer, pedir perdón y seguir.</p>
      </section>

      <section class="bloque">
        <p class="antetitulo">Lo que has escrito esta semana</p>
        <div class="semana-tira">${diasSemana.map((d) => `<div>${esc(d.l)}<span class="${conSet.has(d.k) ? "si" : ""}"></span></div>`).join("")}</div>
        ${s.gratitudes.length ? `<p class="pequeno" style="margin-top:14px"><strong>Agradecimientos:</strong> ${s.gratitudes.slice(0, 8).map((g) => esc(recortar(g.texto, 80))).join(" · ")}</p>` : ""}
        ${s.props.length ? `<p class="pequeno"><strong>Propósitos:</strong></p><ul class="lista-limpia">${s.props.map((p) => `<li class="fila-entre" style="padding:8px 0"><span class="pequeno">${esc(p.texto)}</span>${etiquetaEstado(p.estado)}</li>`).join("")}</ul>` : ""}
        ${Object.keys(s.temasAyuda).length ? `<p class="pequeno" style="margin-top:10px"><strong>Has pedido ayuda con:</strong> ${Object.entries(s.temasAyuda).map(([k, n]) => `${esc(nombreAyuda(k).toLowerCase())}${n > 1 ? ` (${n})` : ""}`).join(", ")}</p>` : ""}
        ${!s.ses.length ? `<p class="tenue">Esta semana no hay recorridos guardados. No pasa nada: la revisión también sirve para volver.</p>` : ""}
      </section>

      <form id="form-rev" class="seccion">
        ${PREGUNTAS_REV.map((q, i) => `
          <label class="campo"><span class="pregunta">${i + 1}. ${esc(q)}</span>
          <textarea name="r${i}" rows="3">${esc(borr.respuestas["r" + i] || "")}</textarea></label>`).join("")}
      </form>

      <section class="seccion">
        <p class="antetitulo">Lo que se repite</p>
        ${pat.frases.map((f) => `<p>${esc(f)}</p>`).join("")}
        ${iaLista() ? `<button class="boton secundario" id="analizar">Pedir al acompañante que lo analice</button><div id="analisis-ia" class="seccion"></div>` : `<p class="tenue">Si activas el acompañante con IA en Ajustes, también podrá analizar tus respuestas junto con las semanas anteriores.</p>`}
      </section>

      <p class="oracion">Señor, gracias por esta semana, con lo bueno y con lo que no salió. Perdona mis faltas. Acompáñame en la siguiente. Hágase tu voluntad. Amén.</p>
      <button class="boton ancho" id="guardar-rev">Guardar la revisión</button>`;

    const form = $("#form-rev");
    let analisisIA = "";
    const respuestas = () => Object.fromEntries(new FormData(form).entries());
    form.oninput = () => { D.borradorRevision = { respuestas: respuestas() }; guardar(); };

    const btnIA = $("#analizar");
    if (btnIA) btnIA.onclick = async () => {
      btnIA.disabled = true; btnIA.textContent = "Leyendo tu semana…";
      try {
        const r = respuestas();
        const texto = PREGUNTAS_REV.map((q, i) => `${q}\n${r["r" + i] || "(sin respuesta)"}`).join("\n\n");
        analisisIA = await pedirIA("revision", [{ role: "user", content: `Esta es mi revisión semanal:\n\n${texto}\n\nPatrones detectados por la app: ${pat.frases.join(" ")}` }]);
        $("#analisis-ia").innerHTML = `<div class="bloque bloque-oro" style="white-space:pre-wrap">${esc(analisisIA)}</div>`;
      } catch (e) {
        aviso("El acompañante no responde ahora.");
      }
      btnIA.disabled = false; btnIA.textContent = "Volver a pedir el análisis";
    };

    $("#guardar-rev").onclick = () => {
      D.revisiones.push({ id: id(), fecha: clave(), desde: s.desde, respuestas: respuestas(), patrones: pat.frases, analisisIA });
      D.borradorRevision = null;
      guardar();
      aviso("Revisión guardada.");
      location.hash = "#camino";
    };
  }

  function vistaRevisionVer(v, [rid]) {
    const r = D.revisiones.find((x) => x.id === rid);
    if (!r) { v.innerHTML = `<p class="vacio">No se encuentra esta revisión.</p>`; return; }
    v.innerHTML = `
      <section class="saludo"><a class="volver" href="#camino">${ICONOS.atras} El camino</a>
      <p class="antetitulo" style="margin-top:22px">Revisión semanal</p><h1>Semana hasta el ${esc(fechaCorta(r.fecha))}</h1></section>
      ${PREGUNTAS_REV.map((q, i) => `<div class="entrada"><p class="pregunta">${esc(q)}</p><p class="suave" style="white-space:pre-wrap">${esc(r.respuestas["r" + i] || "—")}</p></div>`).join("")}
      ${r.patrones && r.patrones.length ? `<section class="seccion"><p class="antetitulo">Lo que se repetía</p>${r.patrones.map((f) => `<p>${esc(f)}</p>`).join("")}</section>` : ""}
      ${r.analisisIA ? `<section class="seccion"><p class="antetitulo">Lo que dijo el acompañante</p><div class="bloque" style="white-space:pre-wrap">${esc(r.analisisIA)}</div></section>` : ""}`;
  }

  /* ============================================================
     HABLAR (IA)
     ============================================================ */
  let iaClaude = false; // true cuando la página de Claude ofrece la IA
  const iaLista = () => D.ajustes.iaActiva && (iaClaude || !!D.ajustes.iaUrl);

  function contextoIA() {
    const p = posicion();
    const ult = completas().slice(-7);
    const props = D.propositos.slice(-6);
    const rev = D.revisiones[D.revisiones.length - 1];
    const nombreAyuda = (k) => (C.AYUDA.find((a) => a.id === k) || {}).nombre || k;
    const lineas = [
      `Fecha de hoy: ${clave()}.`,
      `Tema actual del camino: ${p.tema.nombre} (día ${p.diaN + 1} de 7, vuelta ${p.vuelta}). Pasaje de hoy: ${p.dia.ref}.`,
      `Días con recorrido completo en los últimos 14 días: ${completas().filter((s) => diasEntre(s.fecha, clave()) < 14).length}.`
    ];
    if (props.length) lineas.push("Últimos propósitos: " + props.map((x) => `«${x.texto}» (${x.fecha}, ${x.estado}${x.nota ? `: ${x.nota}` : ""})`).join("; "));
    if (ult.length) lineas.push("Últimos recorridos:\n" + ult.map((s) => {
      const partes = [`- ${s.fecha}${s.animo ? `, llegó ${C.ANIMOS[s.animo] ? C.ANIMOS[s.animo].nombre.toLowerCase() : s.animo}` : ""}`];
      if (s.ayuda && s.ayuda.temas.length) partes.push(`pidió ayuda con: ${s.ayuda.temas.map(nombreAyuda).join(", ")}`);
      if (s.ayuda && s.ayuda.texto) partes.push(`preocupación: ${recortar(s.ayuda.texto, 200)}`);
      const ex = Object.values(s.examen || {}).filter(Boolean).join(" / ");
      if (ex) partes.push(`examen: ${recortar(ex, 240)}`);
      if (s.palabra) partes.push(`reflexión: ${recortar(s.palabra, 160)}`);
      return partes.join("; ");
    }).join("\n"));
    if (rev) lineas.push(`Última revisión semanal (${rev.fecha}): qué mejorar: ${recortar(rev.respuestas.r7 || "", 200)}; qué pedir: ${recortar(rev.respuestas.r6 || "", 200)}.`);
    lineas.push("Patrones detectados por la app: " + patrones().frases.join(" "));
    return lineas.join("\n");
  }

  async function pedirIA(modo, mensajes) {
    if (iaClaude) {
      try { return await P.pedir(modo, mensajes, contextoIA()); }
      catch (e) {
        if (e && e.code === "not_granted") { iaClaude = false; aviso("No se ha dado permiso para usar la IA."); }
        else if (e && e.code === "rate_limited") aviso("Has llegado al límite de la IA por ahora. Prueba más tarde.");
        throw e;
      }
    }
    const r = await fetch(D.ajustes.iaUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${D.ajustes.iaToken}` },
      body: JSON.stringify({ modo, mensajes, contexto: contextoIA() })
    });
    if (!r.ok) throw new Error("IA " + r.status);
    const j = await r.json();
    if (!j.texto) throw new Error("Respuesta vacía");
    return j.texto;
  }

  function vistaHablar(v) {
    if (!iaLista() && iaClaude) {
      v.innerHTML = `
        <section class="saludo"><p class="antetitulo">Acompañante espiritual</p><h1>Hablar</h1></section>
        <p class="suave">Aquí puedes hablar con un acompañante con IA de orientación católica, que conoce tu camino y tus propósitos para darte continuidad.</p>
        <p class="suave">En esta página la IA es Claude, con tu propia cuenta: no hace falta servidor ni clave. La primera vez te pedirá permiso.</p>
        <p class="tenue">Es una IA: puede equivocarse, no habla en nombre de Dios y no sustituye a un sacerdote. Lo que escribas aquí, y un resumen de tus últimos recorridos y propósitos, se envía a Claude.</p>
        <button class="boton" id="activar-ia">Activar el acompañante</button>`;
      $("#activar-ia").onclick = () => { D.ajustes.iaActiva = true; guardar(); router(); };
      return;
    }
    if (!iaLista()) {
      v.innerHTML = `
        <section class="saludo"><p class="antetitulo">Acompañante espiritual</p><h1>Hablar</h1></section>
        <p class="suave">Aquí puedes hablar con un acompañante con IA de orientación católica, que conoce tu camino y tus propósitos para darte continuidad.</p>
        <p class="suave">Para usarlo hay que conectarlo una vez en Ajustes (un pequeño servidor guarda la clave de la IA; nunca va dentro de la app).</p>
        <a class="boton secundario" href="#ajustes">Ir a Ajustes</a>
        <hr class="separador">
        <p class="antetitulo">Mientras tanto</p>
        <p class="suave">Para las conversaciones importantes de verdad, nada sustituye a una persona: un sacerdote, un director espiritual, tus padres o alguien de confianza en tu parroquia.</p>`;
      return;
    }
    const sugerencias = ["Hoy no tengo ganas de nada", "Me está yendo muy bien y no quiero creérmelo", "He vuelto a fallar en lo mismo", "Estoy agobiado por el futuro", "Ayúdame a preparar la confesión"];
    v.innerHTML = `
      <section class="saludo" style="margin-bottom:14px"><p class="antetitulo">Acompañante espiritual</p><h1>Hablar</h1>
      <p class="tenue" style="margin-top:8px">Es una IA: puede equivocarse, no habla en nombre de Dios y no sustituye a un sacerdote. Lo que escribas aquí se envía ${iaClaude ? "a Claude" : "a tu servidor y a la IA"}.</p></section>
      <div class="chat" id="chat"></div>
      <div class="chips" id="sugerencias" style="margin:10px 0">${sugerencias.map((s) => `<button class="chip" data-sug="${esc(s)}">${esc(s)}</button>`).join("")}</div>
      <form class="chat-entrada" id="form-chat">
        <textarea id="entrada" rows="1" placeholder="Escribe con calma…" aria-label="Mensaje"></textarea>
        <button class="boton" type="submit" aria-label="Enviar">${ICONOS.flecha}</button>
      </form>
      ${D.chat.length ? `<button class="enlace" id="borrar-chat" style="margin-top:8px">Empezar una conversación nueva</button>` : ""}`;

    const chat = $("#chat");
    const pintar = () => {
      chat.innerHTML = D.chat.length ? D.chat.slice(-40).map((m) => `<div class="msg ${m.rol === "user" ? "yo" : "ia"}">${esc(m.texto)}</div>`).join("") :
        `<p class="tenue">Puedes contarle cómo estás, algo que te preocupa o una decisión. Te ayudará a llevarlo a Dios, no a decidir por ti.</p>`;
      $("#sugerencias").hidden = D.chat.length > 0;
    };
    pintar();
    window.scrollTo(0, document.body.scrollHeight);

    const enviar = async (texto) => {
      texto = texto.trim();
      if (!texto) return;
      D.chat.push({ rol: "user", texto, fecha: new Date().toISOString() });
      guardar(); pintar();
      chat.insertAdjacentHTML("beforeend", `<div class="msg ia pensando" id="pensando">…</div>`);
      window.scrollTo(0, document.body.scrollHeight);
      try {
        const mensajes = D.chat.slice(-20).map((m) => ({ role: m.rol === "user" ? "user" : "assistant", content: m.texto }));
        const r = await pedirIA("chat", mensajes);
        D.chat.push({ rol: "assistant", texto: r, fecha: new Date().toISOString() });
      } catch (e) {
        D.chat.push({ rol: "assistant", texto: "Ahora no puedo responder (no hay conexión con la IA). Mientras tanto, puedes llevar esto directamente a Dios con tus palabras: Él sí te escucha siempre.", fecha: new Date().toISOString() });
      }
      guardar(); pintar();
      window.scrollTo(0, document.body.scrollHeight);
    };

    $("#form-chat").onsubmit = (e) => { e.preventDefault(); const t = $("#entrada").value; $("#entrada").value = ""; enviar(t); };
    $("#entrada").onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey && window.innerWidth > 900) { e.preventDefault(); $("#form-chat").requestSubmit(); } };
    $("#sugerencias").onclick = (e) => { const b = e.target.closest("[data-sug]"); if (b) enviar(b.dataset.sug); };
    const bc = $("#borrar-chat");
    if (bc) bc.onclick = async () => { if (await preguntar("¿Empezar de cero? Se borrará esta conversación (tus recorridos y propósitos no).", "Empezar de cero")) { D.chat = []; guardar(); router(); } };
  }

  /* ============================================================
     BIBLIA (biblioteca)
     ============================================================ */
  let pestanaBiblia = "pasajes";

  function vistaBiblia(v, [pest]) {
    if (["pasajes", "oraciones", "sinpantalla"].includes(pest)) pestanaBiblia = pest;
    v.innerHTML = `
      <section class="saludo"><p class="antetitulo">Biblioteca</p><h1>Biblia y oraciones</h1></section>
      <div class="pestanas" role="tablist">
        <button role="tab" data-pest="pasajes" aria-selected="${pestanaBiblia === "pasajes"}">Pasajes</button>
        <button role="tab" data-pest="oraciones" aria-selected="${pestanaBiblia === "oraciones"}">Oraciones</button>
        <button role="tab" data-pest="sinpantalla" aria-selected="${pestanaBiblia === "sinpantalla"}">Sin pantalla</button>
      </div>
      <div id="contenido-biblia"></div>`;
    $(".pestanas").onclick = (e) => { const b = e.target.closest("[data-pest]"); if (b) { pestanaBiblia = b.dataset.pest; vistaBiblia(v, []); } };
    const c = $("#contenido-biblia");

    if (pestanaBiblia === "pasajes") {
      c.innerHTML = `
        <input type="search" id="buscar" placeholder="Buscar: paciencia, Mt 6, perdón…" aria-label="Buscar pasajes" style="margin-bottom:10px">
        <p class="tenue pequeno">${esc(C.NOTA_TRADUCCION)}</p>
        <div id="lista-pasajes"></div>`;
      const pintar = (q) => {
        const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const qq = norm(q || "");
        $("#lista-pasajes").innerHTML = C.TEMAS.map((t) => {
          const dias = t.dias.filter((d) => !qq || norm([t.nombre, d.ref, d.texto, d.explicacion, d.aplicacion].join(" ")).includes(qq));
          if (!dias.length) return "";
          return `<h3 style="margin:26px 0 4px">${esc(t.nombre)}</h3>` + dias.map((d) => `
            <details>
              <summary>${esc(d.ref)}</summary>
              <div>
                <blockquote class="cita" style="font-size:1.25rem">${esc(d.texto)}</blockquote>
                <div class="apartado"><h3>Contexto</h3><p>${esc(d.contexto)}</p></div>
                <div class="apartado"><h3>Qué dice</h3><p>${esc(d.explicacion)}</p></div>
                <div class="apartado"><h3>Para tu vida</h3><p>${esc(d.aplicacion)}</p></div>
                <p class="pregunta">${esc(d.pregunta)}</p>
              </div>
            </details>`).join("");
        }).join("") || `<p class="vacio">No hay pasajes con esa palabra.</p>`;
      };
      pintar("");
      $("#buscar").oninput = (e) => pintar(e.target.value);
    }

    if (pestanaBiblia === "oraciones") {
      c.innerHTML = C.ORACIONES.map((o) => `
        <details><summary>${esc(o.titulo)}</summary><div><p class="oracion">${esc(o.texto)}</p><p class="tenue pequeno">${esc(o.fuente)}</p></div></details>`).join("");
    }

    if (pestanaBiblia === "sinpantalla") {
      c.innerHTML = `
        <p class="suave">La meta no es depender de esta app para rezar. Esto es lo que puedes hacer cada día sin ella.</p>
        <div class="bloque">
          <p class="antetitulo">Examen de la noche</p>
          <p class="tenue pequeno">Inspirado en el examen de San Ignacio de Loyola. Cinco pasos, cinco minutos.</p>
          <ol class="lectura" style="font-size:1.15rem;padding-left:22px;margin:0">${C.EXAMEN_SIN_PANTALLA.map((x) => `<li style="margin-bottom:6px">${esc(x)}</li>`).join("")}</ol>
        </div>
        <div class="bloque">
          <p class="antetitulo">Por la mañana</p>
          <p class="lectura" style="font-size:1.15rem;margin:0">Antes de mirar el móvil: la señal de la cruz y «Señor, te ofrezco este día. Que todo lo que haga sea para ti».</p>
        </div>
        <div class="bloque">
          <p class="antetitulo">Durante el día</p>
          <p class="lectura" style="font-size:1.15rem;margin:0">Oraciones cortas: «Jesús, en ti confío». «Señor, ayúdame». «Gracias». Sirven en el autobús, antes de un examen o cuando te viene un impulso.</p>
        </div>
        <div class="bloque">
          <p class="antetitulo">Cada semana</p>
          <p class="lectura" style="font-size:1.15rem;margin:0">La misa del domingo. Y, cuando lo necesites, la confesión. Ahí es donde la fe se vive con otros, no a solas con una pantalla.</p>
        </div>`;
    }
  }

  /* ============================================================
     DIARIO (historial)
     ============================================================ */
  let filtroDiario = "todo";

  function vistaDiario(v) {
    const filtros = [["todo", "Todo"], ["oraciones", "Oraciones"], ["gracias", "Agradecimientos"], ["propositos", "Propósitos"], ["reflexiones", "Reflexiones"]];
    const ses = completas().slice().reverse();
    let cuerpo = "";

    if (!ses.length) cuerpo = `<p class="vacio">Aquí irá quedando tu historia con Dios: oraciones, agradecimientos, propósitos y reflexiones.</p>`;
    else if (filtroDiario === "todo") {
      cuerpo = ses.map((s) => {
        const t = C.TEMAS.find((x) => x.id === s.temaId);
        const prop = D.propositos.find((x) => x.sesionId === s.id);
        return `<div class="entrada"><a href="#sesion-${s.id}">
          <p class="meta">${esc(fechaLarga(s.fecha))} · ${esc(t ? t.nombre : "")}${s.breve ? " · breve" : ""}</p>
          <p class="lectura" style="font-size:1.12rem;margin-bottom:6px">${esc(recortar(s.palabra || (s.gratitudes || []).filter(Boolean).join(". ") || s.oracionFinal, 160))}</p>
          ${prop ? `<p class="tenue pequeno" style="margin:0">Propósito: ${esc(prop.texto)}</p>` : ""}
        </a></div>`;
      }).join("");
    } else if (filtroDiario === "oraciones") {
      cuerpo = ses.filter((s) => s.oracionFinal || (s.ayuda && s.ayuda.oracion)).map((s) => `
        <div class="entrada"><p class="meta">${esc(fechaLarga(s.fecha))}</p>
        ${s.ayuda && s.ayuda.oracion ? `<p class="oracion" style="font-size:1.12rem">${esc(s.ayuda.oracion)}</p>` : ""}
        <details><summary style="font-size:1rem">Oración final</summary><div><p class="oracion" style="font-size:1.12rem">${esc(s.oracionFinal)}</p></div></details></div>`).join("");
    } else if (filtroDiario === "gracias") {
      cuerpo = ses.filter((s) => (s.gratitudes || []).some((g) => g && g.trim())).map((s) => `
        <div class="entrada"><p class="meta">${esc(fechaLarga(s.fecha))}</p>
        ${(s.gratitudes || []).filter((g) => g && g.trim()).map((g) => `<p class="lectura" style="font-size:1.12rem;margin-bottom:4px">Gracias por ${esc(quitarPunto(g).replace(/^gracias por\s*/i, ""))}.</p>`).join("")}</div>`).join("");
    } else if (filtroDiario === "propositos") {
      cuerpo = D.propositos.slice().reverse().map((p) => `
        <div class="entrada fila-entre"><span><span class="meta" style="display:block">${esc(fechaLarga(p.fecha))}</span>${esc(p.texto)}${p.nota ? `<br><span class="tenue pequeno">${esc(p.nota)}</span>` : ""}</span>${etiquetaEstado(p.estado)}</div>`).join("");
    } else if (filtroDiario === "reflexiones") {
      cuerpo = ses.filter((s) => s.palabra || Object.values(s.examen || {}).some(Boolean)).map((s) => {
        const pos = posicion(s.indice);
        return `<div class="entrada"><p class="meta">${esc(fechaLarga(s.fecha))} · ${esc(pos.dia.ref)}</p>
        ${s.palabra ? `<p class="pregunta" style="font-size:1.05rem">${esc(pos.dia.pregunta)}</p><p>${esc(s.palabra)}</p>` : ""}
        ${Object.values(s.examen || {}).some(Boolean) ? `<p class="tenue pequeno">Examen: ${esc(Object.values(s.examen).filter(Boolean).join(" · "))}</p>` : ""}</div>`;
      }).join("");
    }

    v.innerHTML = `
      <section class="saludo"><p class="antetitulo">Historial personal</p><h1>Diario</h1></section>
      <div class="pestanas" role="tablist">${filtros.map(([k, n]) => `<button role="tab" data-f="${k}" aria-selected="${filtroDiario === k}">${n}</button>`).join("")}</div>
      ${cuerpo || `<p class="vacio">Todavía no hay nada aquí.</p>`}`;
    $(".pestanas").onclick = (e) => { const b = e.target.closest("[data-f]"); if (b) { filtroDiario = b.dataset.f; vistaDiario(v); } };
  }

  function vistaSesion(v, [sid]) {
    const s = D.sesiones.find((x) => x.id === sid);
    if (!s) { v.innerHTML = `<p class="vacio">No se encuentra este día.</p>`; return; }
    const p = posicion(s.indice);
    const prop = D.propositos.find((x) => x.sesionId === s.id);
    const ayudaNombres = C.AYUDA.filter((a) => (s.ayuda && s.ayuda.temas || []).includes(a.id)).map((a) => a.nombre);
    const bloque = (t, c) => c ? `<div class="apartado"><h3>${t}</h3>${c}</div>` : "";
    v.innerHTML = `
      <section class="saludo"><a class="volver" href="#diario">${ICONOS.atras} Diario</a>
        <p class="antetitulo" style="margin-top:22px">${esc(p.tema.nombre)} · día ${p.diaN + 1}</p>
        <h1>${esc(fechaLarga(s.fecha))}</h1>
        ${s.animo && C.ANIMOS[s.animo] ? `<p class="tenue">Llegaste ${esc(C.ANIMOS[s.animo].nombre.toLowerCase())}.</p>` : ""}
      </section>
      ${bloque("Agradecimientos", (s.gratitudes || []).filter(Boolean).map((g) => `<p>${esc(g)}</p>`).join(""))}
      ${bloque("Examen", Object.values(s.examen || {}).filter(Boolean).map((g) => `<p>${esc(g)}</p>`).join(""))}
      ${bloque("Perdón", s.perdon ? `<p>${esc(s.perdon)}</p>` : "")}
      ${bloque("Ayuda", (ayudaNombres.length ? `<p class="tenue">${esc(ayudaNombres.join(", "))}</p>` : "") + (s.ayuda && s.ayuda.texto ? `<p>${esc(s.ayuda.texto)}</p>` : "") + (s.ayuda && s.ayuda.oracion ? `<p class="oracion" style="font-size:1.12rem">${esc(s.ayuda.oracion)}</p>` : ""))}
      ${bloque(esc(p.dia.ref), `<blockquote class="cita" style="font-size:1.2rem">${esc(p.dia.texto)}</blockquote>${s.palabra ? `<p class="pregunta" style="font-size:1.05rem">${esc(p.dia.pregunta)}</p><p>${esc(s.palabra)}</p>` : ""}`)}
      ${bloque("Propósito", prop ? `<div class="fila-entre"><p class="lectura" style="font-size:1.15rem">«${esc(prop.texto)}»</p>${etiquetaEstado(prop.estado)}</div>${prop.nota ? `<p class="tenue">${esc(prop.nota)}</p>` : ""}` : "")}
      ${bloque("Oración final", `<p class="oracion" style="font-size:1.15rem">${esc(s.oracionFinal)}</p>`)}`;
  }

  /* ============================================================
     AJUSTES
     ============================================================ */
  function vistaAjustes(v) {
    const a = D.ajustes;
    v.innerHTML = `
      <section class="saludo"><p class="antetitulo">Ajustes</p><h1>Configuración</h1></section>

      <section class="seccion">
        <h2>Recordatorio</h2>
        <p class="suave">Un momento fijo cada día ayuda más que esperar a tener ganas. Elige tu hora y añádela al calendario del móvil: así el aviso llega aunque la app esté cerrada, y solo uno al día.</p>
        <label class="campo"><span>Hora del rato con Dios</span><input type="time" id="hora" value="${esc(a.hora)}"></label>
        <button class="boton secundario" id="ics">Añadir al calendario</button>
      </section>

      <hr class="separador">
      ${P.enClaude ? `<section class="seccion">
        <h2>Acompañante con IA</h2>
        <p class="suave">Opcional. La app funciona entera sin IA. En esta página la IA es Claude, con tu propia cuenta: conversa contigo, convierte lo que escribes en oración y analiza tus revisiones semanales, recordando tus propósitos.</p>
        <label class="fila" style="margin-bottom:12px"><input type="checkbox" id="ia-activa" ${a.iaActiva ? "checked" : ""}> <span>Usar el acompañante con IA</span></label>
        <p class="tenue">${iaClaude ? "Lo que envíes al acompañante (tus mensajes y un resumen de tus últimos recorridos y propósitos) se envía a Claude. Lo demás no." : "Ahora mismo la IA de Claude no está disponible en esta página."}</p>
      </section>` : `<section class="seccion">
        <h2>Acompañante con IA</h2>
        <p class="suave">Opcional. La app funciona entera sin IA. Si la conectas, podrá conversar contigo, convertir lo que escribas en oración y analizar tus revisiones semanales, recordando tus propósitos.</p>
        <p class="tenue">Necesita un pequeño servidor propio (Cloudflare Worker) que guarda la clave de la IA. Las instrucciones están en <code>acompanante/worker/README.md</code>. La clave de la IA nunca se escribe aquí.</p>
        <label class="campo"><span>Dirección del servidor</span><input type="url" id="ia-url" placeholder="https://acompanante.tu-cuenta.workers.dev" value="${esc(a.iaUrl)}"></label>
        <label class="campo"><span>Clave de acceso a tu servidor</span><input type="password" id="ia-token" value="${esc(a.iaToken)}" autocomplete="off"></label>
        <label class="fila" style="margin-bottom:16px"><input type="checkbox" id="ia-activa" ${a.iaActiva ? "checked" : ""}> <span>Usar el acompañante con IA</span></label>
        <div class="fila"><button class="boton secundario" id="guardar-ia">Guardar</button><button class="enlace" id="probar-ia">Probar conexión</button></div>
        <p class="tenue" style="margin-top:12px">Lo que envíes al acompañante (tus mensajes y un resumen de tus últimos recorridos y propósitos) sale del dispositivo hacia tu servidor y la IA. Lo demás nunca sale.</p>
      </section>`}

      <hr class="separador">
      <section class="seccion">
        <h2>Privacidad</h2>
        <p class="suave">${P.nubeLista() ? "Tus oraciones, examen y reflexiones se guardan en tu espacio privado de esta página: solo tú puedes leerlos, también desde otro dispositivo con tu cuenta." : "Tus oraciones, examen y reflexiones se guardan solo en este dispositivo. No hay cuentas ni servidores que las lean."}</p>
        ${a.pinHash ? `<p>Bloqueo con PIN activado.</p><button class="boton secundario" id="quitar-pin">Quitar el PIN</button>` : `
          <label class="campo"><span>Bloquear la app con un PIN (4 a 8 cifras)</span><input type="password" inputmode="numeric" id="pin" maxlength="8" autocomplete="new-password"></label>
          <button class="boton secundario" id="poner-pin">Activar PIN</button>`}
        <p class="tenue" style="margin-top:10px">El PIN evita miradas curiosas si alguien coge tu móvil. No cifra los datos.</p>
      </section>

      <hr class="separador">
      <section class="seccion">
        <h2>Copia de seguridad</h2>
        <p class="suave">Si borras los datos del navegador o cambias de móvil, se pierde todo. Descarga una copia de vez en cuando y guárdala en un sitio privado.</p>
        <div class="fila"><button class="boton secundario" id="exportar">Descargar copia</button>
        <label class="boton discreto" style="cursor:pointer">Recuperar copia<input type="file" id="importar" accept="application/json" hidden></label></div>
      </section>

      <hr class="separador">
      <section class="seccion">
        <h2>Sobre esta app</h2>
        <p class="suave">Orientación católica. Los pasajes son fragmentos breves de la Biblia, incluidos los libros deuterocanónicos, con su referencia para leerlos completos. No hay frases inventadas ni atribuidas sin fuente.</p>
        <p class="suave">Esta app no sustituye a un sacerdote, a la confesión ni a un director espiritual. Si estás pasando por algo grave, habla con un adulto de confianza. Si alguna vez piensas en hacerte daño, llama al 024 (gratuito, 24 horas) o al 112.</p>
        <button class="boton peligro" id="borrar-todo" style="margin-top:10px">Borrar todos mis datos</button>
      </section>`;

    $("#hora").onchange = (e) => { a.hora = e.target.value || "21:30"; guardar(); aviso("Hora guardada."); };
    $("#ics").onclick = () => descargarICS(a.hora);
    if (P.enClaude) $("#ia-activa").onchange = (e) => { a.iaActiva = e.target.checked; guardar(); aviso("Guardado."); };
    if (!P.enClaude) $("#guardar-ia").onclick = () => {
      a.iaUrl = $("#ia-url").value.trim(); a.iaToken = $("#ia-token").value.trim(); a.iaActiva = $("#ia-activa").checked;
      guardar(); aviso("Guardado.");
    };
    if (!P.enClaude) $("#probar-ia").onclick = async () => {
      a.iaUrl = $("#ia-url").value.trim(); a.iaToken = $("#ia-token").value.trim();
      if (!a.iaUrl) return aviso("Escribe primero la dirección del servidor.");
      try {
        const r = await fetch(a.iaUrl.replace(/\/$/, "") + "/salud", { headers: { Authorization: `Bearer ${a.iaToken}` } });
        aviso(r.ok ? "Conexión correcta." : r.status === 401 ? "La clave de acceso no es correcta." : "El servidor responde con error " + r.status + ".");
      } catch (e) { aviso("No se puede conectar con el servidor."); }
    };
    const pp = $("#poner-pin");
    if (pp) pp.onclick = async () => {
      const pin = $("#pin").value.trim();
      if (!/^\d{4,8}$/.test(pin)) return aviso("El PIN debe tener entre 4 y 8 cifras.");
      a.pinSal = id();
      a.pinHash = await hash(a.pinSal + pin);
      guardar(); aviso("PIN activado."); router();
    };
    const qp = $("#quitar-pin");
    if (qp) qp.onclick = () => { a.pinHash = null; a.pinSal = null; guardar(); aviso("PIN quitado."); router(); };
    $("#exportar").onclick = () => {
      const blob = new Blob([JSON.stringify(D, null, 2)], { type: "application/json" });
      descargar(blob, `acompanante-copia-${clave()}.json`);
    };
    $("#importar").onchange = async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      try {
        const d = JSON.parse(await f.text());
        if (!d || d.version !== 1 || !Array.isArray(d.sesiones)) throw new Error("formato");
        if (!(await preguntar("Esto sustituirá los datos actuales por los de la copia. ¿Seguir?", "Recuperar copia"))) return;
        D = combinar(d); guardar(); aviso("Copia recuperada."); router();
      } catch (err) { aviso("Ese archivo no es una copia válida."); }
    };
    $("#borrar-todo").onclick = async () => {
      if (!(await preguntar("Se borrarán todos tus recorridos, oraciones, propósitos y revisiones. No se puede deshacer. ¿Seguro?", "Borrar todo"))) return;
      try { localStorage.removeItem(CLAVE); } catch (e) { /* sin localStorage */ }
      D = vacio(); guardar(); aviso("Datos borrados."); location.hash = "#hoy"; router();
    };
  }

  async function descargar(blob, nombre) {
    if (P.enClaude) {
      try { if (await P.descargar(await blob.text(), nombre)) return true; }
      catch (e) { aviso("No se ha guardado el archivo."); return false; }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function descargarICS(hora) {
    const [h, m] = hora.split(":").map(Number);
    const d = new Date();
    const inicio = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(h)}${pad(m)}00`;
    const finD = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m + 15);
    const fin = `${finD.getFullYear()}${pad(finD.getMonth() + 1)}${pad(finD.getDate())}T${pad(finD.getHours())}${pad(finD.getMinutes())}00`;
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Acompanante//ES", "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:acompanante-${id()}@local`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z`,
      `DTSTART:${inicio}`, `DTEND:${fin}`,
      "RRULE:FREQ=DAILY",
      "SUMMARY:Un rato con Dios",
      "DESCRIPTION:Unos minutos de oración. Sin prisa.",
      "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Un rato con Dios", "TRIGGER:PT0M", "END:VALARM",
      "END:VEVENT", "END:VCALENDAR"
    ].join("\r\n");
    descargar(new Blob([ics], { type: "text/calendar" }), "rato-con-dios.ics").then((ok) => { if (ok !== false) aviso("Abre el archivo para añadirlo a tu calendario."); });
  }

  async function hash(t) {
    const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
    return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join("");
  }

  /* ============================================================
     Arranque
     ============================================================ */
  function bloquear() {
    const app = $("#app");
    app.hidden = true;
    const capa = $("#capa");
    capa.hidden = false;
    capa.innerHTML = `
      <div class="bloqueo"><form id="form-pin">
        <svg viewBox="0 0 24 24" style="color:var(--oro);width:28px;height:28px"><path d="M12 3v18M7 8.5h10"/></svg>
        <h2 style="margin-top:12px">Acompañante</h2>
        <input type="password" inputmode="numeric" id="pin-entrada" maxlength="8" aria-label="PIN" autocomplete="off" autofocus>
        <button class="boton ancho">Entrar</button>
      </form></div>`;
    $("#form-pin").onsubmit = async (e) => {
      e.preventDefault();
      const ok = (await hash(D.ajustes.pinSal + $("#pin-entrada").value)) === D.ajustes.pinHash;
      if (ok) { capa.hidden = true; capa.innerHTML = ""; app.hidden = false; iniciar(); }
      else { $("#pin-entrada").value = ""; aviso("PIN incorrecto."); }
    };
  }

  let abierta = false;
  function iniciar() {
    abierta = true;
    window.addEventListener("hashchange", router);
    router();
  }

  if (D.ajustes.pinHash) bloquear(); else iniciar();

  /* En la página de Claude: datos privados en la nube e IA de Claude */
  if (P.enClaude) {
    P.iaDisponible().then((s) => { iaClaude = s; if (abierta && !$("#capa:not([hidden])")) router(); });
    P.conectar().then((r) => {
      if (!r) return;
      if (r.vacia) { if (D.sesiones.length || D.indice || D.ajustes.pinHash) P.subir(D); return; }
      const remoto = combinar(r.datos);
      const unir = (a, b) => { const m = new Map(); a.concat(b).forEach((x) => m.set(x.id, x)); return Array.from(m.values()).sort((x, y) => String(x.inicio || x.fecha).localeCompare(String(y.inicio || y.fecha))); };
      const masNuevo = (remoto.actualizado || "") >= (D.actualizado || "");
      const base = masNuevo ? remoto : D;
      base.sesiones = unir(remoto.sesiones, D.sesiones);
      base.revisiones = unir(remoto.revisiones, D.revisiones);
      base.indice = Math.max(remoto.indice, D.indice);
      D = base;
      try { localStorage.setItem(CLAVE, JSON.stringify(D)); } catch (e) { /* sin localStorage */ }
      P.subir(D);
      if (D.ajustes.pinHash && !abierta) return;
      if (D.ajustes.pinHash && abierta && !$("#capa").innerHTML) { abierta = false; window.removeEventListener("hashchange", router); bloquear(); return; }
      if (abierta && $("#capa").hidden) router();
    }).catch((e) => console.error("nube", e));
  }

  if ("serviceWorker" in navigator && location.protocol !== "file:" && !P.enClaude) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
