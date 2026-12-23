// Cache fail aplikasi sahaja. Data Google dan fail RPH tidak disimpan di sini.
const prefix='smart-erph:'+self.registration.scope+':';
const version=prefix+'1';
const urls=['./index.html','./manifest.json','./config.js','./app.js','./style.css','./icons/maskable-512.png','./icons/apple-touch-icon.png','./icons/icon-192.png','./icons/icon-512.png']
 .map(path=>new URL(path,self.registration.scope).href);
self.addEventListener('install',event=>event.waitUntil(
 caches.open(version).then(cache=>cache.addAll(urls)).then(()=>self.skipWaiting())
));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const url=new URL(request.url);
 url.search='';
 const key=url.href===self.registration.scope?urls[0]:url.href;
 if(!urls.includes(key))return;
 event.respondWith((async()=>{
   const cache=await caches.open(version);
   try{
     const response=await fetch(request);
     if(response.ok&&!response.redirected)await cache.put(key,response.clone()).catch(()=>{});
     return response;
   }catch(e){
     const cached=await cache.match(key);
     if(!cached)return Response.error();
     if(key===urls[0])return new Response((await cached.text()).replace('<html lang="ms">','<html lang="ms" data-cached>'),{headers:{'Content-Type':'text/html; charset=utf-8'}});
     return cached;
   }
 })());
});
