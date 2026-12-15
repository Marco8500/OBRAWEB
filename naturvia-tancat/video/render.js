const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs');
const FPS = 30, OUTDIR = path.join(__dirname, 'build', 'frames');
const only = process.argv[2] ? process.argv[2].split(',').map(Number) : null; // tiempos sueltos para revisar
(async () => {
  fs.mkdirSync(OUTDIR, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + path.join(__dirname, 'video.html'));
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
  const dur = await p.evaluate(() => window.DUR);
  const times = only || Array.from({ length: Math.round(dur * FPS) }, (_, i) => i / FPS);
  for (let i = 0; i < times.length; i++) {
    await p.evaluate(t => window.seek(t), times[i]);
    const f = only ? path.join(__dirname, 'build', `check_${times[i]}.jpg`) : path.join(OUTDIR, `f${String(i).padStart(5, '0')}.jpg`);
    await p.screenshot({ path: f, type: 'jpeg', quality: 92 });
    if (!only && i % 150 === 0) console.log(i, '/', times.length);
  }
  await b.close();
})();
