// Grabación automática del curso del editor (15 min), sincronizada con la voz.
// 1) node editor-curso.js textos  -> pasos.json (texto de cada paso)
// 2) python: voz de cada paso -> duraciones.json
// 3) CODIGO=... node editor-curso.js grabar  -> vídeo + marcas.json (la grabación espera a que acabe la voz de cada paso)
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const MODO=process.argv[2]||'textos', DIR=process.env.SALIDA||'.', URL='https://editor-obraweb.entraia.workers.dev/__editor';
const W=1920,H=1080;let p,f,t0;
const sl=(ms)=>p.waitForTimeout(ms);
const caja=async(sel)=>{const e=await p.$(sel);return e?await e.boundingBox():null};
const cajaF=async(sel,centrar=true)=>{const e=await f().$(sel);if(!e)return null;if(centrar){await e.evaluate(x=>x.scrollIntoView({block:'center'}));await sl(500)}return await e.boundingBox()};
const ir=async(r,pasos=40)=>{if(!r)return;await p.mouse.move(r.x+r.width/2,r.y+r.height/2,{steps:pasos});await sl(350)};
const clic=async(r)=>{if(!r)return;await ir(r);await p.mouse.down();await sl(90);await p.mouse.up();await sl(600)};
const union=(...rs)=>{rs=rs.filter(Boolean);if(!rs.length)return null;const x=Math.min(...rs.map(r=>r.x)),y=Math.min(...rs.map(r=>r.y));return {x,y,width:Math.max(...rs.map(r=>r.x+r.width))-x,height:Math.max(...rs.map(r=>r.y+r.height))-y}};
const P='#panel-in ';
const pBtn=(t)=>caja(`${P}button:has-text("${t}")`);
const fila=(l)=>`${P}.fila:has(label:text-is("${l}"))`;
const tab=async(n)=>{const r=await caja(`.pestanas button:nth-child(${n})`);await clic(r);await sl(700);return await caja('#panel')};
const rango=async(l,de,a)=>{const r=await caja(fila(l)+' .rango input');if(!r)return null;await ir({x:r.x+r.width*de-2,y:r.y,width:4,height:r.height});await p.mouse.down();await p.mouse.move(r.x+r.width*a,r.y+r.height/2,{steps:35});await p.mouse.up();await sl(500);return await caja(fila(l))};
const segm=async(l,t)=>{const r=await caja(fila(l)+` button:has-text("${t}")`);await clic(r);return await caja(fila(l))};
const inter=async(l)=>{const r=await caja(`${P}label.interruptor:has-text("${l}")`);await clic(r);return r};
const color=async(l,v)=>{const s=fila(l)+' input[type=color]';const r=await caja(s);await ir(r);await p.$eval(s,(i,v)=>{i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))},v);await sl(500);return await caja(fila(l))};
const escribirEn=async(sel,txt,borrar=true)=>{const r=await caja(sel);await clic(r);if(borrar){await p.keyboard.press('Control+A')}await p.keyboard.type(txt,{delay:75});await sl(400);return r};
const elegido=()=>cajaF('[data-obw-sel]');
const elegirF=async(sel)=>{const r=await cajaF(sel);await clic(r);await sl(500);return r};
const lib=async(k)=>{await p.$eval(`.bloque[data-k="${k}"]`,e=>e.scrollIntoView({block:'center'}));await sl(300);const r=await caja(`.bloque[data-k="${k}"]`);await clic(r);await sl(900);const s=await elegido();return union(r,s)};
const abrirLib=async()=>{if(await p.$('#libreria[hidden]')){await clic(await caja('#b-anadir'));await sl(700)}};
const cerrarLib=async()=>{if(!(await p.$('#libreria[hidden]'))){await clic(await caja('#b-anadir'));await sl(500)}};
const menu=async(v)=>{if(await p.$('#menu-mas[hidden]'))await clic(await caja('#b-mas'));await sl(500);const r=await caja(`#menu-mas button[data-v="${v}"]`);await clic(r);await sl(1200);return await caja('.velo .ventana')};
const cerrarV=async()=>{const r=await caja('.velo [data-cerrar]');if(r)await clic(r)};
const hoverF=async(sel)=>{const r=await cajaF(sel);await ir(r,45);await sl(500);return r};
const deshacer=async()=>{await clic(await caja('#b-deshacer'))};

