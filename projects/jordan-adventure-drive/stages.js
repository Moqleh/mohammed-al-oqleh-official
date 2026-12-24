/* Original campaign definitions and deterministic vehicle simulation. No external dependencies. */
'use strict';
const JAD=(()=>{
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;
const worlds=[
 {name:'Wadi Rum',ar:'وادي رم',subtitle:'Red sandstone canyons',arabic:'وديان وصخور رملية حمراء',sky:'#8ebdce',horizon:'#e7c4a1',fog:[.76,.64,.51],land:[.69,.40,.24],road:[.86,.57,.35],rock:[.73,.36,.24],wood:[.49,.30,.17],style:'desert'},
 {name:'Petra',ar:'البتراء',subtitle:'Rose-red passages',arabic:'ممرات وردية صخرية',sky:'#9cbac6',horizon:'#eac2a9',fog:[.77,.57,.48],land:[.70,.38,.33],road:[.81,.55,.44],rock:[.76,.35,.29],wood:[.52,.32,.23],style:'petra'},
 {name:'Ajloun',ar:'عجلون',subtitle:'Pine forests and wet hills',arabic:'غابات الصنوبر والتلال',sky:'#a8c3ca',horizon:'#b9c7aa',fog:[.53,.65,.56],land:[.35,.43,.25],road:[.54,.46,.34],rock:[.43,.45,.36],wood:[.47,.31,.17],style:'forest'},
 {name:'Dead Sea',ar:'البحر الميت',subtitle:'Salt shores and turquoise water',arabic:'شواطئ ملحية ومياه فيروزية',sky:'#94c9e0',horizon:'#e4e7d8',fog:[.67,.78,.76],land:[.77,.73,.61],road:[.88,.84,.74],rock:[.66,.55,.42],wood:[.58,.48,.32],style:'salt'},
 {name:'Karak',ar:'الكرك',subtitle:'Fortified mountain ridges',arabic:'مرتفعات وقلاع حجرية',sky:'#9caec4',horizon:'#d9c6a7',fog:[.65,.62,.53],land:[.50,.46,.35],road:[.69,.61,.47],rock:[.60,.52,.37],wood:[.52,.43,.31],style:'castle'},
 {name:'Aqaba',ar:'العقبة',subtitle:'Red Sea coastal docks',arabic:'أرصفة وسواحل البحر الأحمر',sky:'#81c4e2',horizon:'#d4e7dc',fog:[.59,.76,.80],land:[.57,.54,.43],road:[.65,.64,.59],rock:[.62,.46,.35],wood:[.39,.42,.40],style:'port'}
];
const rows=[
['Desert Arrival','بداية الصحراء','gates'],['Rolling Dunes','الكثبان المتعرجة','hills'],['Canyon Crossing','عبور الوادي','bridge'],['First Air','القفزة الأولى','jump'],['Sand Grip','رمال ناعمة','grip'],['Narrow Canyon','الوادي الضيق','narrow,gates'],['Falling Stones','الصخور المتساقطة','rocks'],['Desert Supply','إمدادات الصحراء','cargo,hills'],['Sandstorm Trail','مسار العاصفة الرملية','dust,gates'],['Wadi Rum Gauntlet','تحدي وادي رم','bridge,jump,rocks'],
['The Siq Passage','ممر السيق','narrow,gates'],['Stone Steps','الدرجات الحجرية','hills,rough'],['Echo Traverse','عبور الصدى','bridge,narrow'],['Archway Timing','توقيت الأقواس','barriers'],['Cliff Switchbacks','منعطفات الجرف','curves,hills'],['Hidden Courtyard','الساحة المخفية','fork,gates'],['Dust Alley','ممر الغبار','dust,rocks'],['Lost Expedition','البعثة المفقودة','cargo,rough'],['Timber Traverse','عبور الخشب','platform'],['Canyon Master','محترف الوادي','bridge,barriers,curves'],
['Forest Entrance','مدخل الغابة','curves,gates'],['Fallen Timber','جذوع متساقطة','logs'],['Muddy Ascent','الصعود الطيني','grip,hills'],['Stream Crossing','عبور الجدول','water'],['Swinging Footbridge','الجسر المتأرجح','platform'],['Rain Run','سباق المطر','rain,grip,curves'],['Forest Rescue','إنقاذ الغابة','cargo,hills'],['Log Gate','حاجز الجذوع','logs,barriers'],['Twilight Trail','مسار الغسق','night,gates'],['Castle Ridge','حافة القلعة','bridge,grip,hills'],
['Salt Flats','السهول الملحية','grip'],['Coastal Line','طريق الساحل','narrow,curves'],['Slippery Turn','المنعطف الزلق','grip,curves'],['Shallow Lagoon','البحيرة الضحلة','water'],['Salt Ramp','منحدر الملح','jump,double'],['Flood Warning','تحذير الفيضان','water,timed'],['Cargo on Salt','حمولة الملح','cargo,grip'],['Rocky Shore','الشاطئ الصخري','rocks,curves'],['Coastal Challenge','تحدي الساحل','bridge,water,gates'],['Salt Valley Escape','الهروب من وادي الملح','water,timed,grip'],
['Highland Road','طريق المرتفعات','hills,curves'],['Stone Bridge','الجسر الحجري','bridge,narrow'],['Steep Descent','الهبوط الحاد','hills,braking'],['Tunnel Gates','بوابات النفق','barriers,tunnel'],['Rampart Route','مسار الأسوار','bridge,jump'],['Ridge Relay','سباق المرتفعات','timed,gates'],['Supply Convoy','قافلة الإمدادات','cargo,hills'],['Falling Masonry','حجارة متساقطة','rocks'],['Night Switchbacks','منعطفات الليل','night,curves,braking'],['Fortress Trial','تحدي الحصن','bridge,barriers,hills'],
['Harbor Arrival','مدخل الميناء','gates,crates'],['Container Slalom','مراوغة الحاويات','crates,curves'],['Dock Platforms','منصات الأرصفة','platform,double'],['Beach Run','قيادة الشاطئ','grip,hills'],['Crane Timing','توقيت الرافعات','barriers,crates'],['Coastal Cargo','حمولة الساحل','cargo,bridge'],['Tidal Crossing','عبور المد','water,timed'],['Harbor Air','قفزات الميناء','jump,double'],['Final Relay','السباق الأخير','timed,barriers,gates'],['Jordan Grand Finale','نهائي الأردن','bridge,jump,rocks,barriers,grip,cargo']
];
const mechanics={
 gates:['Pass the marked gates','اعبر البوابات المحددة'],hills:['Climb the rolling terrain','اصعد التضاريس المتموجة'],bridge:['Stay on the bridge','ابقَ على الجسر'],jump:['Build speed for the ramp','تسارع قبل المنحدر'],grip:['Control steering on low grip','تحكم بالتوجيه على السطح الزلق'],narrow:['Keep inside the narrow lane','ابقَ داخل المسار الضيق'],rocks:['Avoid moving rocks','تجنب الصخور المتحركة'],cargo:['Deliver cargo with minimal damage','سلّم الحمولة بأقل ضرر'],dust:['Follow the illuminated route','اتبع الطريق المضاء'],rough:['Cross the rough ramps','اعبر المنحدرات الوعرة'],barriers:['Time the moving barriers','اختر توقيت الحواجز'],curves:['Steer through the bends','اجتز المنعطفات'],fork:['Choose the marked side trail','اختر المسار الجانبي المحدد'],platform:['Time the moving deck','اختر توقيت المنصة المتحركة'],logs:['Avoid rolling logs','تجنب الجذوع المتدحرجة'],water:['Stay in the shallow water lane','ابقَ في ممر المياه الضحلة'],rain:['Drive on the wet route','قد على الطريق المبتل'],night:['Follow the lamps','اتبع المصابيح'],timed:['Reach the finish before the deadline','صل قبل انتهاء الوقت'],braking:['Brake at the marked descent','خفف السرعة عند الهبوط'],tunnel:['Pass the tunnel barriers','اجتز حواجز النفق'],crates:['Avoid moving cargo crates','تجنب صناديق الشحن المتحركة']
};
const vehicles=[
 {name:'Explorer',ar:'إكسبلورر',desc:'Balanced and forgiving',arDesc:'متوازنة وسهلة التحكم',steer:1, damping:6,paint:[1,1,1],scale:[1,1,1],unlock:0},
 {name:'Desert Beast',ar:'ديزرت بيست',desc:'Stable steering · heavy suspension',arDesc:'توجيه ثابت وتعليق قوي',steer:.88,damping:8.5,paint:[.86,.97,.94],scale:[1.12,1.06,1.05],unlock:15},
 {name:'Thunder',ar:'ثاندر',desc:'Quick steering · responsive chassis',arDesc:'توجيه سريع واستجابة حادة',steer:1.16,damping:5,paint:[.89,.94,1.24],scale:[.94,.88,1.08],unlock:25}
];
const paints=[{name:'Sand',ar:'رملي',cost:0,m:[1,1,1]},{name:'Emerald',ar:'زمردي',cost:90,m:[.60,1.12,.85]},{name:'Glacier',ar:'جليدي',cost:120,m:[.74,.92,1.3]},{name:'Crimson',ar:'قرمزي',cost:150,m:[1.28,.55,.55]},{name:'Midnight',ar:'أسود ليلي',cost:180,m:[.52,.57,.67]}];
function rngSeed(n){return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
function config(id){
 const row=rows[id-1],world=Math.floor((id-1)/10),rank=(id-1)%10,flags=row[2].split(','),has=x=>flags.includes(x),r=rngSeed(id*719+139);
 const end=126+world*9+rank*5,road=has('narrow')?2.25:has('curves')?2.8:3.35;
 const amp=(has('curves')?3.2:has('narrow')?1.8:has('fork')?3:1.25)+world*.14;
 const phase=r()*2.1;
 const C=s=>amp*Math.sin(s*(has('curves')?.095:.058)+phase)+.72*Math.sin(s*.121+id);
 const base=s=>(has('hills')||has('braking')?1.25:.23)*Math.sin(s*(has('rough')?.19:.073)+phase)+(has('hills')?.64*Math.sin(s*.15):0);
 const structures=[],obstacles=[],slow=[],gates=[],tokens=[],cps=[];
 const segment=(f,l)=>[Math.round(end*f),l];
 if(has('bridge')||has('platform')){let [a,l]=segment(.28,has('platform')?11:10);structures.push({a,b:a+l,type:has('platform')?'platform':'bridge',phase:phase});if(has('platform')&&has('double')){let a=Math.round(end*.61);structures.push({a,b:a+10,type:'platform',phase:phase+1.7})}}
 if(has('jump')){for(let f of has('double')?[.30,.69]:[.66]){let a=Math.round(end*f);structures.push({a,b:a+4.1,type:'gap',phase:0})}}
 if(has('water'))for(let f of [.25,.57]){let a=Math.round(end*f);structures.push({a,b:a+12,type:'water',phase:0})}
 if(has('grip')||has('rain'))for(let f of [.17,.52,.83])slow.push({a:end*f,b:end*f+15,type:'grip'});
 if(has('rough'))for(let f of [.22,.48,.74])slow.push({a:end*f,b:end*f+9,type:'rough'});
 const nearStructure=s=>structures.some(q=>s>q.a-9&&s<q.b+(q.type==='gap'?15:5));
 if(has('rocks')||has('logs')||has('crates')||has('barriers')){
  for(let f of [.19,.43,.77]){let s=Math.round(end*f);while(nearStructure(s)&&s<end-12)s+=3;if(s>end-12||obstacles.some(o=>Math.abs(o.s-s)<8))continue;const kind=has('barriers')&&(obstacles.length%2===0||!(has('rocks')||has('crates')||has('logs')))?'barrier':has('rocks')?'rock':has('logs')?'log':has('crates')?'crate':'barrier';obstacles.push({s,kind,phase:r()*TAU,amp:road*.66,width:kind==='barrier'?1.12:.72})}
 }
 for(let f of [.18,.44,.73,.86]){let s=Math.round(end*f);while(nearStructure(s)||obstacles.some(o=>Math.abs(o.s-s)<4))s+=2;if(s<end-4&&cps.every(v=>Math.abs(v-s)>8))cps.push(s)}
 if(has('gates')||has('fork'))for(let f of [.14,.39,.76]){let s=Math.round(end*f);while(nearStructure(s)||obstacles.some(o=>Math.abs(o.s-s)<12))s+=2;if(s<end-5)gates.push({s,off:(gates.length%2?1:-1)*Math.min(road*.34,.9),width:1.8})}
 const n=has('night')?6:has('dust')||has('fork')?5:3;
 for(let i=0;i<n;i++){let s=Math.round(end*(i+1)/(n+1));while(nearStructure(s)||obstacles.some(o=>Math.abs(o.s-s)<5)||gates.some(o=>Math.abs(o.s-s)<3))s+=2;if(s>end-4)s=Math.round(end*.93);tokens.push({s,off: i%3===1&&id>4?Math.min(road*.32,.8)*(id%2?1:-1):0})}
 const par=Math.ceil(end/15.3+9+obstacles.length*1.5+structures.length*1.5),deadline=has('timed')?par+12:0;
 return {id,world,rank,name:row[0],ar:row[1],flags,has,road,amp,end,C,base,structures,obstacles,slow,gates,tokens,cps,par,deadline,phase,weather:has('night')?'night':has('dust')?'dust':has('rain')?'rain':'clear',theme:worlds[world]};
}
function platformOff(q,time){return Math.sin(time*1.15+q.phase)*.7}
function obstacleOff(o,time){return Math.sin(time*.95+o.phase)*o.amp}
function surface(l,s,x,t){let off=x-l.C(s);for(const q of l.structures){if(s>=q.a&&s<q.b){if(q.type==='gap')return -5.8;if(q.type==='bridge')return Math.abs(off)<=l.road?l.base(s):-5.8;if(q.type==='platform')return Math.abs(off-platformOff(q,t))<=l.road*.77?l.base(s)+.08*Math.sin(t*1.15+q.phase):-5.8;if(q.type==='water')return Math.abs(off)<=l.road*.78?l.base(s)-.13:-4.6}
 if(q.type==='gap'&&s>=q.a-7&&s<q.a)return l.base(s)+1.8*(s-q.a+7)/7;}
 return l.base(s)+Math.max(0,Math.abs(off)-l.road)*.045}
function state(level,vehicle=0,tune=0){const s=4,x=level.C(s);return {s,x,y:surface(level,s,x,0),speed:0,vx:0,vy:0,air:false,angle:0,pitch:0,time:0,cp:4,cpTokens:[],cpGates:[],tokens:level.tokens.map(()=>false),gates:level.gates.map(()=>false),resets:0,damage:0,hits:0,slide:0,notice:'',done:false,failed:false,vehicle,tune,cooldown:0}}
function reset(l,p,reason='checkpoint'){p.resets++;p.s=p.cp;p.x=l.C(p.s);p.y=surface(l,p.s,p.x,p.time);p.speed=p.vx=p.vy=p.pitch=p.angle=0;p.air=false;p.cooldown=1;p.notice=reason;return p}
function step(l,p,k,dt){
 if(p.done||p.failed)return;p.time+=dt;p.cooldown=Math.max(0,p.cooldown-dt);const oldS=p.s,oldY=p.y,oldOff=p.x-l.C(oldS),v=vehicles[p.vehicle];
 const wet=l.structures.some(q=>q.type==='water'&&p.s>=q.a&&p.s<q.b),grip=l.slow.some(q=>p.s>=q.a&&p.s<q.b&&q.type==='grip'),rough=l.slow.some(q=>p.s>=q.a&&p.s<q.b&&q.type==='rough');
 let accel=(k.gas?7.1:0)+(k.brake?-13:0);if(!k.gas&&!k.brake)accel=-2.8*Math.sign(p.speed);let cap=wet?9.4:grip?12.2:rough?12.5:15.3;p.speed=clamp(p.speed+accel*dt,-4,cap);
 if(Math.abs(p.speed)<.08&&!k.gas&&!k.brake)p.speed=0;
 const steer=(k.right?1:0)-(k.left?1:0),factor=(grip?.68:wet?.8:1);
 p.vx=mix(p.vx,steer*clamp(Math.abs(p.speed)*.48,0,5.5)*v.steer*factor,Math.min(1,dt*(v.damping+p.tune*.8)));
 p.s=clamp(p.s+p.speed*dt,-3,l.end+3);p.x+=p.vx*dt+(l.C(p.s)-l.C(oldS))*.76;let off=p.x-l.C(p.s);
 for(const q of l.structures)if(q.type==='gap'&&!p.air&&p.s>=q.a&&oldS<q.a){p.air=true;p.vy=clamp(p.speed*.37,0,6);p.y=oldY;p.notice='jump'}
 let ground=surface(l,p.s,p.x,p.time);
 if(!p.air&&ground<p.y-1.15){p.air=true;p.vy=0}
 if(p.air){p.vy-=9.8*dt;p.y+=p.vy*dt;if(p.y<=ground&&p.vy<0){p.y=ground;p.air=false;p.vy=0;if(ground<-3){reset(l,p,'fall');return}}}else p.y=mix(p.y,ground,Math.min(1,dt*20));
 if(p.y<-3.8||Math.abs(off)>l.road+4.5){reset(l,p,'fall');return}
 const bridge=l.structures.find(q=>p.s>=q.a&&p.s<q.b&&(q.type==='bridge'||q.type==='platform'));
 if(bridge&&!p.air){const offset=bridge.type==='platform'?platformOff(bridge,p.time):0,limit=(bridge.type==='platform'?l.road*.77:l.road)-.55;if(Math.abs(off-offset)>limit&&Math.abs(off-offset)<limit+.8){p.x=l.C(p.s)+offset+Math.sign(off-offset)*limit;p.speed*=.45;if(!p.cooldown){p.hits++;p.damage+=5;p.cooldown=.65;p.notice='rail'}}}
 if(Math.abs(off)>l.road-.42){p.speed*=Math.pow(.55,dt);p.slide+=dt;if(l.has('narrow')&&Math.abs(off)>l.road+.1&&!p.cooldown){p.damage+=4;p.hits++;p.cooldown=.7;p.notice='wall';p.x=l.C(p.s)+Math.sign(off)*(l.road-.4);p.speed*=.55}}
 for(const o of l.obstacles){if(Math.abs(p.s-o.s)<1.15&&Math.abs(off-obstacleOff(o,p.time))<o.width+.65&&!p.cooldown){p.speed*=.27;p.damage+=l.has('cargo')?16:9;p.hits++;p.cooldown=.85;p.notice='hit'}}
 if(l.has('cargo')&&(rough||Math.abs(off)>l.road)&&Math.abs(p.speed)>10)p.damage+=dt*2.2;
 if(l.has('braking')&&Math.abs(p.speed)>12.8&&Math.cos(p.s*.073+l.phase)<-.45)p.slide+=dt;
 for(let i=0;i<l.gates.length;i++){const g=l.gates[i];if(!p.gates[i]&&oldS<g.s&&p.s>=g.s&&Math.abs(off-g.off)<g.width){p.gates[i]=true;p.notice='gate'}}
 for(let i=0;i<l.tokens.length;i++){const z=l.tokens[i];if(!p.tokens[i]&&Math.abs(p.s-z.s)<1.65&&Math.abs(p.x-l.C(z.s)-z.off)<1.45&&Math.abs(p.y-surface(l,z.s,l.C(z.s)+z.off,p.time))<2.5){p.tokens[i]=true;p.notice='token'}}
 for(const cp of l.cps)if(oldS<cp&&p.s>=cp&&Math.abs(off)<l.road){p.cp=cp;p.notice='checkpoint'}
 p.angle=mix(p.angle,-Math.atan2((l.C(p.s+.4)-l.C(p.s-.4))*.88+p.vx*.07,.8),dt*7);
 p.pitch=mix(p.pitch,p.air?clamp(p.vy*.045,-.29,.28):clamp((surface(l,p.s+.4,p.x,p.time)-surface(l,p.s-.4,p.x,p.time))*.5,-.25,.25),dt*5);
 if(l.deadline&&p.time>l.deadline){p.failed=true;p.notice='timeout';return}
 if(l.has('cargo')&&p.damage>=100){p.failed=true;p.notice='cargo';return}
 if(p.s>=l.end&&Math.abs(off)<l.road&&p.y>ground-.5){p.done=true;p.notice='finish'}
}
function result(l,p){const nt=p.tokens.filter(Boolean).length,ng=p.gates.filter(Boolean).length,perfect=p.resets===0&&p.hits===0&&p.slide<2&&p.damage<15&&ng===l.gates.length;return {completed:p.done,stars:p.done?1+Number(nt===l.tokens.length)+Number(perfect&&p.time<=l.par):0,time:p.time,tokens:p.tokens.map(Boolean),gates:ng,resets:p.resets,hits:p.hits,damage:Math.round(p.damage),par:l.par,perfect}}
return {worlds,rows,mechanics,vehicles,paints,config,state,step,reset,result,surface,platformOff,obstacleOff,rngSeed,clamp,mix};
})();
if(typeof module!=='undefined')module.exports=JAD;
