// Guardado. Siempre en localStorage; si la app se abre dentro de Claude, también en la cuenta privada del usuario.
// INTEGRACIÓN PENDIENTE (Supabase): basta con crear otro objeto como Cloud (start / push) contra una tabla
// (user_id, key, u, d) con RLS y Supabase Auth. El resto de la app no cambia.
const PREFIX='evolve:';
const LS={get(k){try{return localStorage.getItem(PREFIX+k)}catch{return null}},set(k,v){try{localStorage.setItem(PREFIX+k,v);return true}catch{return false}},del(k){try{localStorage.removeItem(PREFIX+k)}catch{}},
 keys(){try{return Object.keys(localStorage).filter(k=>k.startsWith(PREFIX+'c.')).map(k=>k.slice(PREFIX.length+2))}catch{return[]}}};

const blank=()=>({profile:null,settings:{hideNum:false,water:2000,targets:null,rem:[
 {id:'r1',t:'08:00',n:'Rutina facial de mañana',on:false},{id:'r2',t:'18:00',n:'Entrenar',on:false},{id:'r3',t:'22:30',n:'Rutina de noche y a dormir',on:false}]},
 habits:[],foods:[],favs:[],meals:[],routines:[],active:null,workouts:[],products:[],am:DEF_AM,pm:DEF_PM,convos:[],days:{}});
let S=blank();
const meta={};      // clave -> {u: última modificación, j: JSON guardado}
const dayJson={};   // fecha -> JSON del día sin la marca u
const clone=o=>JSON.parse(JSON.stringify(o));