// ---------------------------------------------------------------- pasos
const C=[];let capA='';const cap=(t)=>{capA=t};
const paso=(id,texto,clave,accion)=>C.push({id,cap:capA,texto,clave,accion});

cap('Entrar en el editor');
paso('entrar1','Para entrar en el editor, ve a tu área de cliente y pulsa el botón Editar mi web. Se abre esta pantalla.',['editar'],async()=>{await ir(await caja('input'));return await caja('.caja')});
paso('entrar2','Si te pide un código, escribe el mismo con el que entras a tu área de cliente, y pulsa Entrar.',['código','entrar'],async()=>{const r=await caja('input');await clic(r);await p.keyboard.type(process.env.CODIGO||'',{delay:110});await sl(500);await clic(await caja('.caja button, button:has-text("Entrar")'));await p.waitForSelector('#v-barra:not([hidden])');await sl(1500);return null});

cap('La barra de arriba');
paso('barra','Esta es la pantalla del editor. Vamos a ver primero la barra de arriba, botón por botón, sin prisa.',['barra'],async()=>{const r=await caja('#v-barra');await ir({x:r.x+200,y:r.y,width:10,height:r.height});await p.mouse.move(r.x+r.width-200,r.y+r.height/2,{steps:120});return r});
paso('nombre','A la izquierda ves el nombre de tu web. Así sabes siempre qué web estás cambiando.',['nombre'],async()=>{const r=await caja('#v-barra .marca');await ir(r);return r});
paso('anadir','El botón Añadir abre la lista de cosas que puedes poner en tu web. Lo veremos con calma más adelante.',['añadir'],async()=>{const r=await caja('#b-anadir');await ir(r);return r});
paso('pagina','Este desplegable sirve para cambiar de página, si tu web tiene más de una. Ahora estamos en la página de inicio.',['página','inicio'],async()=>{const r=await caja('#b-pagina');await ir(r);return r});
paso('deshacer','Estas dos flechas son deshacer y rehacer. Si te equivocas, la de la izquierda lo deja como estaba. La de la derecha lo vuelve a poner.',['deshacer','rehacer'],async()=>{const a=await caja('#b-deshacer'),b=await caja('#b-rehacer');await ir(a);await sl(1800);await ir(b);return union(a,b)});
paso('vistas','Con estos dos botones ves tu web como en un ordenador, o como en un móvil.',['ordenador','móvil'],async()=>{const a=await caja('#b-pc'),b=await caja('#b-movil');await ir(a);await sl(1200);await ir(b);return union(a,b)});
paso('estado','Aquí te avisa de si tienes cambios sin guardar. Ahora pone: todo guardado.',['guardado'],async()=>{const r=await caja('#b-estado');await ir(r);return r});
paso('guardar','Y el botón naranja, Guardar, publica tus cambios. Hasta que no lo pulses, nadie ve lo que has cambiado.',['guardar','publica'],async()=>{const r=await caja('#b-guardar');await ir(r);return r});
paso('mas','Por último, los tres puntos abren más opciones.',['tres','puntos'],async()=>{const r=await caja('#b-mas');await clic(r);await sl(400);return union(r,await caja('#menu-mas'))});
paso('mas2','Título y Google. Colores y tipo de letra. Páginas. Fotos y archivos. El historial de versiones. Y una ayuda rápida. Las veremos una a una al final del vídeo.',['google','colores','historial'],async()=>{for(const v of ['pagina','colores','paginas','archivos','versiones','codigo','ver','ayuda']){await ir(await caja(`#menu-mas button[data-v="${v}"]`),18);await sl(700)}const r=await caja('#menu-mas');const pn=await caja('#panel');await clic({x:pn.x+pn.width/2,y:pn.y+pn.height-120,width:2,height:2});return r});

cap('Las tres zonas');
paso('lienzo','Debajo de la barra, en el centro, está tu web, tal y como la ve la gente.',['web'],async()=>{const r=await caja('#lienzo');await ir({x:r.x+r.width*0.4,y:r.y+r.height*0.4,width:10,height:10});return r});
paso('panel','Y a la derecha está el panel. Ahora te dice: pincha en lo que quieras cambiar. Aquí saldrán siempre las opciones.',['panel','opciones'],async()=>{const r=await caja('#panel');await ir({x:r.x+r.width/2,y:r.y+150,width:4,height:4});return r});
paso('hover','Cuando pasas el ratón por encima de algo, se marca con una línea y te dice qué es: un título, un texto, un botón. Así sabes qué vas a tocar.',['línea','título','botón'],async()=>{await hoverF('h1');await sl(1200);await hoverF('h1 ~ p, header + * p');await sl(1200);const r=await hoverF('a.btn-1');return r});

