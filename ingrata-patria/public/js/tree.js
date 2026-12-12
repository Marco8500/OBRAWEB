/* Arbres genealògics interactius + zona de comparació */
import { C, esc, plain, txt, isPending, image } from './render.js';

let P = {};
let T = {};
let GROUPS = [];

const people = new Map(); // id -> { p, group, parent }

function index(node, group, parent = null) {
  if (!node || !node.id) return;
  people.set(node.id, { p: node, group, parent });
  if (node.parella && node.parella.id) people.set(node.parella.id, { p: node.parella, group, parent, partnerOf: node.id });
  (node.fills || []).forEach((f) => index(f, group, node.id));
}

const initials = (name) => {
  const w = plain(name).replace(/^(el|la|l'|els|les)\s*/i, '').split(/\s+/).filter(Boolean);
  if (!w.length) return '?';
  if (w[1] && /^\d+$/.test(w[1])) return (w[0][0] + w[1]).toUpperCase();
  return (w[0][0] + (w[1] ? w[1][0] : '')).toUpperCase();
};

const avatar = (p, cls = 'node__av') =>
  p.foto && !isPending(p.foto.src)
    ? `<span class="${cls}">${image(p.foto, { alt: p.nom })}</span>`
    : `<span class="${cls}" aria-hidden="true">${esc(initials(p.nom))}</span>`;

const nodeBtn = (p, group) => `
  <button class="node" data-id="${esc(p.id)}" data-group="${group}" aria-pressed="false">
    ${avatar(p)}
    <span class="node__txt"><span class="node__name">${esc(p.nom)}</span><span class="node__rol">${txt(p.rol)}</span></span>
  </button>`;

function li(p, group) {
  const kids = p.fills || [];
  return `<li data-li="${esc(p.id)}">
    <div class="tree__couple">
      ${nodeBtn(p, group)}
      ${p.parella ? `<span class="tree__link" aria-hidden="true">∞</span>${nodeBtn(p.parella, group)}` : ''}
      ${kids.length ? `<button class="tree__toggle" aria-expanded="true" aria-label="${esc(T.plegar || '')}: ${esc(plain(p.nom))}"><span aria-hidden="true">−</span></button>` : ''}
    </div>
    ${kids.length ? `<ul>${kids.map((k) => li(k, group)).join('')}</ul>` : ''}
  </li>`;
}

function lineage(id) {
  const out = [];
  let cur = people.get(id);
  while (cur) {
    out.push(cur.p.id);
    if (cur.partnerOf) out.push(cur.partnerOf);
    cur = cur.parent ? people.get(cur.parent) : null;
  }
  return out;
}

function dadesList(d) {
  const entries = Object.entries(d || {});
  if (!entries.length) return '';
  return `<dl class="dades">${entries.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${txt(v)}</dd></div>`).join('')}</dl>`;
}

function showDetail(group, id) {
  const rec = people.get(id);
  if (!rec) return;
  const { p } = rec;
  const root = document.querySelector(`[data-tree="${group}"]`);
  const line = lineage(id);
  root.querySelectorAll('.node').forEach((n) => {
    const sel = n.dataset.id === id;
    n.setAttribute('aria-pressed', String(sel));
    n.classList.toggle('is-lineage', !sel && line.includes(n.dataset.id));
  });
  const box = document.querySelector(`[data-detail="${group}"]`);
  box.innerHTML = `
    <div class="tree-detail__card">
      ${avatar(p, 'tree-detail__av')}
      <div>
        <h4 class="tree-detail__name">${esc(p.nom)}</h4>
        <p class="tree-detail__rol">${txt(p.rol)}</p>
      </div>
    </div>
    <p class="tree-detail__text">${txt(p.text)}</p>
    ${dadesList(p.dades)}
    <div class="tree-detail__actions">
      <button class="btn btn--small" data-cmp="a" data-id="${esc(id)}">${esc(T.comparaA || 'A')}</button>
      <button class="btn btn--small btn--ghost" data-cmp="b" data-id="${esc(id)}">${esc(T.comparaB || 'B')}</button>
    </div>`;
  if (window.gsap && !document.documentElement.classList.contains('reduced')) {
    window.gsap.fromTo(box.children, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.05, ease: 'power3.out' });
  }
}

/* ------------------ Comparació ------------------ */

function fillSelects(group) {
  const wrap = document.querySelector(`[data-compare="${group}"]`);
  const opts = GROUPS.map((g) => {
    const items = [...people.values()].filter((r) => r.group === g);
    return `<optgroup label="${esc(P[g].titol)}">${items.map((r) => `<option value="${esc(r.p.id)}">${esc(plain(r.p.nom))}</option>`).join('')}</optgroup>`;
  }).join('');
  const [sa, sb] = wrap.querySelectorAll('select');
  sa.innerHTML = opts; sb.innerHTML = opts;
  const mine = [...people.values()].find((r) => r.group === group);
  const other = [...people.values()].find((r) => r.group !== group) || [...people.values()].filter((r) => r.group === group)[1];
  if (mine) sa.value = mine.p.id;
  if (other) sb.value = other.p.id;
  const update = () => renderCompare(group);
  sa.addEventListener('change', update);
  sb.addEventListener('change', update);
  update();
}

function renderCompare(group) {
  const wrap = document.querySelector(`[data-compare="${group}"]`);
  const [sa, sb] = wrap.querySelectorAll('select');
  const A = people.get(sa.value), B = people.get(sb.value);
  const table = wrap.querySelector('.compare__table');
  if (!A || !B) { table.innerHTML = ''; return; }
  const keys = [...new Set([...Object.keys(A.p.dades || {}), ...Object.keys(B.p.dades || {})])];
  const side = (r, cls) => `<div class="cmp-card ${cls} cmp-card--${r.group}">
      ${avatar(r.p, 'cmp-card__av')}
      <div><strong>${esc(r.p.nom)}</strong><span>${esc(P[r.group].titol)}</span></div>
    </div>`;
  table.innerHTML = `
    <div class="cmp-cards">${side(A, 'is-a')}${side(B, 'is-b')}</div>
    <table class="cmp">
      <caption class="sr-only">${esc(T.comparacioTitol || '')}: ${esc(plain(A.p.nom))} / ${esc(plain(B.p.nom))}</caption>
      <thead><tr><th scope="col"><span class="sr-only">Camp</span></th><th scope="col">${esc(plain(A.p.nom))}</th><th scope="col">${esc(plain(B.p.nom))}</th></tr></thead>
      <tbody>
        <tr><th scope="row">Rol</th><td>${txt(A.p.rol)}</td><td>${txt(B.p.rol)}</td></tr>
        ${keys.map((k) => `<tr><th scope="row">${esc(k)}</th><td>${txt((A.p.dades || {})[k])}</td><td>${txt((B.p.dades || {})[k])}</td></tr>`).join('')}
      </tbody>
    </table>`;
  if (window.gsap && !document.documentElement.classList.contains('reduced')) {
    window.gsap.fromTo(table.querySelectorAll('.cmp-card, tbody tr'), { opacity: 0, x: -12 }, { opacity: 1, x: 0, stagger: 0.04, duration: 0.45, ease: 'power2.out' });
  }
}

export function initTrees() {
  P = C.personatges || {};
  T = P.textosArbre || {};
  GROUPS = ['republicans', 'franquistes'].filter((k) => P[k] && P[k].arbre);
  people.clear();
  GROUPS.forEach((g) => index(P[g].arbre, g));
  GROUPS.forEach((g) => {
    const root = document.querySelector(`[data-tree="${g}"]`);
    if (!root) return;
    root.innerHTML = `<ul>${li(P[g].arbre, g)}</ul>`;

    root.addEventListener('click', (e) => {
      const tog = e.target.closest('.tree__toggle');
      if (tog) {
        const item = tog.closest('li');
        const open = tog.getAttribute('aria-expanded') === 'true';
        tog.setAttribute('aria-expanded', String(!open));
        tog.querySelector('span').textContent = open ? '+' : '−';
        item.classList.toggle('is-collapsed', open);
        return;
      }
      const n = e.target.closest('.node');
      if (n) showDetail(g, n.dataset.id);
    });

    document.querySelector(`[data-detail="${g}"]`).addEventListener('click', (e) => {
      const b = e.target.closest('[data-cmp]');
      if (!b) return;
      const wrap = document.querySelector(`[data-compare="${g}"]`);
      const sel = wrap.querySelector(`select[data-slot="${b.dataset.cmp}"]`);
      sel.value = b.dataset.id;
      renderCompare(g);
      wrap.scrollIntoView({ behavior: document.documentElement.classList.contains('reduced') ? 'auto' : 'smooth', block: 'center' });
      wrap.classList.remove('flash'); void wrap.offsetWidth; wrap.classList.add('flash');
    });

    fillSelects(g);
  });
}
