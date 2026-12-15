// Presentación visual de 10 diapositivas: muchas imágenes, poco texto.
const pptxgen = require('pptxgenjs');
const path = require('path');
const A = path.join(__dirname, '..', 'assets') + '/';
const P = path.join(__dirname, 'png') + '/';
const OUT = process.argv[2] || 'presentacion_visual_TANCAT.pptx';

const G = '0E5A57', O = 'F28C28', K = '1E2326', CR = 'F4EFE6', W = 'FFFFFF', TINT = 'E6EFEE', GR = '5B6468', RED = 'C0392B', G2 = '17706C';
const HF = 'Inter Display', BF = 'Inter';

const pres = new pptxgen();
pres.layout = 'LAYOUT_16x9';
pres.title = 'TANCAT de NATURVIA · presentación visual';
pres.author = 'Lautaro · Joan · Marco';
pres.theme = { headFontFace: HF, bodyFontFace: BF };

pres.defineSlideMaster({
  title: 'CLARO', background: { color: W },
  objects: [{ placeholder: { options: { name: 'title', type: 'title', x: 0.5, y: 0.3, w: 9, h: 0.75, fontFace: HF, fontSize: 32, bold: true, color: G, valign: 'middle', align: 'left', margin: 0 }, text: '' } }],
  slideNumber: { x: 9.0, y: 5.25, w: 0.5, h: 0.25, fontFace: BF, fontSize: 9, color: GR, align: 'right' },
});
pres.defineSlideMaster({
  title: 'OSCURO', background: { color: G },
  objects: [{ placeholder: { options: { name: 'title', type: 'title', x: 0.5, y: 0.3, w: 9, h: 0.75, fontFace: HF, fontSize: 32, bold: true, color: W, valign: 'middle', align: 'left', margin: 0 }, text: '' } }],
});

const img = (s, file, x, y, w, h, iw, ih) => { const r = Math.min(w / iw, h / ih); const ww = iw * r, hh = ih * r; s.addImage({ path: file, x: x + (w - ww) / 2, y: y + (h - hh) / 2, w: ww, h: hh }); };
const t = (s, text, o) => s.addText(text, { isTextBox: true, fontFace: BF, fontSize: 16, color: K, margin: 0, valign: 'top', ...o });
const card = (s, x, y, w, h, fill) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, fill: { color: fill }, line: { color: fill }, rectRadius: 0.1 });
const dot = (s, n, x, y, fill, color) => { s.addShape(pres.shapes.OVAL, { x, y, w: 0.5, h: 0.5, fill: { color: fill }, line: { color: fill } }); t(s, String(n), { x, y, w: 0.5, h: 0.5, fontSize: 16, bold: true, color, align: 'center', valign: 'middle' }); };
const slide = (master, title) => { const s = pres.addSlide({ masterName: master }); if (title) s.addText(title, { placeholder: 'title' }); return s; };

// 1 Portada
{
  const s = slide('OSCURO');
  img(s, P + 'logo_neg.png', 0.6, 1.2, 5.2, 1.5, 1600, 462);
  t(s, 'La botella que cierra de verdad', { x: 0.6, y: 3.0, w: 5.6, h: 0.5, fontFace: HF, fontSize: 24, bold: true, color: W });
  t(s, 'Lautaro · Joan · Marco', { x: 0.6, y: 3.75, w: 5.6, h: 0.4, fontSize: 16, color: O });
  s.addShape(pres.shapes.OVAL, { x: 6.4, y: 0.9, w: 3.4, h: 3.4, fill: { color: CR }, line: { color: CR } });
  img(s, P + 'simbolo.png', 6.75, 1.25, 2.7, 2.7, 1600, 1600);
  s.addNotes('LAUTARO. Hola, somos Lautaro, Joan y Marco. NATURVIA nos pidió relanzar su botella reutilizable Hydro de 750 ml (Ficha 07). Nuestra propuesta se llama TANCAT de NATURVIA: «tancat» significa «cerrado» en valenciano.');
}

