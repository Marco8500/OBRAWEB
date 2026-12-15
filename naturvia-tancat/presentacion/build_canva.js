// Presentación estilo Canva: fotos a sangre, bloques de color, poco texto, todo alineado.
const pptxgen = require('pptxgenjs');
const path = require('path');
const A = path.join(__dirname, '..', 'assets') + '/';
const P = path.join(__dirname, 'png') + '/';
const OUT = process.argv[2] || 'presentacion_canva_TANCAT.pptx';

const G = '0E5A57', O = 'F28C28', K = '1E2326', CR = 'F4EFE6', W = 'FFFFFF', TINT = 'E6EFEE', GR = '5B6468', RED = 'C0392B', G2 = '17706C';
const HF = 'Inter Display', BF = 'Inter';
const CREDIT = 'Foto: Fabio Gagliardi · CC BY-SA 4.0 · Wikimedia Commons';

const pres = new pptxgen();
pres.layout = 'LAYOUT_16x9';
pres.title = 'TANCAT de NATURVIA';
pres.author = 'Lautaro · Joan · Marco';
pres.theme = { headFontFace: HF, bodyFontFace: BF };

const img = (s, file, x, y, w, h, iw, ih) => { const r = Math.min(w / iw, h / ih); const ww = iw * r, hh = ih * r; s.addImage({ path: file, x: x + (w - ww) / 2, y: y + (h - hh) / 2, w: ww, h: hh }); };
const cover = (s, file, x, y, w, h) => s.addImage({ path: file, x, y, w, h });
const t = (s, text, o) => s.addText(text, { isTextBox: true, fontFace: BF, fontSize: 16, color: K, margin: 0, valign: 'top', ...o });
const H = (s, text, o) => t(s, text, { fontFace: HF, bold: true, fontSize: 34, color: G, ...o });
const rect = (s, x, y, w, h, color, transparency = 0) => s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color, transparency }, line: { type: 'none' } });
const round = (s, x, y, w, h, color) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, fill: { color }, line: { type: 'none' }, rectRadius: 0.12 });
const circle = (s, x, y, d, color, line) => s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color }, line: line ? { color: line, width: 1 } : { type: 'none' } });
const num = (s, n, x, y, fill, color, d = 0.5) => { circle(s, x, y, d, fill); t(s, String(n), { x, y, w: d, h: d, fontSize: 16, bold: true, color, align: 'center', valign: 'middle' }); };
const credit = (s, color = W) => t(s, CREDIT, { x: 5.5, y: 5.33, w: 4.35, h: 0.2, fontSize: 7, color, align: 'right', transparency: 20 });
const S = (bg) => { const s = pres.addSlide(); s.background = { color: bg }; return s; };

// 1 · Portada: foto a sangre + panel verde
{
  const s = S(G);
  cover(s, P + 'foto_albufera_169.jpg', 0, 0, 10, 5.625);
  rect(s, 0, 0, 5.4, 5.625, G, 8);
  img(s, P + 'logo_neg.png', 0.6, 0.75, 4.2, 1.21, 1600, 462);
  H(s, 'La botella que cierra de verdad', { x: 0.6, y: 2.35, w: 4.4, h: 1.2, fontSize: 30, color: W });
  t(s, '«Tanca bé. Es neteja fàcil.»', { x: 0.6, y: 3.65, w: 4.4, h: 0.4, fontSize: 16, italic: true, color: O });
  t(s, 'Lautaro · Joan · Marco', { x: 0.6, y: 4.6, w: 4.4, h: 0.35, fontSize: 14, bold: true, color: CR });
  credit(s);
  s.addNotes('LAUTARO. Hola, somos Lautaro, Joan y Marco. NATURVIA nos pidió relanzar su botella reutilizable Hydro de 750 ml. Os presentamos TANCAT de NATURVIA. La foto es un tancat de l\'Albufera: un campo de arroz que retiene el agua. Eso es lo que hace nuestra botella.');
}

