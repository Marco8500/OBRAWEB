// Arranque, navegación y eventos.
const NAV=[['inicio','house','Inicio'],['nutricion','utensils','Nutrición'],['entreno','dumbbell','Entrenamiento'],['cuidado','sparkles','Cuidado'],['perfil','user','Perfil']];
const SIDE=[...NAV.slice(0,4),...MODS.map(m=>m.slice(0,3)),NAV[4]];
let pending=false;
function render(top){
 const app=$('#app');CH_Q=[];
 if(!S.profile||ui.onb){app.innerHTML=onboarding();$('#float').innerHTML='';if(top)scrollTo(0,0);return}
 const f=document.activeElement,key=f?.dataset?.a&&app.contains(f)?`[data-a="${f.dataset.a}"]${f.dataset.x!=null?`[data-x="${CSS.escape(f.dataset.x)}"]`:''}${f.dataset.y!=null?`[data-y="${CSS.escape(f.dataset.y)}"]`:''}`:f?.id&&app.contains(f)?'#'+CSS.escape(f.id):null;
 const trk=$('.trk')?.scrollLeft,seg=$('.seg')?.scrollLeft||0,same=ui.last===ui.v;document.body.classList.toggle('still',same&&!top);
 const nb=([v,i,n],on)=>`<button type="button" ${act('go',v)} ${on?'aria-current="page"':''}>${ic(i)}<span>${n}</span></button>`;
 const inTabs=NAV.some(n=>n[0]===ui.v);
 app.innerHTML=`<div class="shell"><nav class="side" aria-label="Secciones"><div class="brand">${mark}EVOLVE</div>${SIDE.map(n=>nb(n,n[0]===ui.v)).join('')}<p>Become better.<br>Every day.</p></nav><main>${inTabs?'':`<button class="link back" style="margin:-8px 0 6px" ${act('go','inicio')}>${ic('chevron-left')}Inicio</button>`}${V[ui.v]()}</main><nav class="tabs" aria-label="Principal">${NAV.map(n=>nb(n[0]==='entreno'?[n[0],n[1],'Entreno']:n,n[0]===ui.v||!inTabs&&n[0]==='inicio')).join('')}</nav></div>`;
 if(same&&$('.seg'))$('.seg').scrollLeft=seg;const sel=$('.seg [aria-selected=true]');if(sel&&top){const s=sel.parentNode;s.scrollLeft=sel.offsetLeft-s.offsetLeft-60}
 const tk=$('.trk');if(tk){const n=$('.now',tk);tk.scrollLeft=same&&trk!=null&&ui.tkm===ui.month.hab?trk:n?n.offsetLeft-tk.clientWidth/2-40:0;ui.tkm=ui.month.hab}
 if(top&&!same)scrollTo(0,0);ui.last=ui.v;
 if(ui.pop){$(`.ck[data-x="${CSS.escape(ui.pop)}"]`)?.classList.add('pop');ui.pop=null}
 if(key&&!$('#sheet').open)$(key,app)?.focus({preventScroll:true});
 drawCharts();paintPhotos();tick();
}
const commit=top=>{save();render(top)};
function go(v,push=true){if(!V[v])v='inicio';if(R.s==='rec')A.recstop();ui.v=v;if(v==='nutricion')ui.date=null;if(push&&location.hash!=='#'+v)try{history.pushState(null,'','#'+v)}catch{location.hash=v}render(true)}
A.go=v=>go(v);
addEventListener('popstate',()=>{closeSheet();if(S.profile)go(location.hash.slice(1)||'inicio',false)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)A[b.dataset.a]?.(b.dataset.x??'',b.dataset.y??'');else if(e.target.id==='sheet')closeSheet()});
document.addEventListener('submit',e=>{const f=e.target.closest('[data-f]');if(!f)return;e.preventDefault();F[f.dataset.f](new FormData(f),f,f.dataset.x??'');const er=$('.err',f);if(er?.textContent)er.scrollIntoView({block:'nearest'})});
document.addEventListener('change',e=>{const c=e.target.dataset?.c;if(c&&C[c]&&e.target.matches('input,select'))C[c](e.target.value,e.target)});
document.addEventListener('input',e=>{const t=e.target,i=t.dataset?.i,er=t.form&&$('.err',t.form);if(er)er.textContent='';if(i)I[i]?.(t.value);if(t.type==='range'&&C[t.dataset.c])C[t.dataset.c](t.value,t)});
$('#sheet').addEventListener('close',()=>{document.body.append($('#toast'));if(pending){pending=false;render()}});
let rw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==rw){rw=innerWidth;drawCharts()}});

