// Curso 2: tu área de cliente. Se graba en obraweb.es con un negocio de ejemplo
// (las respuestas de la API se simulan: no se enseña ningún cliente real ni ningún código de verdad).
const C_=require('./comun.js');const {G,sl,caja,cajaQuieta,ir,clic,union,bajarA,cap,paso,correr}=C_;
const URL='https://obraweb.es/';
const DEMO_WEB='https://obraweb-demo.obraweb.es/';
const p=()=>G.p;

cap('Entrar en tu área');
paso('a-web','Tu área de cliente está en nuestra web, obraweb punto es. Arriba del todo tienes el botón: Área de clientes.',['área','clientes'],async()=>{const r=await caja('header a.menu-cli');await ir(r,60);return r});
paso('a-clic','Púlsalo, y se abre la pantalla para entrar.',['púlsalo'],async()=>{const r=await caja('header a.menu-cli');await clic(r);await p().waitForSelector('#codigo');await sl(1200);return await cajaQuieta('#f-login')});
paso('a-codigo','Te pide tu código. Es el que te mandamos por WhatsApp cuando dejamos tu web funcionando. Empieza por ce, ele, i.',['código','whatsapp'],async()=>{const r=await cajaQuieta('#codigo');await ir(r);return r});
paso('a-sin','Si lo has perdido, pulsa: sin código. Se abre WhatsApp para pedírnoslo, y te lo volvemos a mandar.',['perdido','whatsapp'],async()=>{const r=await cajaQuieta('[data-wa-ayuda]');await ir(r);return r});
paso('a-entrar','Escribe tu código aquí, y pulsa Entrar.',['escribe','entrar'],async()=>{const r=await cajaQuieta('#codigo');await clic(r);await p().keyboard.type('CLI-EJEMPLO1',{delay:130});await sl(600);const b=await cajaQuieta('#f-login button');await clic(b);return union(r,b)});
paso('a-hola','Te recibe un saludo con el nombre de tu negocio. En unos segundos se quita solo, o pulsa encima para quitarlo.',['saludo','negocio'],async()=>{await sl(2600);await p().mouse.move(640,470,{steps:30});await p().mouse.down();await sl(80);await p().mouse.up();await sl(1200);return null});

cap('Tu página');
paso('a-plan','Esta es tu área. Arriba ves tu plan y el nombre de tu negocio. Es solo tuya: nadie más la ve.',['plan','tuya'],async()=>{const r=await cajaQuieta('main section');await ir(r);return r});

cap('Los tres botones');
paso('a-ver','El primer botón, ver mi web, abre tu web tal y como la ven tus clientes.',['ver','web'],async()=>{const r=await caja('#b-web');await ir(r);await p().$eval('#b-web',a=>a.target='_self');await clic(r);await p().waitForURL(/obraweb-demo/);await p().waitForLoadState('networkidle').catch(()=>{});await sl(1200);await p().mouse.move(640,400,{steps:20});await p().mouse.wheel(0,450);await sl(1500);return null});
paso('a-volver','Para volver a tu área, usa la flecha de atrás del navegador.',['atrás'],async()=>{await sl(800);await p().goBack();await p().waitForSelector('#v-app:not([hidden])');await sl(1200);return await cajaQuieta('#b-web')});
paso('a-editar','El segundo, editar mi web, abre el editor, para cambiar textos, fotos y botones tú mismo. Lo explicamos paso a paso en el curso del editor, que tienes más abajo.',['editar','editor'],async()=>{const r=await cajaQuieta('#b-editar');await ir(r);return r});
paso('a-cambio','Y el tercero, pedir un cambio, te abre WhatsApp con un mensaje ya escrito para nosotros. Si prefieres no tocar nada, nos lo pides por aquí y lo hacemos nosotros.',['whatsapp','nosotros'],async()=>{const r=await cajaQuieta('#b-wa');await ir(r);return r});

cap('Reseñas de Google');
paso('a-res','Más abajo, las reseñas de Google. Es lo primero que miran tus clientes antes de llamarte.',['reseñas','google'],async()=>{await bajarA('#s-resenas');return await cajaQuieta('#s-resenas')});
paso('a-qr','Este es tu código QR. Quien lo escanea con la cámara del móvil llega directo a tu página para dejarte una reseña.',['qr','reseña'],async()=>{const r=await cajaQuieta('#qr');await ir(r);return r});
paso('a-dqr','Con descargar QR lo guardas como imagen, para imprimirlo y ponerlo en el mostrador, en la factura o en el coche de trabajo.',['descargar','imprimirlo'],async()=>{const r=await cajaQuieta('#b-qr');await clic(r);await sl(800);return union(r,await cajaQuieta('#qr'))});
paso('a-msg','Al lado tienes un mensaje ya escrito para pedir la reseña. Lo puedes cambiar a tu gusto: haz clic, y escribe.',['mensaje','escribe'],async()=>{const r=await cajaQuieta('#msg-resena');await clic(r);await p().keyboard.press('Control+End');await p().keyboard.type(' ¡Muchas gracias!',{delay:90});await sl(500);return r});
paso('a-enviar','Enviar por WhatsApp abre tu WhatsApp con ese mensaje. Solo tienes que elegir a qué cliente mandarlo.',['enviar','whatsapp'],async()=>{const r=await cajaQuieta('#b-enviar-resena');await ir(r);return r});
paso('a-copiar','Y copiar lo copia, para pegarlo donde quieras: un mensaje, un correo o Instagram.',['copiar','pegarlo'],async()=>{const r=await cajaQuieta('#b-copiar-resena');await clic(r);await sl(600);return union(r,await cajaQuieta('#toast:not([hidden])'))});

