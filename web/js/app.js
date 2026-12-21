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
  $$("[data-tel]").forEach(function (a) { if (tel) a.href = "tel:" + tel; else a.parentNode.removeChild(a); });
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
      var q = d.createElement("blockquote"); q.textContent = "«" + o.texto + "»";
      var c = d.createElement("figcaption"); c.textContent = o.nombre + (o.negocio ? " · " + o.negocio : "");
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

  /* ---------- portada: gotas que caen y se apartan del ratón ---------- */
  (function () {
    var cv = $("#gotas"); if (!cv || !cv.getContext) return;
    var ctx = cv.getContext("2d"), hero = cv.parentNode, W = 0, H = 0, dpr = Math.min(w.devicePixelRatio || 1, 2);
    var gotas = [], raton = { x: -9999, y: -9999 }, activo = true, ondas = [];
    var COLORES = ["185,228,194", "79,170,120", "31,107,70"];
    function nueva(arriba) {
      var z = Math.random();                       // profundidad: las lejanas son pequeñas, lentas y tenues
      return { x: Math.random() * W, y: arriba ? -20 - Math.random() * H * .3 : Math.random() * H, z: z,
        r: 1.4 + z * 3.2, v: .25 + z * 1.1, vx: 0, a: .18 + z * .55, c: COLORES[(Math.random() * 3) | 0] };
    }
    function medir() {
      W = hero.offsetWidth; H = hero.offsetHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(110, W * H / 9000)); gotas = []; for (var i = 0; i < n; i++) gotas.push(nueva(false));
      if (quieto) pintar();
    }
    function pintar() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < gotas.length; i++) {
        var g = gotas[i];
        if (!quieto) {
          var dx = g.x - raton.x, dy = g.y - raton.y, d2 = dx * dx + dy * dy, R = 130;
          if (d2 < R * R) { var d = Math.sqrt(d2) || 1, f = (1 - d / R) * 2.2 * (.4 + g.z); g.vx += dx / d * f; g.y += dy / d * f * .6; }
          g.vx *= .92; g.x += g.vx; g.y += g.v;
          if (g.y > H + 20) { gotas[i] = nueva(true); continue; }
        }
        var largo = g.r * (2.2 + g.v * 1.4);
        ctx.fillStyle = "rgba(" + g.c + "," + g.a + ")";
        ctx.beginPath(); ctx.ellipse(g.x, g.y, g.r, largo, 0, 0, Math.PI * 2); ctx.fill();
      }
      for (var k = ondas.length - 1; k >= 0; k--) {
        var o = ondas[k]; o.r += 2.4; o.a -= .012;
        if (o.a <= 0) { ondas.splice(k, 1); continue; }
        ctx.strokeStyle = "rgba(185,228,194," + o.a + ")"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.stroke();
      }
    }
    function bucle() { if (activo) pintar(); requestAnimationFrame(bucle); }
    var ultima = 0;
    function mover(x, y) {
      var b = cv.getBoundingClientRect(); raton.x = x - b.left; raton.y = y - b.top;
      var ahora = Date.now(); if (ahora - ultima > 140) { ultima = ahora; ondas.push({ x: raton.x, y: raton.y, r: 4, a: .35 }); }
    }
    hero.addEventListener("pointermove", function (e) { mover(e.clientX, e.clientY); }, { passive: true });
    hero.addEventListener("pointerleave", function () { raton.x = raton.y = -9999; });
    w.addEventListener("resize", medir); medir();
    if (!quieto) {
      if ("IntersectionObserver" in w) new IntersectionObserver(function (es) { activo = es[0].isIntersecting; }).observe(hero);
      requestAnimationFrame(bucle);
    }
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