// Cambios que llegan de otro dispositivo: no pisan lo que se está escribiendo.
function remote(){const f=document.activeElement;if(ui.onb&&ui.onb.step<0&&S.profile)ui.onb=null;if(ui.onb||$('#sheet').open||f?.matches?.('input,textarea,select')){pending=true;return}render()}
document.addEventListener('focusout',()=>setTimeout(()=>{if(pending&&!ui.onb&&!$('#sheet').open&&!document.activeElement?.matches?.('input,textarea,select')){pending=false;render()}},300));

// Instalación como app. Android y ordenador: aviso del navegador. iPhone: a mano desde Compartir.
let instEv=null;
const instalada=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const esIOS=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
const puedeInstalar=()=>!window.claude&&self===top&&!instalada();
addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEv=e});
addEventListener('appinstalled',()=>{instEv=null;LS.set('inst','1');toast('EVOLVE instalada');if(S.profile)remote()});
A.install=async()=>{
 if(instEv){const e=instEv;instEv=null;e.prompt();return}
 const pasos=esIOS()?['Abre esta página en Safari','Toca Compartir, el cuadrado con la flecha','Elige «Añadir a pantalla de inicio» y confirma']:/Android/.test(navigator.userAgent)?['Abre el menú del navegador, los tres puntos','Elige «Instalar aplicación» o «Añadir a pantalla de inicio»','Confirma']:['Abre esta página en Chrome o Edge','Pulsa el icono de instalar, a la derecha de la barra de direcciones','Si no aparece, búscalo en el menú: «Instalar EVOLVE»'];
 sheet('Instalar EVOLVE',`<ol class="list">${pasos.map((t,i)=>`<li><span class="tag num">${i+1}</span><div class="x">${t}</div></li>`).join('')}</ol>${esIOS()&&S.profile?note('En iPhone la app instalada guarda sus datos aparte de Safari. Descarga antes una copia en Perfil y restáurala al abrirla.'):''}${btn('Entendido','close','','p w')}`)};
A.noinst=()=>{LS.set('inst','1');render()};

// Recordatorios y cambio de día con la app abierta
let dayShown=today();
function minute(){
 if(today()!==dayShown){dayShown=today();if(S.profile&&!$('#sheet').open)render()}
 if(!S.profile)return;const n=new Date(),now=n.getHours()*60+n.getMinutes(),seen=LS.get('rem')||'';
 for(const r of S.settings.rem){const[h,m]=r.t.split(':').map(Number),k=today()+r.id+r.t;if(r.on&&now>=h*60+m&&now<h*60+m+30&&!seen.includes(k)){LS.set('rem',(seen.includes(today())?seen:'')+k+'|');toast('Recordatorio: '+r.n);try{if(Notification.permission==='granted')new Notification('EVOLVE',{body:r.n,icon:'icons/icon-180.png'})}catch{}break}}
}
setInterval(minute,20000);setInterval(tick,500);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){minute();tick()}});

async function boot(){
 loadLocal();
 const show=()=>{const h=location.hash.slice(1);if(V[h])ui.v=h;render(true);minute()};
 if(!Cloud.available()){if(addNewCore())save();return show()}
 if(S.profile)show();else $('#app').innerHTML='<p class="boot">Buscando tus datos…</p>';
 let settled=!!S.profile;
 const slow=setTimeout(()=>{if(!settled)$('#app').innerHTML=`<div class="onb"><div class="wel"><h1 style="font-size:30px">Tus datos tardan en llegar</h1><p class="m">Puedes esperar un poco más o recargar. Si ya tenías un perfil, no empieces otro: aparecerá cuando vuelva la conexión.</p></div></div>`},12000);
 const r=await Cloud.start(()=>{if(settled)remote()}).catch(()=>{Cloud.state='error';return'error'});
 clearTimeout(slow);if(!settled&&r==='error'){$('#app').innerHTML='<div class="onb"><div class="wel"><h1 style="font-size:30px">No se han podido leer tus datos</h1><p class="m">Recarga la página para volver a intentarlo.</p></div></div>';return}
 if(r!=='error'&&addNewCore())save();
 if(!settled){settled=true;show()}else remote();
}
boot();
if('serviceWorker'in navigator&&self===top&&!window.claude&&isSecureContext){navigator.serviceWorker.register('sw.js').catch(()=>{});navigator.storage?.persist?.().catch(()=>{})}
