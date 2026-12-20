/* Construeix tot el DOM a partir de window.CONTENT */

let C = window.CONTENT || {};
let UI = C.interficie || {};

/** Substitueix el contingut (p. ex. el guardat en línia) abans de pintar */
export function setContent(c) {
  C = c || {};
  UI = C.interficie || {};
}

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Text plà (sense etiquetes) per a atributs alt, aria-label, etc. */
export const plain = (s) => String(s ?? '').replace(/<[^>]*>/g, '').trim();

export const isPending = (v) =>
  v == null || (typeof v === 'string' && (v.trim() === '' || v.trim().toLowerCase() === 'pendent'));

export const pend = (extra = '') =>
  `<span class="pendent ${extra}"><span class="pendent__dot" aria-hidden="true"></span>${esc(UI.pendent || 'Pendent')}</span>`;

/** Text (es permet HTML senzill: strong, em, br) o segell «Pendent». */
export const txt = (v, extra) => (isPending(v) ? pend(extra) : String(v));

export const paras = (arr, cls = '') => {
  const list = Array.isArray(arr) ? arr : [arr];
  return list
    .map((p) => `<p class="${cls}">${isPending(p) ? pend('pendent--block') : p}</p>`)
    .join('');
};

/** Imatge o requadre «Imatge pendent». */
export const image = (o, { cls = '', alt = '', eager = false, sizes = '' } = {}) => {
  const altText = plain(!o || isPending(o.alt) ? alt : o.alt);
  if (!o || isPending(o.src)) {
    return `<div class="ph ${cls}" role="img" aria-label="${esc(UI.imatgePendent || 'Imatge pendent')}${altText ? ': ' + esc(altText) : ''}">
      <svg class="ph__icon" viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="9" width="38" height="30" rx="1" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17" cy="20" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7 36l11-11 8 8 6-6 10 9" fill="none" stroke="currentColor" stroke-width="2"/></svg>
      <span class="ph__label">${esc(UI.imatgePendent || 'Imatge pendent')}</span>
    </div>`;
  }
  return `<img class="${cls}" src="${esc(o.src)}" alt="${esc(altText)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" ${sizes}>`;
};

const head = (id, num, title, lead, extra = '') => `
  <header class="shead">
    <div class="shead__meta">
      <span class="shead__num" aria-hidden="true">${esc(num || '')}</span>
      <span class="shead__rule" aria-hidden="true"></span>
      <span class="shead__file" aria-hidden="true">Exp. ${esc(num || '')} / Arxiu</span>
    </div>
    <h2 class="shead__title" id="${id}-title">${title}</h2>
    ${extra}
    ${lead !== undefined ? `<p class="shead__lead">${txt(lead)}</p>` : ''}
  </header>`;

const quote = (q, cls = '') => {
  if (!q) return '';
  return `<blockquote class="quote ${cls}" data-reveal>
    <span class="quote__mark" aria-hidden="true">«</span>
    <p>${txt(q.text)}</p>
    ${q.font !== undefined ? `<footer>— ${txt(q.font)}</footer>` : ''}
  </blockquote>`;
};

/* ----------------------------------------------------------------- */

function renderNav() {
  const m = C.menu || {};
  document.querySelector('.nav__brand span').textContent = m.marca || 'IP';
  document.querySelector('.nav__scroller').setAttribute('aria-label', UI.menu || 'Menú principal');
  document.getElementById('navList').innerHTML = (m.enllacos || [])
    .map((l, i) => `<li><a class="nav__link" href="#${esc(l.id)}" data-target="${esc(l.id)}"><span class="nav__i" aria-hidden="true">${String(i).padStart(2, '0')}</span>${esc(l.text)}</a></li>`)
    .join('');
  const skip = document.querySelector('.skip');
  skip.textContent = UI.saltar || 'Saltar al contingut';
}

function splitTitle(t) {
  // Primera paraula en Oswald majúscules; la resta en Literata cursiva roja
  const words = plain(t).split(/\s+/);
  const chars = (w) => [...w].map((ch) => `<span class="char">${esc(ch)}</span>`).join('');
  return words
    .map((w, i) => `<span class="word word--${i === 0 ? 'a' : 'b'}" aria-hidden="true">${chars(w)}</span>`)
    .join(' ');
}

