/* =====================================================================
   MODE EDICIÓ · s'activa obrint la web amb ?editar al final de l'adreça
   Permet canviar tots els textos i imatges i publicar-los en línia.
   ===================================================================== */
import { esc } from './render.js';

const API = { login: '/api/login', content: '/api/contingut', img: '/api/imatge', hist: '/api/historial' };
const DRAFT = 'ip-esborrany';
const PWKEY = 'ip-clau';
const SCROLL = 'ip-scroll';

const SECTIONS = [
  ['portada', 'Portada'], ['autor', "L'autor"], ['index', 'Índex'], ['obra', 'Obra'],
  ['personatges', 'Personatges'], ['feixisme', 'Feixisme'], ['rojos', '«Rojos»'],
  ['temps', 'Eix temporal'], ['mapa', 'Eix espacial (mapa)'], ['video', 'Vídeo'],
  ['peu', 'Peu de pàgina'], ['menu', 'Menú de dalt'], ['meta', 'Dades de la pàgina (Google)'],
  ['interficie', 'Textos petits de la interfície']
];
const SECTION_OF_DOM = { portada: 'portada', autor: 'autor', index: 'index', obra: 'obra', personatges: 'personatges', feixisme: 'feixisme', rojos: 'rojos', temps: 'temps', mapa: 'mapa', video: 'video', peu: 'peu' };

const LABELS = {
  titol: 'Títol', subtitol: 'Subtítol', avantTitol: 'Text de dalt del títol', entradeta: "Entradeta (frase d'inici)",
  text: 'Text', nom: 'Nom', rol: 'Rol', resum: 'Resum curt', foto: 'Foto', imatge: 'Imatge', alt: 'Descripció de la imatge (per a persones cegues)',
  biografia: 'Biografia', cita: 'Cita', font: 'Autor o font', dades: 'Dades', xifra: 'Xifra o paraula gran', etiqueta: 'Etiqueta',
  numero: 'Número de secció', targetes: 'Targetes', seccio: 'Porta a la secció', llibre: 'Llibre 3D', portada: 'Coberta',
  contraportada: 'Contracoberta (opcional)', llom: 'Text del llom', pestanyes: 'Pestanyes', fitxa: 'Fitxa tècnica', camp: 'Camp', valor: 'Valor',
  protagonistes: 'El doctor Peset i L\'enterrador', fitxes: 'Fitxes', republicans: 'Republicans presos', franquistes: 'Personatges franquistes',
  arbre: 'Arbre genealògic', parella: 'Parella', fills: 'Fills', conclusio: 'Conclusió de la comparació', textFons: 'Text gegant del fons',
  blocs: 'Blocs de text', peuImatge: 'Peu de la imatge', peuFoto: 'Peu de foto', esdeveniments: 'Esdeveniments', data: 'Data',
  tipus: 'Tipus', planol: 'Plànol de la presó', punts: 'Punts del mapa', x: 'Posició horitzontal (%)', y: 'Posició vertical (%)',
  youtube: 'ID del vídeo de YouTube', fitxer: 'Fitxer de vídeo (ruta)', credits: 'Crèdits', autoria: 'Autoria (alumnat)', centre: 'Centre',
  curs: 'Curs', any: 'Any', nota: 'Nota', segell: 'Segell decoratiu', boto: 'Text del botó', avisScroll: 'Avís de lliscar',
  sinopsi: 'Sinopsi', ajuda: 'Text d\'ajuda', ajudaLlibre: 'Ajuda del llibre', botoObrir: 'Text del botó', textosArbre: 'Textos de l\'arbre i el comparador',
  llegenda: 'Llegenda', historia: 'Història', novela: 'Novel·la', anterior: 'Botó anterior', seguent: 'Botó següent', marca: 'Logotip',
  enllacos: 'Enllaços', titolPestanya: 'Títol de la pestanya del navegador', descripcio: 'Descripció', titolVideo: 'Títol del vídeo',
  tornarAmunt: 'Botó de tornar amunt', primer: 'Primer',
  apartats: 'Apartats extra (títol + text)', familia: 'Arbre genealògic de la família', grup: 'Grup', membres: 'Persones', relacio: 'Parentiu', info: 'Informació', fonts: 'Fonts (enllaços o noms)', autoria: 'Treball fet per'
};
const ITEM = {
  targetes: 'Targeta', esdeveniments: 'Esdeveniment', punts: 'Punt', blocs: 'Bloc', fills: 'Fill o filla', fitxes: 'Fitxa',
  dades: 'Dada', fitxa: 'Fila', pestanyes: 'Pestanya', enllacos: 'Enllaç', biografia: 'Paràgraf', text: 'Paràgraf',
  apartats: 'Apartat', familia: 'Grup de família', membres: 'Persona', fonts: 'Font'
};
const HIDDEN = new Set(['id', 'bandera']);