// El estado se trocea para que ningún documento crezca sin límite.
function split(s){
 const c={profile:{profile:s.profile,settings:s.settings},habits:{habits:s.habits},food:{foods:s.foods,favs:s.favs,meals:s.meals},train:{routines:s.routines,active:s.active},care:{products:s.products,am:s.am,pm:s.pm}};
 for(const w of s.workouts)(c['w'+quarter(w.date)]??={workouts:[]}).workouts.push(w);
 for(const v of s.convos)(c['v'+v.date.slice(0,4)]??={convos:[]}).convos.push(v);
 for(const d in s.days)(c['d'+d.slice(0,7)]??={days:{}}).days[d]=s.days[d];
 return c;
}
const quarter=d=>d.slice(0,4)+'q'+Math.ceil(+d.slice(5,7)/3);
const strip=d=>{const{u,...x}=d;return JSON.stringify(x)};
function put(key,data){ // vuelca un trozo en S
 const k=key[0];
 if(/^w\d/.test(key)){S.workouts=S.workouts.filter(w=>quarter(w.date)!==key.slice(1)).concat(data?.workouts||[])}
 else if(/^v\d/.test(key)){S.convos=S.convos.filter(v=>v.date.slice(0,4)!==key.slice(1)).concat(data?.convos||[])}
 else if(k==='d'&&/^d\d/.test(key)){for(const d in S.days)if(d.startsWith(key.slice(1)))delete S.days[d];Object.assign(S.days,data?.days||{})}
 else{const b=blank(),src=data||{};const f={profile:['profile','settings'],habits:['habits'],food:['foods','favs','meals'],train:['routines','active'],care:['products','am','pm']}[key]||[];
  for(const x of f)S[x]=src[x]===undefined?b[x]:src[x];if(key==='profile')S.settings={...b.settings,...S.settings}}
}
function loadLocal(){
 for(const k of LS.keys()){try{const o=JSON.parse(LS.get('c.'+k));meta[k]={u:o.u,j:JSON.stringify(o.d)};put(k,o.d)}catch{}}
 for(const d in S.days)dayJson[d]=strip(S.days[d]);
}
let localFail=false;
function save(){
 const now=Date.now();
 for(const d in S.days){const j=strip(S.days[d]);if(dayJson[d]!==j){dayJson[d]=j;S.days[d].u=now}}
 const c=split(S);for(const k in meta)if(!(k in c))c[k]=null; // trozo vaciado
 for(const k in c){const j=JSON.stringify(c[k]);if(meta[k]?.j===j)continue;
  meta[k]={u:now,j};if(!LS.set('c.'+k,JSON.stringify({u:now,d:c[k]})))localFail=true;Cloud.push(k)}
}
// Une lo remoto con lo local: los días, uno a uno; lo demás, gana lo más reciente.
function merge(key,u,d){
 const m=meta[key];
 if(m&&m.u===u)return false;
 if(/^d\d/.test(key)){
  const mine=m?JSON.parse(m.j)?.days||{}:{},theirs=d?.days||{},out={};
  const cut=!d?u:m&&m.j==='null'?m.u:0; // borrado total: fuera lo anterior
  for(const x of new Set([...Object.keys(mine),...Object.keys(theirs)])){const a=mine[x],b=theirs[x],w=!a?b:!b?a:(a.u||0)>=(b.u||0)?a:b;if((w.u||0)>cut)out[x]=w}
  const data=Object.keys(out).length?{days:out}:null,j=JSON.stringify(data),same=j===JSON.stringify(d);
  const changed=!m||m.j!==j;put(key,data);for(const x in out)dayJson[x]=strip(out[x]);
  meta[key]={u:same?u:Date.now(),j};LS.set('c.'+key,JSON.stringify({u:meta[key].u,d:data}));if(!same)Cloud.push(key);
  return changed;
 }
 if(m&&m.u>u){Cloud.push(key);return false}
 put(key,d);meta[key]={u,j:JSON.stringify(d)};LS.set('c.'+key,JSON.stringify({u,d}));return true;
}
const Cloud={
 state:'local',ready:false,col:null,q:new Set(),busy:false,t:0,available:()=>!!window.claude?.use,
 async start(onChange){
  this.state='connecting';
  const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]);
  const id=db&&user?await user.id():null;
  if(!id){this.state='local';return 'local'}
  this.col=db.collection('data/users/'+id);
  return new Promise(res=>{
   this.col.onSnapshot(sn=>{
    if(sn.metadata.fromCache&&!this.ready)return;
    let ch=false;const seen=new Set();
    for(const x of sn.docs){const v=x.data();seen.add(x.id);if(x.metadata.hasPendingWrites||typeof v.d!=='string')continue;try{ch=merge(x.id,v.u,JSON.parse(v.d))||ch}catch(e){console.warn('EVOLVE: dato remoto ilegible',x.id)}}
    if(!this.ready){this.ready=true;this.state='ok';for(const k in meta)if(!seen.has(k))this.push(k);this.kick();res('ok')}
    if(ch)onChange();
   },()=>{this.ready=false;this.state='error';res('error');onChange()});
  });
 },
 push(k){this.q.add(k);if(this.ready)this.kick()},
 kick(){this.t||=setTimeout(()=>{this.t=0;this.flush()},700)} /* sin reiniciar la espera: los avisos remotos la aplazarían sin fin */,
 async flush(){
  if(this.busy||!this.ready)return;this.busy=true;
  while(this.q.size){const k=this.q.values().next().value;this.q.delete(k);const m=meta[k];if(!m)continue;
   try{await this.col.doc(k).set({u:m.u,d:m.j});this.state='ok';this.fail=0}
   catch(e){this.q.add(k);this.state='error';this.fail=(this.fail||0)+1;if(this.fail<5&&e?.code!=='invalid_argument'&&e?.code!=='quota_exceeded')setTimeout(()=>this.kick(),3000*this.fail);break}}
  this.busy=false;
 }
};
// Fotos de la piel: solo en este dispositivo (IndexedDB).
const Photos={
 db(){return this.p??=new Promise((ok,no)=>{const r=indexedDB.open('evolve',1);r.onupgradeneeded=()=>r.result.createObjectStore('photos',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})},
 async tx(mode,fn){const d=await this.db();return new Promise((ok,no)=>{const t=d.transaction('photos',mode),r=fn(t.objectStore('photos'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)})},
 all(){return this.tx('readonly',s=>s.getAll()).then(a=>a.sort((x,y)=>x.date<y.date?-1:x.date>y.date?1:x.at-y.at))},
 add(o){return this.tx('readwrite',s=>s.put(o))},del(id){return this.tx('readwrite',s=>s.delete(id))},clear(){return this.tx('readwrite',s=>s.clear())}
};