// 2 Problema
{
  const s = slide('CLARO', 'El problema: Hydro');
  img(s, P + 'hydro_antes.png', 0.5, 1.15, 2.6, 4.1, 441, 1343);
  const st = [['38 %', 'pierde agua'], ['76 %', 'quiere limpiarla fácil'], ['160 g', 'pesa demasiado']];
  st.forEach(([n, l], i) => {
    const y = 1.2 + i * 1.3;
    t(s, n, { x: 3.6, y, w: 2.4, h: 1.0, fontFace: HF, fontSize: 48, bold: true, color: O, valign: 'middle' });
    t(s, l, { x: 6.1, y, w: 3.4, h: 1.0, fontSize: 20, color: K, valign: 'middle' });
  });
  s.addNotes('LAUTARO. Según la ficha, el 38 % de los clientes ha sufrido fugas en la mochila; el 76 % quiere una botella fácil de limpiar, pero la boca es estrecha; y pesa 160 g cuando el 65 % la quiere más ligera. Además no dice si va al lavavajillas, el nombre y la gota se confunden con otras marcas, y el envase dice «100 % ecológico» sin ninguna prueba.');
}

// 3 Competencia
{
  const s = slide('CLARO', 'Aprendemos de la competencia');
  card(s, 0.5, 1.2, 4.35, 3.9, CR); card(s, 5.15, 1.2, 4.35, 3.9, CR);
  img(s, A + 'prodA_camelbak.jpg', 0.7, 1.35, 3.95, 2.95, 700, 700);
  img(s, A + 'prodB_nalgene.jpg', 5.35, 1.35, 3.95, 2.95, 505, 757);
  t(s, [{ text: 'CamelBak  ', options: { bold: true, color: G } }, { text: 'tapón que no se pierde' }], { x: 0.7, y: 4.45, w: 3.95, h: 0.4, align: 'center' });
  t(s, [{ text: 'Nalgene  ', options: { bold: true, color: G } }, { text: 'boca ancha' }], { x: 5.35, y: 4.45, w: 3.95, h: 0.4, align: 'center' });
  s.addNotes('LAUTARO. Analizamos dos botellas reales. CamelBak Chute Mag 750 ml: tapón magnético que no se pierde, unos 169 g, Tritan Renew con 50 % reciclado. Nalgene Wide Mouth Sustain: boca ancha de 63 mm que se limpia fácil y reciclado certificado ISCC. Las dos informan claramente del lavavajillas y dan datos concretos, no eslóganes. Paso la palabra a Joan.');
}

// 4 Marca
{
  const s = slide('CLARO', 'Nueva marca: TANCAT');
  img(s, P + 'logo.png', 0.5, 1.3, 5.2, 1.5, 1600, 462);
  t(s, '«Tanca bé. Es neteja fàcil.»', { x: 0.5, y: 3.15, w: 5.4, h: 0.5, fontFace: HF, fontSize: 22, bold: true, italic: true, color: O });
  t(s, 'Cierra bien. Se limpia fácil.', { x: 0.5, y: 3.7, w: 5.4, h: 0.4, fontSize: 16, color: GR });
  [[G, 'Verd Albufera'], [O, 'Taronja'], [K, 'Antracita'], [CR, 'Crema']].forEach(([c, n], i) => {
    const x = 6.3 + (i % 2) * 1.65, y = 1.25 + Math.floor(i / 2) * 1.95;
    s.addShape(pres.shapes.OVAL, { x: x + 0.1, y, w: 1.3, h: 1.3, fill: { color: c }, line: { color: i === 3 ? 'D9D2C3' : c } });
    t(s, n, { x: x - 0.1, y: y + 1.38, w: 1.7, h: 0.35, fontSize: 12, color: GR, align: 'center' });
  });
  s.addNotes('JOAN. «Hydro» desaparece. TANCAT significa «cerrado» en valenciano y recuerda los tancats de l\'Albufera, que retienen el agua. Es una marca respaldada: «TANCAT de NATURVIA». El símbolo es la boca de la botella vista desde arriba con un pasador en T y el agua retenida; no es una gota. Verde Albufera (agua, confianza), naranja (Valencia, deporte), antracita (contraste). Descartamos BROLLA y TANCA porque ya había marcas parecidas.');
}

