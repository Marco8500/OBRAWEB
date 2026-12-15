const pptxgen = require('pptxgenjs');
const path = require('path');
const A = '/home/user/OBRAWEB/naturvia-tancat/assets/';
const P = path.join(__dirname, 'png') + '/';
const OUT = process.argv[2] || 'presentacion_TANCAT.pptx';

const G = '0E5A57', O = 'F28C28', K = '1E2326', CR = 'F4EFE6', W = 'FFFFFF', TINT = 'E6EFEE', GR = '5B6468', RED = 'C0392B';
const HF = 'Inter Display', BF = 'Inter';

const pres = new pptxgen();
pres.layout = 'LAYOUT_16x9';
pres.title = 'TANCAT de NATURVIA · Ficha 07';
pres.author = 'Lautaro · Joan · Marco';
pres.theme = { headFontFace: HF, bodyFontFace: BF };

pres.defineSlideMaster({
  title: 'CONTENIDO', background: { color: W },
  objects: [
    { placeholder: { options: { name: 'title', type: 'title', x: 0.5, y: 0.3, w: 9, h: 0.7, fontFace: HF, fontSize: 26, bold: true, color: G, valign: 'middle', align: 'left', margin: 0 }, text: '' } },
    { text: { text: 'TANCAT de NATURVIA · Ficha 07', options: { x: 0.5, y: 5.25, w: 5, h: 0.25, fontFace: BF, fontSize: 9, color: GR, margin: 0 } } },
  ],
  slideNumber: { x: 9.0, y: 5.25, w: 0.5, h: 0.25, fontFace: BF, fontSize: 9, color: GR, align: 'right' },
});
pres.defineSlideMaster({ title: 'OSCURO', background: { color: G }, objects: [] });

// helpers
const img = (s, file, x, y, w, h, iw, ih, extra = {}) => { // contain inside box, centred
  const r = Math.min(w / iw, h / ih); const ww = iw * r, hh = ih * r;
  s.addImage({ path: file, x: x + (w - ww) / 2, y: y + (h - hh) / 2, w: ww, h: hh, ...extra });
};
const t = (s, text, o) => s.addText(text, { isTextBox: true, fontFace: BF, fontSize: 14, color: K, margin: 0, valign: 'top', ...o });
const card = (s, x, y, w, h, fill = TINT) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, fill: { color: fill }, line: { color: fill }, rectRadius: 0.08 });
const bullets = (arr, o = {}) => arr.map((x, i) => ({ text: x, options: { bullet: true, breakLine: i < arr.length - 1, paraSpaceAfter: 6, ...o } }));
const content = (title) => { const s = pres.addSlide({ masterName: 'CONTENIDO' }); s.addText(title, { placeholder: 'title' }); return s; };
const run = (text, o = {}) => ({ text, options: o });

// 1 Portada
{
  const s = pres.addSlide({ masterName: 'OSCURO' });
  img(s, P + 'logo_neg.png', 0.6, 0.6, 4.4, 1.27, 1600, 462);
  t(s, 'Relanzamiento de la botella Hydro 750 ml', { x: 0.6, y: 2.15, w: 5.6, h: 0.9, fontFace: HF, fontSize: 28, bold: true, color: W });
  t(s, '«Tanca bé. Es neteja fàcil.»  ·  Cierra bien. Se limpia fácil.', { x: 0.6, y: 3.1, w: 5.8, h: 0.4, fontSize: 15, italic: true, color: O });
  t(s, 'NATURVIA: reinventar el producto · Ficha 07 · Actividades comerciales', { x: 0.6, y: 3.6, w: 5.8, h: 0.3, fontSize: 12, color: CR });
  t(s, 'Lautaro · Joan · Marco', { x: 0.6, y: 4.25, w: 5.6, h: 0.35, fontSize: 16, bold: true, color: W });
  t(s, 'Curso / grupo: ________   ·   Profesor/a: ________', { x: 0.6, y: 4.65, w: 5.8, h: 0.3, fontSize: 11, color: CR });
  s.addShape(pres.shapes.OVAL, { x: 6.55, y: 1.05, w: 3.0, h: 3.0, fill: { color: CR }, line: { color: CR } });
  img(s, P + 'simbolo.png', 6.85, 1.35, 2.4, 2.4, 1600, 1600);
  s.addNotes('LAUTARO (≈1 min). Presentamos al equipo y el reto: relanzar la botella reutilizable Hydro de 750 ml de NATURVIA (Ficha 07). Nuestra propuesta se llama TANCAT de NATURVIA. Orden: Lautaro, problema, competencia y marca; Joan, cobranding, propiedad industrial y mejora funcional; Marco, envase, normativa, etiqueta, certificaciones y propuesta final.');
}