function renderHero() {
  const p = C.portada || {};
  document.getElementById('heroContent').innerHTML = `
    <p class="hero__kicker">
      <span class="hero__stamp">${esc(p.segell || '')}</span>
      <span class="hero__kick-text">${txt(p.avantTitol)}</span>
    </p>
    <h1 class="hero__title" id="hero-title" aria-label="${esc(plain(p.titol))}">${splitTitle(p.titol || '')}</h1>
    <p class="hero__sub">${txt(p.subtitol)}</p>
    <a class="btn btn--primary hero__cta" href="#autor">
      <span>${esc(p.boto || 'Entrar')}</span>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16m0 0l-6-6m6 6l6-6" fill="none" stroke="currentColor" stroke-width="2"/></svg>
    </a>
    <div class="hero__scroll" aria-hidden="true"><span>${esc(p.avisScroll || '')}</span><i></i></div>`;
}

function renderAutor() {
  const a = C.autor || {};
  const facts = (a.dades || [])
    .map(
      (d, i) => `<li class="fact" data-tilt data-reveal>
        <span class="fact__n" aria-hidden="true">0${i + 1}</span>
        <strong class="fact__fig">${txt(d.xifra)}</strong>
        <span class="fact__label">${txt(d.etiqueta)}</span>
        <p class="fact__text">${txt(d.text)}</p>
      </li>`
    )
    .join('');
  document.getElementById('autor').innerHTML = `
  <div class="section__inner">
    ${head('autor', a.numero, esc(a.titol))}
    <div class="autor">
      <figure class="autor__photo" data-tilt data-reveal>
        <span class="autor__clip" aria-hidden="true"></span>
        <div class="autor__frame">${image(a.foto, { cls: 'autor__img', alt: a.nom })}</div>
        <figcaption>${txt(a.peuFoto)}</figcaption>
        <span class="stamp stamp--red autor__stamp" aria-hidden="true">Arxiu</span>
      </figure>
      <div class="autor__body">
        <p class="autor__name" data-reveal>${esc(a.nom || '')}</p>
        <p class="autor__lead" data-reveal>${txt(a.entradeta)}</p>
        <div class="autor__bio dropcap" data-reveal>${paras(a.biografia)}</div>
        ${quote(a.cita)}
      </div>
    </div>
    <ul class="facts">${facts}</ul>
  </div>`;
}

function renderIndex() {
  const ix = C.index || {};
  const cards = (ix.targetes || [])
    .map(
      (t, i) => `<li data-reveal>
      <a class="icard" href="#${esc(t.seccio)}" data-tilt data-section="${esc(t.seccio)}">
        <span class="icard__n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
        <span class="icard__seen" aria-hidden="true">✓</span>
        <h3 class="icard__title">${t.titol}</h3>
        <p class="icard__text">${txt(t.text)}</p>
        <span class="icard__go" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h14m0 0l-6-6m6 6l-6 6" fill="none" stroke="currentColor" stroke-width="2"/></svg></span>
      </a>
    </li>`
    )
    .join('');
  document.getElementById('index').innerHTML = `
  <div class="section__inner">
    ${head('index', ix.numero, esc(ix.titol), ix.entradeta)}
    <ol class="icards">${cards}</ol>
  </div>`;
}

