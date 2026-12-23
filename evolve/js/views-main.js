// Onboarding, Inicio, Hábitos, Mi evolución y Perfil.

// ---- Onboarding
const DR={load(){try{return JSON.parse(sessionStorage.getItem('evolve:draft'))}catch{return null}},save(){try{sessionStorage.setItem('evolve:draft',JSON.stringify(ui.onb))}catch{}},clear(){try{sessionStorage.removeItem('evolve:draft')}catch{}}};
const ONB=[
 {t:'Sobre ti',p:'Lo justo para calcular tu punto de partida.',h:d=>`
  ${field('¿Cómo te llamas?','name',d.name,'maxlength="40" required autocomplete="given-name"')}
  <div class="g3">${field('Edad','age',d.age,'inputmode="numeric" required')}${field('Altura (cm)','height',d.height,'inputmode="numeric" required')}${field('Peso (kg)','weight',d.weight,dec+' required')}</div>
  ${fs('Sexo',chips('sex',[['h','Hombre'],['m','Mujer']],d.sex))}`,
  v:d=>!d.name?.trim()?'Escribe tu nombre.':!(d.age>=14&&d.age<=90)?'La edad tiene que estar entre 14 y 90 años.':!(d.height>=130&&d.height<=220)?'Revisa la altura: en centímetros, entre 130 y 220.':!(d.weight>=35&&d.weight<=250)?'Revisa el peso: en kilos, entre 35 y 250.':!['h','m'].includes(d.sex)?'Elige hombre o mujer.':''},
 {t:'¿Qué quieres conseguir?',p:'Elige lo principal ahora. Podrás cambiarlo.',h:d=>opts('goal',Object.entries(GOALS).filter(([k])=>!(d.age<18&&k==='definir')).map(([k,v])=>[k,v[0],v[1]]),d.goal)+(d.age<18?note('Al tener menos de 18 años, EVOLVE no pone déficits ni objetivos de peso. El plan se centra en comer suficiente, crecer, ganar fuerza y dormir.'):''),v:d=>d.goal&&!(d.age<18&&d.goal==='definir')?'':'Elige un objetivo.'},
 {t:'Tu entrenamiento',p:'Con dos o tres días ya se progresa.',h:d=>`${fs('Actividad en el día a día, sin contar el entreno',opts('activity',Object.entries(ACTIVITY).map(([k,v])=>[k,v[0]]),d.activity))}
  <div class="wdays">${fs('¿Qué días puedes entrenar?',chips('days',WD.map((w,i)=>[i,w]),d.days,'checkbox'))}</div>
  ${fs('¿Dónde?',chips('place',[['gym','Gimnasio'],['casa','En casa']],d.place))}`,v:d=>!d.activity?'Elige tu nivel de actividad.':!d.days?.length?'Marca al menos un día.':!d.place?'Elige dónde vas a entrenar.':''},
 {t:'Descanso y piel',p:'Dos cosas que se notan antes de lo que parece.',h:d=>`${field('Horas que sueles dormir','sleep',d.sleep,dec+' required')}
  ${fs('Tipo de piel',chips('skin',Object.entries(SKIN),d.skin))}${fs('¿Qué quieres mejorar? (opcional)',chips('issues',Object.entries(ISSUES),d.issues,'checkbox'))}`,v:d=>!(d.sleep>=3&&d.sleep<=14)?'Indica entre 3 y 14 horas.':!d.skin?'Elige tu tipo de piel. Si dudas, «Normal».':''},
 {t:'Tú y los demás',p:'Para empezar con retos a tu medida.',h:d=>`<fieldset><legend>Confianza al relacionarte: <b class="num" id="cv" style="color:var(--ink)">${d.conf||5}</b> de 10</legend><input type="range" name="conf" min="1" max="10" value="${d.conf||5}" data-c="confv" aria-label="Confianza social del 1 al 10"></fieldset>
  ${fs('¿Qué más te gustaría trabajar?',chips('goals',Object.entries(PERSONAL),d.goals,'checkbox'))}`,v:()=>''}
];
C.confv=v=>{$('#cv').textContent=v};
function onboarding(){
 const o=ui.onb??=DR.load()||{step:-1,d:{}},n=o.step;
 if(n<0)return`<div class="onb"><div class="brand">${mark}EVOLVE</div><div class="wel">${mark}<h1>Mejor cada día.</h1><p class="m">Alimentación, entrenamiento, cuidado, carácter y comunicación en una sola lista diaria. Cinco preguntas y tienes tu plan.</p></div><div class="foot">${btn('Empezar','onb',0,'p')}</div>${puedeInstalar()?btn('Instalar como app','install','','q w','download'):''}<p class="s m" style="text-align:center">Become better. Every day.</p></div>`;
 if(n>=ONB.length)return onbPlan(o);
 const s=ONB[n];
 return`<div class="onb"><div class="steps" role="img" aria-label="Paso ${n+1} de ${ONB.length}">${ONB.map((_,i)=>`<i class="${i<=n?'on':''}"></i>`).join('')}</div><form data-f="onb" novalidate><div><h1>${s.t}</h1><p class="m" style="margin-top:6px">${s.p}</p></div>${s.h(o.d)}<p class="err" role="alert"></p><div class="foot">${btn(n||!S.profile?'Atrás':'Cancelar','onb',n-1,'q')}<button class="btn p">Continuar</button></div></form></div>`;
}
A.onb=n=>{n=+n;if(n<0&&S.profile){ui.onb=null;DR.clear();return render(true)}const f=$('.onb form');if(f)readOnb(f);ui.onb.step=n;DR.save();render(true)};
function readOnb(f){const d=ui.onb.d,x=new FormData(f);for(const e of f.elements){if(!e.name)continue;if(e.type==='checkbox')d[e.name]=x.getAll(e.name).map(v=>e.name==='days'?+v:v);else if(['age','height','weight','sleep','conf'].includes(e.name))d[e.name]=num(x.get(e.name))??'';else d[e.name]=x.get(e.name)??undefined}d.age=d.age===''?'':Math.floor(d.age)}
F.onb=(x,f)=>{readOnb(f);const o=ui.onb,e=ONB[o.step].v(o.d);if(e){$('.err',f).textContent=e;return}o.step++;DR.save();render(true)};
const mkProfile=d=>({...d,name:d.name.trim(),ageAt:S.profile&&S.profile.age===d.age?S.profile.ageAt:today(),weightAt:S.profile?.weight===d.weight?S.profile.weightAt:today(),created:S.profile?.created||today()});
function planText(p,w){const n=nutrition(p,w);return{n,food:n.minor?`Sin contar calorías: 4 comidas completas al día y unos ${n.pr[0]}-${n.pr[1]} g de proteína repartidos.`:`Alrededor de ${fmt(n.k)} kcal: ${n.p} g de proteína, ${n.c} g de hidratos y ${n.f} g de grasa.${p.goal==='definir'&&n.adj<0?' Busca bajar alrededor de medio kilo por semana. Si pierdes fuerza o vas más rápido, sube 150 kcal.':''}`,
 train:`${p.days.length>=4?'Torso y pierna':'Cuerpo completo'}, ${p.days.length} ${p.days.length===1?'día':'días'} por semana ${p.place==='casa'?'en casa':'en el gimnasio'}.`,
 sleep:p.age<18?'Entre 8 y 10 horas, lo recomendado hasta los 18.':p.sleep<7?`Duermes ${fmt(p.sleep,1)} h. Adelanta la hora de acostarte 15 minutos cada semana hasta llegar a 7-9 h.`:'Mantén tus 7-9 horas y una hora fija de levantarte.',
 care:`Mañana y noche, tres pasos.${p.issues?.includes('acne')?' Con acné, introduce un solo tratamiento a la vez y dale 8-12 semanas.':p.skin==='sensible'?' Con piel sensible, productos sin perfume y de uno en uno.':''}`,
 soc:`Empiezas en el nivel ${p.conf<=3?'1, Calentar':p.conf<=7?'2, Conectar':'3, Abrirte'}, con un reto social y otro de carácter al día.`}}
