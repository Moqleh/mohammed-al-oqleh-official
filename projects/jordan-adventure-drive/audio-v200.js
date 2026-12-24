'use strict';
/* Generated sound recordings. No synthesized or streamed music. Audio starts on a player gesture. */
const JADAudio=(()=>{
 const files=['idle','rev','gravel','brake','impact','landing','ignition','token','complete'];
 const loops=['idle','rev','gravel'];let ac=null,master=null,enabled=true,buf={},sources={},loading=null,active=false,brake=false,vehicle=0;
 let last={};const smooth=(x,y,a)=>x+(y-x)*a;
 function prepare(){if(loading)return loading; if(!ac)return Promise.resolve();loading=Promise.all(files.map(async n=>{try{let res=await fetch('./'+n+'.mp3');if(!res.ok)throw Error('audio '+n);buf[n]=await ac.decodeAudioData(await res.arrayBuffer())}catch(e){console.warn('Sound unavailable:',n)}}));return loading}
 function enable(on,gesture=true){enabled=!!on;if(!on){stop();return}if(!gesture)return;
 try{if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();master=ac.createGain();master.gain.value=.66;master.connect(ac.destination);prepare()}if(ac.state==='suspended')ac.resume().catch(()=>{})}catch(e){console.warn('Audio unavailable')}}
 function makeLoop(n){if(!ac||!buf[n]||sources[n])return;let s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf[n];s.loop=true;g.gain.value=0;s.connect(g);g.connect(master);s.start();sources[n]={s,g}}
 function stop(){active=false;brake=false;for(const {s,g} of Object.values(sources)){try{g.gain.setTargetAtTime(0,ac.currentTime,.035);s.stop(ac.currentTime+.15)}catch(e){}}sources={}}
 function cue(n){if(!enabled||!ac||ac.state!=='running')return;if(!buf[n]){if(n==='ignition'&&loading)loading.then(()=>{if(active&&buf[n])cue(n)});return}const now=ac.currentTime;if(now-(last[n]??-99)<.22)return;last[n]=now;try{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf[n];g.gain.value=n==='impact'?.85:n==='landing'?.75:n==='token'||n==='complete'?.55:.68;s.connect(g);g.connect(master);s.start()}catch(e){}}
 function update(p,k,dt){if(!enabled||!ac||ac.state!=='running')return;active=true;vehicle=p.vehicle;for(let n of loops)makeLoop(n);const speed=Math.max(0,Math.min(1,Math.abs(p.speed)/16)),load=k.gas?1:0,gear=vehicle===1?.85:vehicle===2?1.14:1;const rpm=(.74+speed*.65+load*.13)*gear;const levels={idle:Math.max(.10,.7-speed*.63),rev:.08+speed*.57+load*.17,gravel:p.air?0:speed*.56};for(const n of loops){const a=sources[n];if(!a)continue;a.g.gain.setTargetAtTime(levels[n],ac.currentTime,.08);a.s.playbackRate.setTargetAtTime(n==='gravel'?.7+speed*.6:rpm*(n==='rev'?.97:1),ac.currentTime,.10)}if(k.brake&&!brake&&speed>.25)cue('brake');brake=k.brake}
 return {enable,stop,cue,update,status:()=>({enabled,context:ac?.state||'not started',loaded:Object.keys(buf),active,vehicle})};
})();
