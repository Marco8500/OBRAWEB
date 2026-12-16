// Genera las 4 capturas del antes/después de la portada (web/img/antes-despues/).
// Uso: node dev/capturas-antes-despues.js   (necesita red y Playwright)
// "Sin web": búsqueda de Google dibujada en dev/antes-despues-google.html.
// "Con web": la muestra reformademo.netlify.app con el nombre cambiado.
const { chromium } = require('playwright');
const fs = require('fs'), os = require('os'), path = require('path');
const RAIZ = path.join(__dirname, '..');
const OUT = path.join(RAIZ, 'web/img/antes-despues/');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'ad-'));
const NOMBRE = 'Albor'; // empresa inventada
(async () => {
  const demo = await (await fetch('https://reformademo.netlify.app')).text();
  const urls = [...new Set(demo.match(/https:\/\/lh3[^"]*/g))];
  fs.writeFileSync(TMP + '/web.html', demo.replace(/REFORMAS DEMO/g, 'REFORMAS ' + NOMBRE.toUpperCase()));
  const g = fs.readFileSync(path.join(__dirname, 'antes-despues-google.html'), 'utf8')
    .replace(/__NOMBRE_MIN__/g, NOMBRE.toLowerCase()).replace(/__NOMBRE__/g, NOMBRE)
    .replace(/__F1__/g, urls[5]).replace(/__F2__/g, urls[7]).replace(/__F3__/g, urls[1]);
  fs.writeFileSync(TMP + '/g-d.html', g.replace('__MODO__', ''));
  fs.writeFileSync(TMP + '/g-m.html', g.replace('__MODO__', 'movil'));
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  for (const [f, o, w, h] of [['g-d.html', 'google.jpg', 1440, 765], ['web.html', 'web.jpg', 1440, 765],
    ['g-m.html', 'google-movil.jpg', 360, 520], ['web.html', 'web-movil.jpg', 360, 520]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: w < 500 ? 2 : 1.5 });
    await p.goto('file://' + TMP + '/' + f, { waitUntil: 'networkidle' });
    await p.waitForTimeout(1500);
    await p.screenshot({ path: OUT + o, type: 'jpeg', quality: 82 });
    await p.close();
  }
  await b.close();
  console.log('Capturas en', OUT);
})();
