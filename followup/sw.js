// keeps the app page on the device, so it opens with no internet. No student data passes through here.
const C="followup-1";
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(["./","manifest.json"])));});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("followup-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
  const key=e.request.mode==="navigate"?"./":e.request;
  const net=fetch(e.request,{cache:"no-cache"}).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(C).then(x=>x.put(key,c)));}return r;});
  const late=new Promise(r=>setTimeout(r,4000)).then(()=>caches.match(key));
  // the newest page when the internet answers in 4 seconds, else the one kept on the device
  e.respondWith(Promise.race([net,late.then(r=>r||net)]).catch(()=>caches.match(key)));
});
