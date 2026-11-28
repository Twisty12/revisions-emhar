// Révisions EMHAR : réseau d'abord (toujours la dernière version), cache si hors ligne.
const CACHE='emhar-v1';
const CORE=['./','manifest.webmanifest','app/icon-192.png','app/icon-512.png','app/icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return; // Supabase, polices : jamais interceptés
  e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(CACHE).then(x=>x.put(r.mode==='navigate'?'./':r,c))}return res})
    .catch(()=>caches.match(r.mode==='navigate'?'./':r).then(m=>m||caches.match('./'))));
});