cap('Elegir algo');
paso('clic','Para elegir algo, haz un clic. Por ejemplo, en el título grande.',['clic'],async()=>elegirF('h1'));
paso('herr0','Fíjate: encima sale su nombre, título, y una barrita con herramientas. Vamos a ver qué hace cada una.',['barrita','herramientas'],async()=>{const r=await caja('#sobre .herr');await ir(r);return r});
paso('herr1','El primer icono, los puntitos, sirve para arrastrarlo a otro sitio. La flecha que sube en esquina elige lo que lo contiene, la caja de fuera.',['arrastrarlo','contiene'],async()=>{const a=await caja('#sobre [data-h="arrastrar"]');await ir(a);await sl(2600);const b=await caja('#sobre [data-h="padre"]');await ir(b);return union(a,b)});
paso('herr2','Las dos flechas lo suben o lo bajan. Este icono lo duplica, y la papelera lo borra.',['suben','bajan','duplica','borra'],async()=>{let u=null;for(const h of ['subir','bajar','duplicar','borrar']){const r=await caja(`#sobre [data-h="${h}"]`);await ir(r,25);await sl(900);u=union(u,r)}return u});
paso('pestanas','Y en el panel de la derecha salen sus opciones, en tres pestañas: contenido, estilo y avanzado.',['contenido','estilo','avanzado'],async()=>{let u=null;for(let n=1;n<=3;n++){const r=await caja(`.pestanas button:nth-child(${n})`);await ir(r,25);await sl(800);u=union(u,r)}return u});

cap('Escribir textos');
paso('dbl','Para cambiar lo que pone, haz doble clic encima del texto. Sale un borde azul: ya puedes escribir.',['doble','azul'],async()=>{const r=await cajaF('h1');await ir(r);await p.mouse.dblclick(r.x+r.width*0.5,r.y+r.height*0.5);await sl(800);return r});
paso('escribe','Borra lo que quieras y escribe lo tuyo, como en un documento de texto.',['escribe'],async()=>{await f().evaluate(()=>{const h=document.querySelector('h1');const s=getSelection();const g=document.createRange();g.selectNodeContents(h);s.removeAllRanges();s.addRange(g)});await sl(600);await p.keyboard.type('Tu barbería, ahora con web propia.',{delay:85});return await cajaF('h1',false)});
paso('formato','Mientras escribes, en el panel tienes negrita, cursiva, subrayado, y un botón para poner un enlace.',['negrita','cursiva','enlace'],async()=>{const r=await caja(P+'.formato');let u=r;for(const b of await p.$$(P+'.formato button')){const q=await b.boundingBox();await ir(q,20);await sl(450)}return u});
paso('esc','Cuando termines, pulsa la tecla escape, o haz clic fuera. Listo, ya está cambiado.',['escape','listo'],async()=>{await sl(1200);await p.keyboard.press('Escape');await sl(800);return await cajaF('h1',false)});
paso('tam','En el panel también eliges el tamaño del título. H1 es el más grande. Usa un solo H1 por página, para el título principal. Ayuda a Google.',['h1','google'],async()=>{const r=await caja(fila('Tamaño'));let u=r;for(const b of await p.$$(fila('Tamaño')+' button')){await ir(await b.boundingBox(),20);await sl(600)}return u||await caja('#panel')});
paso('parrafo','Los textos normales también se pueden cambiar desde el panel, en este cuadro. Haz clic en el texto, y escribe aquí.',['panel','cuadro'],async()=>{const t=await elegirF('h1 ~ p, h1 + p');await sl(500);const r=await escribirEn(P+'textarea','Cortes, arreglos de barba y afeitado clásico. Pide tu cita por WhatsApp.');return union(r,t)});