function renderObra() {
  const o = C.obra || {};
  const l = o.llibre || {};
  const tabs = o.pestanyes || [];
  const back = l.contraportada && !isPending(l.contraportada.src)
    ? image(l.contraportada, { cls: 'book__img' })
    : `<div class="book__backtext"><span>${esc(plain(C.portada?.titol || ''))}</span><i aria-hidden="true"></i></div>`;
  const front = l.portada && !isPending(l.portada.src)
    ? image(l.portada, { cls: 'book__img', alt: 'Coberta del llibre' })
    : `<div class="book__cover-ph" role="img" aria-label="${esc(UI.imatgePendent || '')}: ${esc(plain(l.portada?.alt || ''))}">
         <span class="book__cover-author">Martí Domínguez</span>
         <span class="book__cover-title">${esc(plain(C.portada?.titol || ''))}</span>
         <span class="pendent">${esc(UI.imatgePendent || 'Imatge pendent')}</span>
       </div>`;
  document.getElementById('obra').innerHTML = `
  <div class="section__inner">
    ${head('obra', o.numero, esc(o.titol), o.entradeta)}
    <div class="obra">
      <div class="obra__stage" data-reveal>
        <div class="book" id="book" tabindex="0" role="img" aria-label="${esc(plain(l.portada?.alt || ''))}">
          <div class="book__inner" id="bookInner">
            <div class="book__face book__front">${front}<span class="book__sheen" aria-hidden="true"></span></div>
            <div class="book__face book__back">${back}</div>
            <div class="book__face book__spine"><span>${esc(l.llom || '')}</span></div>
            <div class="book__face book__pages"></div>
            <div class="book__face book__top"></div>
            <div class="book__face book__bottom"></div>
          </div>
          <div class="book__shadow" aria-hidden="true"></div>
        </div>
        <p class="obra__hint">${esc(o.ajudaLlibre || '')}</p>
      </div>
      <div class="obra__panel" data-reveal>
        <div class="tabs" role="tablist" aria-label="${esc(plain(o.titol))}">
          ${tabs
            .map(
              (t, i) => `<button class="tabs__btn" role="tab" id="tab-${esc(t.id)}" aria-controls="panel-${esc(t.id)}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(t.titol)}</button>`
            )
            .join('')}
          <span class="tabs__ink" aria-hidden="true"></span>
        </div>
        ${tabs
          .map(
            (t, i) => `<div class="tabs__panel" role="tabpanel" id="panel-${esc(t.id)}" aria-labelledby="tab-${esc(t.id)}" tabindex="0" ${i === 0 ? '' : 'hidden'}>${paras(t.text)}</div>`
          )
          .join('')}
        <dl class="fitxa">
          ${(o.fitxa || []).map((f) => `<div class="fitxa__row"><dt>${esc(f.camp)}</dt><dd>${txt(f.valor)}</dd></div>`).join('')}
        </dl>
      </div>
    </div>
  </div>`;
}

function renderGroup(key, g, T) {
  return `
  <article class="group group--${esc(g.bandera)}" id="pers-${key}" aria-labelledby="pers-${key}-title">
    <header class="group__head" data-reveal>
      <div class="group__titles">
        <h3 class="group__title" id="pers-${key}-title">${esc(g.titol)}</h3>
        <p class="group__lead">${txt(g.entradeta)}</p>
      </div>
    </header>
    <div class="tree-wrap" data-reveal>
      <p class="tree-help">${esc(T.ajuda || '')}</p>
      <div class="tree-scroll" tabindex="0" aria-label="${esc(g.titol)}">
        <div class="tree" data-tree="${key}"></div>
      </div>
      <aside class="tree-detail" data-detail="${key}" aria-live="polite">
        <p class="tree-detail__empty">${esc(T.buit || '')}</p>
      </aside>
    </div>
    <div class="compare" data-compare="${key}" data-reveal>
      <div class="compare__head">
        <h4 class="compare__title">${esc(T.comparacioTitol || '')}</h4>
        <p class="compare__help">${esc(T.comparacioAjuda || '')}</p>
      </div>
      <div class="compare__selects">
        <label class="field"><span>${esc(T.etiquetaA || 'A')}</span><select data-slot="a"></select></label>
        <span class="compare__vs" aria-hidden="true">VS</span>
        <label class="field"><span>${esc(T.etiquetaB || 'B')}</span><select data-slot="b"></select></label>
      </div>
      <div class="compare__table" aria-live="polite"></div>
      <div class="compare__concl">
        <h5>${esc(T.conclusio || '')}</h5>
        <p>${txt(g.conclusio)}</p>
      </div>
    </div>
  </article>`;
}

function renderPersonatges() {
  const p = C.personatges || {};
  const pr = p.protagonistes || {};
  const T = p.textosArbre || {};
  const fitxes = pr.fitxes || [];
  const sub = [
    ...fitxes.map((f) => ({ href: `#pers-${f.id}`, text: f.nom })),
    { href: '#pers-republicans', text: p.republicans?.titol },
    { href: '#pers-franquistes', text: p.franquistes?.titol }
  ];
  document.getElementById('personatges').innerHTML = `
  <div class="section__inner">
    ${head('personatges', p.numero, esc(p.titol), p.entradeta)}
    <nav class="subnav" aria-label="${esc(plain(p.titol))}" data-reveal>
      ${sub.map((s, i) => `<a class="subnav__link" href="${esc(s.href)}"><span aria-hidden="true">${String.fromCharCode(65 + i)}</span>${esc(s.text || '')}</a>`).join('')}
    </nav>
    <div class="heroes">
      ${fitxes
        .map(
          (f, i) => `<article class="hcard" id="pers-${esc(f.id)}" data-reveal>
          <button class="hcard__btn" data-tilt data-modal="${esc(f.id)}" aria-haspopup="dialog">
            <span class="hcard__media">${image(f.foto, { cls: 'hcard__img', alt: f.nom })}</span>
            <span class="hcard__shade" aria-hidden="true"></span>
            <span class="hcard__body">
              <span class="hcard__tag">${String.fromCharCode(65 + i)} · ${txt(f.rol)}</span>
              <span class="hcard__name">${esc(f.nom)}</span>
              <span class="hcard__sum">${txt(f.resum)}</span>
              <span class="hcard__open">${esc(pr.botoObrir || '')} <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2"/></svg></span>
            </span>
          </button>
        </article>`
        )
        .join('')}
    </div>
    ${p.republicans ? renderGroup('republicans', p.republicans, T) : ''}
    ${p.franquistes ? renderGroup('franquistes', p.franquistes, T) : ''}
  </div>`;
}

