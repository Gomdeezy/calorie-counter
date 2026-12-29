// Lets the website open offline. The newest version is used whenever the network answers in time.
const CACHE='calorie-counter-1',SHELL=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const LIBS=['fonts.googleapis.com','fonts.gstatic.com','cdn.jsdelivr.net'];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)))});
addEventListener('activate',e=>e.waitUntil(clients.claim()));
addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
  const keep=(key,r)=>{if(r.ok||r.type==='opaque'){const copy=r.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(key,copy)))}return r};
  if(LIBS.includes(u.hostname))return e.respondWith(caches.match(q).then(hit=>hit||fetch(q).then(r=>keep(q,r))));
  if(u.origin!==location.origin||!u.href.startsWith(registration.scope))return;
  const key=q.mode==='navigate'?'./':q,net=fetch(q,{cache:'no-cache'}).then(r=>keep(key,r));net.catch(()=>{});
  const wait=new Promise((_,no)=>setTimeout(no,4000));
  e.respondWith(Promise.race([net,wait]).catch(()=>caches.match(key).then(hit=>hit||net)));
});
