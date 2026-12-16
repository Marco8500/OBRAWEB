// Genera dist/index.html con las tarjetas y la zona de la profesora cifradas (AES-GCM, clave PBKDF2 del código).
const fs=require('fs'),{webcrypto:{subtle},randomBytes}=require('crypto');
const D=__dirname,data=JSON.parse(fs.readFileSync(D+'/snowflake-data.json','utf8'));
const b64=b=>Buffer.from(b).toString('base64'),te=new TextEncoder();
async function enc(pass,salt,text){
  const k=await subtle.importKey('raw',te.encode(pass),'PBKDF2',false,['deriveKey']);
  const key=await subtle.deriveKey({name:'PBKDF2',salt:te.encode(salt),iterations:150000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt']);
  const iv=randomBytes(12);return {iv:b64(iv),ct:b64(await subtle.encrypt({name:'AES-GCM',iv},key,te.encode(text)))};
}
(async()=>{
  const cards={};
  for(const [n,items] of Object.entries(data.cards))
    cards[n]=await enc(data.codes[n],'card-'+n,items.map(([t,b])=>`<div class="item"><h4>${t}</h4>${b}</div>`).join(''));
  const codes=Object.entries(data.codes).map(([n,c])=>`<div><b>${n.split('-').map(w=>w[0].toUpperCase()+w.slice(1)).join(' ')}</b> · ${c}</div>`).join('');
  const teacher=await enc(data.teacherCode,'teacher',fs.readFileSync(D+'/snowflake-teacher.html','utf8').replace('%CODES%',codes));
  let html=fs.readFileSync(D+'/snowflake-store-mystery.html','utf8')
    .replace('/*ENC_CARDS*/null',JSON.stringify(cards)).replace('/*ENC_TEACHER*/null',JSON.stringify(teacher));
  fs.mkdirSync(D+'/dist',{recursive:true});fs.writeFileSync(D+'/dist/index.html',html);
  console.log('dist/index.html',html.length,'bytes');
})();