const fontsList = (f) => {
  const list = (f || []).filter((x) => !isPending(x));
  if (!list.length) return '';
  return `<div class="pblock__fonts"><strong>${esc(UI.fonts || 'Fonts')}:</strong><ul>${list
    .map((x) => (/^https?:\/\//.test(x) ? `<li><a href="${esc(x)}" target="_blank" rel="noopener">${esc(x.replace(/^https?:\/\/(www\.)?/, '').split('/')[0])}</a></li>` : `<li>${esc(x)}</li>`))
    .join('')}</ul></div>`;
};

function renderPoster(id) {
  const s = C[id] || {};
  const blocs = (s.blocs || [])
    .map(
      (b, i) => {
        const list = Array.isArray(b.text) ? b.text : [b.text];
        const long = list.length > 2;
        const fig = b.imatge && !isPending(b.imatge.src)
          ? `<figure class="pblock__fig">${image(b.imatge, { alt: plain(b.titol) })}${!isPending(b.peuImatge) ? `<figcaption>${b.peuImatge}</figcaption>` : ''}</figure>`
          : '';
        return `<article class="pblock${long ? ' pblock--long' : ''}" ${long || fig ? '' : 'data-tilt'} data-reveal>
        <span class="pblock__n" aria-hidden="true">${['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][i] || i + 1}</span>
        <h3 class="pblock__title">${txt(b.titol)}</h3>
        ${fig}
        ${paras(long ? list.slice(0, 2) : list)}
        ${long ? `<details class="pblock__more"><summary><span class="pblock__mas">${esc(UI.llegirMes || 'Llegir més')}</span><span class="pblock__menys">${esc(UI.llegirMenys || 'Llegir menys')}</span></summary>${paras(list.slice(2))}${fontsList(b.fonts)}</details>` : fontsList(b.fonts)}
      </article>`;
      }
    )
    .join('');
  document.getElementById(id).innerHTML = `
  <div class="bigtext" aria-hidden="true"><span>${esc(s.textFons || '')}</span><span>${esc(s.textFons || '')}</span></div>
  <div class="section__inner">
    ${head(id, s.numero, esc(s.titol), s.entradeta)}
    <div class="poster">
      <figure class="poster__fig" data-reveal>
        <div class="poster__img">${image(s.imatge, { alt: plain(s.titol) })}</div>
        <figcaption>${txt(s.peuImatge)}</figcaption>
        <span class="tape tape--a" aria-hidden="true"></span><span class="tape tape--b" aria-hidden="true"></span>
      </figure>
      <div class="poster__blocks">${blocs}</div>
    </div>
    ${quote(s.cita, 'quote--big')}
    ${s.autoria && !isPending(s.autoria) ? `<p class="poster__autoria"><strong>${esc(UI.treballDe || 'Treball de')}:</strong> ${esc(s.autoria)}</p>` : ''}
  </div>`;
}

