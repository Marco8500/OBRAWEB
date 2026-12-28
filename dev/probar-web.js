// Prueba una web como lo haría un cliente, en móvil (390 px) y escritorio (1440 px):
// errores de consola, scroll horizontal, imágenes rotas, enlaces y anclas,
// botones de WhatsApp y teléfono, formularios (Netlify Forms) y capturas.
//
// Uso:
//   NODE_PATH=$(npm root -g) node dev/probar-web.js https://obraweb.es [carpeta-capturas]
//   NODE_PATH=$(npm root -g) node dev/probar-web.js web/index.html      (archivo local)
//
// No envía formularios ni abre WhatsApp: solo comprueba que están bien hechos.
// Sale con código 1 si encuentra fallos (los avisos no cuentan).

const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const destino = process.argv[2];
if (!destino) { console.error('Falta la URL o el archivo. Ej: node dev/probar-web.js https://obraweb.es'); process.exit(2); }
const url = /^https?:/.test(destino) ? destino : 'file://' + path.resolve(destino);
const carpeta = process.argv[3] || 'capturas-prueba';
fs.mkdirSync(carpeta, { recursive: true });

const fallos = [], avisos = [];
const fallo = (t) => { if (!fallos.includes(t)) fallos.push(t); };
const aviso = (t) => { if (!avisos.includes(t)) avisos.push(t); };

