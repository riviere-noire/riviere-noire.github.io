/* Traitement Cerco : l'appli s'ouvre même sans réseau.
   Page : toujours le réseau d'abord (dernière version), copie gardée pour le hors-ligne.
   Outils (PDF, Firebase) : gardés une fois chargés. Les données ne passent pas par ici. */
const C='cerco-1';
self.addEventListener('install',e=>{self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==C)await caches.delete(k);await self.clients.claim();})());});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  let u;try{u=new URL(r.url);}catch(_){return;}
  const same=u.origin===self.location.origin;
  const page=same&&(r.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('/index.html'));
  const lib=(same&&u.pathname.startsWith('/lib/'))||u.href.startsWith('https://www.gstatic.com/firebasejs/');
  if(page){
    e.respondWith((async()=>{
      const key=u.origin+u.pathname,c=await caches.open(C),old=await c.match(key);
      try{
        const ctl=new AbortController();const t=old?setTimeout(()=>ctl.abort(),8000):0;
        const res=await fetch(u.href,{cache:'no-store',signal:ctl.signal,credentials:'same-origin'});
        clearTimeout(t);
        if(res&&res.ok){try{await c.put(key,res.clone());}catch(_){}}
        return res;
      }catch(err){if(old)return old;throw err;}
    })());
    return;
  }
  if(lib){
    e.respondWith((async()=>{
      const c=await caches.open(C),old=await c.match(r.url);if(old)return old;
      const res=await fetch(r);if(res&&res.ok){try{await c.put(r.url,res.clone());}catch(_){}}
      return res;
    })());
  }
});
