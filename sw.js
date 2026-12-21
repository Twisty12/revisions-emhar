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
// Rappel quotidien (notifications)
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={body:e.data&&e.data.text()}}
  e.waitUntil(self.registration.showNotification(d.title||'Révisions EMHAR',{body:d.body||'C’est l’heure de réviser !',icon:'app/icon-192.png',badge:'app/icon-192.png',tag:'emhar-rappel',data:{url:d.url||'./'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=new URL((e.notification.data&&e.notification.data.url)||'./',self.registration.scope).href;
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{for(const c of L){if(c.url.startsWith(self.registration.scope)&&'focus' in c)return c.focus()}return clients.openWindow(u)}))});