cap('El estilo');
paso('estilo','Ahora la pestaña estilo. Aquí cambias cómo se ve, sin tocar lo que pone. Volvemos al título.',['estilo'],async()=>{await elegirF('h1');return await tab(2)});
paso('color','Color: pulsa el cuadrito y elige el color que quieras. Lo ves cambiar al momento.',['color'],async()=>{await color('Color','#f97316');await sl(1500);return await color('Color','#0b192c')});
paso('tamano','Tamaño: arrastra la barrita a un lado o a otro, y la letra se hace más grande o más pequeña.',['tamaño','grande','pequeña'],async()=>{await rango('Tamaño',0.5,0.62);await sl(800);return await rango('Tamaño',0.62,0.45)});
paso('grosor','Grosor: normal, media o negrita.',['grosor','negrita'],async()=>{await segm('Grosor','Normal');await sl(900);return await segm('Grosor','Negrita')});
paso('alinear','Alineación: a la izquierda, al centro o a la derecha.',['alineación','centro'],async()=>{await segm('Alineación','Centro');await sl(1500);return await segm('Alineación','Izq')});
paso('mayus','Con estos interruptores lo pones en cursiva o todo en mayúsculas. Se encienden y se apagan con un clic.',['cursiva','mayúsculas'],async()=>{const r=await inter('Todo en mayúsculas');await sl(1500);await inter('Todo en mayúsculas');return r});
paso('huecos','Hueco encima y hueco debajo dejan más o menos aire alrededor.',['hueco','aire'],async()=>{await rango('Hueco encima',0.02,0.3);await sl(700);return await rango('Hueco encima',0.3,0.02)});
paso('quitar','Y si no te gusta cómo ha quedado, quitar los cambios de estilo lo deja como venía.',['quitar'],async()=>{const r=await pBtn('Quitar los cambios de estilo');await ir(r);return r});

cap('Avanzado: ocultar');
paso('avanzado','La pestaña avanzado sirve sobre todo para ocultar cosas.',['avanzado','ocultar'],async()=>tab(3));
paso('ocultar','Puedes ocultarlo a todos, solo en el móvil, o solo en el ordenador. Por ejemplo, si una parte se ve muy cargada en pantalla pequeña.',['móvil','ordenador'],async()=>{const r=await inter('Ocultar en el móvil');await sl(1500);return union(r,await cajaF('h1',false))});
paso('ocultar2','Lo oculto se ve transparente aquí en el editor, para que lo puedas recuperar. Lo volvemos a mostrar.',['transparente','recuperar'],async()=>{await sl(1500);const r=await inter('Ocultar en el móvil');return r});
paso('ancla','Lo de abajo, el nombre para enlazar, sirve para que un botón te lleve justo hasta aquí. Si no lo necesitas, déjalo vacío.',['enlazar'],async()=>{const r=await caja(P+'.col:has(label:has-text("Nombre"))');await ir(r);return r});

cap('Los botones');
paso('boton','Ahora un botón. Haz clic en él.',['botón'],async()=>{await f().evaluate(()=>{const h=document.querySelector('h1');let c=h.parentElement;while(c&&!c.querySelector('a.btn-1'))c=c.parentElement;c.querySelector('a.btn-1').setAttribute('data-demo','1')});return await elegirF('a[data-demo]')});
paso('btxt','Para cambiar lo que pone el botón, haz doble clic encima, y escribe.',['doble','escribe'],async()=>{const r=await cajaF('a[data-demo]',false);await p.mouse.dblclick(r.x+r.width*0.4,r.y+r.height/2);await sl(700);await f().evaluate(()=>{const a=document.querySelector('a[data-demo]');const t=[...a.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());const g=document.createRange();if(t)g.selectNodeContents(t);else g.selectNodeContents(a);const s=getSelection();s.removeAllRanges();s.addRange(g)});await p.keyboard.type('Pide tu cita ',{delay:85});await sl(500);await p.keyboard.press('Escape');await sl(500);await elegirF('a[data-demo]');return await cajaF('a[data-demo]',false)});
paso('accion','Y aquí abajo eliges qué pasa al pulsarlo: abrir WhatsApp, llamar por teléfono, enviar un email, ir a otra parte de la página, a otra página, o a otra web.',['whatsapp','llamar','email'],async()=>{const s=P+'select';const r=await caja(s);await ir(r);for(const v of ['llamar','email','whatsapp']){await p.selectOption(s,v);await sl(1300)}return await caja(P+'.sec:has(h3:has-text("Al pulsarlo"))')});
paso('wanum','Si eliges WhatsApp, pon tu número con el treinta y cuatro delante, todo junto.',['número','treinta'],async()=>escribirEn(P+'input[placeholder="34600111222"]','34600111222'));
paso('wamsg','Y aquí, el mensaje que te llegará ya escrito. Así sabes que ese cliente viene de tu web.',['mensaje'],async()=>escribirEn(P+'textarea[placeholder="Hola, vengo de vuestra web"]','Hola, vengo de vuestra web y quiero pedir cita'));
paso('bestilo','En la pestaña estilo del botón cambias su fondo, el color de la letra y lo redondas que son las esquinas.',['fondo','esquinas'],async()=>{await tab(2);await sl(600);await rango('Esquinas',0.9,0.2);await sl(900);return await rango('Esquinas',0.2,0.9)});