// 2 Problema
{
  const s = content('Hydro pierde clientes: fugas, limpieza y peso');
  const stats = [['38 %', 'ha sufrido alguna fuga en la mochila'], ['76 %', 'valora que se limpie con facilidad'], ['65 %', 'prefiere una botella más ligera'], ['160 g', 'pesa Hydro vacía']];
  stats.forEach(([n, l], i) => {
    const x = 0.5 + i * 2.3; card(s, x, 1.25, 2.1, 1.75);
    t(s, n, { x: x + 0.2, y: 1.4, w: 1.7, h: 0.8, fontFace: HF, fontSize: 40, bold: true, color: i === 3 ? K : O });
    t(s, l, { x: x + 0.2, y: 2.25, w: 1.7, h: 0.65, fontSize: 12, color: K });
  });
  t(s, 'Además…', { x: 0.5, y: 3.25, w: 3, h: 0.3, fontSize: 14, bold: true, color: G });
  t(s, bullets(['Boca estrecha: no se limpia por dentro', 'No dice si va al lavavajillas ni a qué temperatura', 'Nombre pequeño y gota que se confunde con otras marcas']), { x: 0.5, y: 3.6, w: 4.4, h: 1.5, fontSize: 13 });
  t(s, bullets(['«100 % ecológico» sin ninguna prueba', 'Faja de cartón: la tienda no puede mostrar el cierre', 'Sin expediente de materiales en contacto con bebidas']), { x: 5.1, y: 3.6, w: 4.4, h: 1.5, fontSize: 13 });
  s.addNotes('LAUTARO (≈1 min). Datos de la Ficha 07 (simulados por el caso): 38 % fugas, 76 % quiere limpieza fácil, 65 % menos peso, 160 g. Doce problemas en total en el informe (bloque 1A). Los más graves: fugas, limpieza, peso, identidad débil y el mensaje «100 % ecológico» sin pruebas.');
}

// 3 Competencia
{
  const s = content('Lo que aprendemos de CamelBak y Nalgene');
  card(s, 0.5, 1.2, 2.2, 3.85, CR); card(s, 2.9, 1.2, 2.2, 3.85, CR);
  img(s, A + 'prodA_camelbak.jpg', 0.6, 1.3, 2.0, 2.3, 700, 700);
  img(s, A + 'prodB_nalgene.jpg', 3.0, 1.3, 2.0, 2.3, 505, 757);
  t(s, [run('CamelBak Chute Mag', { bold: true, breakLine: true }), run('750 ml · ≈169 g · tapón magnético · Tritan Renew 50 % reciclado')], { x: 0.65, y: 3.75, w: 1.9, h: 1.2, fontSize: 11 });
  t(s, [run('Nalgene Wide Mouth Sustain', { bold: true, breakLine: true }), run('1 L · ≈177 g · boca 63 mm · reciclado certificado ISCC')], { x: 3.05, y: 3.75, w: 1.9, h: 1.2, fontSize: 11 });
  const L = [['Boca ancha', 'Nalgene demuestra que la boca ancha resuelve la limpieza.'], ['Tapón cautivo', 'CamelBak: el tapón no se pierde y se bebe rápido.'], ['Menos peso', 'Con copoliéster se puede bajar de 160 g en 750 ml.'], ['Datos, no eslóganes', 'Informan de lavavajillas y del % reciclado certificado.']];
  L.forEach(([h, d], i) => {
    const y = 1.2 + i * 0.97;
    s.addShape(pres.shapes.OVAL, { x: 5.45, y: y + 0.05, w: 0.45, h: 0.45, fill: { color: G }, line: { color: G } });
    t(s, String(i + 1), { x: 5.45, y: y + 0.05, w: 0.45, h: 0.45, fontSize: 14, bold: true, color: W, align: 'center', valign: 'middle' });
    t(s, [run(h, { bold: true, color: G, breakLine: true }), run(d, { fontSize: 12 })], { x: 6.05, y, w: 3.45, h: 0.9, fontSize: 14 });
  });
  s.addNotes('LAUTARO (≈1 min). Dos productos reales: CamelBak Chute Mag 750 ml y Nalgene Wide Mouth Sustain 1 L (datos de las webs oficiales). Nuestro consumidor: estudiantes y deportistas que llevan la botella en la mochila, la rellenan varias veces al día y la cargan todo el día.');
}

