const J=require('./stages.js');
const failures=[],notPerfect=[];let sessions=0,three=0;
function drive(l,v,attempt=0){
 let p=J.state(l,v);const dt=1/120;
 for(let i=0;i<120*100&&!p.done&&!p.failed;i++){
  let target=0,brake=false;
  for(const o of l.obstacles){let d=o.s-p.s;if(d>-2.1&&d<15){let pred=J.obstacleOff(o,p.time+Math.max(0,d)/Math.max(6,p.speed));let side=pred>=0?-1:1;target=side*Math.min(l.road-.45,o.width+.95);if(d>10)target*=.5;break}}
  for(const q of l.structures){if(q.type==='platform'&&p.s>=q.a-4&&p.s<q.b+1)target=J.platformOff(q,p.time)}
  if(l.has('braking')&&Math.cos(p.s*.073+l.phase)<-.45&&p.speed>11.7)brake=true;
  let off=p.x-l.C(p.s),correction=(target-off)*2-p.vx*.32;
  J.step(l,p,{gas:!brake,brake,left:correction<-.22,right:correction>.22},dt);
 }
 return J.result(l,p)
}
for(let id=1;id<=60;id++)for(let v=0;v<3;v++){const l=J.config(id),r=drive(l,v);sessions++;if(!r.completed)failures.push({id,v,...r});if(r.stars===3)three++;else notPerfect.push({id,v,stars:r.stars,nt:r.tokens.filter(Boolean).length,hits:r.hits,resets:r.resets,damage:r.damage,time:r.time,par:r.par})}
console.log(JSON.stringify({sessions,completed:sessions-failures.length,three,failures,notPerfect},null,2));if(failures.length)process.exit(1);
