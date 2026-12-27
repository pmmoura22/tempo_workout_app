'use strict';
// Generated build ID changes with the app, icons, manifest or worker.
const root=self.registration.scope;
const prefix='tempo:'+root+'|';
const cacheName=prefix+'560079007bf783eec03a';
const files=["index.html","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png"].map(name=>new URL(name,root).href);
const home=new URL('index.html',root).href;
const requestFor=url=>new Request(url,{cache:'no-store',credentials:'omit',redirect:'error',mode:'same-origin',referrerPolicy:'no-referrer'});

self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  await cache.addAll(files.map(requestFor));
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)));
  await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 const req=event.request, url=new URL(req.url);
 url.search='';url.hash='';
 const path=url.href===root?home:url.href;
 // Only the static installation files are ever eligible for network recovery.
 if(req.method!=='GET'||!files.includes(path)){
  event.respondWith(Response.error());
  return;
 }
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName);
  const local=await cache.match(path);
  if(local)return local;
  const response=await fetch(requestFor(path));
  if(response.ok)await cache.put(path,response.clone());
  return response;
 })());
});
self.addEventListener('message',event=>{
 if(event.data!=='check-offline'||!event.ports[0])return;
 event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  try{
   const saved=await Promise.all(files.map(path=>cache.match(path)));
   const missing=files.filter((_,index)=>!saved[index]);
   if(missing.length)await cache.addAll(missing.map(requestFor));
   event.ports[0].postMessage(true);
  }catch{event.ports[0].postMessage(false)}
 })());
});