const planList=(p,w)=>{const t=planText(p,w);return`<ul class="list">${[['utensils','Alimentación',t.food],['dumbbell','Entrenamiento',t.train],['moon','Descanso',t.sleep],['sparkles','Cuidado facial',t.care],['users','Presencia y comunicación',t.soc]].map(([i,a,b])=>`<li><span style="color:var(--sage)">${ic(i)}</span><div class="x"><b>${a}</b><small>${b}</small></div></li>`).join('')}</ul>${t.n.note?note(t.n.note,1):''}`};
function onbPlan(o){return`<div class="onb"><div><h1>${esc(o.d.name.trim())}, este es tu plan</h1><p class="m" style="margin-top:6px">Un punto de partida. Se ajusta con lo que vayas registrando.</p></div><div class="card">${planList(mkProfile(o.d),o.d.weight)}</div>${note('Son estimaciones generales, no una pauta médica. Si tienes una enfermedad, una lesión o una mala relación con la comida, consulta antes a un profesional.')}<div class="foot">${btn('Atrás','onb',ONB.length-1,'q')}${btn('Empezar hoy','onbok','','p')}</div></div>`}
A.onbok=()=>{
 const isNew=!S.profile;S.profile=mkProfile(ui.onb.d);S.settings.targets=null;
 if(isNew)S.habits=CORE.map(h=>({id:h.id,core:1,freq:'d',n:h.n,g:h.g,created:today(),off:null}));
 const d=S.days[today()];if(d)d.tr=trainDay(today());
 ui.onb=null;DR.clear();ui.v='inicio';commit(true);toast(isNew?'Plan creado':'Plan actualizado');
};