cap('Las fotos');
paso('foto','Para cambiar una foto, haz clic en ella.',['foto'],async()=>{await tab(1);return await elegirF('img.corta')});
paso('subir','Pulsa cambiar foto y elige una de tu ordenador o de tu móvil. Se sube sola, ya preparada para que tu web no vaya lenta.',['cambiar','sube'],async()=>{const b=await pBtn('Cambiar foto');const [fc]=await Promise.all([p.waitForEvent('filechooser',{timeout:6000}).catch(()=>null),clic(b)]);if(fc)await fc.setFiles(path.join(__dirname,'foto-ejemplo.jpg'));await sl(3500);return union(b,await elegido())});
paso('alt','En qué se ve en la foto, escribe lo que sale. Lo lee Google, y las personas que usan un lector de pantalla.',['google'],async()=>escribirEn(P+'.col:has(label:has-text("Qué se ve")) input','Interior de la barbería'));
paso('festilo','Y en estilo eliges el ancho, las esquinas, la sombra, y cómo encaja la foto en su hueco.',['ancho','sombra'],async()=>{await tab(2);await sl(500);await rango('Esquinas',0.2,0.6);await sl(800);return await caja('#panel')});

cap('Añadir cosas nuevas');
paso('lib1','Vamos con lo más útil: añadir cosas. Primero eliges dónde, haciendo clic en algo. Por ejemplo, en este texto.',['dónde'],async()=>{await tab(1);await f().evaluate(()=>scrollTo(0,0));await sl(500);return await elegirF('h1 ~ p, h1 + p')});
paso('lib2','Ahora pulsa añadir. A la izquierda se abre una columna con todo lo que puedes poner.',['añadir','columna'],async()=>{await abrirLib();return await caja('#libreria')});
paso('lib3','Está ordenada en grupos: básicos, multimedia, secciones y avanzado. Hay dos formas de usarla: con un clic, se pone debajo de lo que tengas elegido. O arrastrándolo, al sitio exacto que quieras.',['clic','arrastrándolo'],async()=>{const r=await caja('#libreria');await p.mouse.move(r.x+r.width/2,r.y+80,{steps:30});await p.mouse.move(r.x+r.width/2,r.y+r.height-80,{steps:120});await p.mouse.move(r.x+r.width/2,r.y+120,{steps:60});return r});
paso('b-titulo','Título: pone un título nuevo. Le haces doble clic, y escribes el tuyo.',['título'],async()=>{const r=await lib('titulo');const s=await elegido();await p.mouse.dblclick(s.x+s.width/2,s.y+s.height/2);await sl(500);await p.keyboard.press('Control+A');await p.keyboard.type('Nuestros servicios',{delay:80});await p.keyboard.press('Escape');return r});
paso('b-texto','Texto: un párrafo para explicar lo que quieras.',['texto'],async()=>lib('texto'));
paso('b-boton','Botón: un botón normal. En el panel eliges a dónde lleva, como hemos visto antes.',['botón'],async()=>lib('boton'));
paso('b-wa','WhatsApp: un botón de WhatsApp ya preparado. Solo tienes que poner tu número.',['whatsapp','número'],async()=>{const r=await lib('whatsapp');await escribirEn(P+'input[placeholder="34600111222"]','34600111222');return r});
paso('b-imagen','Imagen: deja un hueco para una foto. Pulsa cambiar foto y pones la tuya.',['imagen','foto'],async()=>lib('imagen'));
paso('b-icono','Icono: un dibujito. En el panel eliges entre muchos, y les cambias el color y el tamaño.',['icono','color'],async()=>{const r=await lib('icono');const ic=await p.$$(P+'.iconos button');if(ic[5]){await clic(await ic[5].boundingBox());await sl(600)}if(ic[11]){await clic(await ic[11].boundingBox())}return union(r,await caja(P+'.iconos'))});
paso('b-lista','Lista: una lista de puntos. Con añadir un punto pones uno más.',['lista','punto'],async()=>{const r=await lib('lista');const b=await pBtn('+ Añadir un punto');await clic(b);return union(r,b)});
paso('b-sep','Separador: una línea fina para separar partes.',['separador','línea'],async()=>lib('separador'));
paso('b-esp','Espacio: deja aire entre dos cosas. Con altura lo haces más grande o más pequeño.',['espacio','altura'],async()=>{const r=await lib('espacio');await rango('Altura',0.15,0.35);return r});
paso('b-video','Vídeo: pegas aquí el enlace de tu vídeo de YouTube, y se ve dentro de tu web.',['vídeo','youtube'],async()=>{const r=await lib('video');const q=await caja(P+'.col:has(label:has-text("Enlace del vídeo")) input');await ir(q);return union(r,q)});
paso('b-mapa','Mapa: escribe tu dirección, y sale el mapa para que te encuentren.',['mapa','dirección'],async()=>{const r=await lib('mapa');const q=await caja(P+'.col:has(label:has-text("Dirección")) input');await ir(q);return union(r,q)});
paso('b-galeria','Galería: varias fotos juntas. Haces clic en cada una, y la cambias.',['galería'],async()=>lib('galeria'));
paso('b-seccion','Ahora las secciones. Una sección es una parte nueva de la página, de lado a lado, con su propio fondo.',['sección','fondo'],async()=>lib('seccion'));
paso('b-columnas','Foto y texto: una foto a un lado y el texto al otro. Va muy bien para presentar un servicio.',['foto','texto'],async()=>lib('columnas'));
paso('b-tarjetas','Tres tarjetas: tres cajitas iguales, por ejemplo para tres servicios. Esta la vamos a arrastrar: mantén pulsado, y muévela. La línea te marca dónde va a caer.',['arrastrar','línea'],async()=>{await p.$eval('.bloque[data-k="tarjetas"]',e=>e.scrollIntoView({block:'center'}));await sl(300);const bl=await caja('.bloque[data-k="tarjetas"]');const fb=await caja('#lienzo');await ir(bl);await p.mouse.down();for(let i=1;i<=70;i++){await p.mouse.move(bl.x+bl.width/2+(fb.x+fb.width*0.45-bl.x-bl.width/2)*i/70,bl.y+bl.height/2+(fb.y+fb.height*0.75-bl.y-bl.height/2)*i/70);await sl(30)}await sl(1500);await p.mouse.up();await sl(1500);return union(bl,await elegido())});
paso('b-preg','Preguntas: las preguntas frecuentes. El cliente pulsa una, y se abre la respuesta. En el panel escribes la pregunta y la respuesta.',['preguntas','respuesta'],async()=>{const r=await lib('preguntas');await sl(500);const d=await cajaF('[data-obw-sel] details',false);if(d)await clic(d);return union(r,await caja('#panel'))});
paso('b-opinion','Opinión: para poner lo que dice un cliente. Pon solo opiniones reales, y con su permiso.',['opinión','reales'],async()=>lib('opinion'));
paso('b-horario','Horario: tu horario en una tabla. Cambias cada día con doble clic.',['horario'],async()=>lib('horario'));
paso('b-html','Y código HTML es para cosas especiales, como un calendario de reservas que te den hecho. Si no sabes lo que es, no lo necesitas.',['especiales'],async()=>{await p.$eval('.bloque[data-k="html"]',e=>e.scrollIntoView({block:'center'}));await sl(300);const r=await caja('.bloque[data-k="html"]');await ir(r);return r});
paso('corchetes','Un detalle importante: lo que no sabemos de tu negocio sale como ejemplo, para que lo cambies por lo tuyo. No lo dejes así.',['ejemplo','tuyo'],async()=>{await cerrarLib();return await elegido()});

