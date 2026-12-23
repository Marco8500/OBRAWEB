// Cálculos: fechas, plan, hábitos y estadísticas. Sin tocar la pantalla.
const pad=n=>String(n).padStart(2,'0');
const iso=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const dt=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12)};
const addD=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return iso(d)};
const wd=s=>(dt(s).getDay()+6)%7; // 0 = lunes
const monday=s=>addD(s,-wd(s));
const diffD=(a,b)=>Math.round((dt(b)-dt(a))/864e5);
const range=(end,n)=>Array.from({length:n},(_,i)=>addD(end,i-n+1));
const today=()=>iso();
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const num=v=>{const n=parseFloat(String(v??'').replace(',','.'));return Number.isFinite(n)?n:null};
const fmt=(n,d=0)=>n==null?'–':n.toLocaleString('es-ES',{maximumFractionDigits:d,useGrouping:'always'});
const avg=a=>{a=a.filter(x=>x!=null);return a.length?a.reduce((x,y)=>x+y,0)/a.length:null};
const sum=a=>a.reduce((x,y)=>x+y,0);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const D=s=>S.days[s]||{};                       // leer
const day=s=>S.days[s]??={tr:trainDay(s)};      // escribir

// ---- Perfil y plan
const age=(p=S.profile)=>p?p.age+Math.floor(diffD(p.ageAt,today())/365.25):0;
const minor=(p=S.profile)=>!!p&&age(p)<18;
const hideNum=()=>minor()||S.settings.hideNum;
const curWeight=()=>{const k=Object.keys(S.days).filter(d=>S.days[d].weight).sort().pop();return k&&k>=S.profile.weightAt?S.days[k].weight:S.profile.weight};
const bmi=(w,h)=>w/((h/100)**2);
const sleepGoal=()=>minor()?8.5:7.5;
function nutrition(p=S.profile,w=curWeight()){
 const a=age(p),b=bmi(w,p.height);
 if(a<18)return{minor:true,p:Math.round(w*1.5),pr:[Math.round(w*1.4),Math.round(w*1.6)]};
 const sex={h:5,m:-161}[p.sex]??-78,bmr=10*w+6.25*p.height-5*a+sex,tdee=bmr*ACTIVITY[p.activity][1];
 let adj={musculo:.08,definir:-.18,comp:-.12,fuerza:0,condicion:0}[p.goal],note='';
 if(adj<0&&b<20){adj=0;note='Tu peso ya está en la parte baja para tu altura, así que el plan no recorta calorías. Si quieres bajar, háblalo antes con un profesional.'}
 if(b<18.5)note='Tu peso está por debajo de lo habitual para tu altura. Coméntalo con tu médico o un dietista antes de seguir un plan.';
 const k=Math.round(Math.max(tdee*(1+adj),bmr,p.sex==='m'?1300:1500)/10)*10;
 const ref=b>27?25*(p.height/100)**2:w; // con mucho peso, la referencia evita objetivos disparados
 const pr=Math.round(ref*({definir:2.1,comp:2}[p.goal]||1.8)),f=Math.round(ref*.9),c=Math.max(0,Math.round((k-pr*4-f*9)/4));
 return{k,p:pr,c,f,bmr:Math.round(bmr),tdee:Math.round(tdee),adj:Math.round((k/tdee-1)*100)/100,note};
}
const targets=()=>{const n=nutrition();return n.minor?n:{...n,...(S.settings.targets||{})}};
const minTargetK=()=>{const n=nutrition();return n.minor?0:Math.max(n.bmr,S.profile.sex==='m'?1300:1500)};

// ---- Comida
const macro=it=>({k:it.k*it.g/100,p:it.p*it.g/100,c:it.c*it.g/100,f:it.f*it.g/100});
const total=items=>(items||[]).reduce((t,i)=>{const m=macro(i);for(const k in t)t[k]+=m[k];return t},{k:0,p:0,c:0,f:0});
const mealsLogged=s=>new Set((D(s).foods||[]).map(f=>f.m)).size;

// ---- Hábitos. Los de sistema llevan core.
const CORE=[
 {id:'am',n:'Rutina facial de mañana',i:'sun',g:'care',go:'cuidado'},
 {id:'food',n:'Cumplir alimentación',i:'utensils',g:'body',go:'nutricion'},
 {id:'train',n:'Entrenar',i:'dumbbell',g:'body',go:'entreno'},
 {id:'dev',n:'Reto de desarrollo personal',i:'shield',g:'char',go:'presencia'},
 {id:'talk',n:'Tener una conversación nueva',i:'message-circle',g:'soc',go:'comunicacion'},
 {id:'pm',n:'Rutina facial de noche',i:'moon',g:'care',go:'cuidado'},
 {id:'jaw',n:'Rutina de mandíbula',i:'smile',g:'care',go:'cuidado'},
 {id:'sleep',n:'Dormir las horas recomendadas',i:'timer',g:'body',go:null}];