// ---- Inicio
const coreOf=id=>CORE.find(c=>c.id===id);
const ok_jaw=d=>d.jaw?'Completada':'Tres ejercicios con un boli, unos 8 minutos';
function taskSub(h,s){
 const d=D(s);switch(h.id){
 case'food':{const n=mealsLogged(s);return n?`${n} ${n===1?'comida registrada':'comidas registradas'}`:'Registra al menos tres comidas'}
 case'train':return done('train',s)?'Hecho':S.active?'Entreno en marcha':nextRoutine().n;
 case'am':case'pm':return`${S[h.id].filter(x=>d[h.id]?.[x.id]).length} de ${S[h.id].length} pasos`;
 case'sleep':return d.sleep?`${fmt(d.sleep.h,1)} h la última noche`:'¿Cuánto has dormido esta noche?';
 case'jaw':return ok_jaw(d);
 case'dev':return dailyCh(s).t;case'talk':return dailySocial(s).t}
 return h.freq==='w'?`${weekCount(h.id,s)} de ${h.times} esta semana`:'Hábito propio';
}
function taskRow(h,s){const ok=done(h.id,s),c=coreOf(h.id);return`<li class="${ok?'isdone':''}">${ck(ok,h.n,'task',h.id,s)}<button type="button" class="x" style="min-height:44px" ${act('open',h.id,s)}><b>${esc(h.n)}</b><small>${esc(taskSub(h,s))}</small></button>${ib('chevron-right','Abrir '+h.n,'open',h.id,'',s)}</li>`}
A.task=(id,s)=>{if(id==='sleep')return sleepSheet(s);const b=pct(s);const v=toggle(id,s);ui.pop=v?id:null;commit();if(v&&s===today()&&pct(s)===1&&b<1)toast('Día completo')};
A.open=(id,s)=>{const c=coreOf(id);if(id==='sleep')return sleepSheet(s);if(!c)return go('habitos');closeSheet();if(id==='talk')ui.seg.comunicacion='hoy';if(id==='am'||id==='pm')ui.seg.cuidado='rutina';if(id==='jaw')ui.seg.cuidado='mandibula';go(c.go)};
function sleepSheet(s){const d=D(s).sleep||{};sheet('Sueño',`<form data-f="sleep" data-x="${s}" class="gap" style="gap:16px">${field(`Horas dormidas (${s===today()?'la última noche':dShort(s)})`,'h',d.h!=null?fmt(d.h,2):'',dec+' required placeholder="7,5"')}${fs('¿Cómo has descansado?',chips('q',[[1,'Mal'],[2,'Regular'],[3,'Bien'],[4,'Muy bien']],d.q))}<p class="err" role="alert"></p><button class="btn p w">Guardar</button></form><p class="s m">Referencia para ti: ${minor()?'8-10':'7-9'} horas.</p>`)}
F.sleep=(x,f,s)=>{const h=num(x.get('h'));if(!(h>=0&&h<=16)){$('.err',f).textContent='Indica entre 0 y 16 horas.';return}day(s).sleep={h,q:+x.get('q')||null};closeSheet();commit();toast('Sueño guardado')};
function weightSheet(){sheet('Peso',`<form data-f="weight" class="gap" style="gap:16px">${field('Peso de hoy (kg)','w',D(today()).weight?fmt(D(today()).weight,1):'',dec+' required')}<p class="err" role="alert"></p><button class="btn p w">Guardar</button></form><p class="s m">Mejor en ayunas y tres o cuatro días por semana. Un día suelto sube o baja por agua y sal: mira la tendencia.</p>`)}
A.weight=weightSheet;A.sleep=()=>sleepSheet(today());
F.weight=(x,f)=>{const w=num(x.get('w'));if(!(w>=35&&w<=250)){$('.err',f).textContent='Indica un peso entre 35 y 250 kg.';return}day(today()).weight=w;closeSheet();commit();toast('Peso guardado')};
const MODS=[['presencia','shield','Presencia','Carácter y confianza'],['comunicacion','message-circle','Comunicación','Retos y práctica'],['habitos','list-checks','Hábitos','Rachas y calendario'],['evolucion','chart-line','Mi evolución','Gráficas y comparación']];
const mods=()=>`<div class="mods">${MODS.map(([v,i,n,s])=>`<button type="button" ${act('go',v)}>${ic(i)}<span>${n}<small class="s">${s}</small></span></button>`).join('')}</div>`;
V.inicio=()=>{
 const t=today(),p=pct(t)||0,l=listFor(t),left=l.filter(h=>!done(h.id,t)),w7=last7(),h=new Date().getHours();
 const slp=avg(w7.map(s=>D(s).sleep?.h)),n=targets(),tot=total(D(t).foods),wk=S.workouts.filter(w=>w.date>=monday(t)).length,st=streak(),wkP=adherence(weekSoFar());
 const ws=Object.keys(S.days).filter(s=>S.days[s].weight).sort(),w0=ws.length>1?S.days[ws.at(-1)].weight-S.days[ws[0]].weight:null;
 const weekly=S.habits.filter(x=>x.freq==='w'&&activeOn(x,t));
 return head(`${h<6?'Buenas noches':h<13?'Buenos días':h<21?'Buenas tardes':'Buenas noches'}, ${esc(S.profile.name)}`,dLong(t))+
 (puedeInstalar()&&!LS.get('inst')?`<div class="note" style="margin-bottom:16px;align-items:center">${ic('download')}<div class="x" style="flex:1">Pon EVOLVE en tu pantalla de inicio y ábrela como una app.</div>${btn('Instalar','install','','p sm')}${ib('x','Ocultar','noinst')}</div>`:'')+
 `<div class="cols"><div class="stack"><section class="card hero"><div class="ring" role="img" aria-label="Hoy ${pc(p)}"><svg viewBox="0 0 100 100">${arcs(PILLARS.map(([g])=>pillar(g,[t])))}</svg><div class="c"><b class="big">${pc(p)}</b><span class="s m">de hoy</span></div></div>
 <div class="stack" style="width:100%"><p style="color:var(--ink);font-size:18px;font-weight:600;line-height:1.35">${message()}</p><div class="pil">${PILLARS.map(([g,nm])=>`<div>${nm}<b>${pc(pillar(g,w7))}</b></div>`).join('')}</div><p class="s">Anillo: hoy. Cifras: últimos 7 días.</p></div></section>
 <section class="card"><div class="row between"><h2>HOY</h2><span class="s m num">${left.length?`${left.length===1?'Queda 1':'Quedan '+left.length} de ${l.length}`:'Todo hecho'}</span></div><ul class="list">${l.map(x=>taskRow(x,t)).join('')||'<li class="empty">No tienes hábitos activos. Añade uno en Hábitos.</li>'}</ul></section>
 ${tracker()}
 <section class="card">${habCal()}<div style="margin-top:12px">${btn('Editar mis hábitos','go','habitos','q w','list-checks')}</div></section>
 ${weekly.length?`<section class="card"><h2>Esta semana</h2><ul class="list">${weekly.map(x=>taskRow(x,t)).join('')}</ul></section>`:''}</div>
 <div class="stack"><div class="tiles">${tile('Racha',`${st} ${st===1?'día':'días'}`,'Un día suelto no la rompe','go','habitos')}${tile('Semana',pc(wkP),'De lunes a hoy','go','evolucion')}${tile('Entrenos',`${wk} de ${S.profile.days.length}`,'Esta semana','go','entreno')}${tile('Sueño medio',slp==null?'–':fmt(slp,1)+' h',slp==null?'Toca para registrar':'Últimos 7 días','sleep')}
 ${hideNum()?'':tile('Peso',fmt(curWeight(),1)+' kg',w0==null?'Toca para registrar':`${w0>0?'+':w0<0?'−':''}${fmt(Math.abs(w0),1)} kg desde el inicio`,'weight')}${tile('Agua',fmt((D(t).water||0)/1000,2)+' L',`de ${fmt(S.settings.water/1000,2)} L · toca para sumar 250 ml`,'water',250)}</div>
 <section class="card gap"><div class="row between"><h2>Alimentación</h2><button class="link" ${act('go','nutricion')}>Registrar ${ic('plus')}</button></div><div class="row between s"><span>Proteína</span><span class="num m">${fmt(tot.p)} de ${n.p} g</span></div>${bar(tot.p/n.p,'Proteína')}${hideNum()?`<p class="s m">${mealsLogged(t)} de 4 comidas registradas</p>`:`<div class="row between s"><span>Calorías</span><span class="num m">${fmt(tot.k)} de ${fmt(n.k)}</span></div>${bar(tot.k/n.k,'Calorías')}`}</section>${mods()}</div></div>`;
};