cap('Mover, duplicar y borrar');
paso('mov1','Para mover algo, elígelo, y arrastra los puntitos de su barrita hasta donde quieras. Por ejemplo, este botón de WhatsApp.',['mover','puntitos'],async()=>{await f().evaluate(()=>scrollTo(0,0));await elegirF('a[href*="wa.me/34600111222"]');await sl(600);const a=await caja('#sobre [data-h="arrastrar"]');await ir(a);await p.mouse.down();await p.mouse.move(a.x+60,a.y+150,{steps:80});await sl(1500);await p.mouse.up();await sl(1200);return union(a,await elegido())});
paso('mov2','O con las flechas, más fácil: una sube, y la otra baja.',['sube','baja'],async()=>{const s=await caja('#sobre [data-h="subir"]');await clic(s);await sl(1400);const b=await caja('#sobre [data-h="bajar"]');await clic(b);return union(s,b,await elegido())});
paso('dup','Duplicar hace una copia justo debajo. Muy útil para tener dos tarjetas o dos botones iguales.',['duplicar','copia'],async()=>{const d=await caja('#sobre [data-h="duplicar"]');await clic(d);await sl(800);return union(d,await elegido())});
paso('borrar','Y la papelera lo borra. También vale la tecla suprimir.',['papelera','suprimir'],async()=>{const d=await caja('#sobre [data-h="borrar"]');await clic(d);return d});
paso('desh','Si borras algo sin querer, pulsa deshacer, arriba. Vuelve a estar.',['deshacer'],async()=>{const r=await caja('#b-deshacer');await clic(r);await sl(900);return union(r,await elegido())});
paso('padre','Y si quieres elegir la caja entera y no solo un trozo, usa la flecha que sube en esquina. Cada clic elige la caja de fuera.',['caja','fuera'],async()=>{await elegirF('a[data-demo]');const r=await caja('#sobre [data-h="padre"]');await clic(r);await sl(900);await clic(await caja('#sobre [data-h="padre"]'));return await elegido()});