// 2 · El problema: fondo oscuro + cifras grandes
{
  const s = S(K);
  H(s, 'Hydro tiene un problema', { x: 0.6, y: 0.45, w: 6, h: 0.7, color: W });
  circle(s, 0.6, 1.45, 3.4, CR);
  img(s, P + 'hydro_antes.png', 1.2, 1.55, 2.2, 3.2, 441, 1343);
  const st = [['38 %', 'ha sufrido fugas'], ['76 %', 'quiere limpiarla fácil'], ['160 g', 'demasiado pesada'], ['0', 'pruebas de su «100 % ecológico»']];
  st.forEach(([n, l], i) => {
    const x = 4.6 + (i % 2) * 2.6, y = 1.45 + Math.floor(i / 2) * 1.85;
    t(s, n, { x, y, w: 2.4, h: 0.9, fontFace: HF, fontSize: 46, bold: true, color: O });
    t(s, l, { x, y: y + 0.95, w: 2.3, h: 0.6, fontSize: 14, color: CR });
  });
  s.addNotes('LAUTARO. Según la Ficha 07: el 38 % ha tenido fugas en la mochila; el 76 % quiere limpiarla fácil, pero la boca es estrecha; pesa 160 g y el 65 % la quiere más ligera. Además no dice si va al lavavajillas, el nombre y la gota se confunden con otras marcas y pone «100 % ecológico» sin ninguna prueba.');
}

// 3 · Competencia: dos fotos grandes
{
  const s = S(W);
  H(s, 'Lo que hacen bien los demás', { x: 0.6, y: 0.4, w: 8.8, h: 0.7, align: 'center' });
  [['prodA_camelbak.jpg', 700, 700, 'CamelBak Chute Mag', 'Tapón que no se pierde'], ['prodB_nalgene.jpg', 505, 757, 'Nalgene Wide Mouth', 'Boca ancha, fácil de limpiar']].forEach(([f, iw, ih, n, d], i) => {
    const x = 0.6 + i * 4.5;
    round(s, x, 1.3, 4.3, 3.9, CR);
    rect(s, x + 0.25, 1.5, 3.8, 2.6, W);
    img(s, A + f, x + 0.25, 1.5, 3.8, 2.6, iw, ih);
    t(s, n, { x: x + 0.25, y: 4.25, w: 3.8, h: 0.4, fontSize: 18, bold: true, color: G, align: 'center' });
    t(s, d, { x: x + 0.25, y: 4.65, w: 3.8, h: 0.35, fontSize: 14, color: K, align: 'center' });
  });
  s.addNotes('LAUTARO. CamelBak Chute Mag 750 ml: tapón magnético que no se pierde, unos 169 g, Tritan Renew 50 % reciclado. Nalgene Wide Mouth Sustain: boca de 63 mm que se limpia fácil y reciclado certificado ISCC. Los dos explican claramente si van al lavavajillas y dan datos concretos, no eslóganes.');
}

// 4 · El nombre: foto vertical + bloque crema
{
  const s = S(CR);
  cover(s, P + 'foto_albufera_vert.jpg', 0, 0, 3.44, 5.625);
  t(s, 'TANCAT', { x: 4.2, y: 0.9, w: 5.4, h: 1.2, fontFace: HF, fontSize: 64, bold: true, color: G, charSpacing: 4 });
  t(s, '= «cerrado» en valenciano', { x: 4.2, y: 2.1, w: 5.4, h: 0.5, fontSize: 22, bold: true, color: O });
  t(s, 'Los tancats de l\'Albufera retienen el agua.\nNuestra botella, también.', { x: 4.2, y: 2.9, w: 5.2, h: 1.0, fontSize: 18, color: K });
  t(s, 'Marca respaldada: TANCAT de NATURVIA', { x: 4.2, y: 4.45, w: 5.2, h: 0.4, fontSize: 14, color: GR });
  t(s, 'Foto: Fabio Gagliardi · CC BY-SA 4.0', { x: 0.15, y: 5.33, w: 3.2, h: 0.2, fontSize: 7, color: W });
  s.addNotes('LAUTARO. Hydro desaparece porque es genérico y se confunde. TANCAT comunica la ventaja principal: no se derrama. Y nos une a Valencia. Descartamos BROLLA y TANCA porque ya había marcas parecidas. Estrategia de marca respaldada: TANCAT tiene identidad propia y NATURVIA da confianza. Paso la palabra a Joan.');
}

// 5 · Identidad visual
{
  const s = S(W);
  img(s, P + 'logo.png', 2.4, 0.45, 5.2, 1.5, 1600, 462);
  [[G, 'Verd Albufera', '#0E5A57'], [O, 'Taronja', '#F28C28'], [K, 'Antracita', '#1E2326'], [CR, 'Crema', '#F4EFE6']].forEach(([c, n, h], i) => {
    const x = 1.15 + i * 2.05;
    circle(s, x + 0.2, 2.25, 1.35, c, i === 3 ? 'D9D2C3' : null);
    t(s, [{ text: n, options: { bold: true, breakLine: true } }, { text: h, options: { color: GR, fontSize: 11 } }], { x: x - 0.1, y: 3.7, w: 1.95, h: 0.6, fontSize: 13, align: 'center' });
  });
  t(s, '«Tanca bé. Es neteja fàcil.»', { x: 0.6, y: 4.6, w: 8.8, h: 0.5, fontFace: HF, fontSize: 22, bold: true, italic: true, color: O, align: 'center' });
  s.addNotes('JOAN. El símbolo es la boca de la botella vista desde arriba, con un pasador en T de TANCAT y el agua retenida. No es una gota, como todas las demás. Verde Albufera: agua y confianza. Naranja: Valencia y deporte. Tipografía Inter. Valores: fiabilidad, sencillez y honestidad.');
}