// ---- Hábitos
const COL={g:'cumplido',r:'no cumplido',n:'en curso','':'no cuenta'};
const legGR=`<i class="lg"></i>Cumplido<i class="lr"></i>No cumplido<i class="ln"></i>Hoy, en curso`;
const monthLeft=()=>{const t=today(),n=new Date(+t.slice(0,4),+t.slice(5,7),0).getDate()-+t.slice(8);return n?`${n===1?'Queda 1 día':`Quedan ${n} días`} de mes`:'Último día del mes'};
const habCal=()=>calendar('hab',s=>({l:dayState(s)||'0',t:`${pc(pct(s))}, ${COL[dayState(s)]}`}),'dayedit',legGR)+`<p class="s m" style="margin-top:8px">Un día sale en verde con el 60 % o más de sus hábitos. Toca un día para verlo o corregirlo.</p>`;
function tracker(){
 const m=ui.month.hab??=today().slice(0,7),t=today(),n=new Date(+m.slice(0,4),+m.slice(5),0).getDate(),ds=Array.from({length:n},(_,i)=>m+'-'+pad(i+1)),hs=S.habits.filter(h=>h.created<=ds[n-1]&&(!h.off||h.off>ds[0]));
 const past=ds.filter(inPlan),g=past.filter(s=>dayState(s)==='g').length,r=past.filter(s=>dayState(s)==='r').length,title=dt(ds[0]).toLocaleDateString('es-ES',{month:'long'});
 return`<section class="card"><div class="row"><div class="x"><h2>${title[0].toUpperCase()+title.slice(1)}</h2><p class="s m num">${g} en verde · ${r} en rojo${m===t.slice(0,7)?' · '+monthLeft():''}</p></div>${m>start().slice(0,7)?ib('chevron-left','Mes anterior','month','hab','',-1):''}${m<t.slice(0,7)?ib('chevron-right','Mes siguiente','month','hab','',1):''}</div>
 <div class="trk" tabindex="0" role="region" aria-label="Hábitos por día"><table><thead><tr><th scope="col"><span class="sr">Hábito</span></th>${ds.map(s=>`<th scope="col" class="${s===t?'now':''}">${WD[wd(s)]}<b>${+s.slice(8)}</b></th>`).join('')}</tr></thead><tbody>${hs.map(h=>`<tr><th scope="row">${esc(h.n.replace('Dormir las horas recomendadas','Dormir mis horas'))}</th>${ds.map(s=>{const k=habState(h,s),off=!inPlan(s)||!activeOn(h,s);return`<td><button type="button" class="c${k}" ${off?'disabled':''} aria-label="${esc(h.n)}, ${dShort(s)}: ${s>t?'pendiente':COL[k]}" ${act('task',h.id,s)}>${k==='g'?ic('check'):k==='r'?ic('x'):''}</button></td>`}).join('')}</tr>`).join('')}</tbody><tfoot><tr><th scope="row">Día</th>${ds.map(s=>{const k=dayState(s);return`<td><button type="button" class="tot c${k}" ${inPlan(s)?'':'disabled'} aria-label="${dLong(s)}: ${inPlan(s)?pc(pct(s)):'pendiente'}" ${act('dayedit',s)}>${inPlan(s)&&pct(s)!=null?Math.round(pct(s)*100):''}</button></td>`}).join('')}</tr></tfoot></table></div><div class="leg">${legGR}</div></section>`;
}
V.habitos=()=>{
 const t=today(),mon=monday(t),wk=range(addD(mon,6),7),act_=S.habits.filter(h=>activeOn(h,t)),off=S.habits.filter(h=>!activeOn(h,t));
 return head('Hábitos','Si un día falla, sigues al siguiente. Un día suelto no rompe la racha.',btn('Nuevo','habit','','p sm','plus'))+
 tracker()+`<div class="cols" style="margin-top:16px"><div class="stack">${act_.map(h=>{const st=h.freq==='w'?null:streak(h.id);return`<section class="card"><div class="row"><h3 class="x">${esc(h.n)}</h3><span class="tag num">${h.freq==='w'?`${weekCount(h.id,t)} de ${h.times} por semana`:st?`Racha ${st}`:'Empieza hoy'}</span>${ib('pencil','Editar '+h.n,'habit',h.id)}</div><div class="week">${wk.map((s,i)=>{const ok=done(h.id,s),dis=s>t||s<start(),ex=h.freq==='w'||expected(h,s);return`<button type="button" class="${s===t?'now':''}" ${dis?'disabled':''} role="checkbox" aria-checked="${ok}" aria-label="${esc(h.n)}, ${WDL[i]}" ${act('task',h.id,s)}><span class="dot ${ok?'on':ex&&!dis?'':'no'}" style="padding:0;min-height:0">${ic('check')}</span>${WD[i]}</button>`}).join('')}</div></section>`}).join('')}
 ${off.length?`<section class="card"><h2>En pausa</h2><ul class="list">${off.map(h=>`<li><div class="x"><b>${esc(h.n)}</b></div>${btn('Activar','habiton',h.id,'q sm')}</li>`).join('')}</ul></section>`:''}</div>
 <div class="stack"><div class="tiles">${tile('Racha actual',streak()+' días')}${tile('Días activos',activeDays(),'Nunca baja')}${tile('Esta semana',pc(adherence(weekSoFar())))}${tile('Semana pasada',pc(adherence(range(addD(mon,-1),7))))}</div><section class="card">${habCal()}</section></div></div>`;
};
A.dayedit=s=>{ui.day=s;sheet(dRel(s),`<p class="m">${pc(pct(s))} completado</p><ul class="list">${S.habits.filter(h=>activeOn(h,s)).map(h=>`<li class="${done(h.id,s)?'isdone':''}">${ck(done(h.id,s),h.n,'dtask',h.id,s)}<div class="x"><b>${esc(h.n)}</b></div></li>`).join('')}</ul>`)};
A.dtask=(id,s)=>{if(id==='sleep')return sleepSheet(s);toggle(id,s);commit();A.dayedit(s)};
A.habit=id=>{const h=habit(id)||{n:'',freq:'d',times:3,g:'char'};sheet(id?'Editar hábito':'Nuevo hábito',`<form data-f="habit" data-x="${esc(id||'')}" class="stack">${h.core?`<p class="m">${esc(h.n)} forma parte de tu plan. Puedes ponerlo en pausa.</p>`:`${field('Nombre','n',h.n,'maxlength="60" required placeholder="Leer 10 páginas"')}${fs('Frecuencia',chips('freq',[['d','Cada día'],['w','Veces por semana']],h.freq))}<label class="f">Si es semanal, ¿cuántas veces?<select name="times" id="f-times">${[1,2,3,4,5,6].map(n=>`<option ${n===h.times?'selected':''}>${n}</option>`).join('')}</select></label>${fs('Pilar',chips('g',PILLARS,h.g))}<p class="err" role="alert"></p><button class="btn p w">Guardar</button>`}</form>${id?`<div class="${h.core?'':'g2'}">${btn('Poner en pausa','habitoff',id,'q w')}${h.core?'':btn('Eliminar','habitdel',id,'q w')}</div>`:''}`)};
F.habit=(x,f,id)=>{const n=x.get('n').trim();if(!n){$('.err',f).textContent='Ponle un nombre.';return}const o={n,freq:x.get('freq')||'d',times:+x.get('times'),g:x.get('g')||'char'};if(id)Object.assign(habit(id),o);else S.habits.push({id:'h'+uid(),...o,created:today(),off:null});closeSheet();commit();toast('Hábito guardado')};
A.habitoff=id=>{closeSheet();undoable('Hábito en pausa',()=>{habit(id).off=today()})};
A.habiton=id=>{habit(id).off=null;commit()};
A.habitdel=id=>{closeSheet();undoable('Hábito eliminado',()=>{S.habits=S.habits.filter(h=>h.id!==id);for(const d of Object.values(S.days))if(d.t)delete d.t[id]})};

