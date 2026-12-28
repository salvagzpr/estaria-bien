// Permite instalar la aplicación y abrirla sin cobertura. Primero la red; si falla, la copia guardada.
// V debe ser igual al ?v= de index.html: así, sin cobertura, no se mezclan versiones.
const V=6,C='eb-'+V,FIJOS=['./','index.html','manifest.json','icono-192.png?v=6','letras/shrikhand.woff2','letras/sofia.woff2','letras/mono.woff2',...['estilo.css','dibujos.js','escena.js','datos.js','fichas.js','app.js'].map(f=>f+'?v='+V)];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FIJOS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('eb-')&&k!=C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin)return;
  e.respondWith(fetch(e.request.url,{cache:'no-cache'}).then(r=>{if(r.ok&&e.request.mode!='navigate'){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.open(C).then(c=>c.match(e.request).then(r=>r||(e.request.mode=='navigate'?c.match('index.html'):Response.error())))))});