const PILLARS=[['body','Físico'],['care','Cuidado'],['char','Carácter'],['soc','Social']];
const habit=id=>S.habits.find(h=>h.id===id);
// Perfiles creados antes de un hábito de sistema nuevo: se añade desde hoy. Solo tras leer lo guardado en la nube.
function addNewCore(){if(!S.profile)return false;const n=CORE.filter(c=>!habit(c.id));for(const h of n)S.habits.push({id:h.id,core:1,freq:'d',n:h.n,g:h.g,created:today(),off:null});return n.length>0}
const trainDay=s=>!!S.profile?.days?.includes(wd(s));
const start=()=>S.profile?.created||today();
const activeOn=(h,s)=>h.created<=s&&(!h.off||s<h.off);
function expected(h,s){ // ¿cuenta este hábito este día?
 if(!activeOn(h,s)||h.freq==='w')return false;
 return h.id!=='train'||(D(s).tr??trainDay(s))||done('train',s);
}
function done(id,s){
 const d=D(s);
 if(d.t?.[id]!==undefined)return d.t[id];
 switch(id){
  case'am':return S.am.length>0&&S.am.every(x=>d.am?.[x.id]);
  case'pm':return S.pm.length>0&&S.pm.every(x=>d.pm?.[x.id]);
  case'food':return mealsLogged(s)>=3;
  case'train':return S.workouts.some(w=>w.date===s);
  case'dev':return CH.some(c=>d.ch?.[c.id]);
  case'talk':return S.convos.some(v=>v.date===s);
  case'jaw':return!!d.jaw;
  case'sleep':return(d.sleep?.h||0)>=sleepGoal()-.5;
 }
 return false;
}
const setT=(id,s,v)=>{(day(s).t??={})[id]=v};
const listFor=s=>S.habits.filter(h=>expected(h,s));
function pct(s){const l=listFor(s);return l.length?l.filter(h=>done(h.id,s)).length/l.length:null}
const inPlan=s=>s>=start()&&s<=today();
function adherence(dates){ // cumplimiento de un tramo, con los semanales según su objetivo
 let e=0,ok=0;for(const s of dates)if(inPlan(s))for(const h of listFor(s)){e++;if(done(h.id,s))ok++}
 return e?ok/e:null;
}
const OKDAY=.6;
function streak(id){ // perdona un día suelto: no suma, pero no rompe
 const good=s=>id?done(id,s):(pct(s)||0)>=OKDAY,skip=s=>id&&!expected(habit(id),s);
 let s=today(),n=good(s)?1:0,miss=0;
 for(s=addD(s,-1);s>=start();s=addD(s,-1)){if(skip(s))continue;if(good(s)){n++;miss=0}else if(++miss>1)break}
 return n;
}
// Color del día y de cada hábito: g cumplido, r no cumplido, n aún a tiempo (hoy), '' no cuenta.
const dayState=s=>{if(!inPlan(s))return'';const v=pct(s);return v==null?'':v>=OKDAY?'g':s===today()?'n':'r'};
const habState=(h,s)=>!inPlan(s)?'':done(h.id,s)?'g':!expected(h,s)?'':s===today()?'n':'r';
const activeDays=()=>Object.keys(S.days).filter(s=>inPlan(s)&&S.habits.some(h=>done(h.id,s))).length;
const weekCount=(id,s)=>range(addD(monday(s),6),7).filter(x=>done(id,x)).length;
const pillar=(g,dates)=>{let e=0,ok=0;for(const s of dates)if(inPlan(s))for(const h of listFor(s))if(h.g===g){e++;if(done(h.id,s))ok++}return e?ok/e:0};
const last7=()=>range(today(),7);
const weekSoFar=()=>range(today(),wd(today())+1);
function toggle(id,s){
 const v=!done(id,s),d=day(s);
 if(id==='am'||id==='pm'){d[id]=v?Object.fromEntries(S[id].map(x=>[x.id,true])):{};if(d.t)delete d.t[id]}
 else if(id==='dev'){d.ch??={};if(d.t)delete d.t.dev;if(v)d.ch[dailyCh(s).id]=true;else CH.forEach(c=>delete d.ch[c.id])}
 else setT(id,s,v);
 return v;
}