// 4 Marca
{
  const s = content('TANCAT: «cerrado» en valenciano');
  card(s, 0.5, 1.2, 3.3, 3.85, CR);
  img(s, P + 'simbolo.png', 0.9, 1.45, 2.5, 2.5, 1600, 1600);
  t(s, 'Boca vista desde arriba + pasador en T + agua retenida. No es una gota.', { x: 0.7, y: 4.05, w: 2.9, h: 0.8, fontSize: 11, color: GR, align: 'center' });
  t(s, [run('Por qué TANCAT', { bold: true, color: G, breakLine: true }), run('Comunica la ventaja principal (no se derrama) y recuerda los tancats de l\'Albufera, campos que retienen el agua. Corto y fácil en castellano e inglés.', { fontSize: 13 })], { x: 4.1, y: 1.2, w: 5.4, h: 1.2 });
  t(s, [run('Descartados', { bold: true, color: G, breakLine: true }), run('BROLLA: existe BROLLADOR D\'AIGUA (cl. 11, agua potable). TANCA: marca idéntica en la UE para artículos de deporte (cl. 28).', { fontSize: 13 })], { x: 4.1, y: 2.5, w: 5.4, h: 1.1 });
  card(s, 4.1, 3.75, 5.4, 1.3, TINT);
  t(s, [run('Marca respaldada', { bold: true, color: G, breakLine: true }), run('«TANCAT de NATURVIA»: identidad propia en el lineal y NATURVIA como garante ante los comercios.', { fontSize: 13 })], { x: 4.3, y: 3.88, w: 5.0, h: 1.1 });
  s.addNotes('LAUTARO (≈1 min). Hydro desaparece porque es genérico y se confunde. Valores: fiabilidad, sencillez y honestidad. Marca mixta (nombre + símbolo) y además registraremos la denominativa TANCAT.');
}

// 5 Ficha visual
{
  const s = content('Ficha visual de marca');
  img(s, P + 'logo.png', 0.5, 1.2, 4.3, 1.24, 1600, 462);
  t(s, '«Tanca bé. Es neteja fàcil.»', { x: 0.5, y: 2.7, w: 4.5, h: 0.45, fontFace: HF, fontSize: 20, bold: true, italic: true, color: O });
  t(s, 'Cierra bien. Se limpia fácil.', { x: 0.5, y: 3.15, w: 4.5, h: 0.35, fontSize: 14, color: GR });
  t(s, [run('Tipografía: ', { bold: true }), run('Inter Display ExtraBold (logo y titulares) · Inter (textos). Licencia libre SIL OFL.')], { x: 0.5, y: 3.75, w: 4.5, h: 0.7, fontSize: 12 });
  t(s, [run('Valores: ', { bold: true }), run('fiabilidad · sencillez · honestidad')], { x: 0.5, y: 4.5, w: 4.5, h: 0.4, fontSize: 12 });
  const sw = [['Verd Albufera', '#0E5A57', G, W], ['Taronja', '#F28C28', O, K], ['Antracita', '#1E2326', K, W], ['Crema', '#F4EFE6', CR, K]];
  sw.forEach(([n, h, c, tc], i) => {
    const x = 5.3 + (i % 2) * 2.15, y = 1.2 + Math.floor(i / 2) * 1.95;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 2.0, h: 1.8, fill: { color: c }, line: { color: i === 3 ? 'D9D2C3' : c }, rectRadius: 0.08 });
    t(s, [run(n, { bold: true, breakLine: true }), run(h, { fontSize: 11 })], { x: x + 0.15, y: y + 1.05, w: 1.7, h: 0.6, fontSize: 13, color: tc });
  });
  s.addNotes('LAUTARO (≈1 min). Verde Albufera: agua dulce, naturaleza y confianza. Naranja: Valencia, energía y deporte; destaca en el lineal. Antracita: contraste. Aquí paso la palabra a Joan.');
}