cap('La placa NFC');
paso('a-nfc','Esta es la placa NFC de reseñas. Tu cliente acerca el móvil a la placa, y se le abre tu página de reseñas. Sin apps y sin buscar nada.',['placa','móvil'],async()=>{await bajarA('#s-nfc');return await cajaQuieta('#s-nfc')});
paso('a-nfc2','Te la mandamos ya configurada con tu enlace. Cuesta veinticinco euros, con IVA incluido.',['configurada','veinticinco'],async()=>{const r=await cajaQuieta('#nfc-precio');await ir(r);return union(r,await cajaQuieta('#b-nfc'))});
paso('a-nfc3','Para pedirla, pulsa comprar ahora, y pagas con tarjeta de forma segura. Si tienes alguna duda, pregúntanos aquí.',['comprar','duda'],async()=>{const a=await cajaQuieta('#b-nfc');await ir(a);await sl(2600);const b=await cajaQuieta('#nfc-dudas');await ir(b);return union(a,b)});

cap('Cursos y guías');
paso('a-rec','Al final están los recursos: cursos en vídeo y guías para sacarle partido a tu web.',['cursos','guías'],async()=>{await bajarA('#recursos');return await cajaQuieta('[data-curso]')});
paso('a-curso','El curso del editor lo ves aquí mismo. Pulsa el capítulo que quieras, y va directo a esa parte.',['capítulo','directo'],async()=>{await p().$eval('[data-curso] video',v=>v.muted=true);const r=await caja('[data-cap="4"]');await clic(r);await sl(2500);return union(r,await cajaQuieta('[data-curso] video'))});
paso('a-pausa','Para pararlo, pulsa encima del vídeo.',['pararlo'],async()=>{await p().$eval('[data-curso] video',v=>v.pause());const r=await cajaQuieta('[data-curso] video');await ir(r);return r});
paso('a-guia','Debajo tienes guías cortas. Pulsa una para abrirla, y otra vez para cerrarla.',['guías','abrirla'],async()=>{const s='#recursos details summary';await bajarA('#recursos details','center');const r=await cajaQuieta(s);await clic(r);await sl(3500);const g=await cajaQuieta('#recursos details');await clic(await cajaQuieta(s));return g});

cap('Salir');
paso('a-salir','Y para salir, pulsa salir, arriba a la derecha. En tu propio móvil no hace falta: se queda abierta para la próxima vez.',['salir','móvil'],async()=>{await p().evaluate(()=>scrollTo({top:0,behavior:'smooth'}));await sl(1000);const r=await cajaQuieta('#b-salir');await ir(r);return r});

correr({
  meta:{titulo:['TU ÁREA','DE CLIENTE'],subtitulo:'Tu web, tus reseñas y tus cursos, en un solo sitio',serie:'MINI FORMACIÓN · 2/3',
    intro:'En este curso te enseñamos tu área de cliente: cómo entrar, qué hace cada botón, y cómo usarla para pedir reseñas en Google.',introClave:['área','reseñas'],
    outro:'Y si algo no te sale, escríbenos por WhatsApp desde tu área de cliente, y te ayudamos.',outroClave:['whatsapp','ayudamos']},
  url:URL,
  contexto:{permissions:['clipboard-read','clipboard-write']},
  preparar:async(ctx)=>{
    const {RECURSOS_BASE}=await import('../../web/netlify/lib/clientes.mjs');
    const recursos=RECURSOS_BASE.filter(r=>!r.planes.length||r.planes.includes('web'));recursos.sort((a,b)=>(b.tipo==='curso')-(a.tipo==='curso'));
    const datos={token:'demo',usuario:{rol:'cliente'},tiene:true,
      cliente:{negocio:'Barbería Ejemplo',plan:'web',planNombre:'Página web',web:DEMO_WEB,resenas:'https://g.page/r/ejemplo/review'},
      recursos,tienda:{nfc:{activo:true,precio:'25 €',video:'',pago:'https://buy.stripe.com/7sY5kDasKeZO8NUbKj5ZC07'}}};
    await ctx.route(/obraweb\.es\/api\/(equipo|sitios)\//,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(datos)}));
  },
});