function renderTemps() {
  const t = C.temps || {};
  const ev = t.esdeveniments || [];
  document.getElementById('temps').innerHTML = `
  <div class="section__inner">
    ${head('temps', t.numero, esc(t.titol), t.entradeta)}
    <div class="tl" data-reveal>
      <div class="tl__bar">
        <ul class="tl__legend">
          <li><i class="dot dot--historia" aria-hidden="true"></i>${esc(t.llegenda?.historia || '')}</li>
          <li><i class="dot dot--novela" aria-hidden="true"></i>${esc(t.llegenda?.novela || '')}</li>
        </ul>
        <p class="tl__help">${esc(t.ajuda || '')}</p>
        <div class="tl__ctrls">
          <button class="iconbtn" data-tl="prev" aria-label="${esc(t.anterior || '')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>
          <span class="tl__count" aria-live="polite"><b>1</b> / ${ev.length}</span>
          <button class="iconbtn" data-tl="next" aria-label="${esc(t.seguent || '')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>
        </div>
      </div>
      <div class="tl__line" aria-hidden="true"><span class="tl__fill"></span></div>
      <ol class="tl__track" tabindex="0" aria-label="${esc(plain(t.titol))}">
        ${ev
          .map(
            (e, i) => `<li class="tl__item tl__item--${esc(e.tipus || 'historia')}">
            <span class="tl__node" aria-hidden="true"></span>
            <article class="tl__card" data-tilt>
              <span class="tl__date">${txt(e.data)}</span>
              ${e.imatge && !isPending(e.imatge.src) ? `<div class="tl__img">${image(e.imatge)}</div>` : ''}
              <h3 class="tl__title">${txt(e.titol)}</h3>
              <p class="tl__text">${txt(e.text)}</p>
              <span class="tl__type">${esc((t.llegenda || {})[e.tipus] || '')} · ${String(i + 1).padStart(2, '0')}</span>
            </article>
          </li>`
          )
          .join('')}
      </ol>
    </div>
  </div>`;
}

function mapPlaceholder() {
  // Plànol esquemàtic genèric (només decoratiu) mentre no hi haja imatge
  let grid = '';
  for (let x = 0; x <= 1000; x += 50) grid += `<line x1="${x}" y1="0" x2="${x}" y2="625"/>`;
  for (let y = 0; y <= 625; y += 50) grid += `<line x1="0" y1="${y}" x2="1000" y2="${y}"/>`;
  return `<svg class="map__ph" viewBox="0 0 1000 625" role="img" aria-label="${esc(UI.imatgePendent || '')}">
    <g class="map__grid">${grid}</g>
    <g class="map__blocks">
      <rect x="120" y="110" width="760" height="405"/>
      <rect x="170" y="160" width="660" height="305"/>
      <line x1="500" y1="160" x2="500" y2="465"/><line x1="170" y1="312" x2="830" y2="312"/>
    </g>
    <g class="map__ph-label"><rect x="340" y="282" width="320" height="60"/><text x="500" y="321" text-anchor="middle">${esc((UI.imatgePendent || '').toUpperCase())}</text></g>
  </svg>`;
}