// ---- Mi evolución
function series(fn,n,mode='avg'){ // hasta 30 días, por día; más, por semana
 const t=today();
 if(n<=30)return range(t,n).map(s=>({l:dLong(s).replace(/ de \w+$/,'')+' '+dShort(s).split(' ')[1],s:n===7?WD[wd(s)]:dShort(s),v:s<start()&&fn(s)==null?null:fn(s)}));
 const o=[];for(let m=monday(addD(t,-n+1));m<=t;m=addD(m,7)){const v=range(addD(m,6),7).filter(s=>s<=t).map(fn).filter(x=>x!=null);o.push({l:'Semana del '+dShort(m),s:dShort(m),v:v.length?mode==='sum'?sum(v):avg(v):null})}return o}
V.evolucion=()=>{
 const n=ui.per,t=today(),w=k=>k;const from=addD(t,-n+1),ex=usedEx();if(!ex.includes(ui.ex))ui.ex=ex[0]||null;
 const cur=weekSoFar(),prev=cur.map(s=>addD(s,-7)),cmp=[
  ['Cumplimiento',d=>{const v=adherence(d);return v==null?null:v*100},' %',0],['Entrenos',d=>S.workouts.filter(x=>d.includes(x.date)).length,'',0],['Sueño medio',d=>avg(d.map(s=>D(s).sleep?.h)),' h',1],
  ['Rutinas faciales',d=>sum(d.map(s=>+done('am',s)+ +done('pm',s))),'',0],['Retos sociales',d=>sum(d.map(socialOn)),'',0]];
 const st=ui.ex?strength(ui.ex).filter(p=>p.d>=from):[],mode=ui.ex&&strengthMode(ui.ex);
 const q=avg(range(t,n).map(s=>D(s).sleep?.q));
 return head('Mi evolución','')+`<div class="seg" role="group" aria-label="Periodo">${[7,30,90].map(k=>`<button aria-selected="${k===n}" role="tab" ${act('per',k)}>${k} días</button>`).join('')}</div>
 <div class="cols eq"><section class="card"><h2>Cumplimiento de hábitos</h2><p class="m s">${pc(adherence(range(t,n)))} de media en el periodo</p>${chart({t:'Cumplimiento',k:'bar',max:100,u:' %',pts:series(s=>inPlan(s)&&pct(s)!=null?pct(s)*100:null,n)})}</section>
 <section class="card"><h2>Esta semana frente a la anterior</h2><p class="m s">Mismos días: de lunes a ${WDL[wd(t)]}</p><table><thead><tr><th></th><th>Anterior</th><th>Actual</th><th>Cambio</th></tr></thead><tbody>${cmp.map(([l,f,u,d])=>{const a=prev.at(-1)<start()?null:f(prev),b=f(cur),x=a==null||b==null?null:Math.round((b-a)*10**d)/10**d;return`<tr><td>${l}</td><td class="m">${a==null?'–':fmt(a,d)+u}</td><td>${b==null?'–':fmt(b,d)+u}</td><td>${x==null?'–':x===0?'Igual':(x>0?'+':'−')+fmt(Math.abs(x),d)}</td></tr>`}).join('')}</tbody></table></section>
 <section class="card"><div class="row between"><h2>Progreso de fuerza</h2></div>${ex.length?`<label class="f"><span class="s">Ejercicio</span><select id="ex" data-c="ex">${ex.map(e=>`<option ${e===ui.ex?'selected':''}>${esc(e)}</option>`).join('')}</select></label><p class="s m" style="margin:10px 0">${mode==='rm'?'Máximo estimado a una repetición (fórmula de Epley). Es orientativo.':mode==='kg'?'Mejor peso registrado en cada sesión.':'Mejor serie, en repeticiones o segundos.'}</p>`:''}${chart({t:'Fuerza',u:mode==='reps'?'':' kg',d:1,pts:st.map(p=>({l:dShort(p.d),v:p.v})),empty:'Termina un entreno y aquí verás cómo suben tus cargas.'})}</section>
 <section class="card"><h2>Sueño</h2><p class="m s">Calidad media: ${q==null?'sin datos':['','mala','regular','buena','muy buena'][Math.round(q)]}</p>${chart({t:'Sueño',k:'bar',u:' h',d:1,ref:sleepGoal(),refl:'Objetivo',pts:series(s=>D(s).sleep?.h??null,n)})}</section>
 ${minor()?`<section class="card"><h2>Peso</h2><p class="m">Antes de los 18 el cuerpo está creciendo y el número de la báscula dice poco. Aquí medimos fuerza, sueño y constancia. Si te preocupa tu peso, háblalo con tu médico.</p></section>`:S.settings.hideNum?'':`<section class="card"><div class="row between"><h2>Peso</h2><button class="link" ${act('weight')}>Registrar ${ic('plus')}</button></div>${chart({t:'Peso',u:' kg',d:1,pts:series(s=>S.days[s]?.weight??null,n),empty:'Registra tu peso y verás la tendencia.'})}</section>`}
 <section class="card"><h2>Evolución de la piel</h2><p class="m s">De 0 (sin acné) a 4 (intenso). Que baje es buena señal.</p>${chart({t:'Acné',max:4,d:1,pts:series(s=>D(s).skin?.a??null,n),empty:'Anota cómo está tu piel en Cuidado, Seguimiento.'})}</section>
 <section class="card"><h2>Retos sociales</h2><p class="m s">Retos completados y conversaciones registradas</p>${chart({t:'Retos sociales',k:'bar',pts:series(s=>inPlan(s)?socialOn(s):null,n,'sum')})}</section>
 <section class="card"><h2>Confianza</h2><p class="m s">Tu nota diaria, del 1 al 10</p>${chart({t:'Confianza',max:10,d:1,pts:series(s=>D(s).conf??null,n),empty:'Se rellena con la reflexión diaria de Comunicación.'})}</section></div>`;
};
A.per=n=>{ui.per=+n;render()};C.ex=v=>{ui.ex=v;render()};