/* ---------------- utilitats ---------------- */
const clone = (o) => JSON.parse(JSON.stringify(o));
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const isImg = (v) => isObj(v) && 'src' in v && 'alt' in v;
const isNode = (v, key) => isObj(v) && ('fills' in v || key === 'arbre' || key === 'parella' || (key === 'item' && 'rol' in v && 'dades' in v));
const label = (k) => LABELS[k] || (k.charAt(0).toUpperCase() + k.slice(1));
const getAt = (o, path) => path.reduce((a, k) => (a == null ? a : a[k]), o);
const setAt = (o, path, v) => { const last = path[path.length - 1]; getAt(o, path.slice(0, -1))[last] = v; };
const newId = (p) => p + Math.random().toString(36).slice(2, 7);
const blank = (v) => {
  if (typeof v === 'string') return 'Pendent';
  if (typeof v === 'number') return 50;
  if (Array.isArray(v)) return v.length && typeof v[0] === 'string' ? ['Pendent'] : [];
  if (isImg(v)) return { src: '', alt: '' };
  if (isObj(v)) { const o = {}; Object.keys(v).forEach((k) => { o[k] = k === 'tipus' ? v[k] : blank(v[k]); }); return o; }
  return v;
};
const nodeTemplate = (prefix = 'p') => ({
  id: newId(prefix), nom: 'Nou personatge', rol: 'Pendent', foto: { src: '', alt: '' }, text: 'Pendent',
  dades: { Ideologia: 'Pendent', Ofici: 'Pendent', Destí: 'Pendent' }
});

const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* ple o bloquejat */ } },
  del: (k) => { try { localStorage.removeItem(k); } catch { /* res */ } },
  sget: (k) => { try { return sessionStorage.getItem(k); } catch { return null; } },
  sset: (k, v) => { try { sessionStorage.setItem(k, v); } catch { /* res */ } }
};

/* Reduïx la imatge abans de pujar-la (màxim 1800 px, JPEG) */
async function shrink(file) {
  if (file.type === 'image/gif' || file.size < 350 * 1024) return file;
  const bmp = await createImageBitmap(file).catch(() => null);
  if (!bmp) return file;
  const max = 1800, k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85));
  return blob || file;
}
const readAsDataURL = (blob) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob); });