// ---- Retos (deterministas por fecha: el mismo día, el mismo reto)
const dayNo=s=>diffD('2024-01-01',s);
const dailyCh=s=>{const l=CH.filter(c=>!c.w),order=['fis','car','con','rel'],n=dayNo(s),a=l.filter(c=>c.a===order[n%4]);return a[Math.floor(n/4)%a.length]};
const weeklyCh=s=>{const l=CH.filter(c=>c.w);return l[Math.floor(dayNo(monday(s))/7)%l.length]};
const chCount=id=>Object.values(S.days).filter(d=>d.ch?.[id]).length;
const socialDone=l=>sum(SOCIAL.filter(c=>c.l===l).map(c=>chCount(c.id)));
const LEVEL_UP=5;
function socialLevel(){let l=S.profile.conf<=3?1:S.profile.conf<=7?2:3;while(l<5&&socialDone(l)>=LEVEL_UP)l++;return l}
const dailySocial=s=>{const a=SOCIAL.filter(c=>c.l===socialLevel());return a[dayNo(s)%a.length]};
const socialOn=s=>SOCIAL.filter(c=>D(s).ch?.[c.id]).length+S.convos.filter(v=>v.date===s).length;

// ---- Entreno
const EXN=n=>EXERCISES.find(e=>e.n===n);
const isBw=n=>!!EXN(n)?.bw;
const allRoutines=()=>[...S.routines,...ROUTINES];
function planRoutines(){const k=S.profile.days.length>=4?'split':'full',l=S.profile.place==='casa'?'h':'g';return ROUTINES.filter(r=>r.l===l&&r.k===k)}
function nextRoutine(){const p=planRoutines(),last=[...S.workouts].sort(byDate).reverse().find(w=>p.some(r=>r.id===w.rid));return last?p[(p.findIndex(r=>r.id===last.rid)+1)%p.length]:p[0]}
const byDate=(a,b)=>a.date<b.date?-1:a.date>b.date?1:(a.at||0)-(b.at||0);
const lastSets=n=>{const w=[...S.workouts].sort(byDate).reverse().find(w=>w.ex.some(e=>e.e===n));return w?.ex.find(e=>e.e===n).sets||[]};
const strengthMode=n=>isBw(n)?'reps':minor()?'kg':'rm';
const setValue=(n,s)=>{const m=strengthMode(n);return m==='reps'?s.r:!s.w?null:m==='kg'?s.w:s.r===1?s.w:s.w*(1+s.r/30)};
function strength(n){const o=[];for(const w of [...S.workouts].sort(byDate))for(const e of w.ex)if(e.e===n){const v=Math.max(...e.sets.map(s=>setValue(n,s)||0));if(v>0)o.push({d:w.date,v:Math.round(v*10)/10})}return o}
const usedEx=()=>[...new Set(S.workouts.flatMap(w=>w.ex.map(e=>e.e)))];
const volume=w=>sum(w.ex.flatMap(e=>e.sets.map(s=>(s.w||0)*(s.r||0))));

// ---- Mensajes breves según el momento, sin repetir el del día anterior
const MSG={
 done:['Día completo. Mañana lo tienes más fácil.','Todo hecho. Ahora toca descansar de verdad.','Has cumplido con lo que dijiste. Eso cuenta.','Hoy no queda nada pendiente. Disfrútalo.'],
 back:['Ayer ya pasó. Empieza por una sola cosa.','Volver también es parte del plan.','No hace falta recuperar nada: hoy es un día normal.','Lo importante es lo que haces ahora, no lo que faltó.'],
 am:['Empieza por lo más corto y coge ritmo.','Una cosa cada vez. La primera, ya.','Lo que hagas antes de las diez no te perseguirá luego.','Hoy basta con seguir el orden de la lista.','Prepara el día en dos minutos y ponte con ello.'],
 mid:['Vas en marcha. Elige la siguiente.','Buen punto para adelantar una más.','Lo difícil era empezar, y ya lo has hecho.','Sigue con la que menos te apetezca y quítatela.'],
 pm:['Aún puedes cerrar una o dos.','Termina con la rutina de noche y a dormir.','No hace falta el cien por cien. Cierra lo que puedas.','Lo que quede hoy no se acumula para mañana.']};
function message(){
 const t=today(),p=pct(t)||0,h=new Date().getHours(),y=addD(t,-1);
 const k=p>=1?'done':p===0&&y>start()&&(pct(y)||0)<.3?'back':h>=20?'pm':p>0?'mid':h<13?'am':'mid';
 const m=k==='mid'&&p===0?['Queda mucho día. Empieza por la más corta.','Todavía estás a tiempo de que sea un buen día.','Haz una ahora y el resto pesa menos.']:MSG[k];
 return m[dayNo(t)%m.length];
}