cap('Las secciones y sus fondos');
paso('secfondo','Cuando eliges una sección, en el panel puedes ponerle una foto de fondo, con poner foto. Y quitarla con quitar.',['foto','fondo'],async()=>{const r=await caja(P+'.sec:has-text("Imagen de fondo")')||await caja('#panel');await ir(r);return r});
paso('secdentro','Con añadir algo aquí dentro, lo que elijas de la columna se mete dentro de esa sección.',['dentro'],async()=>{const r=await pBtn('+ Añadir algo aquí dentro');await ir(r);return r});
paso('seclista','Y aquí abajo ves todo lo que tiene dentro. Si haces clic en uno, lo eliges.',['dentro'],async()=>{const r=await caja(P+'.sec:last-of-type');await ir(r);return r});

cap('Ver cómo queda en el móvil');
paso('movil','Antes de guardar, mira siempre cómo queda en el móvil. Pulsa este botón.',['móvil'],async()=>{const r=await caja('#b-movil');await clic(r);await sl(800);return r});
paso('movil2','Así te ven la mayoría de tus clientes. Baja con la rueda del ratón, y revisa que todo se lee bien y no se sale nada.',['mayoría','revisa'],async()=>{const r=await caja('#lienzo');await ir({x:r.x+r.width/2,y:r.y+r.height/2,width:2,height:2});for(let i=0;i<6;i++){await p.mouse.wheel(0,300);await sl(700)}return r});
paso('pc','Y con este otro vuelves a verlo como en el ordenador.',['ordenador'],async()=>{const r=await caja('#b-pc');await clic(r);await f().evaluate(()=>scrollTo(0,0));return r});

cap('Guardar y publicar');
paso('cambios','Fíjate que arriba ahora pone: cambios sin guardar. Nadie los ve todavía.',['sin','guardar'],async()=>{const r=await caja('#b-estado');await ir(r);return r});
paso('guarda','Pulsa guardar. En unos segundos pone: todo guardado. Y ya está publicado en tu web.',['guardar','publicado'],async()=>{const r=await caja('#b-guardar');await clic(r);await sl(2500);return union(r,await caja('#b-estado'))});