// 6 Cobranding
{
  const s = content('Cobranding hipotético: TANCAT × Valencia Basket');
  img(s, P + 'cobranding.png', 0.5, 1.15, 4.6, 3.9, 1600, 1294);
  t(s, [run('Edició L\'Alqueria', { bold: true, color: G, breakLine: true }), run('Edición limitada y numerada con los dos logotipos, en la tienda del club y en los comercios de NATURVIA, más una entrega a la cantera.', { fontSize: 12 })], { x: 5.4, y: 1.15, w: 4.1, h: 1.1, fontSize: 14 });
  t(s, [run('Qué aporta cada uno', { bold: true, color: G, breakLine: true }), run('Club: notoriedad y público deportista. NATURVIA: producto útil, fabricación y cumplimiento normativo.', { fontSize: 12 })], { x: 5.4, y: 2.3, w: 4.1, h: 0.95, fontSize: 14 });
  t(s, [run('Licencia de marca por escrito', { bold: true, color: G, breakLine: true }), run('Ley 17/2001, art. 48: 2 temporadas, solo España, el club aprueba cada diseño.', { fontSize: 12 })], { x: 5.4, y: 3.3, w: 4.1, h: 0.8, fontSize: 14 });
  card(s, 5.4, 4.2, 4.1, 0.85, CR);
  t(s, 'Propuesta hipotética: no existe ningún acuerdo real entre NATURVIA y Valencia Basket.', { x: 5.55, y: 4.3, w: 3.8, h: 0.65, fontSize: 11, italic: true, color: GR, valign: 'middle' });
  s.addNotes('JOAN (≈1 min). Encaja por origen valenciano, color naranja y público joven y deportista. Riesgos: exclusividades del club con otras marcas de bebidas; un fallo del producto dañaría a las dos marcas (no lanzar hasta superar los ensayos); crisis de reputación (cláusula de salida); mensajes ambientales exagerados.');
}

// 7 Marcas
{
  const s = content('Búsqueda de marcas: TANCAT está libre en la clase 21');
  img(s, A + 'tmview_tancat_c21.png', 0.5, 1.15, 4.4, 2.08, 1400, 660, { altText: 'TMview TANCAT clase 21' });
  t(s, 'TMview · «TANCAT» · ES, UE y OMPI · clase 21 → «No rows found»', { x: 0.5, y: 3.3, w: 4.4, h: 0.3, fontSize: 10, color: GR });
  t(s, 'Clase 21 de Niza: recipientes domésticos, botellas y cantimploras. Búsqueda del 9-12-2026.', { x: 0.5, y: 3.75, w: 4.4, h: 0.8, fontSize: 12 });
  const rows = [
    ['TANCAT', 'Clase 21: 0 resultados. Otras clases: BOSC TANCAT (41), AMBTOTTANCAT (37)…', 'Elegido'],
    ['BROLLA', 'BROLLADOR D\'AIGUA (M4078880, cl. 11, dispensadores de agua)', 'Descartado'],
    ['TANCA', 'Marca idéntica TANCA en la UE, cl. 28 (deporte)', 'Descartado'],
  ];
  rows.forEach(([n, r, d], i) => {
    const y = 1.15 + i * 1.3; const ok = i === 0;
    card(s, 5.2, y, 4.3, 1.15, ok ? TINT : CR);
    t(s, n, { x: 5.35, y: y + 0.12, w: 2, h: 0.35, fontFace: HF, fontSize: 16, bold: true, color: G });
    t(s, d, { x: 7.85, y: y + 0.12, w: 1.5, h: 0.35, fontSize: 11, bold: true, color: ok ? G : RED, align: 'right' });
    t(s, r, { x: 5.35, y: y + 0.5, w: 4.0, h: 0.6, fontSize: 11 });
  });
  s.addNotes('JOAN (≈1 min). Buscamos en TMview (España, UE y OMPI) y en el localizador de la OEPM. En la OEPM salen 6 marcas con «TANCAT», todas en clases lejanas (06, 19, 30, 37, 41) y con otros elementos: riesgo bajo. Una búsqueda no garantiza el registro: la OEPM examina y terceros pueden oponerse.');
}