// ---- Perfil
const syncText=()=>({local:'Se guarda en este navegador. Si borras los datos del navegador se pierden: haz una copia de vez en cuando.',connecting:'Conectando con tu cuenta…',ok:'Se guarda en tu cuenta privada de Claude y en este navegador.',error:'Ahora mismo no se puede guardar en tu cuenta. Tus cambios siguen en este navegador y se reintentará.'})[Cloud.state]+(localFail?' Este navegador no permite guardar datos.':'');
V.perfil=()=>{const p=S.profile;
 return head(esc(p.name),`${age()} años · ${p.height} cm · ${GOALS[p.goal][0]}`,btn('Editar','editp','','q sm','pencil'))+
 `<div class="cols"><div class="stack"><section class="card"><h2>Tu plan</h2>${planList({...p,age:age()},curWeight())}</section>
 ${p.goals?.length?`<section class="card"><h2>Lo que quieres trabajar</h2><div class="chips">${p.goals.map(g=>`<span class="tag" style="min-height:0;padding:7px 12px">${PERSONAL[g]}</span>`).join('')}</div></section>`:''}
 <section class="card"><h2>Recordatorios</h2><p class="s m">Avisan mientras EVOLVE está abierta. Para que suenen siempre, pásalos a tu calendario.</p><ul class="list">${S.settings.rem.map(r=>`<li><button class="x" ${act('rem',r.id)}><b>${esc(r.n)}</b><small class="num">Cada día a las ${r.t}</small></button>${sw(r.on,r.n,'remon',r.id)}</li>`).join('')}</ul><div class="row wrap" style="margin-top:14px">${btn('Añadir','rem','','q sm','plus')}${btn('Pasar al calendario','ics','','q sm','calendar-days')}</div></section></div>
 <div class="stack">${mods()}<section class="card"><h2>Ajustes</h2><ul class="list">${minor()?'':`<li><div class="x"><b>Ocultar calorías y peso</b><small>Quedan la proteína y las comidas del día</small></div>${sw(S.settings.hideNum,'Ocultar calorías y peso','hide')}</li>`}<li><button class="x" ${act('waterset')}><b>Objetivo de agua</b><small class="num">${fmt(S.settings.water/1000,2)} litros al día</small></button>${ic('chevron-right')}</li></ul></section>
 <section class="card stack"><div><h2>Tus datos</h2><p class="s m" id="sync">${syncText()}</p></div><div class="g2">${btn('Descargar copia','export','','q sm','download')}<label class="btn q sm file">${ic('upload')}Restaurar<input type="file" accept="application/json,.json" data-c="import" aria-label="Restaurar copia"></label></div><p class="s m">Las fotos de la piel no salen de este dispositivo ni entran en la copia. Pendiente de conectar: cuentas propias con Supabase.</p>${puedeInstalar()?btn('Instalar como app','install','','sm','download'):''}${btn('Borrar todos mis datos','reset','','q sm')}</section></div></div>`};
