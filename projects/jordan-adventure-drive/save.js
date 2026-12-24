'use strict';
const JADSave=(()=>{
 const DB='jad-campaign-v1', KEY='jad.campaign.v1', blank=()=>({version:1,stages:{},paints:[0],tunes:[0],vehicle:0,paint:0,tune:0,lang:'en',quality:'auto',sound:true,rev:0});
 const clone=v=>JSON.parse(JSON.stringify(v));
 let db=null, backend='memory', durable=false, current=blank(), queue=Promise.resolve(), listeners=[];
 const bounded=(x,a,b)=>Number.isFinite(Number(x))?Math.max(a,Math.min(b,Number(x))):a;
 function sanitize(s){
  if(!s||s.version!==1)return blank();let b=blank();
  for(let n=1;n<=60;n++){let r=s.stages?.[n];if(!r||!r.completed)continue;let l=JAD.config(n);b.stages[n]={completed:true,stars:Math.floor(bounded(r.stars,1,3)),best:bounded(r.best,.1,36000),tokens:l.tokens.map((_,i)=>!!r.tokens?.[i])}}
  b.paints=[...new Set([0,...(Array.isArray(s.paints)?s.paints:[]).filter(x=>Number.isInteger(x)&&x>=0&&x<JAD.paints.length)])];
  b.tunes=[...new Set([0,...(Array.isArray(s.tunes)?s.tunes:[]).filter(x=>Number.isInteger(x)&&x>=0&&x<=2)])];
  b.paint=b.paints.includes(s.paint)?s.paint:0;b.tune=b.tunes.includes(s.tune)?s.tune:0;
  b.lang=s.lang==='ar'?'ar':'en';b.sound=s.sound!==false;b.quality=['auto','low','high'].includes(s.quality)?s.quality:'auto';b.rev=Math.floor(bounded(s.rev,0,1e10));b.vehicle=vehicleAvailable(b,s.vehicle)?s.vehicle:0;
  // Recover an inconsistent/corrupt purchase list without manufacturing currency.
  if(balance(b)<0){b.paints=[0];b.tunes=[0];b.paint=b.tune=0}return b
 }
 function stats(s){let records=Object.values(s.stages),stars=records.reduce((a,r)=>a+r.stars,0),tokens=records.reduce((a,r)=>a+r.tokens.filter(Boolean).length,0);let next=1;while(next<60&&s.stages[next]?.completed)next++;return {completed:records.length,stars,tokens,next,coins:balance(s)}}
 const tuneCost=[0,110,180];
 function balance(s){let total=0;for(let r of Object.values(s.stages))total+=30+r.stars*10+r.tokens.filter(Boolean).length*5;return total-s.paints.reduce((a,x)=>a+JAD.paints[x].cost,0)-s.tunes.reduce((a,x)=>a+tuneCost[x],0)}
 function vehicleAvailable(s,n){if(n===0)return true;return Number.isInteger(n)&&n>0&&n<3&&(Object.values(s.stages).reduce((a,r)=>a+r.stars,0)>=JAD.vehicles[n].unlock||!!s.stages[10]?.completed)}
 function allowed(s,id){return id===1||!!s.stages[id-1]?.completed||!!s.stages[id]?.completed}
 function publish(s){current=sanitize(s);listeners.forEach(fn=>fn(current));return clone(current)}
 function localRead(){try{return sanitize(JSON.parse(localStorage.getItem(KEY)||'null'))}catch(e){return blank()}}
 function merge(a,b){let out=clone(a.rev>=b.rev?a:b);for(let n=1;n<=60;n++){let x=a.stages[n],y=b.stages[n];if(x&&y)out.stages[n]={completed:true,stars:Math.max(x.stars,y.stars),best:Math.min(x.best,y.best),tokens:x.tokens.map((v,i)=>v||y.tokens[i])};else if(x||y)out.stages[n]=clone(x||y)}out.paints=[...new Set([...a.paints,...b.paints])];out.tunes=[...new Set([...a.tunes,...b.tunes])];return sanitize(out)}
 function transact(change){return new Promise((resolve,reject)=>{let tx=db.transaction('campaign','readwrite'),s=tx.objectStore('campaign'),r=s.get('state'),out;
  r.onsuccess=()=>{try{out=sanitize(r.result);out=merge(out,current);change(out);out.rev++;s.put(out,'state')}catch(e){try{tx.abort()}catch(_){}reject(e)}};
  tx.oncomplete=()=>resolve(out);tx.onerror=tx.onabort=()=>reject(tx.error||Error('Save transaction aborted'))})}
 async function localCommit(change){const write=()=>{let out=merge(localRead(),current);change(out);out.rev++;localStorage.setItem(KEY,JSON.stringify(out));return out};if(navigator.locks?.request)return navigator.locks.request(KEY,write);return write()}
 async function init(){try{db=await new Promise((resolve,reject)=>{let req=indexedDB.open(DB,1),timer=setTimeout(()=>reject(Error('IDB timeout')),2500);req.onupgradeneeded=()=>req.result.createObjectStore('campaign');req.onsuccess=()=>{clearTimeout(timer);resolve(req.result)};req.onerror=req.onblocked=()=>{clearTimeout(timer);reject(req.error||Error('IDB blocked'))}});db.onversionchange=()=>{db.close();db=null};current=merge(localRead(),current);let data=await transact(()=>{});backend='IndexedDB';durable=true;return publish(data)}catch(e){db=null;try{let s=localRead();localStorage.setItem(KEY,JSON.stringify(s));backend='localStorage';durable=true;return publish(s)}catch(_){backend='memory';durable=false;return publish(current)}}}
 function update(change){const job=async()=>{let out;if(db){try{out=await transact(change);backend='IndexedDB';durable=true;return {state:publish(out),durable,backend}}catch(e){if(e?.message?.startsWith('RULE:'))throw e}}
  try{out=await localCommit(change);backend='localStorage';durable=true;return {state:publish(out),durable,backend}}catch(e){if(e?.message?.startsWith('RULE:'))throw e;out=clone(current);change(out);out.rev++;backend='memory';durable=false;return {state:publish(out),durable,backend}}};
  const next=queue.then(job,job);queue=next.catch(()=>{});return next}
 function finish(id,r){return update(s=>{if(!r.completed||!allowed(s,id))throw Error('RULE:Invalid stage result');let old=s.stages[id]||{stars:0,best:Infinity,tokens:r.tokens.map(()=>false)};s.stages[id]={completed:true,stars:Math.max(old.stars,r.stars),best:Math.min(old.best,r.time),tokens:r.tokens.map((v,i)=>v||!!old.tokens[i])}})}
 function selectVehicle(n){return update(s=>{if(!vehicleAvailable(s,n))throw Error('RULE:Vehicle locked');s.vehicle=n})}
 function buy(kind,n){return update(s=>{let list=kind==='paint'?s.paints:s.tunes,cost=kind==='paint'?JAD.paints[n]?.cost:tuneCost[n];if(cost===undefined)throw Error('RULE:Invalid item');if(!list.includes(n)){if(backend==='localStorage'&&!db&&!navigator.locks?.request)throw Error('RULE:Purchases require transactional storage in this browser');if(balance(s)<cost)throw Error('RULE:Not enough coins');list.push(n)}s[kind]=n})}
 function prefs(p){return update(s=>{if(typeof p.sound==='boolean')s.sound=p.sound;if(p.lang)s.lang=p.lang==='ar'?'ar':'en';if(['auto','low','high'].includes(p.quality))s.quality=p.quality})}
 async function refresh(){await queue;try{if(db){let s=await new Promise((resolve,reject)=>{let r=db.transaction('campaign').objectStore('campaign').get('state');r.onsuccess=()=>resolve(sanitize(r.result));r.onerror=()=>reject(r.error)});return publish(merge(current,s))}if(backend==='localStorage')return publish(merge(current,localRead()))}catch(e){}return clone(current)}
 addEventListener('storage',e=>{if(e.key===KEY&&backend==='localStorage')refresh()});document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
 return {init,finish,selectVehicle,buy,prefs,refresh,stats,allowed,vehicleAvailable,tuneCost,get:()=>clone(current),status:()=>({backend,durable}),subscribe:fn=>listeners.push(fn)};
})();
