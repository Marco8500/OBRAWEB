// Guarda la app al instalarse; después, red primero y copia local sin conexión. Los datos no pasan por aquí.
const N='evolve-2';
const FILES=['./','styles.css','manifest.webmanifest','fonts/jakarta.woff2','icons/icon.svg','icons/icon-180.png','icons/icon-512.png',...['icons','data','logic','store','ui','views-main','views-body','views-self','app'].map(f=>'js/'+f+'.js')];
self.addEventListener('install',e=>e.waitUntil(caches.open(N).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('evolve-')&&x!==N).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(N).then(x=>x.put(e.request,c)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||Response.error())))});
