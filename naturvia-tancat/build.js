// Genera informe.pdf desde informe.html (dos pasadas para numerar el índice)
const { chromium } = require('playwright');
const { execSync } = require('child_process');
const fs = require('fs'); const path = require('path');
const dir = __dirname;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const opts = { path: path.join(dir,'informe.pdf'), format:'A4', printBackground:true, displayHeaderFooter:true,
    headerTemplate:'<div></div>',
    footerTemplate:'<div style="width:100%;font-size:7px;color:#777;padding:0 15mm;display:flex;justify-content:space-between;font-family:Inter"><span>TANCAT de NATURVIA · Ficha 07 · Lautaro · Joan · Marco</span><span><span class="pageNumber"></span></span></div>',
    margin:{top:'16mm',bottom:'16mm',left:'15mm',right:'15mm'} };
  await p.goto('file://' + path.join(dir,'informe.html'), {waitUntil:'networkidle'});
  await p.pdf(opts);
  // localizar páginas de cada sección
  const markers = {s0:'pierde agua (el 38', s1:'Diagnóstico de la Ficha 07', s2:'El nombre «Hydro» desaparece', s3:'Búsquedas reales en la OEPM', s4:'Se mantienen los 750 ml; mejoran', s5:'Producto no alimentario en contacto', s6:'Distintivos como objetivo futuro', s7:'Ficha técnica comparativa, prototipo digital', s8:'Consultadas entre el 9 y el 12', s9:'A1. TMview'};
  const n = parseInt(execSync(`pdfinfo "${opts.path}" | grep Pages | awk '{print $2}'`).toString());
  const pages = {};
  for (let i=2;i<=n;i++){ const t = execSync(`pdftotext -f ${i} -l ${i} "${opts.path}" -`).toString();
    for (const [k,m] of Object.entries(markers)) if(!pages[k] && t.includes(m)) pages[k]=i; }
  await p.evaluate(pg => { for (const [k,v] of Object.entries(pg)) { const e=document.querySelector(`[data-toc="${k}"]`); if(e) e.textContent=v; } }, pages);
  await p.pdf(opts);
  console.log('pages', n, pages);
  await b.close();
})();
