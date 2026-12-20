/* Interaccions: menú, progrés, pestanyes, modal, cronologia, mapa, llibre, vídeo, inclinació */
import { C, UI, esc, plain, txt, isPending, image, paras } from './render.js';

const reducedNow = () => document.documentElement.classList.contains('reduced');

/* ---------- Menú fix: secció activa + desplaçament lateral en mòbil ---------- */
export function initNav() {
  const links = [...document.querySelectorAll('.nav__link')];
  const scroller = document.querySelector('.nav__scroller');
  const nav = document.getElementById('nav');
  const map = new Map(links.map((l) => [l.dataset.target, l]));
  const cards = [...document.querySelectorAll('.icard[data-section]')];

  const setActive = (id) => {
    links.forEach((l) => l.removeAttribute('aria-current'));
    const l = map.get(id);
    if (!l) return;
    l.setAttribute('aria-current', 'true');
    const left = l.offsetLeft - scroller.clientWidth / 2 + l.offsetWidth / 2;
    scroller.scrollTo({ left, behavior: reducedNow() ? 'auto' : 'smooth' });
  };

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        setActive(e.target.id);
        cards.filter((c) => c.dataset.section === e.target.id).forEach((c) => c.classList.add('is-seen'));
      });
    },
    { rootMargin: '-45% 0px -50% 0px' }
  );
  document.querySelectorAll('main > section').forEach((s) => io.observe(s));

  // Ombra del menú en baixar
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Enfocar la secció de destí (accessibilitat) després del salt
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    const target = id && document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: reducedNow() ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', '#' + id);
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });
}