// 8 Patente / MU / diseño
{
  const s = content('Patente, modelo de utilidad y diseño: lo que ya existe');
  const C = [
    ['ep3741268_fig2.png', 'Patente EP 3 741 268 B1', 'Tapón antifugas (Pacific Market Int.). Vigente hasta 2040; validación en España sin verificar.', 'No copiar sus reivindicaciones: usamos tapón roscado y boquilla abatible.'],
    ['es1173533_dibujos.png', 'Modelo de utilidad ES 1 173 533 U', 'Juntas herméticas y boquilla extraíble. Caducado por impago de tasas.', 'Dominio público: podemos usar la idea.'],
    ['eud003797091.jpg', 'Diseño UE 003797091-0001', '«Beverage bottles». Protege solo la apariencia. Caducado en 2022.', 'Nuestra forma debe causar otra impresión general.'],
  ];
  C.forEach(([f, h, e, r], i) => {
    const x = 0.5 + i * 3.05;
    card(s, x, 1.15, 2.85, 3.9, CR);
    img(s, A + f, x + 0.15, 1.25, 1.0, 1.42, 636, 900);
    t(s, h, { x: x + 1.25, y: 1.3, w: 1.5, h: 1.3, fontSize: 13, bold: true, color: G, valign: 'middle' });
    t(s, e, { x: x + 0.15, y: 2.8, w: 2.55, h: 1.15, fontSize: 11 });
    t(s, r, { x: x + 0.15, y: 3.95, w: 2.55, h: 1.0, fontSize: 11, bold: true, color: O });
  });
  s.addNotes('JOAN (≈1 min). Registros reales encontrados en Google Patents, Espacenet y eSearch plus (EUIPO). La patente resuelve el mismo problema que nosotros (fugas), por eso hace falta un estudio de libertad de operación antes de fabricar. También vigilamos la solicitud ES 3 080 806 A1 (cantimplora modular, en tramitación).');
}

// 9 Protección
{
  const s = content('Cómo protegemos TANCAT');
  const C = [
    ['Marca', 'Denominativa «TANCAT» + mixta (logo), clase 21 en la OEPM; después, UE.', '10 años renovables', 'Sí'],
    ['Diseño industrial', 'Apariencia de la botella y de la etiqueta colgante.', '5 años, hasta 25', 'Sí'],
    ['Modelo de utilidad', 'Pestillo + indicador de cierre, si los ensayos confirman que es nuevo.', '10 años', 'Quizá'],
    ['Patente', 'No tenemos pruebas de que el cierre supere el estado de la técnica.', '20 años', 'No, por ahora'],
  ];
  C.forEach(([h, d, dur, dec], i) => {
    const x = 0.5 + i * 2.3;
    card(s, x, 1.15, 2.1, 3.0, i < 2 ? TINT : CR);
    t(s, h, { x: x + 0.15, y: 1.3, w: 1.8, h: 0.6, fontFace: HF, fontSize: 16, bold: true, color: G });
    t(s, d, { x: x + 0.15, y: 1.95, w: 1.8, h: 1.3, fontSize: 11 });
    t(s, dur, { x: x + 0.15, y: 3.3, w: 1.8, h: 0.3, fontSize: 11, color: GR });
    t(s, dec, { x: x + 0.15, y: 3.65, w: 1.8, h: 0.35, fontSize: 14, bold: true, color: O });
  });
  t(s, [run('Si algo parecido está protegido: ', { bold: true, color: G }), run('comprobar si está vigente en España, leer las reivindicaciones, rediseñar o pedir licencia y encargar un informe de libertad de operación.')], { x: 0.5, y: 4.35, w: 9, h: 0.7, fontSize: 12 });
  s.addNotes('JOAN (≈1 min). Fuentes: Ley 17/2001 de Marcas, Ley 20/2003 de diseño (y Reg. UE 2024/2822), Ley 24/2015 de Patentes. No afirmamos que el cierre sea patentable.');
}