/* ===================================================================== */
export function initEditor({ content, defaults, source, online }) {
  let state = clone(content);
  let password = store.sget(PWKEY) || '';
  let canSave = online;
  let dirty = source === 'draft';
  let pickPoint = null; // ruta del punt del mapa que s'està col·locant

  document.documentElement.classList.add('is-editing');
  const css = document.createElement('link');
  css.rel = 'stylesheet'; css.href = new URL('../css/editor.css', import.meta.url).href;
  document.head.appendChild(css);

  /* ---------- estructura ---------- */
  const ui = document.createElement('div');
  ui.className = 'ed';
  ui.innerHTML = `
    <div class="ed-bar" role="toolbar" aria-label="Mode edició">
      <span class="ed-bar__badge">Mode edició</span>
      <span class="ed-bar__status" aria-live="polite"></span>
      <button class="ed-btn" data-a="open">✎ Editar</button>
      <button class="ed-btn" data-a="preview">👁 Veure<span class="ed-long">&nbsp;canvis</span></button>
      <button class="ed-btn ed-btn--main" data-a="publish">☁ Publicar</button>
      <button class="ed-btn ed-btn--icon" data-a="more" aria-label="Més opcions" aria-expanded="false">⋯</button>
      <div class="ed-menu" hidden>
        <button data-a="versions">🕘 Versions anteriors</button>
        <button data-a="export">⬇ Descarregar content.js</button>
        <button data-a="discard">↺ Descartar l'esborrany</button>
        <button data-a="exit">✕ Eixir del mode edició</button>
      </div>
    </div>
    <aside class="ed-drawer" aria-label="Editor de contingut" hidden>
      <header class="ed-drawer__head">
        <strong>Editor de contingut</strong>
        <button class="ed-btn ed-btn--icon" data-a="close" aria-label="Tancar l'editor">✕</button>
      </header>
      <p class="ed-drawer__tip">Escriu directament als requadres. Els canvis es guarden sols com a esborrany; prem <b>Veure canvis</b> per a vore'ls a la web i <b>Publicar</b> perquè els veja tothom.</p>
      <div class="ed-drawer__body"></div>
    </aside>
    <div class="ed-toast" role="status" aria-live="polite" hidden></div>
    <div class="ed-pick" hidden>Toca el plànol on vols posar el punt · <button data-a="cancelpick">Cancel·lar</button></div>`;
  document.body.appendChild(ui);
  const $ = (s) => ui.querySelector(s);
  const drawer = $('.ed-drawer'), body = $('.ed-drawer__body'), statusEl = $('.ed-bar__status'), toast = $('.ed-toast'), menu = $('.ed-menu');

  const say = (msg, ms = 2600) => { toast.textContent = msg; toast.hidden = false; clearTimeout(say.t); say.t = setTimeout(() => (toast.hidden = true), ms); };
  const refreshStatus = () => {
    statusEl.textContent = !canSave ? 'Sense connexió amb Netlify: només es pot descarregar' : dirty ? 'Hi ha canvis sense publicar' : 'Tot publicat';
    ui.classList.toggle('is-dirty', dirty);
  };
  const saveDraft = () => { store.set(DRAFT, JSON.stringify(state)); dirty = true; refreshStatus(); };

  /* ---------- formulari ---------- */
  function field(path, key, value, parent) {
    const id = 'ed-' + path.join('-').replace(/[^\w-]/g, '_');
    const lab = typeof key === 'number' ? `${ITEM[path[path.length - 2]] || 'Element'} ${key + 1}` : label(key);

    if (key === 'tipus') {
      return `<label class="ed-f" for="${id}"><span>${lab}</span><select id="${id}" data-path='${JSON.stringify(path)}'>
        <option value="historia" ${value === 'historia' ? 'selected' : ''}>Història (fets reals, groc)</option>
        <option value="novela" ${value === 'novela' ? 'selected' : ''}>Novel·la (fets de la novel·la, blau)</option></select></label>`;
    }
    if (key === 'seccio') {
      const opts = (state.menu?.enllacos || []).map((l) => `<option value="${esc(l.id)}" ${value === l.id ? 'selected' : ''}>${esc(l.text)}</option>`).join('');
      return `<label class="ed-f" for="${id}"><span>${lab}</span><select id="${id}" data-path='${JSON.stringify(path)}'>${opts}</select></label>`;
    }
    if (typeof value === 'number' || key === 'x' || key === 'y') {
      return `<label class="ed-f ed-f--range" for="${id}"><span>${lab}</span>
        <input type="range" min="0" max="100" step="0.5" id="${id}" value="${Number(value) || 0}" data-path='${JSON.stringify(path)}' data-num>
        <output>${Number(value) || 0}%</output></label>`;
    }
    if (path[0] === 'video' && key === 'portada') return imageField(path, { src: value }, true);
    return `<label class="ed-f" for="${id}"><span>${lab}</span>
      <textarea id="${id}" rows="1" data-path='${JSON.stringify(path)}'>${esc(value)}</textarea></label>`;
  }

  function imageField(path, img, isString = false) {
    const src = img?.src || '';
    return `<div class="ed-img" data-img='${JSON.stringify(path)}' ${isString ? 'data-string' : ''}>
      <div class="ed-img__thumb">${src ? `<img src="${esc(src)}" alt="">` : '<span>Sense imatge</span>'}</div>
      <div class="ed-img__actions">
        <label class="ed-btn ed-btn--small">📷 ${src ? 'Canviar' : 'Pujar'} imatge<input type="file" accept="image/*" hidden></label>
        ${src ? '<button class="ed-btn ed-btn--small ed-btn--ghost" data-a="rmimg">Llevar</button>' : ''}
      </div>
      ${isString ? '' : `<label class="ed-f"><span>${label('alt')}</span><textarea rows="1" data-path='${JSON.stringify([...path, 'alt'])}'>${esc(img?.alt || '')}</textarea></label>`}
    </div>`;
  }

  function arrayBlock(path, key, arr) {
    const strings = arr.every((x) => typeof x === 'string');
    const items = arr.map((v, i) => {
      const p = [...path, i];
      const head = `<div class="ed-item__tools">
          <span class="ed-item__n">${ITEM[key] || 'Element'} ${i + 1}</span>
          <button class="ed-mini" data-a="up" data-path='${JSON.stringify(p)}' aria-label="Pujar" ${i === 0 ? 'disabled' : ''}>↑</button>
          <button class="ed-mini" data-a="down" data-path='${JSON.stringify(p)}' aria-label="Baixar" ${i === arr.length - 1 ? 'disabled' : ''}>↓</button>
          <button class="ed-mini ed-mini--del" data-a="del" data-path='${JSON.stringify(p)}' aria-label="Esborrar">🗑</button>
        </div>`;
      if (strings) return `<div class="ed-item ed-item--str">${head}<textarea rows="2" aria-label="${ITEM[key] || 'Text'} ${i + 1}" data-path='${JSON.stringify(p)}'>${esc(v)}</textarea></div>`;
      return `<div class="ed-item">${head}${render(v, p, key === 'fills' ? 'item' : key)}${path[0] === 'mapa' && key === 'punts' ? `<button class="ed-btn ed-btn--small" data-a="pick" data-path='${JSON.stringify(p)}'>📍 Col·locar-lo tocant el plànol</button>` : ''}</div>`;
    }).join('');
    return `<fieldset class="ed-group ed-group--list"><legend>${label(key)}</legend>${items}
      <button class="ed-btn ed-btn--small ed-btn--add" data-a="add" data-path='${JSON.stringify(path)}'>＋ Afegir ${(ITEM[key] || 'element').toLowerCase()}</button></fieldset>`;
  }

  function mapBlock(path, obj) {
    const rows = Object.entries(obj).map(([k, v], i) => `<div class="ed-kv">
      <input aria-label="Nom del camp" value="${esc(k)}" data-rename='${JSON.stringify(path)}' data-old="${esc(k)}">
      <textarea rows="1" aria-label="${esc(k)}" data-path='${JSON.stringify([...path, k])}'>${esc(v)}</textarea>
      <button class="ed-mini ed-mini--del" data-a="delkey" data-path='${JSON.stringify([...path, k])}' aria-label="Esborrar ${esc(k)}">🗑</button></div>`).join('');
    return `<fieldset class="ed-group"><legend>Dades per a comparar</legend>
      <p class="ed-hint">Useu els mateixos noms de camp a tots els personatges perquè es puguen comparar.</p>${rows}
      <button class="ed-btn ed-btn--small ed-btn--add" data-a="addkey" data-path='${JSON.stringify(path)}'>＋ Afegir dada</button></fieldset>`;
  }

  function render(obj, path, ctxKey) {
    const node = isNode(obj, ctxKey);
    let html = '';
    Object.entries(obj).forEach(([k, v]) => {
      if (HIDDEN.has(k)) return;
      const p = [...path, k];
      if (v === null) {
        if (k === 'parella') html += `<button class="ed-btn ed-btn--small ed-btn--add" data-a="addparella" data-path='${JSON.stringify(path)}'>＋ Afegir parella</button>`;
        return;
      }
      if (isImg(v)) { html += `<fieldset class="ed-group"><legend>${label(k)}</legend>${imageField(p, v)}</fieldset>`; return; }
      if (node && k === 'dades' && isObj(v)) { html += mapBlock(p, v); return; }
      if (Array.isArray(v)) { html += arrayBlock(p, k, v); return; }
      if (isObj(v)) {
        const extra = k === 'parella' ? `<button class="ed-btn ed-btn--small ed-btn--ghost" data-a="rmparella" data-path='${JSON.stringify(p)}'>Llevar parella</button>` : '';
        html += `<fieldset class="ed-group"><legend>${label(k)}</legend>${render(v, p, k)}${extra}</fieldset>`;
        return;
      }
      html += field(p, k, v, obj);
    });
    if (node && !('fills' in obj)) html += `<button class="ed-btn ed-btn--small ed-btn--add" data-a="addfills" data-path='${JSON.stringify(path)}'>＋ Afegir fill o filla</button>`;
    if (node && !('parella' in obj) && ctxKey !== 'parella') html += `<button class="ed-btn ed-btn--small ed-btn--add" data-a="addparella" data-path='${JSON.stringify(path)}'>＋ Afegir parella</button>`;
    return html;
  }

  const openSet = new Set();
  function build() {
    body.querySelectorAll('details[open]').forEach((d) => openSet.add(d.dataset.sec));
    body.querySelectorAll('details:not([open])').forEach((d) => openSet.delete(d.dataset.sec));
    const scroll = body.scrollTop;
    body.innerHTML = SECTIONS.filter(([k]) => state[k]).map(([k, t]) => `
      <details class="ed-sec" data-sec="${k}" ${openSet.has(k) ? 'open' : ''}>
        <summary>${esc(t)}</summary>
        <div class="ed-sec__body">${render(state[k], [k], k)}</div>
      </details>`).join('');
    autosize();
    body.scrollTop = scroll;
  }
  const autosize = (root = body) => root.querySelectorAll('textarea').forEach((t) => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; });

  /* ---------- canvis ---------- */
  body.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset.path) {
      const path = JSON.parse(t.dataset.path);
      const v = t.dataset.num !== undefined ? Number(t.value) : t.value;
      setAt(state, path, v);
      if (t.dataset.num !== undefined) t.nextElementSibling.textContent = v + '%';
      if (t.tagName === 'TEXTAREA') { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; }
      saveDraft();
    }
  });
  body.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.path && t.tagName === 'SELECT') { setAt(state, JSON.parse(t.dataset.path), t.value); saveDraft(); }
    if (t.dataset.rename) {
      const path = JSON.parse(t.dataset.rename), obj = getAt(state, path), old = t.dataset.old, nu = t.value.trim();
      if (!nu || nu === old || nu in obj) { t.value = old; return; }
      const rebuilt = {}; Object.keys(obj).forEach((k) => { rebuilt[k === old ? nu : k] = obj[k]; });
      setAt(state, path, rebuilt); saveDraft(); build();
    }
    if (t.type === 'file' && t.files[0]) upload(t.files[0], t.closest('.ed-img'));
  });

  body.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]');
    if (!b || !b.dataset.path && !['rmimg'].includes(b.dataset.a)) return;
    const a = b.dataset.a;
    if (a === 'rmimg') {
      const box = b.closest('.ed-img'); const path = JSON.parse(box.dataset.img);
      if (box.hasAttribute('data-string')) setAt(state, path, ''); else getAt(state, path).src = '';
      saveDraft(); build(); return;
    }
    const path = JSON.parse(b.dataset.path);
    if (a === 'pick') { startPick(path); return; }
    if (a === 'add') {
      const arr = getAt(state, path), key = path[path.length - 1];
      let item;
      if (key === 'fills') item = nodeTemplate(String(path[1] || 'p').slice(0, 3));
      else if (arr.length) item = blank(arr[arr.length - 1]);
      else item = 'Pendent';
      if (isObj(item) && 'id' in item && key !== 'fills') item.id = newId('n');
      if (key === 'punts') { item.x = 50; item.y = 50; }
      arr.push(item);
    } else if (a === 'del') {
      if (!confirm('Segur que vols esborrar aquest element?')) return;
      getAt(state, path.slice(0, -1)).splice(path[path.length - 1], 1);
    } else if (a === 'up' || a === 'down') {
      const arr = getAt(state, path.slice(0, -1)), i = path[path.length - 1], j = a === 'up' ? i - 1 : i + 1;
      [arr[i], arr[j]] = [arr[j], arr[i]];
    } else if (a === 'addkey') {
      const name = prompt('Nom de la nova dada (p. ex. «Edat»):');
      if (!name) return;
      getAt(state, path)[name.trim()] = 'Pendent';
    } else if (a === 'delkey') {
      delete getAt(state, path.slice(0, -1))[path[path.length - 1]];
    } else if (a === 'addparella') {
      getAt(state, path).parella = nodeTemplate('pa');
    } else if (a === 'rmparella') {
      if (!confirm('Llevar la parella d\'aquest personatge?')) return;
      delete getAt(state, path.slice(0, -1)).parella;
    } else if (a === 'addfills') {
      getAt(state, path).fills = [nodeTemplate('f')];
    } else return;
    saveDraft(); build();
  });

  async function upload(file, box) {
    const path = JSON.parse(box.dataset.img);
    const isString = box.hasAttribute('data-string');
    box.classList.add('is-busy');
    try {
      const blob = await shrink(file);
      let url;
      if (canSave) {
        const r = await fetch(API.img, { method: 'POST', headers: { 'x-edit-password': password, 'content-type': blob.type || file.type }, body: blob });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || 'Error en pujar la imatge');
        url = j.url;
      } else {
        url = await readAsDataURL(blob); // sense servidor: s'inclou dins de l'esborrany
      }
      if (isString) setAt(state, path, url); else getAt(state, path).src = url;
      saveDraft(); build(); say('Imatge pujada ✔');
    } catch (err) {
      say('⚠ ' + err.message, 4000);
    } finally { box.classList.remove('is-busy'); }
  }

  /* ---------- punts del mapa tocant el plànol ---------- */
  function startPick(path) {
    pickPoint = path;
    drawer.hidden = true; ui.classList.remove('is-drawer');
    $('.ed-pick').hidden = false;
    document.getElementById('mapa')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    document.getElementById('mapStage')?.classList.add('is-flat');
  }
  const endPick = () => { pickPoint = null; $('.ed-pick').hidden = true; };
  document.addEventListener('click', (e) => {
    if (!pickPoint) return;
    const plane = e.target.closest('.map__plane');
    if (!plane) return;
    e.preventDefault(); e.stopPropagation();
    const r = plane.getBoundingClientRect();
    const x = Math.round(((e.clientX - r.left) / r.width) * 1000) / 10, y = Math.round(((e.clientY - r.top) / r.height) * 1000) / 10;
    const pt = getAt(state, pickPoint); pt.x = x; pt.y = y;
    const i = pickPoint[pickPoint.length - 1];
    const pin = plane.querySelector(`.pin[data-pin="${i}"]`);
    if (pin) { pin.style.setProperty('--x', x + '%'); pin.style.setProperty('--y', y + '%'); }
    saveDraft(); endPick(); say(`Punt ${i + 1} col·locat (${x}%, ${y}%)`);
    build(); openDrawer('mapa');
  }, true);

  /* ---------- barra ---------- */
  function openDrawer(sec) {
    drawer.hidden = false; ui.classList.add('is-drawer');
    if (sec) {
      openSet.add(sec); build();
      const d = body.querySelector(`details[data-sec="${sec}"]`);
      if (d) { d.open = true; d.scrollIntoView({ block: 'start' }); }
    } else build();
    drawer.querySelector('[data-a="close"]').focus();
  }

  async function publish() {
    if (!canSave) { say('⚠ No hi ha connexió amb Netlify. Usa «Descarregar content.js».', 4000); return; }
    const b = $('[data-a="publish"]'); b.disabled = true; b.textContent = 'Publicant…';
    try {
      const r = await fetch(API.content, { method: 'PUT', headers: { 'x-edit-password': password, 'content-type': 'application/json' }, body: JSON.stringify(state) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'No s\'ha pogut publicar');
      store.del(DRAFT); dirty = false; refreshStatus();
      say('✔ Publicat! Ja ho pot vore tothom.');
      store.sset(SCROLL, String(window.scrollY));
      setTimeout(() => location.reload(), 900);
    } catch (err) { say('⚠ ' + err.message, 4500); }
    finally { b.disabled = false; b.textContent = '☁ Publicar'; }
  }

  async function versions() {
    if (!canSave) return say('⚠ Només funciona amb la web connectada a Netlify.');
    const r = await fetch(API.hist, { headers: { 'x-edit-password': password } });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return say('⚠ ' + (j.error || 'Error'));
    if (!j.versions.length) return say('Encara no hi ha versions anteriors.');
    drawer.hidden = false; ui.classList.add('is-drawer');
    body.innerHTML = `<div class="ed-versions"><h3>Versions anteriors</h3><p class="ed-hint">Cada vegada que publiqueu es guarda una còpia de la versió anterior.</p>
      ${j.versions.map((v) => `<div class="ed-kv"><span>${new Date(v.replace('historial/', '')).toLocaleString('ca-ES')}</span><button class="ed-btn ed-btn--small" data-restore="${esc(v)}">Restaurar</button></div>`).join('')}
      <button class="ed-btn ed-btn--small ed-btn--ghost" data-back>← Tornar a l'editor</button></div>`;
  }
  body.addEventListener('click', async (e) => {
    const rb = e.target.closest('[data-restore]');
    if (e.target.closest('[data-back]')) { build(); return; }
    if (!rb) return;
    if (!confirm('Restaurar aquesta versió? La versió actual també es guardarà a l\'historial.')) return;
    const r = await fetch(API.hist + '?v=' + encodeURIComponent(rb.dataset.restore), { method: 'POST', headers: { 'x-edit-password': password } });
    if (r.ok) { store.del(DRAFT); say('✔ Versió restaurada'); setTimeout(() => location.reload(), 800); } else say('⚠ No s\'ha pogut restaurar');
  });

  function exportJs() {
    const js = `/* Contingut exportat des del mode edició — ${new Date().toLocaleString('ca-ES')} */\nwindow.CONTENT = ${JSON.stringify(state, null, 2)};\n`;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([js], { type: 'text/javascript' }));
    a.download = 'content.js'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  ui.querySelector('.ed-bar').addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const a = b.dataset.a;
    if (a !== 'more') { menu.hidden = true; $('[data-a="more"]').setAttribute('aria-expanded', 'false'); }
    if (a === 'open') openDrawer();
    if (a === 'preview') { store.set(DRAFT, JSON.stringify(state)); store.sset(SCROLL, String(window.scrollY)); location.reload(); }
    if (a === 'publish') publish();
    if (a === 'more') { menu.hidden = !menu.hidden; b.setAttribute('aria-expanded', String(!menu.hidden)); }
    if (a === 'versions') versions();
    if (a === 'export') exportJs();
    if (a === 'discard') {
      if (!confirm('Descartar tots els canvis no publicats?')) return;
      store.del(DRAFT); location.reload();
    }
    if (a === 'exit') { const u = new URL(location.href); u.searchParams.delete('editar'); location.href = u.href; }
  });
  $('[data-a="close"]').addEventListener('click', () => { drawer.hidden = true; ui.classList.remove('is-drawer'); });
  $('[data-a="cancelpick"]').addEventListener('click', endPick);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !drawer.hidden && !document.querySelector('dialog[open]')) { drawer.hidden = true; ui.classList.remove('is-drawer'); } });

  /* Botó «Editar» a cada secció */
  Object.entries(SECTION_OF_DOM).forEach(([domId, sec]) => {
    const el = document.getElementById(domId);
    if (!el) return;
    const b = document.createElement('button');
    b.className = 'ed-secbtn'; b.type = 'button';
    b.textContent = '✎ Editar aquesta secció';
    b.addEventListener('click', () => openDrawer(sec));
    el.appendChild(b);
  });

  /* ---------- accés amb contrasenya ---------- */
  function login() {
    const box = document.createElement('div');
    box.className = 'ed-login';
    box.innerHTML = `<form class="ed-login__card">
      <h2>Mode edició</h2>
      <p>Escriu la contrasenya per a poder editar i publicar la web.</p>
      <label class="ed-f"><span>Contrasenya</span><input type="password" autocomplete="current-password" required></label>
      <p class="ed-login__err" role="alert"></p>
      <button class="ed-btn ed-btn--main" type="submit">Entrar</button>
      <button class="ed-btn ed-btn--ghost" type="button" data-cancel>Només vore la web</button>
    </form>`;
    document.body.appendChild(box);
    const input = box.querySelector('input'), err = box.querySelector('.ed-login__err');
    input.focus();
    box.querySelector('[data-cancel]').addEventListener('click', () => { const u = new URL(location.href); u.searchParams.delete('editar'); location.href = u.href; });
    box.querySelector('form').addEventListener('submit', async (e) => {
      e.preventDefault();
      err.textContent = 'Comprovant…';
      try {
        const r = await fetch(API.login, { method: 'POST', headers: { 'x-edit-password': input.value } });
        if (r.status === 404 || !(r.headers.get('content-type') || '').includes('json')) throw new Error('nobackend');
        if (!r.ok) { err.textContent = 'Contrasenya incorrecta.'; input.select(); return; }
        password = input.value; store.sset(PWKEY, password); canSave = true;
        box.remove(); ready();
      } catch {
        canSave = false;
        err.innerHTML = 'No es pot guardar en línia: la web no està connectada a GitHub a Netlify (o l\'has oberta com a fitxer).<br>Pots editar igualment i, al final, <b>Descarregar content.js</b>.';
        const go = document.createElement('button');
        go.className = 'ed-btn'; go.type = 'button'; go.textContent = 'Editar sense guardar en línia';
        go.addEventListener('click', () => { box.remove(); ready(); });
        err.after(go);
      }
    });
  }

  function ready() {
    refreshStatus();
    const sy = store.sget(SCROLL);
    if (sy) { sessionStorage.removeItem(SCROLL); setTimeout(() => window.scrollTo(0, Number(sy)), 60); }
    if (source === 'draft') say('Estàs veient l\'esborrany (encara no publicat).', 3500);
  }

  if (password && online) {
    fetch(API.login, { method: 'POST', headers: { 'x-edit-password': password } })
      .then((r) => (r.ok ? ready() : (store.sset(PWKEY, ''), (password = ''), login())))
      .catch(login);
  } else login();
}
