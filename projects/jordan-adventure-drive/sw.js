'use strict';
const CACHE='jad-campaign-1.0.1',FILES=['./','./index.html','./campaign.css','./stages.js','./car.js','./save.js','./renderer-v101.js','./campaign-v101.js','./token.mp3','./complete.mp3','./car-left.webp','./car-rear.webp','./car-right.webp','./icon.svg','./manifest.webmanifest'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>(k.startsWith('jad-prototype-')||k.startsWith('jad-campaign-'))&&k!==CACHE).map(k=>caches.delete(k))))));
// New versions wait until the old client closes. No forced reload during a race.
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),scope=self.registration.scope;if(e.request.method!=='GET'||!u.href.startsWith(scope)||u.origin!==self.location.origin)return;
 const filename=u.href.slice(scope.length).split('?')[0];if(!FILES.some(p=>p.slice(2).split('?')[0]===filename))return;
 e.respondWith(caches.open(CACHE).then(async c=>{let cached=await c.match(e.request,{ignoreSearch:true});if(cached&&e.request.mode!=='navigate')return cached;try{let r=await fetch(e.request);if(r.ok&&r.type==='basic')return r;if(cached)return cached;return r}catch(err){if(e.request.mode==='navigate')return (await c.match('./index.html'))||cached;if(cached)return cached;throw err}}))
});