cap('Más opciones');
paso('m-pagina','Ahora sí, los tres puntos. Título y Google: aquí pones cómo sale tu web en Google, el título y una frase que la describe.',['google'],async()=>menu('pagina'));
paso('m-colores','Colores y tipo de letra: cambias los colores de tu marca y la letra de toda la web de una vez.',['colores','letra'],async()=>{await cerrarV();return await menu('colores')});
paso('m-paginas','Páginas: ves las páginas de tu web, y saltas a la que quieras.',['páginas'],async()=>{await cerrarV();return await menu('paginas')});
paso('m-archivos','Fotos y archivos: todas las fotos que hay en tu web, juntas.',['fotos'],async()=>{await cerrarV();return await menu('archivos')});
paso('m-versiones','Historial de versiones: cada vez que guardas se queda una copia. Si algo sale mal, vuelves a una anterior con un clic.',['historial','copia'],async()=>{await cerrarV();return await menu('versiones')});
paso('m-ayuda','Y cómo se usa: un resumen de todo esto, con los atajos de teclado, por si lo olvidas.',['resumen','atajos'],async()=>{await cerrarV();return await menu('ayuda')});
paso('atajos','Los más útiles: control zeta para deshacer, control ese para guardar, y suprimir para borrar.',['deshacer','guardar','borrar'],async()=>{await sl(600);return await caja('.velo .ventana')});
paso('fin','Y ya está. Con esto puedes cambiar todo lo de tu web tú mismo.',['tú','mismo'],async()=>{await cerrarV();await f().evaluate(()=>scrollTo({top:0}));return null});

// ---------------------------------------------------------------- ejecución
(async()=>{
  if(MODO==='textos'){fs.writeFileSync(path.join(DIR,'pasos.json'),JSON.stringify(C.map(({id,cap,texto,clave})=>({id,cap,texto,clave})),null,1));console.log(C.length,'pasos');return}
  const dur=JSON.parse(fs.readFileSync(path.join(DIR,'duraciones.json'),'utf8'));
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:W,height:H},recordVideo:{dir:path.join(DIR,'crudo'),size:{width:W,height:H}}});
  await ctx.addInitScript(fs.readFileSync(path.join(__dirname,'cursor.js'),'utf8'));
  p=await ctx.newPage();f=()=>p.frame({url:/__editar/});
  // dejar el sitio de prueba como al principio
  await p.goto(URL);await p.fill('input',process.env.CODIGO);await p.keyboard.press('Enter');await p.waitForSelector('#v-barra:not([hidden])');
  await p.evaluate(async()=>{const h={authorization:'Bearer '+sessionStorage.getItem('obw_sitio'),'content-type':'application/json'};await fetch('/__api/restaurar',{method:'POST',headers:h,body:JSON.stringify({ruta:'index.html',version:1})})});
  await p.evaluate(()=>sessionStorage.clear());await p.goto(URL);await sl(1500);
  await p.evaluate(()=>{const d=document.createElement('div');d.id='sinc';d.style.cssText='position:fixed;inset:0;background:#ff0000;z-index:2147483647';document.body.appendChild(d)});
  const tf=Date.now();await sl(500);await p.evaluate(()=>document.getElementById('sinc').remove());await sl(800);
  t0=Date.now();const M=[{n:'sinc',t:+((tf-t0)/1000).toFixed(2)}];
  for(const s of C){const ini=Date.now();const m={n:s.id,t:+((ini-t0)/1000).toFixed(2),r:null};M.push(m);
    await sl(700);try{m.r=await s.accion()||null}catch(e){console.log('FALLO',s.id,e.message.split('\n')[0])}
    const falta=(dur[s.id]||2)*1000+900-(Date.now()-ini);if(falta>0)await sl(falta);}
  M.push({n:'fin-grab',t:+((Date.now()-t0)/1000).toFixed(2)});
  fs.writeFileSync(path.join(DIR,'marcas.json'),JSON.stringify(M,null,1));
  const v=p.video();await ctx.close();console.log('video',await v.path());
  const c2=await b.newContext();const p2=await c2.newPage();await p2.goto(URL);await p2.fill('input',process.env.CODIGO);await p2.keyboard.press('Enter');await p2.waitForSelector('#v-barra:not([hidden])');
  await p2.evaluate(async()=>{const h={authorization:'Bearer '+sessionStorage.getItem('obw_sitio'),'content-type':'application/json'};await fetch('/__api/restaurar',{method:'POST',headers:h,body:JSON.stringify({ruta:'index.html',version:1})})});
  await b.close();
})();