// 6 · Cobranding
{
  const s = S(O);
  round(s, 0.6, 0.55, 2.9, 4.5, CR);
  img(s, P + 'cob_botella.png', 0.75, 0.7, 2.6, 4.2, 374, 1137);
  H(s, 'TANCAT × Valencia Basket', { x: 4.0, y: 0.7, w: 5.6, h: 0.7, fontSize: 30, color: K });
  t(s, 'Edició L\'Alqueria', { x: 4.0, y: 1.5, w: 5.6, h: 0.6, fontFace: HF, fontSize: 26, bold: true, color: W });
  [['Edición limitada', 'para la cantera y la tienda del club'], ['Licencia por escrito', 'Ley 17/2001 de Marcas, art. 48'], ['Mismo ADN', 'Valencia, deporte y color naranja']].forEach(([a, b], i) => {
    const y = 2.4 + i * 0.75;
    num(s, i + 1, 4.0, y, K, W, 0.45);
    t(s, [{ text: a + '  ', options: { bold: true } }, { text: b }], { x: 4.6, y, w: 5.0, h: 0.45, fontSize: 15, color: K, valign: 'middle' });
  });
  t(s, 'Propuesta hipotética · no existe acuerdo real', { x: 4.0, y: 4.75, w: 5.6, h: 0.3, fontSize: 11, italic: true, color: K });
  s.addNotes('JOAN. Cobranding hipotético. El club aporta notoriedad y público joven; NATURVIA, el producto y el cumplimiento de la normativa. Contrato de licencia: 2 temporadas, solo España, el club aprueba cada diseño. Riesgos: exclusividades con otros patrocinadores y que un fallo del producto dañe a las dos marcas, por eso no se lanza sin superar los ensayos.');
}

// 7 · Propiedad industrial
{
  const s = S(W);
  rect(s, 0, 0, 3.6, 5.625, G);
  t(s, '0', { x: 0.5, y: 0.9, w: 2.8, h: 1.6, fontFace: HF, fontSize: 110, bold: true, color: O });
  t(s, 'marcas TANCAT en la clase 21', { x: 0.5, y: 2.6, w: 2.7, h: 0.9, fontSize: 20, bold: true, color: W });
  t(s, 'TMview y OEPM · 9-12-2026', { x: 0.5, y: 3.6, w: 2.7, h: 0.4, fontSize: 12, color: CR });
  H(s, 'Lo que ya existe', { x: 4.1, y: 0.45, w: 5.4, h: 0.6, fontSize: 28 });
  [['ep3741268_fig2.png', 'Patente', 'Vigente → no la copiamos', RED], ['es1173533_dibujos.png', 'Modelo de utilidad', 'Caducado → libre', G], ['eud003797091.jpg', 'Diseño UE', 'Caducado → libre', G]].forEach(([f, h, d, c], i) => {
    const x = 4.1 + i * 1.85;
    round(s, x, 1.3, 1.7, 2.6, CR);
    img(s, A + f, x + 0.15, 1.4, 1.4, 2.4, 636, 900);
    t(s, h, { x, y: 4.0, w: 1.7, h: 0.35, fontSize: 13, bold: true, color: K, align: 'center' });
    t(s, d, { x, y: 4.35, w: 1.7, h: 0.5, fontSize: 11, color: c, align: 'center' });
  });
  s.addNotes('JOAN. No hay ninguna marca TANCAT en la clase 21 (botellas). Registraremos la marca (10 años renovables) y el diseño de la botella (5 años, hasta 25). Encontramos la patente EP3741268B1 de un tapón antifugas, vigente: nuestro cierre no debe copiarla. El modelo de utilidad ES1173533U y el diseño de la UE 003797091 están caducados. Antes de fabricar, informe de libertad de operación.');
}

