import { renderAll, setContent } from './render.js';
import { initNav, initProgress, initTabs, initModal, initTimeline, initMap, initVideo, initBook, initTilt } from './ui.js';
import { initTrees } from './tree.js';

const root = document.documentElement;
const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const reduced = mqReduced.matches;
const touch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
const mobile = window.innerWidth < 760 || touch;
const lowPower = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
if (reduced) root.classList.add('reduced');
if (touch) root.classList.add('touch');

/* ---------------- Animacions GSAP ---------------- */
// Quan s'obri o es tanque un «Llegir més», recalcular les posicions de ScrollTrigger
document.addEventListener('toggle', (e) => {
  if (e.target.classList && e.target.classList.contains('pblock__more') && window.ScrollTrigger) window.ScrollTrigger.refresh();
}, true);

function animate() {
  const gsap = window.gsap;
  const ST = window.ScrollTrigger;
  document.body.classList.remove('is-loading');
  if (!gsap || !ST || reduced) { document.body.classList.add('is-static'); return; }
  gsap.registerPlugin(ST);

  // Títol lletra a lletra
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.from('.hero__kicker', { y: 20, opacity: 0, duration: 0.9 }, 0.15)
    .from('.hero__title .char', { yPercent: 115, rotateX: -95, opacity: 0, duration: 1.3, stagger: 0.055, transformOrigin: '50% 100% -30px' }, 0.3)
    .from('.hero__sub', { y: 24, opacity: 0, duration: 1 }, '-=0.8')
    .from('.hero__cta', { y: 24, opacity: 0, scale: 0.94, duration: 1 }, '-=0.75')
    .from('.hero__scroll', { opacity: 0, duration: 1 }, '-=0.5');

  // El contingut de la portada s'esvaeix i s'allunya en baixar
  gsap.to('.hero__content', {
    yPercent: -18, opacity: 0, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
  });

  // Seccions que entren amb rotació 3D: la capçalera bascula des del fons
  gsap.utils.toArray('.shead').forEach((el) => {
    const parts = [el.querySelector('.shead__meta'), el.querySelector('.shead__title'), ...el.querySelectorAll('.shead__sub, .shead__lead')].filter(Boolean);
    gsap.from(parts, {
      rotationX: -78, y: 70, opacity: 0, transformPerspective: 1200, transformOrigin: '50% 100% -40px',
      duration: 1.3, stagger: 0.12, ease: 'expo.out', clearProps: 'transform,opacity',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    });
  });
  // Línia perforada de separació que es dibuixa
  gsap.utils.toArray('.section').forEach((sec) => {
    gsap.fromTo(sec, { '--sep': 0 }, { '--sep': 1, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: sec, start: 'top 92%', once: true } });
  });

  // Elements que apareixen en cascada
  gsap.set('[data-reveal]', { opacity: 0, y: 44, rotationX: 10, transformPerspective: 900 });
  ST.batch('[data-reveal]', {
    start: 'top 90%',
    once: true,
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, rotationX: 0, duration: 1, stagger: { amount: Math.min(0.5, els.length * 0.09) }, ease: 'power3.out', clearProps: 'transform,opacity' })
  });

  // Text gegant de fons amb paral·laxi (Feixisme i «Rojos»)
  gsap.utils.toArray('.section--poster').forEach((sec) => {
    const [a, b] = sec.querySelectorAll('.bigtext span');
    const st = { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: 0.6 };
    gsap.fromTo(a, { xPercent: 8 }, { xPercent: -38, ease: 'none', scrollTrigger: st });
    if (b) gsap.fromTo(b, { xPercent: -44 }, { xPercent: 4, ease: 'none', scrollTrigger: { ...st } });
  });

  // Números de capçalera que llisquen
  gsap.utils.toArray('.shead__num').forEach((n) => {
    gsap.fromTo(n, { yPercent: 30 }, { yPercent: -30, ease: 'none', scrollTrigger: { trigger: n, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // Nodes dels arbres
  gsap.utils.toArray('.tree').forEach((t) => {
    gsap.from(t.querySelectorAll('.node'), {
      scale: 0.6, opacity: 0, duration: 0.7, stagger: 0.08, ease: 'back.out(1.7)', clearProps: 'transform,opacity',
      scrollTrigger: { trigger: t, start: 'top 85%', once: true }
    });
  });

  // Targetes de la cronologia
  gsap.from('.tl__item', {
    x: 80, opacity: 0, rotateY: -25, duration: 1, stagger: 0.08, ease: 'power3.out', clearProps: 'transform,opacity',
    scrollTrigger: { trigger: '.tl__track', start: 'top 85%', once: true }
  });

  // Pins del mapa
  gsap.from('.pin', {
    scale: 0, duration: 0.6, stagger: 0.08, ease: 'back.out(2.2)', clearProps: 'transform',
    scrollTrigger: { trigger: '.map', start: 'top 75%', once: true }
  });

  // Quan carreguen fonts/imatges, recalcular posicions
  window.addEventListener('load', () => ST.refresh());
  if (document.fonts) document.fonts.ready.then(() => ST.refresh());
}


/* ---------------- Escenes 3D (càrrega diferida) ---------------- */
function webglOK() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
}

const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 120));
if (webglOK()) {
  idle(() => {
    import('./floaters3d.js')
      .then(({ initFloaters }) => initFloaters(document.getElementById('floaters'), { mobile, reduced, lowPower }))
      .catch(() => {});
  });
} else {
  root.classList.add('no-webgl');
}

/* ---------------- Contingut: en línia > esborrany > content.js ---------------- */
const editing = new URLSearchParams(location.search).has('editar');
const DEFAULTS = JSON.parse(JSON.stringify(window.CONTENT || {}));
window.CONTENT_DEFAULTS = DEFAULTS;

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
function merge(def, saved) {
  if (!isObj(saved)) return def;
  const out = { ...def };
  Object.keys(saved).forEach((k) => {
    out[k] = isObj(def[k]) && isObj(saved[k]) ? { ...def[k], ...saved[k] } : saved[k];
  });
  return out;
}

async function loadContent() {
  let res = { data: null, source: 'default', online: false };
  if (location.protocol.startsWith('http')) {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 3500);
      const r = await fetch('/api/contingut', { signal: ctrl.signal, cache: 'no-store' });
      clearTimeout(t);
      if (r.ok && (r.headers.get('content-type') || '').includes('json')) res = { data: await r.json(), source: 'online', online: true };
      else if (r.status === 204) res = { data: null, source: 'default', online: true };
    } catch { /* sense servidor: s'usa content.js */ }
  }
  if (editing) {
    try {
      const d = localStorage.getItem('ip-esborrany');
      if (d) return { data: JSON.parse(d), source: 'draft', online: res.online };
    } catch { /* sense emmagatzematge */ }
  }
  return res;
}

async function start() {
  const loaded = await loadContent();
  const content = merge(DEFAULTS, loaded.data);
  window.CONTENT = content;
  setContent(content);

  renderAll();
  initNav();
  initProgress();
  initTabs();
  initModal();
  initTrees();
  initTimeline();
  initMap({ touch });
  initVideo();
  initBook({ reduced });
  initTilt();

  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', animate, { once: true });
  else animate();

  if (editing) {
    import('./editor.js')
      .then(({ initEditor }) => initEditor({ content, defaults: DEFAULTS, source: loaded.source, online: loaded.online }))
      .catch((e) => console.warn('Editor no disponible', e));
  }
}

start();
