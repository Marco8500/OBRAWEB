/* Acompañante — puente con la página privada de Claude (claude.ai).
   Solo actúa cuando la app se abre como página de Claude: entonces
   - guarda los datos en tu espacio privado (nadie más los lee, ni el dueño de la página),
   - la IA del acompañante es Claude con tu propia cuenta (sin servidor ni claves),
   - las descargas (.ics y copia) pasan por el permiso de la plataforma.
   Fuera de Claude (Netlify, archivo local) no hace nada y la app usa localStorage y el Worker. */
(function () {
  "use strict";

  const hay = !!(window.claude && typeof window.claude.use === "function");
  const usar = (n) => hay ? window.claude.use(n).catch(() => null) : Promise.resolve(null);
  const conTiempo = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error("tiempo")), ms))]);

  /* ---------- IA (sample) ---------- */
  let sampleP = null;
  const sample = () => (sampleP = sampleP || usar("sample"));

  function construir(modo, mensajes, contexto) {
    const R = window.REGLAS_IA;
    const m = R.MODOS[modo] || R.MODOS.chat;
    const cabecera = `${R.REGLAS}\n\nContexto de su camino (datos de la app, no los repitas de memoria):\n${contexto}\n\nTarea: ${m.instruccion}\nResponde solo con el texto para él, sin preámbulos.`;
    const lista = mensajes.slice();
    while (lista.length && lista[0].role !== "user") lista.shift();
    if (!lista.length) return cabecera;
    if (lista.length === 1) return `${cabecera}\n\nSu mensaje:\n${lista[0].content}`;
    return lista.map((x, i) => i === 0 ? { role: "user", content: `${cabecera}\n\nSu primer mensaje:\n${x.content}` } : x);
  }

  async function pedir(modo, mensajes, contexto) {
    const s = await sample();
    if (!s) throw Object.assign(new Error("sin IA"), { code: "not_granted" });
    const r = await s(construir(modo, mensajes, contexto), { modelTier: modo === "revision" ? "complex" : "default", cache: false });
    const t = (r && r.text || "").trim();
    if (!t) throw new Error("Respuesta vacía");
    return t;
  }

  /* ---------- Guardado privado (db) ---------- */
  const nube = { lista: false, base: null, db: null, enviado: {}, cola: Promise.resolve(), t: null };

  const doc = (ruta) => nube.db.doc(ruta);
  const rutaEstado = () => `${nube.base}/estado`;
  const rutaLista = (n) => `${nube.base}/lists/${n}`;

  function trocear(D) {
    const resto = Object.assign({}, D, { sesiones: undefined, revisiones: undefined });
    delete resto.sesiones; delete resto.revisiones;
    const piezas = { [rutaEstado()]: JSON.stringify(resto) };
    D.sesiones.forEach((s) => { piezas[`${rutaLista("sesiones")}/${s.id}`] = JSON.stringify(s); });
    D.revisiones.forEach((r) => { piezas[`${rutaLista("revisiones")}/${r.id}`] = JSON.stringify(r); });
    return piezas;
  }

  async function leerLista(n) {
    const snap = await conTiempo(nube.db.collection(rutaLista(n)).get(), 10000);
    return snap.docs.map((d) => { const x = d.data(); nube.enviado[`${rutaLista(n)}/${d.id}`] = x.d; return JSON.parse(x.d); });
  }

  /* Conecta y devuelve los datos guardados en la nube (o null si no hay o no se puede). */
  async function conectar() {
    if (!hay) return null;
    const [db, user] = await Promise.all([usar("db"), usar("user")]);
    if (!db || !user) return null;
    const uid = await user.id();
    if (!uid) return null;
    nube.db = db;
    nube.base = `data/users/${uid}`;
    const snap = await conTiempo(doc(rutaEstado()).get(), 10000);
    if (!snap.exists) {
      // Solo damos la nube por vacía si la respuesta no viene de caché
      if (snap.metadata && snap.metadata.fromCache) return null;
      nube.lista = true;
      return { vacia: true };
    }
    const x = snap.data();
    nube.enviado[rutaEstado()] = x.d;
    const estado = JSON.parse(x.d);
    estado.sesiones = await leerLista("sesiones");
    estado.revisiones = await leerLista("revisiones");
    nube.lista = true;
    return { datos: estado };
  }

  /* Sube solo lo que ha cambiado, un documento detrás de otro. */
  function subir(D) {
    if (!nube.lista) return;
    clearTimeout(nube.t);
    nube.t = setTimeout(() => {
      const piezas = trocear(D);
      nube.cola = nube.cola.then(async () => {
        for (const [ruta, texto] of Object.entries(piezas)) {
          if (nube.enviado[ruta] === texto) continue;
          try { await doc(ruta).set({ d: texto, actualizado: new Date().toISOString() }); nube.enviado[ruta] = texto; }
          catch (e) { console.error("nube", e); }
        }
        for (const ruta of Object.keys(nube.enviado)) {
          if (ruta in piezas) continue;
          try { await doc(ruta).delete(); delete nube.enviado[ruta]; }
          catch (e) { console.error("nube", e); }
        }
      });
    }, 1200);
  }

  /* ---------- Descargas ---------- */
  async function descargar(texto, nombre) {
    const d = await usar("downloads");
    if (!d) return false;
    await d.save({ filename: nombre, data: texto });
    return true;
  }

  window.PUENTE = {
    enClaude: hay,
    iaDisponible: async () => !!(await sample()),
    pedir,
    conectar,
    subir,
    nubeLista: () => nube.lista,
    descargar
  };
})();