// 8 · El producto: botella en el centro con llamadas
{
  const s = S(CR);
  H(s, 'Cierra bien.\nSe limpia fácil.', { x: 0.6, y: 0.45, w: 3.5, h: 1.3, fontSize: 28 });
  img(s, P + 'tancat_despues.png', 4.0, 0.3, 2.0, 5.0, 542, 1368);
  const L = [[1, 'Doble junta + pestillo', 'anillo naranja si no está cerrado', 0.6, 2.2, 'L'], [2, 'Boca ancha 56 mm', 'cabe la mano o un cepillo', 0.6, 3.5, 'L'], [3, '4 piezas', 'aptas para lavavajillas', 6.6, 1.3, 'R'], [4, '≈ 120 g', 'antes 160 g', 6.6, 2.6, 'R'], [5, '0 – 60 °C', 'copoliéster sin bisfenoles', 6.6, 3.9, 'R']];
  L.forEach(([n, a, b, x, y]) => {
    num(s, n, x, y, O, K, 0.5);
    t(s, [{ text: a, options: { bold: true, color: G, fontSize: 17, breakLine: true } }, { text: b, options: { fontSize: 13, color: K } }], { x: x + 0.65, y: y - 0.02, w: 2.75, h: 0.9 });
  });
  s.addNotes('MARCO. Mantenemos los 750 ml. Tapón de rosca con doble junta y pestillo en la boquilla; un anillo naranja se ve si no está bien cerrado. Boca ancha de 56 mm. Se desmonta en 4 piezas para el lavavajillas. Copoliéster sin bisfenoles: unos 120 g. Uso de 0 a 60 °C. Todo pendiente de ensayos: estanqueidad, migraciones, caída y lavado.');
}

// 9 · Envase
{
  const s = S(W);
  img(s, P + 'tag_front.png', 0.6, 0.5, 2.3, 4.6, 798, 1590);
  img(s, P + 'tag_back.png', 3.0, 0.5, 2.3, 4.6, 798, 1590);
  H(s, 'Adiós faja.\nHola etiqueta colgante.', { x: 5.8, y: 0.5, w: 3.8, h: 1.3, fontSize: 26 });
  ['Se prueba el cierre sin romper nada', 'Un solo material: contenedor azul', 'Cajas de 12 en cartón reciclado'].forEach((p, i) => {
    const y = 2.2 + i * 0.85;
    num(s, '✓', 5.8, y, G, W, 0.45);
    t(s, p, { x: 6.4, y, w: 3.2, h: 0.6, fontSize: 15, valign: 'middle' });
  });
  s.addNotes('MARCO. Quitamos la faja de cartón y no añadimos plástico. Etiqueta colgante de cartón de 70 × 140 mm enganchada al asa: la tienda puede mostrar el cierre y el cliente probarlo. Delante: marca y ventajas. Detrás: materiales, instrucciones, temperatura, responsable, lote y contenedor azul. Cajas de 12 unidades y palé europeo.');
}

// 10 · Normativa y etiqueta
{
  const s = S(G);
  H(s, 'Cumplimos la ley', { x: 0.6, y: 0.45, w: 8.8, h: 0.7, color: W });
  [['Materiales seguros', 'Reg. 1935/2004 · 10/2011 · sin BPA (2024/3190)'], ['Etiqueta completa', 'responsable, lote, instrucciones, en castellano'], ['Envase', 'PPWR 2025/40 · RD 1055/2022 · Ley 7/2022']].forEach(([a, b], i) => {
    const y = 1.45 + i * 1.15;
    num(s, '✓', 0.6, y, O, K, 0.55);
    t(s, [{ text: a, options: { bold: true, fontSize: 18, color: W, breakLine: true } }, { text: b, options: { fontSize: 13, color: CR } }], { x: 1.35, y: y - 0.05, w: 4.6, h: 0.9 });
  });
  round(s, 6.4, 1.45, 3.0, 1.55, W);
  t(s, [{ text: 'RAP', options: { fontFace: HF, fontSize: 30, bold: true, color: G, breakLine: true } }, { text: 'Sí: etiqueta y caja son envases', options: { fontSize: 12 } }], { x: 6.6, y: 1.6, w: 2.6, h: 1.3 });
  round(s, 6.4, 3.2, 3.0, 1.55, CR);
  t(s, [{ text: 'SDDR', options: { fontFace: HF, fontSize: 30, bold: true, color: RED, breakLine: true } }, { text: 'No: se vende vacía y es reutilizable', options: { fontSize: 12 } }], { x: 6.6, y: 3.35, w: 2.6, h: 1.3 });
  s.addNotes('MARCO. Materiales en contacto con bebidas: Reglamentos 1935/2004 y 10/2011, y el BPA está prohibido desde 2025, por eso no ponemos «sin BPA» como ventaja. La etiqueta lleva responsable, lote, materiales e instrucciones en castellano. No lleva marcado CE porque no aplica. Envase: PPWR, RD 1055/2022 y Ley 7/2022. Pagamos la RAP; el SDDR no nos afecta.');
}

