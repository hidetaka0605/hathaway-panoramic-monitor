/* RX-105 PWA 4.1. Cache the application shell only; never cache external map requests. */
const PREFIX='rx105-panorama-shell-';
const CACHE=PREFIX+'4.1';
const root=new URL('./',self.registration.scope);
const app=new URL('index.html',root).href;
const assets=['index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'].map(p=>new URL(p,root).href);
self.addEventListener('install',event=>{event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(assets.map(url=>new Request(url,{cache:'reload'})));await self.skipWaiting();})());});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);await self.clients.claim();})());});
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);if(req.method!=='GET'||url.origin!==root.origin||!url.pathname.startsWith(root.pathname))return;
 if(req.mode==='navigate'&&(url.pathname===root.pathname||url.pathname===new URL(app).pathname)){
  event.respondWith((async()=>{const cache=await caches.open(CACHE);try{const response=await fetch(req,{cache:'no-cache'});if(response.ok&&(response.headers.get('content-type')||'').includes('text/html')){try{await cache.put(app,response.clone());}catch(e){}return response;}if(response.status<500)return response;}catch(e){}return (await cache.match(app))||new Response('Offline: please connect once to load RX-105.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});})());return;
 }
 if(assets.includes(url.href)&&url.href!==app)event.respondWith((async()=>{const cache=await caches.open(CACHE);return (await cache.match(req))||fetch(req);})());
});