// 10 Mejora funcional
{
  const s = content('Mejora funcional: cierra bien y se limpia fácil');
  img(s, P + 'cierre.png', 0.5, 1.15, 4.6, 2.61, 1600, 908);
  card(s, 0.5, 4.0, 4.6, 1.05, CR);
  t(s, [run('Pendiente de ensayo: ', { bold: true, color: RED }), run('estanqueidad (24 h invertida), migraciones, lavavajillas, caída a 1,5 m y peso real.')], { x: 0.65, y: 4.1, w: 4.3, h: 0.85, fontSize: 11, valign: 'middle' });
  const R = [['Doble junta + pestillo', 'Anillo naranja visible si el tapón no está bien cerrado.'], ['Boca ancha de 56 mm', 'Cabe la mano o un cepillo; base plana para el lineal.'], ['4 piezas, lavavajillas', 'Se desmonta sin herramientas (bandeja superior).'], ['Copoliéster sin bisfenoles', '≈105–120 g estimados frente a 160 g. Uso de 0 a 60 °C.']];
  R.forEach(([h, d], i) => {
    const y = 1.15 + i * 0.98;
    s.addShape(pres.shapes.OVAL, { x: 5.45, y: y + 0.05, w: 0.45, h: 0.45, fill: { color: O }, line: { color: O } });
    t(s, String(i + 1), { x: 5.45, y: y + 0.05, w: 0.45, h: 0.45, fontSize: 14, bold: true, color: K, align: 'center', valign: 'middle' });
    t(s, [run(h, { bold: true, color: G, breakLine: true }), run(d, { fontSize: 12 })], { x: 6.05, y, w: 3.45, h: 0.9, fontSize: 14 });
  });
  s.addNotes('JOAN (≈1 min). Mantenemos 750 ml como pide la dirección. Elegimos copoliéster y no acero: el acero pesa más y no deja ver si está limpia. Tritan es marca de Eastman: sin autorización diremos «copoliéster sin bisfenoles». Paso la palabra a Marco.');
}

// 11 Envase
{
  const s = content('Envase: etiqueta colgante en lugar de faja');
  img(s, P + 'caja.png', 0.5, 1.15, 4.6, 2.69, 1600, 937);
  t(s, 'Caja de 12 uds de cartón reciclado (336 × 256 × 250 mm) y palé europeo.', { x: 0.5, y: 3.9, w: 4.6, h: 0.5, fontSize: 11, color: GR });
  card(s, 5.4, 1.15, 4.1, 1.75, TINT);
  t(s, [run('A · Etiqueta colgante de cartón ✔', { bold: true, color: G, breakLine: true }), run('Se engancha al asa del tapón: el cliente prueba el cierre sin romper nada. Un solo material, 6–8 g, contenedor azul.', { fontSize: 12 })], { x: 5.55, y: 1.25, w: 3.8, h: 1.6, fontSize: 14 });
  card(s, 5.4, 3.05, 4.1, 1.35, CR);
  t(s, [run('B · Caja con ventana de PET ✘', { bold: true, color: RED, breakLine: true }), run('Hay que romperla para probar el cierre; mezcla PET y cartón; 40–60 g.', { fontSize: 12 })], { x: 5.55, y: 3.15, w: 3.8, h: 1.2, fontSize: 14 });
  t(s, 'Eliminamos la faja y no añadimos bolsa ni blíster: la botella se protege sola.', { x: 0.5, y: 4.55, w: 9, h: 0.5, fontSize: 13, bold: true, color: G });
  s.addNotes('MARCO (≈1 min). Tres niveles: primario (etiqueta colgante 70 × 140 mm), secundario (caja de 12), terciario (palé europeo). Elegimos A porque cumple la condición de la tienda: exponerla de pie y mostrar el cierre sin abrir ningún embalaje.');
}