function renderMapa() {
  const m = C.mapa || {};
  const planol = m.planol && !isPending(m.planol.src) ? image(m.planol, { cls: 'map__img' }) : mapPlaceholder();
  document.getElementById('mapa').innerHTML = `
  <div class="section__inner">
    ${head('mapa', m.numero, esc(m.titol), m.entradeta, `<p class="shead__sub">${txt(m.subtitol)}</p>`)}
    <div class="map" data-reveal>
      <div class="map__stage" id="mapStage">
        <div class="map__plane">
          ${planol}
          ${(m.punts || [])
            .map(
              (p, i) => `<button class="pin" style="--x:${Number(p.x) || 0}%;--y:${Number(p.y) || 0}%" data-pin="${i}" aria-pressed="false" aria-label="${i + 1}. ${esc(isPending(p.titol) ? UI.pendent : plain(p.titol))}"><span>${i + 1}</span></button>`
            )
            .join('')}
          <span class="map__compass" aria-hidden="true">N</span>
        </div>
      </div>
      <aside class="map__info" id="mapInfo" aria-live="polite">
        <p class="map__help">${esc(m.ajuda || '')}</p>
        <ol class="map__list">${(m.punts || []).map((p, i) => `<li><button type="button" data-mp="${i}"><span>${i + 1}</span>${txt(p.titol)}</button></li>`).join('')}</ol>
      </aside>
    </div>
  </div>`;
}

function renderVideo() {
  const v = C.video || {};
  let player;
  if (!isPending(v.youtube)) {
    const id = encodeURIComponent(v.youtube.trim());
    player = `<button class="yt" data-yt="${id}" aria-label="${esc(v.boto || '')}: ${esc(v.titolVideo || '')}">
      <img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy" decoding="async">
      <span class="yt__play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span>
    </button>`;
  } else if (!isPending(v.fitxer)) {
    player = `<video class="film__video" controls preload="metadata" playsinline ${!isPending(v.portada) ? `poster="${esc(v.portada)}"` : ''} aria-label="${esc(v.titolVideo || '')}">
      <source src="${esc(v.fitxer)}" type="video/${/\.webm$/i.test(v.fitxer) ? 'webm' : 'mp4'}">
    </video>`;
  } else {
    player = `<div class="film__ph"><span class="yt__play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span>${pend()}<span class="film__ph-label">${esc(UI.videoPendent || '')}</span></div>`;
  }
  document.getElementById('video').innerHTML = `
  <div class="section__inner">
    ${head('video', v.numero, esc(v.titol), v.entradeta)}
    <div class="film" data-reveal>
      <div class="film__holes" aria-hidden="true"></div>
      <div class="film__frame">${player}</div>
      <div class="film__holes" aria-hidden="true"></div>
    </div>
    <p class="film__credits">${txt(v.credits)}</p>
  </div>`;
}

function renderFooter() {
  const f = C.peu || {};
  document.getElementById('peu').innerHTML = `
  <div class="footer__inner">
    <p class="footer__title">${esc(plain(C.portada?.titol || ''))}</p>
    <p class="footer__note">${esc(f.nota || '')}</p>
    <dl class="footer__meta">
      <div><dt>Autoria</dt><dd>${txt(f.autoria)}</dd></div>
      <div><dt>Centre</dt><dd>${txt(f.centre)}</dd></div>
      <div><dt>Curs</dt><dd>${txt(f.curs)}</dd></div>
      <div><dt>Any</dt><dd>${txt(f.any)}</dd></div>
    </dl>
    <a class="btn btn--ghost" href="#portada">${esc(f.tornarAmunt || '')} <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V4m0 0l-6 6m6-6l6 6" fill="none" stroke="currentColor" stroke-width="2"/></svg></a>
  </div>`;
}

export function renderAll() {
  if (C.meta) {
    if (C.meta.titolPestanya) document.title = C.meta.titolPestanya;
    const d = document.querySelector('meta[name="description"]');
    if (d && C.meta.descripcio) d.setAttribute('content', C.meta.descripcio);
  }
  renderNav();
  renderHero();
  renderAutor();
  renderIndex();
  renderObra();
  renderPersonatges();
  renderPoster('feixisme');
  renderPoster('rojos');
  renderTemps();
  renderMapa();
  renderVideo();
  renderFooter();
}

export { C, UI };
