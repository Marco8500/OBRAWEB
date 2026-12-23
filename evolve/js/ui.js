// Piezas de interfaz: iconos, tarjetas, hojas, gráficas, calendario.
const $=(q,e=document)=>e.querySelector(q);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]||''}</svg>`;
const A={},F={},C={},V={}; // acciones (clic), formularios, cambios de campo y vistas
const ui={v:'inicio',seg:{},month:{},date:null,ex:null,per:30};
const act=(a,x='',y='')=>`data-a="${a}"${x!==''?` data-x="${esc(x)}"`:''}${y!==''?` data-y="${esc(y)}"`:''}`;
const btn=(t,a,x='',c='',i='')=>`<button type="button" class="btn ${c}" ${act(a,x)}>${i?ic(i):''}${t}</button>`;
const ib=(i,l,a,x='',c='',y='')=>`<button type="button" class="ib ${c}" aria-label="${esc(l)}" ${act(a,x,y)}>${ic(i)}</button>`;
const ck=(on,l,a,x='',y='')=>`<button type="button" class="ck" role="checkbox" aria-checked="${!!on}" aria-label="${esc(l)}" ${act(a,x,y)}><i>${ic('check')}</i></button>`;
const sw=(on,l,a,x='')=>`<button type="button" class="sw" role="switch" aria-checked="${!!on}" aria-label="${esc(l)}" ${act(a,x)}></button>`;
const bar=(v,l='')=>`<div class="bar" role="progressbar" aria-label="${esc(l)}" aria-valuenow="${Math.round(clamp(v,0,1)*100)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${clamp(v,0,1)*100}%"></i></div>`;
const note=(t,w)=>`<div class="note ${w?'w':''}">${ic(w?'triangle-alert':'info')}<div>${t}</div></div>`;
const head=(t,p='',r='')=>`<header class="top"><div><h1>${t}</h1>${p?`<p>${p}</p>`:''}</div>${r}</header>`;
const segs=(v,items)=>{const cur=ui.seg[v]??=items[0][0];return`<div class="seg" role="tablist">${items.map(([k,n])=>`<button role="tab" aria-selected="${k===cur}" ${act('seg',v,k)}>${n}</button>`).join('')}</div>`};
const tile=(l,v,s='',a='',x='')=>`<${a?`button type="button" ${act(a,x)}`:'div'} class="tile"><span>${l}</span><b>${v}</b>${s?`<small>${s}</small>`:''}</${a?'button':'div'}>`;
const folds=l=>l.map(([t,p,w])=>`<details class="fold ${w?'w':''}"><summary><span>${w?ic('triangle-alert'):''}${t}</span>${ic('chevron-right')}</summary><p>${p}</p></details>`).join('');
const field=(l,n,v='',at='')=>`<label class="f">${l}<input name="${n}" id="f-${n}" value="${esc(v)}" autocomplete="off" ${at}></label>`;
const dec='inputmode="decimal"';
const chips=(n,o,v,type='radio')=>`<div class="chips">${o.map(([k,t])=>`<label><input type="${type}" name="${n}" value="${esc(k)}" ${(type==='radio'?String(v)===String(k):(v||[]).map(String).includes(String(k)))?'checked':''}><span>${t}</span></label>`).join('')}</div>`;
const opts=(n,o,v)=>`<div class="opts">${o.map(([k,t,d])=>`<label><input type="radio" name="${n}" value="${k}" ${v===k?'checked':''}><span>${t}${d?`<small>${d}</small>`:''}</span></label>`).join('')}</div>`;
const fs=(l,h)=>`<fieldset><legend>${l}</legend>${h}</fieldset>`;
const dShort=s=>dt(s).toLocaleDateString('es-ES',{day:'numeric',month:'short'}).replace('.','');
const dLong=s=>{const t=dt(s).toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'});return t[0].toUpperCase()+t.slice(1)};
const dRel=s=>s===today()?'Hoy':s===addD(today(),-1)?'Ayer':dLong(s);
const pc=v=>v==null?'–':Math.round(v*100)+' %';

// Anillo de cuatro pilares: la marca de EVOLVE. vals: 4 valores de 0 a 1.
function arcs(vals,w=9){
 const R=44,g=9,len=2*Math.PI*R*(90-g*2)/360,p=(a)=>[50+R*Math.sin(a*Math.PI/180),50-R*Math.cos(a*Math.PI/180)].map(n=>n.toFixed(2)).join(' ');
 return vals.map((v,i)=>{const d=`M${p(i*90+g)}A${R} ${R} 0 0 1 ${p(i*90+90-g)}`;return`<path class="bg" style="stroke-width:${w}" d="${d}"/>${v>0.01?`<path class="fg" style="stroke-width:${w}" stroke-dasharray="${(len*clamp(v,0,1)).toFixed(1)} 400" d="${d}"/>`:''}`}).join('');
}
const mark=`<svg class="mark" viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke-linecap="round" stroke-width="13">${[0,1,2,3].map(i=>`<path stroke="${i<3?'#A3E4C1':'#739F89'}" transform="rotate(${i*90} 50 50)" d="M58 8.8A42 42 0 0 1 91.2 42"/>`).join('')}</svg>`;

// ---- Hoja inferior
const sheet=(t,html)=>{const d=$('#sheet');d.innerHTML=`<div class="sh"><h2 id="sheet-t">${t}</h2>${ib('x','Cerrar','close')}</div><div class="sb">${html}</div>`;if(!d.open)d.showModal();d.scrollTop=0;drawCharts(d)};
const closeSheet=()=>{const d=$('#sheet');if(d.open)d.close()};
let askCb=null;
const ask=(t,p,ok,cb)=>{askCb=cb;sheet(t,`<p class="m">${p}</p><div class="g2">${btn('Cancelar','close','','q')}${btn(ok,'askok','','p')}</div>`)};
A.askok=()=>{closeSheet();const f=askCb;askCb=null;f?.()};A.close=closeSheet;
let toastT,toastCb;
const toast=(t,b,cb)=>{const e=$('#toast');e.innerHTML=`<span>${esc(t)}</span>${b?`<button data-a="toastb">${b}</button>`:'<span style="width:4px"></span>'}`;toastCb=cb;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),b?6000:2600);
 const host=$('#sheet').open?$('#sheet'):document.body;if(e.parentNode!==host)host.append(e)};
A.toastb=()=>{$('#toast').classList.remove('on');toastCb?.()};
const undoable=(msg,fn)=>{const b=JSON.stringify(S);fn();commit();toast(msg,'Deshacer',()=>{S=JSON.parse(b);commit()})};

// ---- Gráficas de una serie. pts: [{l: etiqueta, v: número|null}]
let CH_Q=[];
const chart=(o)=>{const p=o.pts.filter(x=>x.v!=null);if(p.length<(o.min||1))return`<p class="empty">${o.empty||'Aún no hay datos. Aparecerán aquí en cuanto registres algo.'}</p>`;
 CH_Q.push(o);const f=v=>v==null?'–':fmt(v,o.d??0)+(o.u||'');
 return`<div class="chart" data-c="${CH_Q.length-1}" role="img" aria-label="${esc(o.t)}: último valor ${f(p.at(-1).v)}"></div><details class="data"><summary>Ver datos ${ic('chevron-right')}</summary><div tabindex="0"><table><tbody>${[...p].reverse().map(x=>`<tr><td>${esc(x.l)}</td><td>${f(x.v)}</td></tr>`).join('')}</tbody></table></div></details>`};
function nice(a,b,zero){if(zero)a=0;if(a===b){a-=1;b+=1}const raw=(b-a)/3,m=10**Math.floor(Math.log10(raw)),s=[1,2,2.5,5,10].find(x=>x*m>=raw)*m;const lo=Math.floor(a/s)*s,hi=Math.ceil(b/s)*s;const t=[];for(let v=lo;v<=hi+s/2;v+=s)t.push(+v.toFixed(6));return t}
function draw(el){
 const o=CH_Q[el.dataset.c];if(!o||!el.clientWidth)return;const W=el.clientWidth,H=el.clientHeight,P=o.pts,n=P.length,vs=P.map(p=>p.v).filter(v=>v!=null);
 const T=o.max!=null?[0,o.max/2,o.max]:nice(Math.min(...vs),Math.max(...vs,o.ref??-Infinity),o.k==='bar'),lo=T[0],hi=T.at(-1),lab=v=>fmt(v,v%1?1:0)+(o.max===100?' %':'');
 const L=Math.max(...T.map(t=>lab(t).length))*7+8,R=8,top=18,bot=24,y=v=>top+(H-top-bot)*(1-(v-lo)/(hi-lo)),bw=(W-L-R)/n,x=i=>o.k==='bar'?L+bw*(i+.5):n<2?(L+W-R)/2:L+6+(W-L-R-12)*i/(n-1);
 const f=v=>fmt(v,o.d??0)+(o.u||'');
 let h=T.map(t=>`<line x1="${L}" x2="${W-R}" y1="${y(t)}" y2="${y(t)}" stroke="#374151"/><text x="${L-8}" y="${y(t)+4}" text-anchor="end">${lab(t)}</text>`).join('');
 const k=Math.min(n,Math.max(2,Math.floor((W-L)/70))),idx=n<=k||n<=7&&o.k==='bar'?P.map((_,i)=>i):Array.from({length:k},(_,i)=>Math.round(i*(n-1)/(k-1)));
 h+=idx.map(i=>`<text x="${x(i)}" y="${H-4}" text-anchor="${o.k==='bar'||n<2?'middle':i===0?'start':i===n-1?'end':'middle'}">${esc(P[i].s||P[i].l)}</text>`).join('');
 const Z=P.map((p,i)=>({...p,x:x(i),y:p.v==null?null:y(p.v)})),Q=Z.filter(p=>p.v!=null),last=Q.at(-1);
 if(o.k==='bar'){const w=Math.min(24,Math.max(2,bw-2));h+=Q.filter(p=>p.v>lo).map(p=>{const hh=y(lo)-p.y,r=Math.min(4,hh,w/2);return`<path fill="#A3E4C1" d="M${p.x-w/2} ${y(lo)}v${-(hh-r)}q0 ${-r} ${r} ${-r}h${w-2*r}q${r} 0 ${r} ${r}v${hh-r}z"/>`}).join('')}
 else{const l=Q.map((p,i)=>(i?'L':'M')+p.x.toFixed(1)+' '+p.y.toFixed(1)).join('');if(Q.length>1)h+=`<path d="${l}L${last.x} ${y(lo)}L${Q[0].x} ${y(lo)}Z" fill="#A3E4C1" opacity=".1"/><path d="${l}" fill="none" stroke="#A3E4C1" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;h+=`<circle cx="${last.x}" cy="${last.y}" r="5" fill="#A3E4C1" stroke="#1F2937" stroke-width="2"/><text class="v" x="${Math.min(last.x,W-R)}" y="${Q.length>1&&Q.at(-2).y<last.y-1&&last.y+20<H-bot?last.y+20:last.y-11}" text-anchor="${last.x>W-60?'end':'middle'}">${f(last.v)}</text>`}
 if(o.ref!=null)h+=`<line x1="${L}" x2="${W-R}" y1="${y(o.ref)}" y2="${y(o.ref)}" stroke="#1F2937" stroke-width="4"/><line x1="${L}" x2="${W-R}" y1="${y(o.ref)}" y2="${y(o.ref)}" stroke="#9CA3AF" stroke-width="1.5" stroke-dasharray="6 4"/><text class="rl" x="${W-R}" y="${y(o.ref)-6}" text-anchor="end">${esc(o.refl)} ${f(o.ref)}</text>`;
 el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${h}<line class="cx" y1="${top}" y2="${H-bot}" stroke="#9CA3AF" opacity="0"/></svg><div class="tip"></div>`;
 const tip=$('.tip',el),cx=$('.cx',el),hide=()=>{tip.style.opacity=0;cx.setAttribute('opacity',0)};
 el.onpointermove=el.onpointerdown=e=>{const px=e.clientX-el.getBoundingClientRect().left,p=Q.reduce((a,b)=>Math.abs(b.x-px)<Math.abs(a.x-px)?b:a);tip.textContent=p.l+' · '+f(p.v);tip.style.opacity=1;tip.style.left=clamp(p.x-tip.offsetWidth/2,0,W-tip.offsetWidth)+'px';if(o.k!=='bar'){cx.setAttribute('opacity',.6);cx.setAttribute('x1',p.x);cx.setAttribute('x2',p.x)}};
 el.onpointerleave=hide;
}
const drawCharts=(r=document)=>r.querySelectorAll('.chart').forEach(draw);

// ---- Calendario mensual. fn(fecha) -> {l: nivel 0-4, t: texto accesible}
function calendar(id,fn,a,legend){
 const m=ui.month[id]??=today().slice(0,7),first=m+'-01',last=new Date(+m.slice(0,4),+m.slice(5),0).getDate(),t=today();
 const title=dt(first).toLocaleDateString('es-ES',{month:'long',year:'numeric'});
 return`<div class="row between"><h2>${title[0].toUpperCase()+title.slice(1)}</h2><div class="row" style="gap:0">${ib('chevron-left','Mes anterior','month',id,'',-1)}${m<t.slice(0,7)?ib('chevron-right','Mes siguiente','month',id,'',1):'<span class="ib"></span>'}</div></div>
 <div class="cal">${WD.map(d=>`<span>${d}</span>`).join('')}${'<i></i>'.repeat(wd(first))}${Array.from({length:last},(_,i)=>{const s=m+'-'+pad(i+1),off=s>t||s<start(),o=off?{l:0,t:''}:fn(s);return`<button type="button" ${off?'disabled':''} class="l${o.l} ${s===t?'now':''}" aria-label="${dLong(s)}${o.t?': '+esc(o.t):''}" ${act(a,s)}>${i+1}</button>`}).join('')}</div>
 <div class="leg">${typeof legend==='string'?legend:legend[0]}${typeof legend==='string'?'':[0,1,2,3,4].map(i=>`<i class="l${i}"></i>`).join('')+legend[1]}</div>`;
}
A.month=(id,n)=>{const[y,m]=ui.month[id].split('-').map(Number);ui.month[id]=iso(new Date(y,m-1+ +n,1,12)).slice(0,7);render()};
A.seg=(v,k)=>{ui.seg[v]=k;render(true)};

// ---- Descargas: dentro de Claude hace falta su permiso; fuera, un enlace normal.
async function saveFile(name,text,type){
 try{if(window.claude?.use){const d=await claude.use('downloads');if(!d)throw 0;await d.save({filename:name,data:new Blob([text],{type})})}
 else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
 toast('Archivo preparado')}catch{toast('No se ha podido guardar el archivo')}
}