// 11 · Greenwashing: foto + tachado
{
  const s = S(K);
  cover(s, P + 'foto_albufera_cielo.jpg', 0, 0, 10, 5.625);
  rect(s, 0, 0, 10, 5.625, K, 35);
  t(s, '«100 % ecológico»', { x: 0.6, y: 1.2, w: 8.8, h: 1.1, fontFace: HF, fontSize: 54, bold: true, color: W, align: 'center', strike: 'sngStrike' });
  t(s, 'Solo diremos lo que podemos demostrar', { x: 0.6, y: 2.45, w: 8.8, h: 0.6, fontSize: 24, bold: true, color: O, align: 'center' });
  t(s, '«Botella reutilizable. Úsala durante años.»', { x: 0.6, y: 3.4, w: 8.8, h: 0.5, fontSize: 18, italic: true, color: W, align: 'center' });
  credit(s);
  s.addNotes('MARCO. «100 % ecológico» es genérico, absoluto y sin pruebas: es greenwashing (Directiva 2024/825, Ley de Competencia Desleal y RD 1055/2022). Lo cambiamos por información verificable. Certificaciones como objetivo futuro, solo cuando las tengamos: FSC para el cartón e ISCC PLUS para el plástico reciclado.');
}

// 12 · Antes y después
{
  const s = S(W);
  H(s, 'Antes y después', { x: 0.6, y: 0.4, w: 8.8, h: 0.7, align: 'center' });
  round(s, 0.6, 1.25, 2.6, 3.95, 'EEF1F2');
  img(s, P + 'hydro_antes.png', 0.75, 1.35, 2.3, 3.75, 441, 1343);
  round(s, 6.8, 1.25, 2.6, 3.95, TINT);
  img(s, P + 'tancat_despues.png', 6.95, 1.35, 2.3, 3.75, 542, 1368);
  [['160 g', '≈ 120 g'], ['Fugas', 'Doble junta'], ['Boca estrecha', '56 mm'], ['Faja', 'Etiqueta colgante']].forEach(([a, b], i) => {
    const y = 1.4 + i * 0.95;
    t(s, a, { x: 3.4, y, w: 1.5, h: 0.6, fontSize: 14, color: GR, align: 'right', valign: 'middle' });
    t(s, '→', { x: 4.95, y, w: 0.4, h: 0.6, fontSize: 18, bold: true, color: O, align: 'center', valign: 'middle' });
    t(s, b, { x: 5.4, y, w: 1.3, h: 0.6, fontSize: 14, bold: true, color: G, valign: 'middle' });
  });
  s.addNotes('MARCO. Misma escala. Hydro: boca estrecha, faja y gota. TANCAT: Ø 78 × 235 mm, boca ancha, base plana y escala en ml. Más ligera, cierra mejor, se limpia fácil y no engaña.');
}

// 13 · Cierre
{
  const s = S(G);
  cover(s, P + 'foto_albufera_vert.jpg', 6.56, 0, 3.44, 5.625);
  t(s, '¿Preguntas?', { x: 0.6, y: 1.2, w: 4.4, h: 1.0, fontFace: HF, fontSize: 44, bold: true, color: W });
  t(s, 'Tanca bé. Es neteja fàcil.', { x: 0.6, y: 2.3, w: 4.4, h: 0.5, fontSize: 18, italic: true, color: O });
  img(s, P + 'logo_neg.png', 0.6, 3.6, 3.2, 0.92, 1600, 462);
  t(s, 'Lautaro · Joan · Marco', { x: 0.6, y: 4.75, w: 4.4, h: 0.35, fontSize: 13, color: CR });
  t(s, 'Foto: Fabio Gagliardi · CC BY-SA 4.0', { x: 6.6, y: 5.33, w: 3.25, h: 0.2, fontSize: 7, color: W, align: 'right' });
  s.addNotes('LOS TRES. Conclusión de cada uno: Lautaro, el producto resuelve fugas, limpieza y peso; Joan, la marca es distintiva y está libre; Marco, cumplimos la ley y quitamos lo que no podemos demostrar. ¿Preguntas?');
}

pres.writeFile({ fileName: OUT }).then(f => console.log('wrote', f));