// 5 Cobranding
{
  const s = slide('OSCURO', 'TANCAT × Valencia Basket');
  card(s, 0.5, 1.2, 2.6, 3.95, CR);
  img(s, P + 'cob_botella.png', 0.6, 1.3, 2.4, 3.75, 374, 1137);
  t(s, 'Edició L\'Alqueria', { x: 3.6, y: 1.6, w: 5.9, h: 0.7, fontFace: HF, fontSize: 32, bold: true, color: O });
  t(s, 'Edición limitada para la cantera y la tienda del club', { x: 3.6, y: 2.4, w: 5.9, h: 0.8, fontSize: 20, color: W });
  t(s, 'Propuesta hipotética · sin acuerdo real', { x: 3.6, y: 4.5, w: 5.9, h: 0.4, fontSize: 13, italic: true, color: CR });
  s.addNotes('JOAN. Cobranding hipotético con Valencia Basket: comparten origen valenciano, el color naranja y un público joven y deportista. El club aporta notoriedad; NATURVIA, el producto y el cumplimiento normativo. Haría falta un contrato de licencia de marca por escrito (Ley 17/2001, art. 48): 2 temporadas, solo España, el club aprueba cada diseño. Riesgos: exclusividades con otros patrocinadores y que un fallo del producto dañe a las dos marcas.');
}

// 6 Propiedad industrial
{
  const s = slide('CLARO', 'Propiedad industrial');
  card(s, 0.5, 1.2, 9, 0.75, TINT);
  t(s, [{ text: 'Marca TANCAT: ', options: { bold: true, color: G } }, { text: '0 resultados en la clase 21 (TMview y OEPM)' }], { x: 0.75, y: 1.2, w: 8.5, h: 0.75, valign: 'middle' });
  const C = [['ep3741268_fig2.png', 'Patente', 'vigente → no la copiamos', RED], ['es1173533_dibujos.png', 'Modelo de utilidad', 'caducado → libre', G], ['eud003797091.jpg', 'Diseño', 'caducado → libre', G]];
  C.forEach(([f, h, d, c], i) => {
    const x = 0.5 + i * 3.1;
    img(s, A + f, x, 2.15, 2.8, 2.15, 636, 900);
    t(s, [{ text: h, options: { bold: true, breakLine: true } }, { text: d, options: { color: c, fontSize: 14 } }], { x, y: 4.4, w: 2.8, h: 0.75, align: 'center' });
  });
  s.addNotes('JOAN. Buscamos el nombre en TMview y en la OEPM: no hay ninguna marca TANCAT en la clase 21. Registraremos la marca (10 años renovables) y el diseño de la botella (5 años, hasta 25). Encontramos tres registros reales: la patente EP3741268B1 de un tapón antifugas, vigente, así que nuestro cierre no debe copiarla; el modelo de utilidad ES1173533U, caducado; y el diseño de la UE 003797091-0001, caducado. Antes de fabricar, un estudio de libertad de operación. Paso la palabra a Marco.');
}

// 7 Mejora
{
  const s = slide('CLARO', 'Cierra bien. Se limpia fácil.');
  card(s, 0.5, 1.2, 3.6, 3.95, CR);
  img(s, P + 'cierre_dibujo.png', 0.7, 1.3, 3.2, 3.75, 394, 825);
  const R = ['Doble junta + pestillo', 'Boca ancha 56 mm', '4 piezas · lavavajillas', '≈ 120 g'];
  R.forEach((r, i) => { const y = 1.35 + i * 0.95; dot(s, i + 1, 4.6, y + 0.1, O, K); t(s, r, { x: 5.3, y, w: 4.2, h: 0.7, fontSize: 22, bold: true, color: G, valign: 'middle' }); });
  s.addNotes('MARCO. Mantenemos los 750 ml. 1) Tapón con doble junta y pestillo en la boquilla, con un anillo naranja que se ve si no está bien cerrado. 2) Boca ancha de 56 mm: cabe la mano o un cepillo. 3) Se desmonta en 4 piezas aptas para lavavajillas. 4) Copoliéster sin bisfenoles: unos 105–120 g frente a 160. Todo queda pendiente de ensayos: estanqueidad, migraciones, caída y temperatura.');
}

