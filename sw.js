// Gets the newest page when there's a signal, and the saved copy when there isn't.
const STORE='sketcher-43',FILES=['./','manifest.webmanifest','kid-192.png','kid-512.png','kid-mask-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(STORE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=STORE&&/^(sketcher-|stt-)/.test(x)).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!='GET')return;
  e.respondWith((async()=>{
    const c=await caches.open(STORE),old=await c.match(e.request,{ignoreSearch:true});
    const net=fetch(e.request,e.request.url.startsWith(self.location.origin)?{cache:'no-cache'}:{}).then(r=>{if(r.ok||r.type=='opaque')c.put(e.request,r.clone());return r});
    if(!old)return net;
    return Promise.race([net.catch(()=>old),new Promise(r=>setTimeout(()=>r(old),3000))]);
  })());
});
