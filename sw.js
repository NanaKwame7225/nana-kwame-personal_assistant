const CACHE_PREFIX='nanacore-shell-v7';
const APP_SHELL=['./','./index.html','./manifest.webmanifest','./assets/nanaai-icon.svg','./automation-manager.js','./desktop-workspace.js','./knowledge-packs.js','./reading-library.js','./extensions/manager.js'];
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE_PREFIX);
  await cache.addAll(APP_SHELL);
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith('nanacore-')&&k!==CACHE_PREFIX).map(k=>caches.delete(k)));
  await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 if(req.mode==='navigate'){
  event.respondWith((async()=>{
   try{
    const live=await fetch(req);
    if(live&&live.ok){const cache=await caches.open(CACHE_PREFIX);cache.put('./index.html',live.clone());}
    return live;
   }catch(_){
    return (await caches.match('./index.html'))||new Response('NanaAI is offline. Reconnect once to load the workspace.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
   }
  })());
  return;
 }
 if(url.origin===self.location.origin||url.origin.includes('cdn.jsdelivr.net')||url.origin.includes('cdnjs.cloudflare.com')){
  event.respondWith((async()=>{
   const cache=await caches.open(CACHE_PREFIX);
   const cached=await cache.match(req);
   const network=fetch(req).then(response=>{
    if(response&&(response.ok||response.type==='opaque'))cache.put(req,response.clone());
    return response;
   }).catch(()=>cached);
   return cached||network;
  })());
 }
});
self.addEventListener('message',event=>{
 if(event.data&&event.data.type==='NANACORE_SKIP_WAITING')self.skipWaiting();
});
