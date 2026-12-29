// Garde l'appli dans le téléphone, puis la met à jour en arrière-plan quand il y a du réseau.
// À chaque mise à jour, augmenter le numéro de version.
const C='outils-v3',FILES=['./','pdfjs.js','manifest.json','icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('outils-')&&x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!='GET'||new URL(e.request.url).origin!=location.origin)return;
  const key=e.request.mode=='navigate'?'./':e.request.url;
  e.respondWith(caches.open(C).then(async c=>{
    const hit=await c.match(key,{ignoreSearch:true});
    const net=fetch(key,{cache:'no-cache'}).then(r=>r.ok&&!r.redirected?c.put(key,r.clone()).then(()=>r):r);
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}
    return net}));
});