(async () => {
  const navegador = await chromium.launch();
  for (const [nombre, ancho, alto] of [['movil', 390, 844], ['escritorio', 1440, 900]]) {
    const pag = await navegador.newPage({ viewport: { width: ancho, height: alto }, deviceScaleFactor: 1 });
    pag.on('pageerror', (e) => fallo(`[${nombre}] Error de JavaScript: ${e.message}`));
    pag.on('console', (m) => { if (m.type() === 'error') fallo(`[${nombre}] Error en consola: ${m.text().slice(0, 160)}`); });
    pag.on('requestfailed', (r) => { if (!/google-analytics|googletagmanager|doubleclick/.test(r.url())) aviso(`[${nombre}] No cargó: ${r.url().slice(0, 120)}`); });

    const resp = await pag.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch((e) => { fallo(`[${nombre}] No abre: ${e.message}`); });
    if (!resp && url.startsWith('http')) continue;
    if (resp && resp.status() >= 400) fallo(`[${nombre}] La página da ${resp.status()}`);

    // Bajar poco a poco para que carguen las imágenes perezosas y las animaciones de entrada
    await pag.waitForLoadState('networkidle').catch(() => {});
    await pag.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } window.scrollTo(0, 0); });
    await pag.waitForTimeout(800);

    await pag.waitForLoadState('networkidle').catch(() => {});
    const limpia = (u) => u.replace(/#.*/, '').replace(/(\.html|\/)$/, '');
    if (url.startsWith('http') && limpia(pag.url()) !== limpia(url)) aviso(`[${nombre}] La página redirige a ${pag.url()}`);
    const datos = await pag.evaluate(() => {
      const r = { desborde: [], imagenes: [], anclas: [], enlaces: [], wa: [], tel: [], formularios: [], botones: [], pequenos: [] };
      const anchoVista = document.documentElement.clientWidth;
      if (document.documentElement.scrollWidth > anchoVista + 1) {
        for (const el of document.querySelectorAll('body *')) {
          const b = el.getBoundingClientRect();
          if (b.right > anchoVista + 1 && b.width > 0 && getComputedStyle(el).position !== 'fixed') {
            r.desborde.push((el.id ? '#' + el.id : el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/)[0] : '')) + ` (${Math.round(b.right)} px)`);
            if (r.desborde.length > 5) break;
          }
        }
      }
      for (const img of document.images) if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) r.imagenes.push(img.getAttribute('src'));
      for (const a of document.querySelectorAll('a[href]')) {
        const h = a.getAttribute('href');
        const texto = (a.textContent || a.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 40);
        if (h === '') r.anclas.push(`"${texto}" tiene el enlace vacío`);
        else if (h === '#') { if (!a.closest('header, nav, footer') && !a.querySelector('img') && !a.hasAttribute('onclick') && !a.getAttribute('role')) r.anclas.push(`"${texto}" apunta a # (no lleva a ningún sitio)`); }
        else if (h.startsWith('#') && !document.getElementById(decodeURIComponent(h.slice(1)))) r.anclas.push(`"${texto}" → ${h} (no existe esa sección)`);
        else if (/wa\.me|api\.whatsapp|whatsapp:/.test(h)) r.wa.push({ h, texto });
        else if (h.startsWith('tel:')) r.tel.push({ h, texto });
        else if (/^https?:|^\/|^[a-z0-9_-]+\.html/i.test(h)) r.enlaces.push(a.href);
      }
      for (const f of document.querySelectorAll('form')) {
        const campos = [...f.querySelectorAll('input,textarea,select')].filter((c) => !['hidden', 'submit', 'button'].includes(c.type));
        r.formularios.push({
          nombre: f.getAttribute('name') || f.id || '(sin nombre)',
          porJs: !f.getAttribute('action') && !(f.hasAttribute('data-netlify') || f.hasAttribute('netlify') || f.querySelector('input[name="form-name"]')),
          netlify: f.hasAttribute('data-netlify') || f.hasAttribute('netlify') || !!f.querySelector('input[name="form-name"]'),
          enviar: !!f.querySelector('button:not([type="button"]), input[type="submit"]'),
          sinEtiqueta: campos.filter((c) => !c.labels?.length && !c.getAttribute('aria-label') && !c.getAttribute('placeholder')).map((c) => c.name || c.type),
          sinNombre: campos.filter((c) => !c.name).map((c) => c.type),
        });
      }
      for (const b of document.querySelectorAll('button')) {
        const st = getComputedStyle(b); const bb = b.getBoundingClientRect();
        const visible = st.display !== 'none' && st.visibility !== 'hidden' && bb.width > 0;
        const texto = (b.textContent || b.getAttribute('aria-label') || b.title || '').trim();
        if (visible && !texto) r.botones.push(b.outerHTML.slice(0, 80));
      }
      for (const el of document.querySelectorAll('a[href], button')) {
        const b = el.getBoundingClientRect(); const st = getComputedStyle(el);
        if (st.display === 'none' || st.visibility === 'hidden' || b.width === 0) continue;
        if (el.closest('nav, footer, p, li')) continue; // enlaces dentro de texto o menús: no cuentan
        if (b.height < 32 || b.width < 32) r.pequenos.push(((el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30) || el.tagName) + ` (${Math.round(b.width)}×${Math.round(b.height)})`);
      }
      return r;
    });

    if (datos.desborde.length) fallo(`[${nombre}] La página se sale por la derecha (scroll horizontal): ${datos.desborde.join(', ')}`);
    datos.imagenes.forEach((s) => fallo(`[${nombre}] Imagen rota: ${s}`));
    datos.anclas.forEach((s) => fallo(`[${nombre}] Enlace roto: ${s}`));
    datos.botones.forEach((s) => fallo(`[${nombre}] Botón sin texto ni aria-label: ${s}`));
    datos.wa.forEach(({ h, texto }) => { if (!/(wa\.me\/|phone=)\d{9,15}/.test(h)) fallo(`[${nombre}] WhatsApp sin número válido en "${texto}": ${h}`); });
    datos.tel.forEach(({ h, texto }) => { if (!/^tel:\+?\d[\d\s]{8,}$/.test(decodeURIComponent(h))) fallo(`[${nombre}] Teléfono mal escrito en "${texto}": ${h}`); });
    for (const f of datos.formularios) {
      if (f.porJs) { if (!f.enviar) aviso(`[${nombre}] El formulario "${f.nombre}" (va por JavaScript) no tiene botón de enviar`); continue; }
      if (!f.enviar) fallo(`[${nombre}] El formulario "${f.nombre}" no tiene botón de enviar`);
      if (!f.netlify) aviso(`[${nombre}] El formulario "${f.nombre}" no es de Netlify Forms (si va por otro sitio, ignóralo)`);
      if (f.sinNombre.length) fallo(`[${nombre}] El formulario "${f.nombre}" tiene campos sin name (no llegarían): ${f.sinNombre.join(', ')}`);
      if (f.sinEtiqueta.length) aviso(`[${nombre}] El formulario "${f.nombre}" tiene campos sin etiqueta: ${f.sinEtiqueta.join(', ')}`);
    }
    if (nombre === 'movil' && datos.pequenos.length) aviso(`[movil] Botones pequeños para el dedo (menos de 32 px): ${datos.pequenos.slice(0, 6).join(', ')}${datos.pequenos.length > 6 ? '…' : ''}`);

    // Enlaces de la propia web y externos: que respondan (solo en escritorio, una vez)
    if (nombre === 'escritorio' && url.startsWith('http')) {
      const unicos = [...new Set(datos.enlaces.map((u) => u.split('#')[0]))].slice(0, 60);
      for (const u of unicos) {
        const res = await pag.request.get(u, { timeout: 15000, maxRedirects: 5 }).catch(() => null);
        if (!res) aviso(`No se pudo comprobar: ${u}`);
        else if (res.status() >= 400 && ![401, 403, 429, 999].includes(res.status())) fallo(`Enlace roto (${res.status()}): ${u}`);
      }
    }

    // Menú del móvil: si hay botón de menú, que se abra
    if (nombre === 'movil') {
      const menu = await pag.$('[aria-controls], .menu-btn, .hamburguesa, button[aria-label*="enú"]');
      if (menu && (await menu.isVisible())) {
        const antes = await pag.evaluate(() => document.body.innerHTML.length + '|' + document.querySelectorAll('[aria-expanded="true"], .abierto, .open, .activo').length);
        await menu.click().catch(() => fallo('[movil] El botón de menú no se puede pulsar'));
        await pag.waitForTimeout(400);
        const despues = await pag.evaluate(() => document.body.innerHTML.length + '|' + document.querySelectorAll('[aria-expanded="true"], .abierto, .open, .activo').length);
        if (antes === despues) aviso('[movil] Al pulsar el menú no parece cambiar nada');
        await pag.screenshot({ path: path.join(carpeta, 'movil-menu.png') });
        await menu.click().catch(() => {});
      }
    }

    await pag.screenshot({ path: path.join(carpeta, `${nombre}-arriba.png`) });
    await pag.screenshot({ path: path.join(carpeta, `${nombre}-entera.png`), fullPage: true });
    await pag.close();
  }
  await navegador.close();

  console.log(`\nPrueba de ${url}\n`);
  console.log(fallos.length ? `FALLOS (${fallos.length}):\n- ` + fallos.join('\n- ') : 'Sin fallos.');
  if (avisos.length) console.log(`\nAvisos (${avisos.length}):\n- ` + avisos.join('\n- '));
  console.log(`\nCapturas en ${carpeta}/ (movil-*, escritorio-*)`);
  process.exit(fallos.length ? 1 : 0);
})();