A.editp=()=>{ui.onb={step:0,d:{...clone(S.profile),age:age(),weight:curWeight()}};render(true)};
A.hide=()=>{S.settings.hideNum=!S.settings.hideNum;commit()};
A.waterset=()=>sheet('Objetivo de agua',`<form data-f="waterset" class="stack">${field('Litros al día','w',fmt(S.settings.water/1000,2),dec)}<p class="s m">Orientativo. Necesitas más con calor o ejercicio. La sed y una orina clara son buena guía.</p><p class="err" role="alert"></p><button class="btn p w">Guardar</button></form>`);
F.waterset=(x,f)=>{const w=num(x.get('w'));if(!(w>=.5&&w<=5)){$('.err',f).textContent='Indica entre 0,5 y 5 litros.';return}S.settings.water=Math.round(w*1000);closeSheet();commit()};
A.rem=id=>{const r=S.settings.rem.find(r=>r.id===id)||{n:'',t:'09:00'};sheet(id?'Editar recordatorio':'Nuevo recordatorio',`<form data-f="rem" data-x="${esc(id||'')}" class="stack">${field('Aviso','n',r.n,'maxlength="60" required')}${field('Hora','t',r.t,'type="time" required')}<p class="err" role="alert"></p><button class="btn p w">Guardar</button></form>${id?btn('Eliminar','remdel',id,'q w'):''}`)};
F.rem=(x,f,id)=>{const n=x.get('n').trim(),t=x.get('t');if(!n||!t){$('.err',f).textContent='Escribe el aviso y la hora.';return}const r=S.settings.rem.find(r=>r.id===id);if(r)Object.assign(r,{n,t});else S.settings.rem.push({id:uid(),n,t,on:true});closeSheet();commit();askNotif()};
A.remdel=id=>{closeSheet();undoable('Recordatorio eliminado',()=>{S.settings.rem=S.settings.rem.filter(r=>r.id!==id)})};
A.remon=id=>{const r=S.settings.rem.find(r=>r.id===id);r.on=!r.on;commit();if(r.on)askNotif()};
const askNotif=()=>{try{if('Notification'in window&&Notification.permission==='default'&&self===top)Notification.requestPermission()}catch{}};
A.ics=()=>{const l=S.settings.rem.filter(r=>r.on);if(!l.length)return toast('Activa antes algún recordatorio');const d=today().replace(/-/g,''),x=s=>s.replace(/[\\;,]/g,'\\$&').replace(/\n/g,' ');
 saveFile('evolve-recordatorios.ics',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//EVOLVE//ES',...l.flatMap(r=>['BEGIN:VEVENT','UID:'+r.id+'@evolve','DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),`DTSTART:${d}T${r.t.replace(':','')}00`,'DURATION:PT10M','RRULE:FREQ=DAILY','SUMMARY:'+x(r.n),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+x(r.n),'TRIGGER:PT0M','END:VALARM','END:VEVENT']),'END:VCALENDAR'].join('\r\n'),'text/calendar')};
A.export=()=>saveFile('evolve-'+today()+'.json',JSON.stringify({app:'evolve',v:1,data:S}),'application/json');
C.import=async(v,el)=>{const f=el.files[0];el.value='';if(!f)return;try{const o=JSON.parse(await f.text()),d=o.data;if(o.app!=='evolve'||!d?.profile||!Array.isArray(d.habits)||!Array.isArray(d.workouts)||typeof d.days!=='object')throw 0;ask('Restaurar copia','Se sustituirán los datos actuales por los de la copia.','Restaurar',()=>{S={...blank(),...d};commit(true);toast('Copia restaurada')})}catch{toast('Ese archivo no es una copia de EVOLVE')}};
A.reset=()=>ask('Borrar todos mis datos','Se borran tu perfil, tus registros y tus fotos de la piel. No se puede deshacer.','Borrar todo',async()=>{S=blank();ui.v='inicio';ui.onb=null;DR.clear();try{await Photos.clear()}catch{}commit(true)});
