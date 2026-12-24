// Piezas comunes de las grabaciones de los cursos (área de clientes y asistente).
// Cada curso define sus pasos {id, cap, texto, clave, accion} y llama a correr().
//   node <curso>.js textos  -> pasos.json + meta.json
//   node <curso>.js grabar  -> vídeo + marcas.json (espera a que acabe la voz de cada paso)
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const W=1280,H=720,K=1.5;   // se graba a 1280x720 y el vídeo sale a 1920x1080: todo se ve más grande
const G={p:null};
const sl=(ms)=>G.p.waitForTimeout(ms);
const caja=async(sel)=>{const e=await G.p.$(sel);if(!e)return null;await e.evaluate(x=>{const r=x.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight-20)x.scrollIntoView({block:'center',behavior:'smooth'})});await sl(800);return await e.boundingBox()};
const cajaQuieta=async(sel)=>{const e=await G.p.$(sel);return e?await e.boundingBox():null};
const ir=async(r,pasos=40)=>{if(!r)return;await G.p.mouse.move(r.x+r.width/2,r.y+r.height/2,{steps:pasos});await sl(350)};
const clic=async(r)=>{if(!r)return;await ir(r);await G.p.mouse.down();await sl(90);await G.p.mouse.up();await sl(600)};
const union=(...rs)=>{rs=rs.filter(Boolean);if(!rs.length)return null;const x=Math.min(...rs.map(r=>r.x)),y=Math.min(...rs.map(r=>r.y));return {x,y,width:Math.max(...rs.map(r=>r.x+r.width))-x,height:Math.max(...rs.map(r=>r.y+r.height))-y}};
const bajarA=async(sel,bloque='start')=>{await G.p.$eval(sel,(e,b)=>{const y=e.getBoundingClientRect().top+scrollY-(b==='start'?90:(innerHeight-e.offsetHeight)/2);scrollTo({top:Math.max(0,y),behavior:'smooth'})},bloque);await sl(1100)};

const C=[];let capA='';
const cap=(t)=>{capA=t};
const paso=(id,texto,clave,accion)=>C.push({id,cap:capA,texto,clave,accion});

async function correr({meta,url,contexto={},preparar,limpiar}){
  const MODO=process.argv[2]||'textos',DIR=process.env.SALIDA||'.';
  if(MODO==='textos'){fs.writeFileSync(path.join(DIR,'pasos.json'),JSON.stringify(C.map(({id,cap,texto,clave})=>({id,cap,texto,clave})),null,1));fs.writeFileSync(path.join(DIR,'meta.json'),JSON.stringify(meta,null,1));console.log(C.length,'pasos');return}
  const dur=JSON.parse(fs.readFileSync(path.join(DIR,'duraciones.json'),'utf8'));
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:W,height:H},acceptDownloads:true,recordVideo:{dir:path.join(DIR,'crudo'),size:{width:W*K,height:H*K}},...contexto});
  await ctx.addInitScript(fs.readFileSync(path.join(__dirname,'cursor.js'),'utf8'));
  const p=G.p=await ctx.newPage();
  if(preparar)await preparar(ctx,p);
  await p.goto(url,{waitUntil:'networkidle'});await sl(1500);
  await p.evaluate(()=>{const d=document.createElement('div');d.id='sinc';d.style.cssText='position:fixed;inset:0;background:#ff0000;z-index:2147483647';document.body.appendChild(d)});
  const tf=Date.now();await sl(500);await p.evaluate(()=>document.getElementById('sinc').remove());await sl(800);
  const t0=Date.now();const M=[{n:'sinc',t:+((tf-t0)/1000).toFixed(2)}];
  for(const s of C){const ini=Date.now();const m={n:s.id,t:+((ini-t0)/1000).toFixed(2),r:null};M.push(m);
    await sl(700);try{m.r=await s.accion()||null}catch(e){console.log('FALLO',s.id,e.message.split('\n')[0])}
    const falta=(dur[s.id]||2)*1000+900-(Date.now()-ini);if(falta>0)await sl(falta);}
  for(const m of M)if(m.r)m.r={x:m.r.x*K,y:m.r.y*K,width:m.r.width*K,height:m.r.height*K};
  M.push({n:'fin-grab',t:+((Date.now()-t0)/1000).toFixed(2)});
  fs.writeFileSync(path.join(DIR,'marcas.json'),JSON.stringify(M,null,1));
  const v=p.video();await ctx.close();const crudo=await v.path();
  // Playwright no escala: deja la imagen arriba a la izquierda y el resto gris. Se recorta y se escala a 1920x1080.
  require('child_process').execFileSync('ffmpeg',['-loglevel','error','-y','-i',crudo,'-vf',`crop=${W}:${H}:0:0,scale=${W*K}:${H*K}:flags=lanczos`,'-c:v','libx264','-crf','14','-preset','fast','-pix_fmt','yuv420p',path.join(DIR,'crudo','escalado.mp4')]);
  fs.unlinkSync(crudo);console.log('video',path.join(DIR,'crudo','escalado.mp4'));
  if(limpiar)await limpiar(b);
  await b.close();
}
module.exports={G,sl,caja,cajaQuieta,ir,clic,union,bajarA,cap,paso,correr,C};
