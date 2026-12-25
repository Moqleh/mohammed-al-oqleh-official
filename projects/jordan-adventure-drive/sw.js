'use strict';
// Only this game is cached. Fresh HTML always takes priority over cached builds.
const CACHE='jad-campaign-3.5.7';
const CORE=['./play.html','./index.html','./vehicle-art-v300.webp','./vehicle-0-rear-hd.webp','./vehicle-1-rear-hd.webp','./vehicle-2-rear-hd.webp','./world-art-v300.webp','./vehicle-card-0-v300.webp','./vehicle-card-1-v300.webp','./vehicle-card-2-v300.webp','./terrain-atlas.webp','./manifest.webmanifest','./icon.svg','./token.mp3','./complete.mp3','./idle.mp3','./rev.mp3','./gravel.mp3','./brake.mp3','./impact.mp3','./landing.mp3','./ignition.mp3'];
self.addEventListener('install',e=>{e.waitUntil((async()=>{
 const c=await caches.open(CACHE),scope=self.registration.scope,previous=(await caches.keys()).filter(k=>k.startsWith('jad-campaign-')&&k!==CACHE);
 // A failed update must not replace a usable offline shell. Cache both launch
 // pages before activation, and reuse previously cached unchanged assets.
 const fetchCore=async path=>{
  const url=new URL(path,scope).href,html=path.endsWith('.html'),controller=new AbortController(),timer=setTimeout(()=>controller.abort(),14000);
  try{const r=await fetch(url,{cache:html?'no-store':'default',signal:controller.signal});if(!r.ok)throw Error('HTTP '+r.status);await c.put(url,r);return true}
  catch(e){if(html)return false;for(const key of previous){const old=await caches.open(key),saved=await old.match(url,{ignoreSearch:true});if(saved){await c.put(url,saved);return true}}return false}
  finally{clearTimeout(timer)}
 };
 const ready=await Promise.all(CORE.filter(path=>path.endsWith('.html')).map(fetchCore));
 if(!ready.every(Boolean))throw Error('Offline shell incomplete');
 await Promise.allSettled(CORE.filter(path=>!path.endsWith('.html')).map(fetchCore));
 await self.skipWaiting();
})())});
self.addEventListener('activate',e=>e.waitUntil((async()=>{await self.clients.claim();const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith('jad-campaign-')&&k!==CACHE).map(k=>caches.delete(k)))})()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),scope=self.registration.scope;if(e.request.method!=='GET'||!u.href.startsWith(scope)||u.origin!==self.location.origin)return;const name=u.href.slice(scope.length).split('?')[0],nav=e.request.mode==='navigate';if(!CORE.includes('./'+name)&&!nav)return;e.respondWith((async()=>{const c=await caches.open(CACHE);const cached=await c.match(e.request,{ignoreSearch:true});if(!nav&&cached)return cached;try{const r=await fetch(e.request,{cache:nav?'no-store':'default'});if(r.ok){await c.put(e.request,r.clone()).catch(()=>{});return r}return cached||r}catch(err){const fallback=cached||(nav&&(await c.match('./play.html',{ignoreSearch:true})||await c.match('./index.html',{ignoreSearch:true})));if(fallback)return fallback;throw err}})())});
