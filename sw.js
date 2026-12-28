// Garde l'appli dans le téléphone, puis la met à jour en arrière-plan quand il y a du réseau.
const C='outils-v1',FILES=['./','manifest.json','icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('outils-')&&x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!='GET'||new URL(e.request.url).origin!=location.origin)return;
  const key=e.request.mode=='navigate'?'./':e.request;
  e.respondWith(caches.open(C).then(async c=>{
    const hit=await c.match(key,{ignoreSearch:true});
    const net=fetch(e.request).then(r=>{if(r.ok&&!r.redirected)return c.put(key,r.clone()).then(()=>r);return r});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}
    return net}));
});