// 12 Normativa
{
  const s = content('Normativa que nos afecta');
  const N = [
    ['Reg. (UE) 2025/40 (PPWR)', 'Desde 12-08-2026: envase mínimo y reciclable; etiqueta armonizada en 2028.'],
    ['RD 1055/2022 · Ley 7/2022', 'Indicar el contenedor (azul); prohibido «respetuoso con el medio ambiente»; RAP.'],
    ['Reg. 1935/2004 · 10/2011', 'Materiales en contacto con bebidas: migraciones y declaración de conformidad.'],
    ['Reg. (UE) 2024/3190', 'Prohíbe el BPA en estos materiales: por eso copoliéster sin bisfenoles.'],
  ];
  N.forEach(([h, d], i) => {
    const y = 1.15 + i * 0.85;
    t(s, h, { x: 0.5, y, w: 2.8, h: 0.75, fontSize: 13, bold: true, color: G, valign: 'middle' });
    t(s, d, { x: 3.4, y, w: 3.0, h: 0.75, fontSize: 11, valign: 'middle' });
  });
  card(s, 6.8, 1.15, 2.7, 1.75, TINT);
  t(s, [run('RAP: SÍ', { fontFace: HF, fontSize: 22, bold: true, color: G, breakLine: true }), run('Etiqueta y caja son envases: registro y sistema colectivo (SCRAP).', { fontSize: 11 })], { x: 6.95, y: 1.25, w: 2.4, h: 1.6 });
  card(s, 6.8, 3.05, 2.7, 1.75, CR);
  t(s, [run('SDDR: NO', { fontFace: HF, fontSize: 22, bold: true, color: RED, breakLine: true }), run('Solo para botellas de bebida de un solo uso. TANCAT se vende vacía y es reutilizable.', { fontSize: 11 })], { x: 6.95, y: 3.15, w: 2.4, h: 1.6 });
  s.addNotes('MARCO (≈1 min). La PPWR se aplica al envase (etiqueta, caja, palé), no a la botella, que es el producto. Diferencia: reciclado (ya fue residuo), reciclable (puede reciclarse), biodegradable (sin plazo definido, no vale como alegación) y compostable (UNE-EN 13432; no lo afirmamos).');
}

// 13 Etiqueta
{
  const s = content('Etiqueta: todo lo obligatorio, nada engañoso');
  img(s, P + 'tag_front.png', 0.5, 1.1, 2.0, 4.0, 798, 1590);
  img(s, P + 'tag_back.png', 2.65, 1.1, 2.0, 4.0, 798, 1590);
  t(s, 'Obligatorio en la etiqueta', { x: 5.0, y: 1.15, w: 4.5, h: 0.35, fontSize: 14, bold: true, color: G });
  t(s, bullets(['Producto, modelo y responsable (GPSR, RD 1468/1988)', 'Materiales e instrucciones de uso seguro (Reg. 1935/2004)', 'Lote y trazabilidad (grabado en la base)', 'Contenedor azul para el cartón (RD 1055/2022)', 'En castellano (TRLGDCU, art. 18)']), { x: 5.0, y: 1.55, w: 4.5, h: 2.2, fontSize: 12 });
  card(s, 5.0, 3.85, 4.5, 1.2, CR);
  t(s, [run('No ponemos: ', { bold: true, color: RED }), run('marcado CE (no aplica), «sin BPA» (lo exige la ley, presentarlo como ventaja es engañoso) ni sellos que no tenemos.')], { x: 5.15, y: 3.95, w: 4.2, h: 1.0, fontSize: 12, valign: 'middle' });
  s.addNotes('MARCO (≈1 min). Analizamos el marcado de CamelBak y Nalgene (bloque 5A). Nuestra etiqueta colgante: frontal con marca, capacidad y ventajas; reverso con materiales, instrucciones, temperatura, responsable y contenedor. Lo marcado como pendiente o simulado se cambiaría en la versión impresa.');
}

// 14 Greenwashing
{
  const s = content('Adiós al «100 % ecológico»');
  card(s, 0.5, 1.15, 4.3, 1.4, CR);
  t(s, '«100 % ecológico»', { x: 0.7, y: 1.3, w: 3.9, h: 0.7, fontFace: HF, fontSize: 28, bold: true, color: RED, strike: 'sngStrike', align: 'center' });
  t(s, 'Genérico, absoluto y sin pruebas', { x: 0.7, y: 2.0, w: 3.9, h: 0.4, fontSize: 13, color: K, align: 'center' });
  t(s, bullets(['Directiva (UE) 2024/825: lista negra de alegaciones genéricas', 'Ley 3/1991 de Competencia Desleal y TRLGDCU: actos de engaño', 'RD 1055/2022, art. 13: prohibido en envases']), { x: 0.5, y: 2.8, w: 4.3, h: 2.2, fontSize: 12 });
  card(s, 5.1, 1.15, 4.4, 1.6, TINT);
  t(s, [run('Lo que diremos ✔', { bold: true, color: G, breakLine: true }), run('«Botella reutilizable. Úsala durante años y lávala sin complicaciones.»', { italic: true, breakLine: true }), run('«Esta etiqueta es de papel-cartón: contenedor azul.»', { italic: true })], { x: 5.25, y: 1.25, w: 4.1, h: 1.45, fontSize: 12 });
  t(s, [run('Objetivo futuro, solo con certificado', { bold: true, color: G, breakLine: true }), run('FSC®: cartón de bosques gestionados o reciclado (etiqueta y caja).', { breakLine: true }), run('ISCC PLUS: % reciclado por balance de masas, si toda la cadena se certifica.')], { x: 5.1, y: 3.0, w: 4.4, h: 2.0, fontSize: 12 });
  s.addNotes('MARCO (≈1 min). España no ha transpuesto aún la Directiva 2024/825 (procedimiento de infracción de mayo de 2026), pero la frase ya es engañosa con la normativa vigente. No reproducimos logotipos FSC ni ISCC porque no tenemos licencia.');
}