// 8 Envase y etiqueta
{
  const s = slide('CLARO', 'Envase y etiqueta');
  img(s, P + 'tag_front.png', 0.5, 1.15, 1.95, 3.9, 798, 1590);
  img(s, P + 'tag_back.png', 2.6, 1.15, 1.95, 3.9, 798, 1590);
  img(s, P + 'caja.png', 4.9, 1.2, 4.6, 2.7, 1600, 937);
  t(s, 'Sin faja · cierre a la vista\ncartón al contenedor azul', { x: 4.9, y: 4.2, w: 4.6, h: 0.8, fontSize: 18, bold: true, color: G });
  s.addNotes('MARCO. Quitamos la faja de cartón. Ponemos una etiqueta colgante de cartón enganchada al asa: en la tienda se puede probar el cierre sin romper nada. Por detrás: materiales, instrucciones, temperatura, responsable, lote y contenedor azul (RD 1055/2022). Cajas de 12 unidades de cartón reciclado y palé europeo. Normativa: PPWR 2025/40, Ley 7/2022 y reglamentos de materiales en contacto con alimentos. Hay RAP; el SDDR no se aplica porque se vende vacía y es reutilizable.');
}

// 9 Antes / después
{
  const s = slide('CLARO', 'Antes y después');
  img(s, P + 'hydro_antes.png', 0.5, 1.1, 2.5, 4.15, 441, 1343);
  s.addShape(pres.shapes.RIGHT_ARROW, { x: 3.2, y: 2.9, w: 0.8, h: 0.5, fill: { color: O }, line: { color: O } });
  img(s, P + 'tancat_despues.png', 4.1, 1.1, 2.6, 4.15, 542, 1368);
  const R = [['160 g', '≈120 g'], ['Fugas', 'Doble junta'], ['Boca estrecha', '56 mm'], ['«100 % ecológico»', 'Datos reales']];
  R.forEach(([a, b], i) => {
    const y = 1.3 + i * 0.95;
    t(s, a, { x: 7.0, y, w: 2.5, h: 0.35, fontSize: 13, color: GR, strike: 'sngStrike' });
    t(s, b, { x: 7.0, y: y + 0.35, w: 2.5, h: 0.45, fontSize: 18, bold: true, color: G });
  });
  s.addNotes('MARCO. A la misma escala: la Hydro con boca estrecha y faja, y la TANCAT de Ø 78 × 235 mm con boca ancha, base plana y escala en ml. Menos peso, mejor cierre, más fácil de limpiar y sin mensajes engañosos.');
}

// 10 Cierre
{
  const s = slide('OSCURO');
  t(s, '«100 % ecológico»', { x: 0.6, y: 0.7, w: 8.8, h: 0.8, fontFace: HF, fontSize: 36, bold: true, color: CR, strike: 'sngStrike' });
  t(s, 'Solo información que podemos demostrar', { x: 0.6, y: 1.55, w: 8.8, h: 0.6, fontSize: 22, color: O });
  t(s, '¿Preguntas?', { x: 0.6, y: 3.3, w: 5, h: 0.9, fontFace: HF, fontSize: 40, bold: true, color: W });
  img(s, P + 'logo_neg.png', 6.3, 3.35, 3.2, 0.92, 1600, 462);
  s.addNotes('LOS TRES. Quitamos «100 % ecológico»: es genérico, absoluto y sin pruebas (Directiva 2024/825, Ley de Competencia Desleal, RD 1055/2022). En su lugar: «Botella reutilizable. Úsala durante años». Las certificaciones FSC para el cartón e ISCC PLUS para el plástico quedan como objetivo, solo cuando las tengamos. Cada uno dice una conclusión y abrimos preguntas.');
}

pres.writeFile({ fileName: OUT }).then(f => console.log('wrote', f));