/* ---------- Barra de progrés de lectura ---------- */
export function initProgress() {
  const bar = document.querySelector('.progress__bar');
  let ticking = false;
  const update = () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? Math.min(1, window.scrollY / h) : 0})`;
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener('resize', update);
  update();
}

/* ---------- Pestanyes (Sinopsi / Presentació) ---------- */
export function initTabs() {
  const list = document.querySelector('.tabs');
  if (!list) return;
  const tabs = [...list.querySelectorAll('[role="tab"]')];
  const ink = list.querySelector('.tabs__ink');
  const moveInk = (t) => { ink.style.width = t.offsetWidth + 'px'; ink.style.transform = `translateX(${t.offsetLeft}px)`; };
  const select = (t, focus) => {
    tabs.forEach((x) => {
      const on = x === t;
      x.setAttribute('aria-selected', String(on));
      x.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(x.getAttribute('aria-controls'));
      panel.hidden = !on;
      if (on && window.gsap && !reducedNow()) window.gsap.fromTo(panel.children, { y: 18, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.06, duration: 0.5, ease: 'power3.out' });
    });
    moveInk(t);
    if (focus) t.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      let n = null;
      if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === 'Home') n = tabs[0];
      if (e.key === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); select(n, true); }
    });
  });
  const cur = tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0];
  new ResizeObserver(() => moveInk(tabs.find((t) => t.getAttribute('aria-selected') === 'true') || cur)).observe(list);
  if (document.fonts) document.fonts.ready.then(() => moveInk(cur));
}

/* ---------- Modal dels protagonistes ---------- */
export function initModal() {
  const dlg = document.getElementById('modal');
  const panel = document.getElementById('modalPanel');
  const fitxes = C.personatges?.protagonistes?.fitxes || [];
  let lastFocus = null, closing = false;
  const closeBtn = document.getElementById('modalClose');
  closeBtn.setAttribute('aria-label', UI.tancar || 'Tancar');

  const build = (f) => `
    <div class="modal__grid">
      <div class="modal__media">${image(f.foto, { alt: f.nom })}<span class="stamp stamp--red modal__stamp" aria-hidden="true">Confidencial</span></div>
      <div class="modal__body">
        <p class="modal__tag">${txt(f.rol)}</p>
        <h2 class="modal__title" id="modal-title">${esc(f.nom)}</h2>
        <p class="modal__lead">${txt(f.resum)}</p>
        <div class="modal__text">${paras(f.text)}</div>
        ${f.cita !== undefined ? `<blockquote class="quote quote--small"><span class="quote__mark" aria-hidden="true">«</span><p>${txt(f.cita)}</p></blockquote>` : ''}
        ${(f.dades || []).length ? `<dl class="dades">${f.dades.map((d) => `<div><dt>${txt(d.camp)}</dt><dd>${txt(d.valor)}</dd></div>`).join('')}</dl>` : ''}
        ${(f.apartats || []).map((a) => `<section class="modal__sec"><h3 class="modal__h">${txt(a.titol)}</h3><div class="modal__text">${paras(a.text)}</div></section>`).join('')}
        ${(f.familia || []).length ? `<section class="modal__sec"><h3 class="modal__h">${esc(UI.arbreFamilia || 'Arbre genealògic')}</h3><div class="fam">${f.familia.map((g) => `<div class="fam__grup"><h4 class="fam__titol">${esc(g.grup)}</h4><ul class="fam__llista">${(g.membres || []).map((m) => `<li class="fam__p"><span class="fam__rel">${esc(m.relacio)}</span><strong class="fam__nom">${esc(m.nom)}</strong><span class="fam__info">${esc(m.info)}</span></li>`).join('')}</ul></div>`).join('')}</div></section>` : ''}
        ${(f.autoria || (f.fonts || []).length) ? `<footer class="modal__fonts">${f.autoria ? `<p><strong>${esc(UI.treballDe || 'Treball de')}:</strong> ${esc(f.autoria)}</p>` : ''}${(f.fonts || []).length ? `<p><strong>${esc(UI.fonts || 'Fonts')}:</strong></p><ul>${f.fonts.map((x) => /^https?:\/\//.test(x) ? `<li><a href="${esc(x)}" target="_blank" rel="noopener">${esc(x.replace(/^https?:\/\/(www\.)?/, '').split('/')[0])}</a></li>` : `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</footer>` : ''}
      </div>
    </div>`;

  const open = (id, from) => {
    const f = fitxes.find((x) => x.id === id);
    if (!f) return;
    lastFocus = from;
    panel.innerHTML = build(f);
    dlg.showModal();
    document.documentElement.classList.add('modal-open');
    panel.scrollTop = 0;
    if (window.gsap && !reducedNow()) {
      const g = window.gsap;
      g.fromTo(panel, { clipPath: 'inset(48% 10% 48% 10%)', rotateX: -12, scale: 0.94 }, { clipPath: 'inset(0% 0% 0% 0%)', rotateX: 0, scale: 1, duration: 0.75, ease: 'expo.out', clearProps: 'clipPath,transform' });
      g.fromTo(panel.querySelectorAll('.modal__media, .modal__body > *'), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.05, delay: 0.15, ease: 'power3.out' });
    }
    closeBtn.focus();
  };

  const close = () => {
    if (closing || !dlg.open) return;
    const done = () => { window.gsap && window.gsap.set(panel, { clearProps: 'all' }); dlg.close(); closing = false; document.documentElement.classList.remove('modal-open'); lastFocus && lastFocus.focus(); };
    if (window.gsap && !reducedNow()) {
      closing = true;
      window.gsap.to(panel, { clipPath: 'inset(48% 10% 48% 10%)', scale: 0.96, duration: 0.4, ease: 'power3.in', onComplete: done });
    } else done();
  };

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-modal]');
    if (b) open(b.dataset.modal, b);
  });
  dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-close]')) close(); });
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
}

/* ---------- Eix temporal horitzontal ---------- */
export function initTimeline() {
  const track = document.querySelector('.tl__track');
  if (!track) return;
  const items = [...track.querySelectorAll('.tl__item')];
  const prev = document.querySelector('[data-tl="prev"]');
  const next = document.querySelector('[data-tl="next"]');
  const fill = document.querySelector('.tl__fill');
  const count = document.querySelector('.tl__count b');
  let cur = 0;

  const current = () => {
    const x = track.scrollLeft + 1;
    let best = 0, bestD = Infinity;
    items.forEach((it, i) => { const d = Math.abs(it.offsetLeft - track.offsetLeft - x - parseFloat(getComputedStyle(track).paddingLeft || 0)); if (d < bestD) { bestD = d; best = i; } });
    return best;
  };
  const go = (i) => {
    cur = Math.max(0, Math.min(items.length - 1, i));
    const pad = parseFloat(getComputedStyle(track).paddingLeft || 0);
    track.scrollTo({ left: items[cur].offsetLeft - track.offsetLeft - pad, behavior: reducedNow() ? 'auto' : 'smooth' });
  };
  const update = () => {
    const max = track.scrollWidth - track.clientWidth;
    const p = max > 0 ? track.scrollLeft / max : 0;
    fill.style.transform = `scaleX(${Math.max(0.02, p)})`;
    cur = max > 0 && track.scrollLeft >= max - 4 ? items.length - 1 : current();
    count.textContent = cur + 1;
    items.forEach((it, i) => it.classList.toggle('is-active', i === cur));
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= max - 2;
  };
  prev.addEventListener('click', () => go(cur - 1));
  next.addEventListener('click', () => go(cur + 1));
  track.addEventListener('keydown', (e) => {
    const k = { ArrowRight: cur + 1, ArrowLeft: cur - 1, Home: 0, End: items.length - 1 }[e.key];
    if (k !== undefined) { e.preventDefault(); go(k); }
  });
  track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  window.addEventListener('resize', update);

  // Arrossegar amb el ratolí
  let down = false, sx = 0, sl = 0, moved = false;
  track.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    down = true; moved = false; sx = e.clientX; sl = track.scrollLeft;
    track.classList.add('is-drag');
  });
  window.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - sx;
    if (Math.abs(dx) > 4) moved = true;
    track.scrollLeft = sl - dx;
  });
  window.addEventListener('pointerup', () => {
    if (!down) return;
    down = false;
    track.classList.remove('is-drag');
    if (moved) go(current());
  });
  update();
}

/* ---------- Mapa de la Presó Model ---------- */
export function initMap({ touch }) {
  const stage = document.getElementById('mapStage');
  if (!stage) return;
  const info = document.getElementById('mapInfo');
  const punts = C.mapa?.punts || [];
  const pins = [...stage.querySelectorAll('.pin')];

  const show = (i) => {
    const p = punts[i];
    pins.forEach((b, j) => { b.setAttribute('aria-pressed', String(i === j)); });
    info.innerHTML = `
      <span class="map__num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
      <h3 class="map__title">${txt(p.titol)}</h3>
      ${p.imatge && !isPending(p.imatge.src) ? `<div class="map__photo">${image(p.imatge)}</div>` : ''}
      <p class="map__text">${txt(p.text)}</p>
      <div class="map__nav">
        <button class="btn btn--small btn--ghost" data-mp="${(i - 1 + punts.length) % punts.length}">← Anterior</button>
        <button class="btn btn--small btn--ghost" data-mp="${(i + 1) % punts.length}">Següent →</button>
      </div>`;
    if (window.gsap && !reducedNow()) window.gsap.fromTo(info.children, { y: 14, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.05, duration: 0.45, ease: 'power3.out' });
  };
  pins.forEach((b) => b.addEventListener('click', () => show(+b.dataset.pin)));
  info.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mp]');
    if (b) { show(+b.dataset.mp); pins[+b.dataset.mp].focus(); }
  });

  // En pantalles tàctils el mapa s'endreça quan és al centre de la pantalla
  if (touch) {
    new IntersectionObserver(([e]) => stage.classList.toggle('is-flat', e.isIntersecting), { rootMargin: '-30% 0px -30% 0px' }).observe(stage);
  }
}

/* ---------- Vídeo de YouTube que només es carrega en prémer ---------- */
export function initVideo() {
  const b = document.querySelector('.yt');
  if (!b) return;
  b.addEventListener('click', () => {
    const id = b.dataset.yt;
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
    f.title = C.video?.titolVideo || 'Vídeo';
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    f.allowFullscreen = true;
    f.className = 'yt__frame';
    b.replaceWith(f);
    f.focus();
  });
}

/* ---------- Llibre 3D que gira (arrossegable i amb teclat) ---------- */
export function initBook({ reduced }) {
  const book = document.getElementById('book');
  const inner = document.getElementById('bookInner');
  if (!book) return;
  let angle = reduced ? -28 : -20, vel = 0, tilt = -8, tiltT = -8, auto = reduced ? 0 : 16;
  let dragging = false, lastX = 0, hover = false, visible = false, last = performance.now(), raf = 0;

  const apply = () => { inner.style.transform = `rotateX(${tilt}deg) rotateY(${angle}deg)`; };
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!dragging) {
      angle += (hover ? auto * 0.25 : auto) * dt + vel;
      vel *= 0.94;
    }
    tilt += (tiltT - tilt) * 0.08;
    apply();
    if (visible) raf = requestAnimationFrame(loop);
  };
  const start = () => { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(loop); };

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }).observe(book);
  book.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; book.setPointerCapture(e.pointerId); book.classList.add('is-drag'); });
  book.addEventListener('pointermove', (e) => {
    const r = book.getBoundingClientRect();
    if (e.pointerType === 'mouse') tiltT = -8 - ((e.clientY - r.top) / r.height - 0.5) * 16;
    if (!dragging) return;
    const dx = e.clientX - lastX; lastX = e.clientX;
    angle += dx * 0.6; vel = reduced ? 0 : dx * 0.08;
  });
  const up = () => { dragging = false; book.classList.remove('is-drag'); };
  book.addEventListener('pointerup', up);
  book.addEventListener('pointercancel', up);
  book.addEventListener('pointerenter', () => (hover = true));
  book.addEventListener('pointerleave', () => { hover = false; tiltT = -8; });
  book.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { angle -= 20; e.preventDefault(); }
    if (e.key === 'ArrowRight') { angle += 20; e.preventDefault(); }
    if (reduced) apply();
  });
  apply();
}

/* ---------- Inclinació 3D de targetes amb el ratolí ---------- */
export function initTilt() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches || reducedNow()) return;
  document.addEventListener('pointermove', (e) => {
    const el = e.target.closest('[data-tilt]');
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    const max = el.matches('.hcard__btn') ? 7 : 10;
    el.style.setProperty('--ry', ((x - 0.5) * max).toFixed(2) + 'deg');
    el.style.setProperty('--rx', ((0.5 - y) * max).toFixed(2) + 'deg');
    el.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
    el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
    el.classList.add('is-tilting');
  }, { passive: true });
  document.addEventListener('pointerout', (e) => {
    const el = e.target.closest('[data-tilt]');
    if (!el || el.contains(e.relatedTarget)) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.classList.remove('is-tilting');
  });
}