// 15 Antes / después
{
  const s = content('Antes y después: de Hydro a TANCAT');
  img(s, P + 'antes_despues.png', 0.5, 1.1, 4.4, 4.0, 1600, 1406);
  const R = [['Nombre', 'Hydro + gota', 'TANCAT de NATURVIA'], ['Cierre', 'Rosca simple, fugas', 'Doble junta + pestillo'], ['Boca', 'Estrecha', '56 mm, 4 piezas'], ['Peso', '160 g', '≈105–120 g (est.)'], ['Envase', 'Faja que tapa', 'Etiqueta colgante'], ['Mensaje', '«100 % ecológico»', 'Información verificable']];
  const rows = [[{ text: '', options: { fill: { color: W } } }, { text: 'Hydro', options: { bold: true, color: GR } }, { text: 'TANCAT', options: { bold: true, color: G } }]]
    .concat(R.map(([a, b, c]) => [{ text: a, options: { bold: true, color: G } }, { text: b, options: { color: GR } }, { text: c, options: { bold: true, color: K } }]));
  s.addTable(rows, { x: 5.2, y: 1.15, w: 4.3, colW: [1.0, 1.45, 1.85], fontFace: BF, fontSize: 12, rowH: 0.52, border: { type: 'solid', pt: 0.75, color: 'D9D2C3' }, valign: 'middle', margin: 0.06 });
  s.addNotes('MARCO (≈1 min). Ficha técnica comparativa (bloque 7A). Mismos 750 ml; Ø 78 × 235 mm. Todo lo que aún no está probado lo indicamos como pendiente: no afirmamos que sea estanca, segura ni certificada hasta tener los ensayos.');
}

// 16 Conclusiones
{
  const s = pres.addSlide({ masterName: 'OSCURO' });
  t(s, 'Conclusiones', { x: 0.6, y: 0.5, w: 8.8, h: 0.7, fontFace: HF, fontSize: 30, bold: true, color: W });
  const C = [['Producto', 'Resolvemos fugas, limpieza y peso sin cambiar los 750 ml.'], ['Marca', 'TANCAT es distintiva, valenciana y está libre en la clase 21.'], ['Honestidad', 'Cumplimos la normativa y quitamos lo que no podemos demostrar.']];
  C.forEach(([h, d], i) => {
    const x = 0.6 + i * 3.0;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.5, w: 2.75, h: 2.0, fill: { color: '17706C' }, line: { color: '17706C' }, rectRadius: 0.08 });
    t(s, h, { x: x + 0.2, y: 1.65, w: 2.35, h: 0.45, fontFace: HF, fontSize: 18, bold: true, color: O });
    t(s, d, { x: x + 0.2, y: 2.15, w: 2.35, h: 1.25, fontSize: 13, color: W });
  });
  t(s, '¿Preguntas?', { x: 0.6, y: 3.95, w: 5, h: 0.7, fontFace: HF, fontSize: 30, bold: true, color: W });
  t(s, 'Tanca bé. Es neteja fàcil.', { x: 0.6, y: 4.6, w: 5, h: 0.4, fontSize: 15, italic: true, color: O });
  img(s, P + 'logo_neg.png', 6.6, 4.1, 2.9, 0.84, 1600, 462);
  s.addNotes('LOS TRES (≈1 min). Cada uno dice una conclusión: Lautaro (producto), Joan (marca), Marco (honestidad). Luego, turno de preguntas.');
}

pres.writeFile({ fileName: OUT }).then(f => console.log('wrote', f));
