/* OBRAWEB · comportamiento de la web pública (sin librerías) */
(function () {
  "use strict";
  var d = document, w = window, D = w.DATOS || {};
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var quieto = w.matchMedia && w.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var tactil = w.matchMedia && w.matchMedia("(hover: none)").matches;

  /* ---------- datos de contacto (datos.js) ---------- */
  var tel = (D.telefono || "").replace(/\s/g, ""), wa = (D.whatsapp || "").replace(/\D/g, "");
  var WA_MSG = "Hola, vengo de vuestra web y me gustaría pedir información";
  $$("[data-wa]").forEach(function (a) { a.href = "https://wa.me/" + (wa || "34641409181") + "?text=" + encodeURIComponent(WA_MSG); });
  $$("[data-tel]").forEach(function (a) { if (tel) a.href = "tel:" + (/^\+/.test(tel) ? tel : "+34" + tel); else a.parentNode.removeChild(a); });
  $$("[data-tel-text]").forEach(function (e) { e.textContent = D.telefono ? "Teléfono · " + D.telefono : ""; });
  $$("[data-email]").forEach(function (a) { if (D.email) a.href = "mailto:" + D.email; else a.parentNode.removeChild(a); });
  $$("[data-email-text]").forEach(function (e) { e.textContent = D.email || ""; });

  /* ---------- trabajos: enlaces y capturas largas ---------- */
  var P = D.portfolio || {}, C = D.capturas || {};
  $$("[data-port]").forEach(function (a) { var u = P[a.getAttribute("data-port")]; if (u) { a.href = u; a.hidden = false; } });
  $$("[data-port-url]").forEach(function (s) { var u = P[s.getAttribute("data-port-url")]; if (u) s.textContent = u.replace(/^https?:\/\//, "").replace(/\/$/, ""); });
  function cargarLarga(img) {
    var src = C[img.getAttribute("data-larga")]; if (!src) return;
    var larga = new Image(); larga.alt = img.alt; larga.className = "larga"; larga.decoding = "async";
    larga.onload = function () {
      var vista = img.parentNode; vista.replaceChild(larga, img);
      var pista = d.createElement("span"); pista.className = "pista"; pista.textContent = tactil ? "Se desliza sola" : "Pasa el ratón"; vista.appendChild(pista);
      medir(); w.addEventListener("resize", medir);
      function medir() { var dist = Math.max(0, larga.offsetHeight - vista.offsetHeight); vista.style.setProperty("--dist", dist + "px"); vista.style.setProperty("--dur", Math.min(12, Math.max(3, dist / 220)) + "s"); }
    };
    larga.src = src;
  }
  // las capturas largas pesan: se cargan solo cuando la tarjeta está cerca de la pantalla
  var largas = $$("img[data-larga]");
  if ("IntersectionObserver" in w) {
    var ioL = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { ioL.unobserve(e.target); cargarLarga(e.target); } }); }, { rootMargin: "600px 0px" });
    largas.forEach(function (img) { ioL.observe(img); });
  } else { largas.forEach(cargarLarga); }

  /* ---------- opiniones reales (datos.js) ---------- */
  var O = D.opiniones || [];
  if (O.length) {
    var caja = $("#opiniones-lista");
    O.forEach(function (o) {
      var f = d.createElement("figure"); f.className = "opinion";
      var q = d.createElement("blockquote"); q.textContent = o.texto;
      var c = d.createElement("figcaption"), av = d.createElement("span"), quien = d.createElement("span"), nb = d.createElement("b"), ng = d.createElement("small");
      av.className = "avatar"; av.setAttribute("aria-hidden", "true"); av.textContent = (o.nombre || "?").charAt(0).toUpperCase();
      nb.textContent = o.nombre; ng.textContent = o.negocio || ""; quien.appendChild(nb); quien.appendChild(ng);
      c.appendChild(av); c.appendChild(quien);
      // estrellas solo si el cliente ha dado su nota (campo "estrellas" en datos.js)
      if (o.estrellas) {
        var e = d.createElement("p"), fondo = d.createElement("span"), lleno = d.createElement("span"), num = d.createElement("b");
        e.className = "estrellas"; e.setAttribute("aria-label", String(o.estrellas).replace(".", ",") + " de 5 estrellas");
        fondo.className = "est-fondo"; fondo.setAttribute("aria-hidden", "true"); fondo.textContent = "★★★★★";
        lleno.className = "est-lleno"; lleno.textContent = "★★★★★"; lleno.style.width = (o.estrellas / 5 * 100) + "%"; fondo.appendChild(lleno);
        num.setAttribute("aria-hidden", "true"); num.textContent = String(o.estrellas).replace(".", ",");
        e.appendChild(fondo); e.appendChild(num); f.appendChild(e);
      }
      f.appendChild(q); f.appendChild(c); caja.appendChild(f);
    });
    $("#opiniones").hidden = false;
  }

  /* ---------- cabecera y menú móvil ---------- */
  var hamb = $("#hamb"), mm = $("#menu-movil"), barra = $("#barra-movil");
  function menu(abrir) {
    mm.classList.toggle("abierto", abrir); hamb.setAttribute("aria-expanded", abrir);
    hamb.setAttribute("aria-label", abrir ? "Cerrar menú" : "Abrir menú");
    hamb.querySelector("use").setAttribute("href", abrir ? "#i-x" : "#i-menu");
  }
  hamb.addEventListener("click", function () { menu(!mm.classList.contains("abierto")); });
  $$("a", mm).forEach(function (a) { a.addEventListener("click", function () { menu(false); }); });
  d.addEventListener("keydown", function (e) { if (e.key === "Escape") menu(false); });

  /* ---------- barra inferior en móvil (se oculta sobre el formulario) ---------- */
  var contacto = $("#contacto"), pendiente = false;
  function alDesplazar() {
    pendiente = false;
    var y = w.scrollY, vh = w.innerHeight;
    var cab = $("#top"); if (cab) cab.classList.toggle("con-linea", y > 8);
    if (barra) { var c = contacto.getBoundingClientRect(); barra.classList.toggle("ve", y > vh * .7 && !(c.top < vh && c.bottom > 0)); }
  }
  w.addEventListener("scroll", function () { if (!pendiente) { pendiente = true; requestAnimationFrame(alDesplazar); } }, { passive: true });
  w.addEventListener("resize", alDesplazar); alDesplazar();

  /* ---------- trabajos: en móvil la captura se desliza sola ---------- */
  if (tactil && "IntersectionObserver" in w && !quieto) {
    var ioT = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle("auto", e.isIntersecting); });
    }, { threshold: .6 });
    $$(".trabajo").forEach(function (t) { ioT.observe(t); });
  }

  /* ---------- con movimiento reducido no se anima nada ---------- */
  if (!quieto) d.documentElement.classList.add("js");
  var alVer = function (el, fn, umbral) {
    if (!el) return;
    if (!("IntersectionObserver" in w)) { fn(true); return; }
    new IntersectionObserver(function (es) { fn(es[0].isIntersecting); }, { threshold: umbral || .3 }).observe(el);
  };

  /* ---------- portada: la frase del titular se escribe sola ---------- */
  (function () {
    var el = $("#rota"); if (!el || quieto) return;
    var frases = (el.getAttribute("data-frases") || "").split("|"), i = 0, txt = frases[0], borrando = true, visible = true, t;
    el.setAttribute("aria-live", "off");
    // el titular no cambia de alto mientras se escribe: se reserva el de la frase más larga
    var h1 = el.closest("h1");
    function reservar() {
      if (!h1) return; var antes = el.textContent, max = 0; h1.style.minHeight = "";
      frases.forEach(function (f) { el.textContent = f; max = Math.max(max, h1.offsetHeight); });
      el.textContent = antes; h1.style.minHeight = max + "px";
    }
    reservar(); w.addEventListener("resize", reservar);
    function paso() {
      if (!visible) { t = setTimeout(paso, 600); return; }
      if (borrando) {
        txt = txt.slice(0, -1); el.textContent = txt;
        if (!txt) { borrando = false; i = (i + 1) % frases.length; }
        t = setTimeout(paso, txt ? 28 : 260);
      } else {
        txt = frases[i].slice(0, txt.length + 1); el.textContent = txt;
        if (txt === frases[i]) { borrando = true; t = setTimeout(paso, 2600); } else t = setTimeout(paso, 55);
      }
    }
    alVer(el, function (v) { visible = v; }, 0);
    t = setTimeout(paso, 3000);
  })();

  /* ---------- portada: el recorrido de un cliente, paso a paso ---------- */
  (function () {
    var caja = $("#flujo"); if (!caja || quieto) return;
    var pasos = $$(".paso-f", caja), n = -1, visible = false, t = null;
    function marcar() {
      pasos.forEach(function (p, k) { p.classList.toggle("on", k === n); p.classList.toggle("hecho", k < n); });
    }
    function siguiente() {
      t = null; if (!visible) return;
      n = n + 1;
      if (n >= pasos.length) { n = -1; marcar(); t = setTimeout(siguiente, 700); return; }
      marcar();
      t = setTimeout(siguiente, n === pasos.length - 1 ? 3600 : 1700);
    }
    alVer(caja, function (v) { visible = v; if (v && !t) t = setTimeout(siguiente, 400); }, .35);
  })();

  /* ---------- frase que se va rellenando al bajar ---------- */
  (function () {
    var el = $("#frase-txt"); if (!el || quieto) return;
    var texto = el.textContent.trim(), corte = texto.indexOf("Esa parte");
    el.textContent = "";
    texto.split(/\s+/).forEach(function (p, k, todas) {
      var s = d.createElement("span"); s.className = "pal";
      if (corte >= 0 && todas.slice(0, k).join(" ").length + 1 >= corte) s.className += " n";
      s.textContent = p; el.appendChild(s); el.appendChild(d.createTextNode(" "));
    });
    var pals = $$(".pal", el), ultimo = -1, pend = false;
    function pintar() {
      pend = false;
      var r = el.getBoundingClientRect(), vh = w.innerHeight;
      var avance = (vh * .82 - r.top) / (r.height + vh * .3);
      var on = Math.round(Math.max(0, Math.min(1, avance)) * pals.length);
      if (on === ultimo) return; ultimo = on;
      pals.forEach(function (p, k) { p.classList.toggle("on", k < on); });
    }
    w.addEventListener("scroll", function () { if (!pend) { pend = true; requestAnimationFrame(pintar); } }, { passive: true });
    w.addEventListener("resize", pintar); pintar();
  })();

  /* ---------- cómo trabajamos: la línea avanza con el scroll ---------- */
  (function () {
    var ol = $("#pasos"); if (!ol) return;
    var pasos = $$(".paso", ol);
    if (quieto) { ol.style.setProperty("--avance", 1); pasos.forEach(function (p) { p.classList.add("activo"); }); return; }
    var pend = false;
    function pintar() {
      pend = false;
      var vh = w.innerHeight, r = ol.getBoundingClientRect(), linea = vh * .6;
      var av = Math.max(0, Math.min(1, (linea - r.top - 28) / Math.max(1, r.height - 56)));
      ol.style.setProperty("--avance", av.toFixed(3));
      pasos.forEach(function (p) { var n = p.querySelector(".paso-n").getBoundingClientRect(); p.classList.toggle("activo", n.top + n.height / 2 <= linea); });
    }
    w.addEventListener("scroll", function () { if (!pend) { pend = true; requestAnimationFrame(pintar); } }, { passive: true });
    w.addEventListener("resize", pintar); pintar();
  })();

  /* ---------- demo con pestañas (asistente, automatización, clientes) ---------- */
  (function () {
    var tabs = $$('.demo-tabs [role="tab"]'); if (!tabs.length) return;
    var auto = $("#auto"), tabla = $(".tabla-demo"), tAuto = [];
    function animarAuto() {
      tAuto.forEach(clearTimeout); tAuto = [];
      if (!auto || quieto) return;
      var lis = $$("li", auto); auto.classList.add("anima");
      lis.forEach(function (li) { li.classList.remove("on", "hecho"); });
      lis.forEach(function (li, k) {
        tAuto.push(setTimeout(function () { li.classList.add("on"); }, 300 + k * 900));
        tAuto.push(setTimeout(function () { li.classList.remove("on"); li.classList.add("hecho"); }, 900 + k * 900));
      });
    }
    function animarTabla() {
      if (!tabla || quieto) return;
      var filas = $$(".td-fila", tabla); tabla.classList.add("anima");
      filas.forEach(function (f) { f.classList.remove("ve"); });
      filas.forEach(function (f, k) { tAuto.push(setTimeout(function () { f.classList.add("ve"); }, 150 + k * 220)); });
    }
    function elegir(tab, foco) {
      tabs.forEach(function (t) {
        var si = t === tab; t.setAttribute("aria-selected", si); t.tabIndex = si ? 0 : -1;
        $("#" + t.getAttribute("aria-controls")).hidden = !si;
      });
      if (foco) tab.focus();
      tAuto.forEach(clearTimeout); tAuto = [];
      if (tab.id === "tab-1") animarAuto();
      if (tab.id === "tab-2") animarTabla();
    }
    tabs.forEach(function (t, k) {
      t.addEventListener("click", function () { elegir(t); });
      t.addEventListener("keydown", function (e) {
        var j = e.key === "ArrowRight" ? k + 1 : e.key === "ArrowLeft" ? k - 1 : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : null;
        if (j === null) return; e.preventDefault(); elegir(tabs[(j + tabs.length) % tabs.length], true);
      });
    });
  })();

  /* ---------- aparición de bloques al hacer scroll (de borroso a nítido) ---------- */
  (function () {
    var els = $$(".revela"); if (!els.length || quieto || !("IntersectionObserver" in w)) return;
    d.documentElement.classList.add("js");
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (el) { io.observe(el); });
  })();

  /* ---------- demo del asistente ---------- */
  var demo = $("#chat-demo");
  if (demo) {
    var guion = [["cli", "Hola, ¿hacéis reformas de baño?"], ["bot", "¡Hola! Sí, baños completos o solo cambiar la bañera por plato de ducha. ¿Quieres que pasemos a verlo sin compromiso?"], ["cli", "Sí, quiero quitar la bañera"], ["bot", "Perfecto. Déjame tu nombre y teléfono y te llamamos hoy para quedar."]];
    var cabDemo = demo.firstElementChild, corriendo = false;
    var esperar = function (ms) { return new Promise(function (r) { setTimeout(r, quieto ? 0 : ms); }); };
    var burbuja = function (quien, html) { var b = d.createElement("div"); b.className = "burb " + quien; b.innerHTML = html; demo.appendChild(b); requestAnimationFrame(function () { requestAnimationFrame(function () { b.classList.add("ve"); }); }); return b; };
    var correr = function () {
      if (corriendo) return; corriendo = true;
      $$(".burb", demo).forEach(function (b) { b.remove(); });
      var p = Promise.resolve();
      guion.forEach(function (m) {
        p = p.then(function () {
          if (m[0] === "bot") { var e = burbuja("bot", '<span class="escribe"><i></i><i></i><i></i></span>'); return esperar(1100).then(function () { e.textContent = m[1]; return esperar(1400); }); }
          burbuja("cli", ""); demo.lastChild.textContent = m[1]; return esperar(900);
        });
      });
      p.then(function () { return esperar(5000); }).then(function () { corriendo = false; if (visible) correr(); });
    };
    var visible = false;
    if ("IntersectionObserver" in w) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) correr(); }, { threshold: .4 }).observe(demo);
    } else { correr(); }
    void cabDemo;
  }

  /* ---------- chatbot (Make) ---------- */
  (function () {
    var URL = ("chatbot" in D) ? D.chatbot : "https://hook.eu1.make.com/q2jyemzfefyl8rh8bmk6ivt72bwd1ard";
    var btn = $("#chat-btn"), panel = $("#chat-panel"), log = $("#chat-log"), form = $("#chat-form"), input = $("#chat-input"), teaser = $("#chat-teaser");
    var HOLA = "¡Hola! Soy el asistente virtual de OBRAWEB. Si tienes alguna duda, pregúntame.", hist = [], ocupado = false;
    if (!URL) { [btn, panel, teaser].forEach(function (e) { e.parentNode.removeChild(e); }); return; }
    function msg(texto, quien) { var b = d.createElement("div"); b.className = "msg " + quien; b.textContent = texto; log.appendChild(b); log.scrollTop = log.scrollHeight; return b; }
    function abrir(o) {
      panel.hidden = !o; btn.setAttribute("aria-expanded", o); teaser.hidden = true;
      if (o) { if (!log.children.length) msg(HOLA, "bot"); input.focus(); }
    }
    btn.addEventListener("click", function () { abrir(panel.hidden); });
    $("#chat-close").addEventListener("click", function () { abrir(false); btn.focus(); });
    $("#chat-teaser-close").addEventListener("click", function (e) { e.stopPropagation(); teaser.hidden = true; try { sessionStorage.setItem("chatTeaser", "1"); } catch (x) {} });
    teaser.addEventListener("click", function () { abrir(true); });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) abrir(false); });
    var visto = false; try { visto = sessionStorage.getItem("chatTeaser") === "1"; } catch (x) {}
    if (!visto) setTimeout(function () { if (panel.hidden) { teaser.hidden = false; try { sessionStorage.setItem("chatTeaser", "1"); } catch (x) {} } }, 6000);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var m = input.value.trim(); if (!m || ocupado) return;
      ocupado = true; input.value = ""; msg(m, "user");
      var espera = msg("Escribiendo…", "bot"); espera.classList.add("esperando");
      var cuerpo = new URLSearchParams({ message: m, history: hist.slice(-10).join("\n") }).toString();
      fetch(URL, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: cuerpo })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
        .then(function (t) { t = (t || "").trim(); if (!t || t === "Accepted") throw new Error("vacío"); espera.remove(); msg(t, "bot"); hist.push("Cliente: " + m, "Asistente: " + t); })
        .catch(function () {
          espera.remove();
          var b = msg("Ahora mismo no puedo responder. Escríbenos por WhatsApp y te contestamos enseguida: ", "bot"), a = d.createElement("a");
          a.href = $("[data-wa]").href; a.target = "_blank"; a.rel = "noopener"; a.textContent = "abrir WhatsApp"; b.appendChild(a);
        })
        .then(function () { ocupado = false; input.focus(); });
    });
  })();

  /* ---------- formulario (Netlify Forms) ---------- */
  var f = $("#form-presupuesto"), ok = $("#form-gracias"), err = $("#form-error");
  if (f) f.addEventListener("submit", function (e) {
    e.preventDefault();
    var b = $("button[type=submit]", f); b.disabled = true; err.hidden = true;
    fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(new FormData(f)).toString() })
      .then(function (r) { if (!r.ok) throw new Error(r.status); f.hidden = true; ok.hidden = false; ok.focus(); })
      .catch(function () { f.submit(); });
  });
})();
