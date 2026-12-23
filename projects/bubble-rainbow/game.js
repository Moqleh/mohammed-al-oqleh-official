const $=id=>document.getElementById(id);
const canvas=$('game'),ctx=canvas.getContext('2d');
const W=400,H=560,R=17.5,STEP=36,ROW=STEP*Math.sqrt(3)/2,TOP=29,LEFT=38,RIGHT=362,SHOOT={x:200,y:510},ROWS=14,LEVELS=60;
const REGIONS=[
 {id:'petra',en:'Petra',ar:'البتراء'},{id:'wadi-rum',en:'Wadi Rum',ar:'وادي رم'},
 {id:'jerash',en:'Jerash',ar:'جرش'},{id:'dead-sea',en:'Dead Sea',ar:'البحر الميت'},
 {id:'amman',en:'Amman',ar:'عمّان'},{id:'ajloun',en:'Ajloun',ar:'عجلون'}
];
const COLORS=['#f84655','#ffcf37','#308eff','#4ce77b','#b46bff','#ff8e3b','#24d6df'];
const reducedMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches===true;
const pixelRatio=Math.min(2.5,Math.max(1,window.devicePixelRatio||1));
if(ctx.setTransform){canvas.width=Math.round(W*pixelRatio);canvas.height=Math.round(H*pixelRatio);ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0)}

const SYMBOLS=['●','◆','✦','▲','❖','✚','◈'];
const WORDS={
en:{about:'About',legal:'Legal',privacy:'Privacy',contact:'Contact',headline:'A rainbow across Jordan',intro:'Pop bubbles, discover six destinations, and collect stars as you travel.',map:'Explore levels',journey:'Your journey',level:'Level',score:'Score',shots:'Shots',bomb:'Bomb',rainbow:'Rainbow',guide:'Guide',objective:'Mission',clear:'Clear all the bubbles before your shots run out.',cleared:'Cleared',combo:'Combo',best:'Best score',stars:'Total stars',how:'How to play',how1:'Aim with your mouse or touch.',how2:'Match three or more bubbles of the same color.',how3:'Drop hanging bubbles to earn extra points.',keyboard:'Keyboard controls',portfolio:'Official website',mapdesc:'Six destinations · 60 levels',sound:'Sound',music:'Music',install:'Install',jordan:'JORDAN',locked:'Locked',levels:'Levels',paused:'Paused',pausemessage:'Your game is waiting.',resume:'Resume',restart:'Restart level',won:'Level complete!',lost:'Out of shots!',lostmessage:'Try a new strategy. You can use your power-ups to clear a path.',retry:'Try again',next:'Next level',home:'Choose level',final:'Journey complete!',finalmessage:'You explored all six destinations.',starline:'Level score',bombtoast:'Seven bubbles cleared!',rainbowtoast:'Rainbow shot ready',guidetoast:'Extended aim ready',danger:'The bubbles reached the danger line.',guideactive:'Extended aim active',nextball:'NEXT ↔',swap:'Swap',swaptoast:'Bubbles swapped',swaphelp:'Tap the next bubble or Swap to exchange the two bubbles freely before shooting.',dropbonus:'Falling bonus',great:'Great shot!',perfect:'Amazing combo!',shoothelp:'Drag to aim · release to shoot'},
ar:{about:'عن اللعبة',legal:'الشروط القانونية',privacy:'الخصوصية',contact:'تواصل معنا',headline:'قوس قزح عبر الأردن',intro:'فرقع الفقاعات، واكتشف ست وجهات أردنية واجمع النجوم في رحلتك.',map:'استكشف المراحل',journey:'رحلتك',level:'مرحلة',score:'النقاط',shots:'الطلقات',bomb:'قنبلة',rainbow:'قوس قزح',guide:'تصويب',objective:'المهمة',clear:'أزل كل الفقاعات قبل نفاد الطلقات.',cleared:'الإنجاز',combo:'توالٍ',best:'أفضل نتيجة',stars:'مجموع النجوم',how:'كيف تلعب؟',how1:'صوّب بالماوس أو اللمس.',how2:'طابق ثلاث فقاعات أو أكثر من اللون نفسه.',how3:'أسقط الفقاعات المعلقة لتحصل على نقاط إضافية.',keyboard:'لوحة المفاتيح',portfolio:'الموقع الرسمي',mapdesc:'ست وجهات · ٦٠ مرحلة',sound:'الصوت',music:'الموسيقى',install:'تثبيت',jordan:'الأردن',locked:'مغلقة',levels:'مراحل',paused:'متوقفة مؤقتًا',pausemessage:'اللعبة بانتظارك.',resume:'متابعة',restart:'إعادة المرحلة',won:'أحسنت! اكتملت المرحلة',lost:'نفدت الطلقات!',lostmessage:'جرّب استراتيجية جديدة واستخدم القوى المساعدة.',retry:'حاول مجددًا',next:'المرحلة التالية',home:'اختيار مرحلة',final:'اكتملت الرحلة!',finalmessage:'لقد استكشفت الوجهات الست.',starline:'نتيجة المرحلة',bombtoast:'تمت إزالة سبع فقاعات!',rainbowtoast:'فقاعة قوس قزح جاهزة',guidetoast:'تم تفعيل التصويب الممتد',danger:'وصلت الفقاعات إلى خط الخطر.',guideactive:'التصويب الممتد مفعّل',nextball:'التالي ↔',swap:'تبديل',swaptoast:'تم تبديل الفقاعتين',swaphelp:'اضغط على الفقاعة التالية أو زر التبديل لتبدّل بين الفقاعتين بحرية قبل الإطلاق.',dropbonus:'مكافأة السقوط',great:'طلقة رائعة!',perfect:'توالٍ مذهل!',shoothelp:'اسحب للتصويب · أفلت للإطلاق'}
};
function getSave(){try{let s=JSON.parse(localStorage.getItem('bubbleRainbowJordan.v1')||'null')||{};return {unlocked:Math.max(3,Math.min(LEVELS,(s.unlocked|0)||3)),last:Math.max(1,Math.min(LEVELS,(s.last|0)||1)),scores:s.scores&&typeof s.scores==='object'?s.scores:{},stars:s.stars&&typeof s.stars==='object'?s.stars:{},lang:s.lang==='ar'?'ar':'en',sound:s.sound!==false,music:s.music===true}}catch{return {unlocked:3,last:1,scores:{},stars:{},lang:'en',sound:true,music:false}}}
const save=getSave();const write=()=>{try{localStorage.setItem('bubbleRainbowJordan.v1',JSON.stringify(save))}catch{}};
let lang=save.lang,level=1,grid=[],shots=0,score=0,combo=0,initialCount=0,initialShots=0,ballColor=0,nextColor=0,angle=-Math.PI/2,projectile=null,particles=[],state='playing',powers={bomb:2,rainbow:2,guide:2},rainbowActive=false,guideActive=0,lastTime=0,toastTimer=0,modalAction=null,modalSecond=null,lossReason='lostmessage';
let falling=[],rings=[],floaters=[],trail=[],recoil=0,impact=null,endTimer=0,lastHudScore=-1;
const ambient=Array.from({length:16},(_,i)=>({x:(i*83+41)%W,y:(i*137+17)%H,phase:i*1.73,r:1+(i%3)*.55}));

const t=k=>WORDS[lang][k]||k;
function setLanguage(){document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';document.querySelectorAll('[data-i]').forEach(el=>el.textContent=t(el.dataset.i));$('lang').textContent=lang==='en'?'عربي':'EN';$('lang').setAttribute('aria-label',lang==='en'?'التبديل للعربية':'Switch to English');$('pause').setAttribute('aria-label',lang==='ar'?'إيقاف مؤقت':'Pause');$('swap').title=t('swaphelp');$('next-swap').title=t('swaphelp');$('next-swap').setAttribute('aria-label',t('swaphelp'));$('progress-meter').setAttribute('aria-label',t('cleared'));canvas.setAttribute('aria-label',lang==='ar'?'لوحة اللعب: صوّب باللمس أو الأسهم، أطلق بالمسافة وبدّل بالزر S.':'Game board: aim with pointer or arrows, shoot with Space and swap with S.');$('close-map').setAttribute('aria-label',lang==='ar'?'إغلاق':'Close');$('sound').setAttribute('aria-pressed',String(save.sound));$('music').setAttribute('aria-pressed',String(save.music));renderRegions();renderMap();updateHud();if(state!=='playing')showState();}
$('lang').onclick=()=>{lang=lang==='en'?'ar':'en';save.lang=lang;write();setLanguage()};

const sounds={};for(const n of ['pop','shoot','win']){sounds[n]=new Audio('assets/'+n+'.ogg');sounds[n].preload='auto';sounds[n].volume=n==='win'?.35:.25}
function sfx(n,rate=1){if(!save.sound)return;try{const a=sounds[n].cloneNode();a.volume=sounds[n].volume;a.playbackRate=Math.max(.78,Math.min(1.45,rate));a.play().catch(()=>{})}catch{}}
let audioCtx=null,musicLoop=null,musicIndex=0;
const melody=[62,63,66,67,69,67,66,63,62,57,62,63,66,63,62,57,62,63,66,69,70,69,67,66,63,62,57,62,63,66,63,62];
function musicNote(){if(!audioCtx||!save.music||document.hidden)return;const now=audioCtx.currentTime,midi=melody[musicIndex++%melody.length];for(let i=0;i<2;i++){const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=i?'triangle':'sine';o.frequency.value=440*2**((midi-69)/12)*(i?2:1);g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(i?.018:.05,now+.012);g.gain.exponentialRampToValueAtTime(.001,now+.28);o.connect(g).connect(audioCtx.destination);o.start(now);o.stop(now+.31)}}
function musicStart(){if(!save.music||musicLoop)return;try{audioCtx??=new (window.AudioContext||window.webkitAudioContext)();audioCtx.resume().catch(()=>{});musicNote();musicLoop=setInterval(musicNote,310)}catch{}}
function musicStop(){if(musicLoop)clearInterval(musicLoop);musicLoop=null}
$('sound').onclick=()=>{save.sound=!save.sound;write();$('sound').setAttribute('aria-pressed',String(save.sound));if(save.sound)sfx('pop')};
$('music').onclick=()=>{save.music=!save.music;write();$('music').setAttribute('aria-pressed',String(save.music));save.music?musicStart():musicStop()};
document.addEventListener('pointerdown',()=>{if(save.music)musicStart()},{once:true});document.addEventListener('visibilitychange',()=>{if(document.hidden){musicStop();if(state==='playing')pauseGame()}else if(save.music)musicStart()});
function javaRandom(seed){let s=(BigInt(seed)^0x5deece66dn)&((1n<<48n)-1n);function bits(n){s=(s*0x5deece66dn+11n)&((1n<<48n)-1n);return Number(s>>BigInt(48-n))}return {float:()=>bits(24)/16777216,int:n=>Math.floor(bits(31)*n/2147483648)}}
function countCols(r){return r%2?9:10}
function valid(r,c){return r>=0&&r<ROWS&&c>=0&&c<countCols(r)}
function center(r,c){return {x:LEFT+c*STEP+(r%2?STEP/2:0),y:TOP+r*ROW}}
function neighbors(r,c){const offset=r%2?[[0,-1],[0,1],[-1,0],[-1,1],[1,0],[1,1]]:[[0,-1],[0,1],[-1,-1],[-1,0],[1,-1],[1,0]];return offset.map(([dr,dc])=>[r+dr,c+dc]).filter(([a,b])=>valid(a,b))}
function eachBubble(fn){for(let r=0;r<ROWS;r++)for(let c=0;c<countCols(r);c++)if(grid[r][c]!==null)fn(r,c,grid[r][c])}
function total(){let n=0;eachBubble(()=>n++);return n}
function generate(n){
 const colors=Math.min(7,3+Math.floor((n-1)/4)),filled=Math.min(8,5+Math.floor((n-1)/3)),random=javaRandom(1009*n);
 const pattern=n<=3?n:1+Math.floor((n-4)%10/2);
 const shape=x=>{const z=x*2-1;switch(pattern){case 1:return Math.round(1.7*Math.cos(z*Math.PI));case 2:return Math.round(1.5*Math.sin(x*Math.PI*2));case 3:return Math.round(1.6*(2*Math.abs(z)-.5));case 4:return Math.round(1.7*Math.sin(x*Math.PI*3+.4));case 5:return Math.round(1.2*Math.cos(z*Math.PI*2)+.3);default:return 0}};
 const board=Array.from({length:ROWS},(_,r)=>Array.from({length:countCols(r)},(_,c)=>{
 const x=(center(r,c).x-LEFT)/(RIGHT-LEFT),depth=Math.max(4,Math.min(10,filled+shape(x)));
 return r<depth?(random.float()<.78?(Math.floor(c/2)+Math.floor(r/2)+n)%colors:random.int(colors)):null;
 }));
 // Ensure each starting cluster is connected to the ceiling; the board never starts with hanging islands.
 const connected=new Set(),queue=[];for(let c=0;c<countCols(0);c++)if(board[0][c]!==null){queue.push([0,c]);connected.add('0,'+c)}
 for(let i=0;i<queue.length;i++)for(const [r,c] of neighbors(...queue[i])){const k=r+','+c;if(board[r][c]!==null&&!connected.has(k)){queue.push([r,c]);connected.add(k)}}
 for(let r=0;r<ROWS;r++)for(let c=0;c<countCols(r);c++)if(!connected.has(r+','+c))board[r][c]=null;
 return board;
}
function chooseColor(){const a=new Set();eachBubble((r,c,v)=>a.add(v));const options=Array.from(a);return options.length?options[Math.floor(Math.random()*options.length)]:0}
function regionFor(n){return REGIONS[Math.min(5,Math.floor((n-1)/10))]}
function start(n){
 clearTimeout(endTimer);clearTimeout(toastTimer);$('toast').classList.remove('show');
 level=Math.max(1,Math.min(LEVELS,n|0));grid=generate(level);initialCount=total();
 initialShots=Math.max(26,32-Math.floor(level/2))+Math.floor((level-1)/10)*3+Math.max(0,Math.ceil((initialCount-77)/8));
 shots=initialShots;score=0;combo=0;particles=[];falling=[];rings=[];floaters=[];trail=[];projectile=null;impact=null;recoil=0;lastHudScore=-1;
 angle=-Math.PI/2;powers={bomb:2,rainbow:2,guide:2};rainbowActive=false;guideActive=0;ballColor=chooseColor();nextColor=chooseColor();state='playing';save.last=level;write();$('overlay').hidden=true;$('aim-tip').hidden=level!==1||!!save.stars[1];
 const r=regionFor(level);$('scene-bg').style.backgroundImage='url("assets/'+r.id+'.webp")';
 renderRegions();renderMap();updateHud();toast(t('level')+' '+level+' · '+r[lang]);canvas.focus({preventScroll:true});
}
function forMatch(r,c,color){const q=[[r,c]],seen=new Set([r+','+c]),result=[];for(let i=0;i<q.length;i++){let [a,b]=q[i];if(grid[a][b]!==color)continue;result.push([a,b]);for(const [u,v] of neighbors(a,b)){const key=u+','+v;if(!seen.has(key)&&grid[u][v]===color){seen.add(key);q.push([u,v])}}}return result}
function addRing(x,y,color='#f8d796',size=22){if(rings.length<100)rings.push({x,y,color,size,life:.36,max:.36})}
function burst(r,c,color,drop=false){
 const pos=center(r,c);if(drop&&!reducedMotion){falling.push({x:pos.x,y:pos.y,vx:(Math.random()-.5)*110,vy:-25-Math.random()*70,delay:Math.random()*.14,life:0,color,spin:(Math.random()-.5)*3});return}
 addRing(pos.x,pos.y,COLORS[color],R+(drop?8:16));
 if(reducedMotion)return;
 for(let i=0;i<(drop?5:10)&&particles.length<520;i++){const a=Math.random()*Math.PI*2,sp=55+Math.random()*165,life=.32+Math.random()*.32;particles.push({x:pos.x,y:pos.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-35,life,max:life,r:1.5+Math.random()*3.8,color:COLORS[color],spark:i%3===0})}
}
function removeCells(cells,drop=false){for(const [r,c] of cells){const color=grid[r][c];if(color===null)continue;burst(r,c,color,drop);grid[r][c]=null}}
function addPoints(x,y,amount,drop=0){
 if(!amount)return;floaters.push({x:Math.min(W-58,Math.max(58,x)),y:Math.max(55,y),text:'+'+amount.toLocaleString(lang==='ar'?'ar-JO':'en-US'),life:1.06,max:1.06,color:'#ffe0a0',size:combo>=3?24:19});
 if(drop)floaters.push({x:Math.min(W-76,Math.max(76,x)),y:Math.max(77,y+23),text:t('dropbonus')+' +'+drop*90,life:1.25,max:1.25,color:'#91eac0',size:12});
}
function dropDisconnected(){const connected=new Set(),q=[];for(let c=0;c<countCols(0);c++)if(grid[0][c]!==null){const k='0,'+c;connected.add(k);q.push([0,c])}for(let i=0;i<q.length;i++){for(const [a,b] of neighbors(...q[i])){const k=a+','+b;if(grid[a][b]!==null&&!connected.has(k)){connected.add(k);q.push([a,b])}}}const dropped=[];eachBubble((r,c)=>{if(!connected.has(r+','+c))dropped.push([r,c])});removeCells(dropped,true);score+=dropped.length*90;return dropped.length}
function checkEnd(){if(!total()){finish(true);return true}if(shots<=0){lossReason='lostmessage';finish(false);return true}if(grid[ROWS-1].some(v=>v!==null)){lossReason='danger';finish(false);return true}return false}
function finish(win){
 projectile=null;state=win?'won':'lost';if(win){
 sfx('win');const stars=shots>=Math.ceil(initialShots*.25)?3:shots>=Math.ceil(initialShots*.1)?2:1;
 save.stars[level]=Math.max(save.stars[level]||0,stars);save.scores[level]=Math.max(save.scores[level]||0,score);save.unlocked=Math.min(LEVELS,Math.max(save.unlocked,level+1));save.last=Math.min(LEVELS,level+1);write();
 if(!reducedMotion)for(let i=0;i<70;i++){const a=Math.random()*Math.PI*2,sp=40+Math.random()*185,life=.7+Math.random()*.85;particles.push({x:W/2,y:H*.38,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-60,life,max:life,r:2+Math.random()*4,color:COLORS[i%COLORS.length],spark:true})}
 }else{save.scores[level]=Math.max(save.scores[level]||0,score);write()}
 updateHud();renderRegions();renderMap();clearTimeout(endTimer);
 if(win&&!reducedMotion){toast(t('won'));endTimer=setTimeout(()=>{if(state==='won')showState()},760)}else showState();
}
function collision(x,y){if(y<=TOP)return {ceiling:true};let hit=null,best=Infinity;eachBubble((r,c)=>{const p=center(r,c),d=(p.x-x)**2+(p.y-y)**2;if(d<=(2*R-.5)**2&&d<best){best=d;hit={r,c}}});return hit}
function locate(x,y,hit){const candidates=hit.ceiling?Array.from({length:countCols(0)},(_,c)=>[0,c]):neighbors(hit.r,hit.c);let pick=null,best=Infinity;const test=([r,c])=>{if(grid[r][c]!==null)return;const p=center(r,c),d=(p.x-x)**2+(p.y-y)**2;if(d<best){best=d;pick=[r,c]}};candidates.forEach(test);return pick}
function settle(p,hit){
 const slot=locate(p.x,p.y,hit);if(!slot){lossReason='danger';finish(false);return}
 const [r,c]=slot;let color=p.color;
 if(p.rainbow){const opts=neighbors(r,c).filter(([a,b])=>grid[a][b]!==null).map(([a,b])=>grid[a][b]);let maximum=-1;for(const col of new Set(opts)){grid[r][c]=col;const n=forMatch(r,c,col).length;if(n>maximum){maximum=n;color=col}}}
 grid[r][c]=color;const pos=center(r,c);impact={r,c,life:.28,max:.28};addRing(pos.x,pos.y,COLORS[color],R+8);shots--;
 const m=forMatch(r,c,color);if(m.length>=3){
 const before=score;combo++;score+=m.length*60*(1+Math.min(combo,5));removeCells(m);const dropped=dropDisconnected();
 sfx('pop',1+Math.min(combo-1,5)*.07);addPoints(pos.x,pos.y,score-before,dropped);
 if(combo>=2)toast((combo>=4?t('perfect'):t('great'))+' ×'+combo);
 }else combo=0;
 projectile=null;guideActive=Math.max(0,guideActive-1);
 if(!checkEnd()){const remaining=new Set();eachBubble((a,b,v)=>remaining.add(v));ballColor=remaining.has(nextColor)?nextColor:chooseColor();nextColor=chooseColor();updateHud()}
}
function stepProjectile(dt){
 if(!projectile)return;const p=projectile;let remain=dt;
 while(remain>0&&projectile){const slice=Math.min(remain,.004),speed=750;
 p.x+=p.vx*speed*slice;p.y+=p.vy*speed*slice;
 if(p.x<LEFT){p.x=LEFT+(LEFT-p.x);p.vx=Math.abs(p.vx);addRing(LEFT-6,p.y,'#ffe0ab',14)}
 if(p.x>RIGHT){p.x=RIGHT-(p.x-RIGHT);p.vx=-Math.abs(p.vx);addRing(RIGHT+6,p.y,'#ffe0ab',14)}
 const hit=collision(p.x,p.y);if(hit){settle(p,hit);return}remain-=slice;
 }
 if(!reducedMotion&&projectile){trail.push({x:p.x,y:p.y,color:p.color,rainbow:p.rainbow,life:.18,max:.18});if(trail.length>14)trail.shift()}
}
function shoot(){
 if(projectile||state!=='playing'||$('level-dialog').open)return;
 projectile={x:SHOOT.x,y:SHOOT.y,vx:Math.cos(angle),vy:Math.sin(angle),color:ballColor,rainbow:rainbowActive};
 rainbowActive=false;recoil=1;trail=[];$('aim-tip').hidden=true;sfx('shoot');updateHud();
}
function swapBubbles(){
 if(projectile||state!=='playing'||rainbowActive)return;
 [ballColor,nextColor]=[nextColor,ballColor];addRing(SHOOT.x,SHOOT.y,COLORS[ballColor],24);sfx('shoot',1.3);toast(t('swaptoast'));updateHud();
}
$('swap').onclick=swapBubbles;$('next-swap').onclick=swapBubbles;
function angleTo(x,y){angle=Math.max(-Math.PI+.19,Math.min(-.19,Math.atan2(Math.min(y-SHOOT.y,-20),x-SHOOT.x)))}
function coords(e){const rect=canvas.getBoundingClientRect();return [(e.clientX-rect.left)*W/rect.width,(e.clientY-rect.top)*H/rect.height]}
let pointer=null;canvas.addEventListener('pointerdown',e=>{if(state!=='playing'||projectile||e.button>0)return;pointer=e.pointerId;canvas.setPointerCapture(e.pointerId);angleTo(...coords(e));e.preventDefault()});canvas.addEventListener('pointermove',e=>{if(state==='playing'&&!projectile&&(e.pointerType==='mouse'||pointer===e.pointerId))angleTo(...coords(e))});canvas.addEventListener('pointerup',e=>{if(pointer!==e.pointerId)return;pointer=null;angleTo(...coords(e));shoot()});canvas.addEventListener('pointercancel',()=>pointer=null);canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight',' ','Enter','s','S'].includes(e.key)&&state==='playing'){e.preventDefault();if(e.key==='ArrowLeft')angle=Math.max(-Math.PI+.19,angle-.045);else if(e.key==='ArrowRight')angle=Math.min(-.19,angle+.045);else if(e.key.toLowerCase()==='s')swapBubbles();else shoot()}});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('level-dialog').open){if(state==='paused')resumeGame();else if(state==='playing')pauseGame()}});
function toast(text){$('toast').textContent=text;$('toast').classList.remove('show');void $('toast').offsetWidth;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),1300)}
$('bomb').onclick=()=>{if(state!=='playing'||projectile||powers.bomb<=0)return;const cells=[];eachBubble((r,c)=>cells.push([r,c]));cells.sort((a,b)=>b[0]-a[0]||Math.abs(a[1]-4.5)-Math.abs(b[1]-4.5));const removed=cells.slice(0,7);if(!removed.length)return;powers.bomb--;const before=score,at=center(...removed[0]);removeCells(removed);score+=removed.length*100;const dropped=dropDisconnected();addRing(at.x,at.y,'#ffd482',58);addPoints(at.x,at.y,score-before,dropped);sfx('pop',.8);toast(t('bombtoast'));if(!checkEnd()){const colors=new Set();eachBubble((a,b,v)=>colors.add(v));if(!colors.has(ballColor))ballColor=chooseColor();if(!colors.has(nextColor))nextColor=chooseColor();updateHud()}};
$('rainbow').onclick=()=>{if(state!=='playing'||projectile||powers.rainbow<=0||rainbowActive)return;powers.rainbow--;rainbowActive=true;toast(t('rainbowtoast'));updateHud()};
$('aim').onclick=()=>{if(state!=='playing'||projectile||powers.guide<=0||guideActive>0)return;powers.guide--;guideActive=3;toast(t('guidetoast'));updateHud()};
function updateHud(){const r=regionFor(level);if(score!==lastHudScore&&lastHudScore>=0&&!reducedMotion)$('score').animate?.([{transform:'scale(1.15)',color:'#fff5c9'},{transform:'scale(1)',color:'#f6c479'}],{duration:260,easing:'ease-out'});lastHudScore=score;$('shots').classList.toggle('low',shots<=5);$('swap').disabled=$('next-swap').disabled=state!=='playing'||!!projectile||rainbowActive;$('level').textContent=level;$('score').textContent=score.toLocaleString(lang==='ar'?'ar-JO':'en-US');$('shots').textContent=shots;$('location-name').textContent=r[lang];$('location-sub').textContent=t('jordan');$('combo').textContent='×'+combo;$('best').textContent=(Math.max(score,save.scores[level]||0)).toLocaleString();$('stars').textContent=Object.values(save.stars).reduce((a,b)=>a+(Number(b)||0),0)+' / '+LEVELS*3;const progress=initialCount?Math.max(0,Math.min(100,Math.round((initialCount-total())/initialCount*100))):0;$('progress-value').textContent=progress+'%';$('progress-bar').style.width=progress+'%';$('progress-meter').setAttribute('aria-valuenow',String(progress));for(const key of ['bomb','rainbow','guide']){const id=key==='guide'?'aim':key,btn=$(id);$(id+'-count').textContent=powers[key];btn.disabled=state!=='playing'||!!projectile||!powers[key]||(key==='rainbow'&&rainbowActive)||(key==='guide'&&guideActive>0);btn.classList.toggle('active',key==='rainbow'?rainbowActive:key==='guide'?guideActive>0:false)}}
function renderRegions(){const el=$('destinations');el.replaceChildren();REGIONS.forEach((r,i)=>{const start=i*10+1,end=start+9,count=Array.from({length:10},(_,j)=>save.stars[start+j]||0).reduce((a,b)=>a+b,0);const b=document.createElement('button');b.className='destination'+(regionFor(level)===r?' active':'');b.dataset.region=i;b.innerHTML='<img src="assets/'+r.id+'.webp" alt=""><span class="dest-text"><b>'+r[lang]+'</b><small>'+t('levels')+' '+start+'–'+end+'</small></span><span class="dest-indicator">'+(save.unlocked<start?'🔒':count+'/30 ★')+'</span>';b.onclick=()=>openMap(i);el.append(b)})}
function renderMap(){const el=$('level-map');el.replaceChildren();REGIONS.forEach((r,i)=>{const section=document.createElement('section');section.className='level-region';section.id='region-'+i;section.innerHTML='<div class="region-cover"><img src="assets/'+r.id+'.webp" alt=""><b>'+r[lang]+'</b></div><div class="level-buttons"></div>';for(let j=0;j<10;j++){const n=i*10+j+1,b=document.createElement('button');b.className='level-btn'+(n===level?' selected':'');b.disabled=n>save.unlocked;b.setAttribute('aria-label',t('level')+' '+n+(b.disabled?' '+t('locked'):''));b.innerHTML=n+'<small>'+(b.disabled?'🔒':('★'.repeat(save.stars[n]||0)+'☆'.repeat(3-(save.stars[n]||0))))+'</small>';b.onclick=()=>{$('level-dialog').close();start(n)};section.lastElementChild.append(b)}el.append(section)})}
function openMap(i){if(state==='playing')pauseGame();renderMap();const d=$('level-dialog');if(!d.open)d.showModal();if(Number.isInteger(i))$('region-'+i)?.scrollIntoView({block:'nearest'});}
$('campaign').onclick=()=>openMap();$('levels2').onclick=()=>openMap();$('close-map').onclick=()=>$('level-dialog').close();
function showModal({emoji,title,msg,stars='',main,secondary,a,b}){$('modal-emoji').textContent=emoji;$('modal-title').textContent=title;$('modal-message').textContent=msg;$('modal-stars').textContent=stars;$('modal-main').textContent=main;$('modal-second').textContent=secondary;modalAction=a;modalSecond=b;$('overlay').hidden=false;const modal=$('overlay');modal.classList.toggle('victory',state==='won');$('modal-main').focus({preventScroll:true})}
$('modal-main').onclick=()=>modalAction?.();$('modal-second').onclick=()=>modalSecond?.();
function showState(){if(state==='paused')showModal({emoji:'Ⅱ',title:t('paused'),msg:t('pausemessage'),main:t('resume'),secondary:t('map'),a:resumeGame,b:()=>openMap()});else if(state==='won'){const ending=level===LEVELS,st=save.stars[level]||1;showModal({emoji:'✦',title:t(ending?'final':'won'),msg:ending?t('finalmessage'):t('starline')+': '+score,stars:'★'.repeat(st)+'☆'.repeat(3-st),main:t(ending?'home':'next'),secondary:t(ending?'retry':'home'),a:ending?()=>openMap():()=>start(level+1),b:ending?()=>start(level):()=>openMap()})}else if(state==='lost')showModal({emoji:'↻',title:t('lost'),msg:t(lossReason),main:t('retry'),secondary:t('home'),a:()=>start(level),b:()=>openMap()})}
function pauseGame(){if(state!=='playing')return;state='paused';showState();updateHud()}
function resumeGame(){if(state!=='paused')return;state='playing';$('overlay').hidden=true;updateHud();canvas.focus({preventScroll:true})}
$('pause').onclick=()=>state==='playing'?pauseGame():state==='paused'?resumeGame():openMap();
const spriteCache=new Map();
function sprite(color,special){
 const key=special?'rainbow':color;if(spriteCache.has(key))return spriteCache.get(key);
 const surface=document.createElement('canvas');surface.width=104;surface.height=104;const g=surface.getContext('2d'),x=52,y=50,r=39;
 g.save();g.shadowColor='#0009';g.shadowBlur=7;g.shadowOffsetY=4;g.beginPath();g.arc(x,y,r,0,Math.PI*2);
 if(special&&g.createConicGradient){const fill=g.createConicGradient(-Math.PI/2,x,y);['#ff5167','#ffe54d','#58f784','#40b9ff','#b26dff','#ff5167'].forEach((v,i)=>fill.addColorStop(i/5,v));g.fillStyle=fill}
 else{const fill=g.createRadialGradient(x-r*.34,y-r*.39,1,x,y,r*1.12);fill.addColorStop(0,'#fff');fill.addColorStop(.17,COLORS[color]);fill.addColorStop(.57,COLORS[color]);fill.addColorStop(1,'#1b1032');g.fillStyle=fill}
 g.fill();g.shadowBlur=0;g.shadowOffsetY=0;
 const shine=g.createLinearGradient(x,y-r,x,y+r);shine.addColorStop(0,'#ffffffa8');shine.addColorStop(.43,'#ffffff12');shine.addColorStop(1,'#ffffff45');g.strokeStyle=shine;g.lineWidth=2.3;g.stroke();
 g.beginPath();g.ellipse(x-r*.31,y-r*.40,r*.25,r*.135,-.55,0,Math.PI*2);g.fillStyle='#ffffffd9';g.fill();
 g.font='800 24px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffffffba';g.fillText(special?'✦':SYMBOLS[color],x,y+4);g.restore();spriteCache.set(key,surface);return surface;
}
function drawBubble(x,y,color,r=R,special=false){const size=r*104/39;ctx.drawImage(sprite(color,special),x-size/2,y-size*50/104,size,size)}
function drawPath(now){
 let x=SHOOT.x,y=SHOOT.y,vx=Math.cos(angle),vy=Math.sin(angle),hit=null;
 const steps=guideActive?340:90,activeColor=rainbowActive?'#fff3bb':COLORS[ballColor];
 ctx.save();
 for(let i=1;i<=steps;i++){
 x+=vx*3;y+=vy*3;
 if(x<LEFT){x=LEFT+(LEFT-x);vx=Math.abs(vx)}if(x>RIGHT){x=RIGHT-(x-RIGHT);vx=-Math.abs(vx)}
 hit=collision(x,y);if(hit)break;
 if(i%4!==0)continue;
 const opacity=guideActive?.83:Math.max(.20,.88-i/120);
 ctx.globalAlpha=opacity;ctx.fillStyle=activeColor;ctx.beginPath();ctx.arc(x,y,guideActive?2.1:1.8,0,Math.PI*2);ctx.fill();
 }
 if(hit){const slot=locate(x,y,hit);if(slot){const q=center(...slot);ctx.globalAlpha=.35;drawBubble(q.x,q.y,ballColor,R,rainbowActive);ctx.globalAlpha=.9;ctx.strokeStyle=activeColor;ctx.setLineDash([3,4]);ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(q.x,q.y,R+1,0,Math.PI*2);ctx.stroke()}}
 ctx.restore();
}
function drawAmbient(now){
 if(reducedMotion)return;
 ctx.save();for(const a of ambient){
 const x=a.x+Math.sin(now*.0005+a.phase)*15,y=(a.y-now*.012+H*1000)%H;
 ctx.globalAlpha=.10+.12*(.5+.5*Math.sin(now*.0013+a.phase));
 ctx.fillStyle='#ffdda1';ctx.beginPath();ctx.arc(x,y,a.r,0,Math.PI*2);ctx.fill()
 }ctx.restore()
}
function drawLauncher(){
 const kick=reducedMotion?0:recoil*5;
 ctx.save();ctx.translate(SHOOT.x,SHOOT.y+kick);ctx.rotate(angle+Math.PI/2);
 const barrel=ctx.createLinearGradient(-14,0,14,0);barrel.addColorStop(0,'#543019');barrel.addColorStop(.31,'#f8c875');barrel.addColorStop(.54,'#9f6732');barrel.addColorStop(1,'#fce3ae');
 ctx.fillStyle=barrel;ctx.strokeStyle='#ffdb98';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(-13,-37,26,46,9);ctx.fill();ctx.stroke();
 ctx.fillStyle='#271a20';ctx.beginPath();ctx.roundRect(-8,-34,16,29,6);ctx.fill();ctx.fillStyle='#e8bc75';ctx.fillRect(-7,-35,14,5);ctx.restore();
 const base=ctx.createRadialGradient(SHOOT.x-6,SHOOT.y-7,3,SHOOT.x,SHOOT.y,28);base.addColorStop(0,'#845336');base.addColorStop(.6,'#3b2421');base.addColorStop(1,'#150e1b');
 ctx.save();ctx.shadowColor='#e2a64b70';ctx.shadowBlur=14;ctx.fillStyle=base;ctx.beginPath();ctx.arc(SHOOT.x,SHOOT.y+kick,26,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.lineWidth=3;ctx.strokeStyle='#f8cc80';ctx.stroke();ctx.lineWidth=1;ctx.strokeStyle='#9a643c';ctx.beginPath();ctx.arc(SHOOT.x,SHOOT.y+kick,30,0,Math.PI*2);ctx.stroke();ctx.restore();
 if(!projectile)drawBubble(SHOOT.x,SHOOT.y+kick,ballColor,19,rainbowActive);
 ctx.save();ctx.fillStyle='#17111ca8';ctx.beginPath();ctx.arc(SHOOT.x+57,SHOOT.y+12,18,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#f4c47e5e';ctx.lineWidth=1;ctx.stroke();drawBubble(SHOOT.x+57,SHOOT.y+12,nextColor,13);ctx.fillStyle='#fbe9d0';ctx.font='800 9px system-ui';ctx.textAlign='center';ctx.fillText(t('nextball'),SHOOT.x+57,SHOOT.y-10);ctx.restore();
}
function drawEffects(dt){
 for(const f of falling){if(f.delay>0){f.delay-=dt;drawBubble(f.x,f.y,f.color);continue}f.life+=dt;f.vy+=560*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;ctx.save();ctx.globalAlpha=Math.max(.15,1-Math.max(0,f.life-.55));ctx.translate(f.x,f.y);ctx.rotate(f.spin*f.life);drawBubble(0,0,f.color,R*(1-Math.min(.18,f.life*.1)));ctx.restore()}
 falling=falling.filter(f=>f.y<H+35&&f.life<2.1);
 for(const ring of rings){ring.life-=dt;const u=Math.max(0,1-ring.life/ring.max);ctx.save();ctx.globalAlpha=(1-u)*.65;ctx.strokeStyle=ring.color;ctx.lineWidth=2.5*(1-u)+.5;ctx.beginPath();ctx.arc(ring.x,ring.y,5+ring.size*u,0,Math.PI*2);ctx.stroke();ctx.restore()}rings=rings.filter(p=>p.life>0);
 for(const p of particles){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=210*dt;ctx.save();ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.color;ctx.translate(p.x,p.y);if(p.spark){ctx.rotate(p.life*7);ctx.fillRect(-p.r*.7,-p.r*.7,p.r*1.4,p.r*1.4)}else{ctx.beginPath();ctx.arc(0,0,p.r,0,Math.PI*2);ctx.fill()}ctx.restore()}particles=particles.filter(p=>p.life>0);
 for(const p of floaters){p.life-=dt;p.y-=24*dt;ctx.save();ctx.globalAlpha=Math.min(1,Math.max(0,p.life*3));ctx.font='900 '+p.size+'px system-ui';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#1c1026d9';ctx.strokeText(p.text,p.x,p.y);ctx.fillStyle=p.color;ctx.fillText(p.text,p.x,p.y);ctx.restore()}floaters=floaters.filter(p=>p.life>0);
}
function frame(now){
 const dt=Math.min(.04,(now-lastTime)/1000||0);lastTime=now;if(state==='playing')stepProjectile(dt);
 recoil=Math.max(0,recoil-dt*5);if(impact){impact.life-=dt;if(impact.life<=0)impact=null}
 ctx.clearRect(0,0,W,H);drawAmbient(now);
 ctx.save();ctx.strokeStyle='#f9d39835';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(LEFT-R,0);ctx.lineTo(LEFT-R,H-85);ctx.moveTo(RIGHT+R,0);ctx.lineTo(RIGHT+R,H-85);ctx.stroke();
 ctx.setLineDash([6,7]);const danger=grid.slice(ROWS-3).some(row=>row.some(v=>v!==null));ctx.strokeStyle=danger?'#ff798bcc':'#ffd39f36';ctx.lineWidth=danger?2.4:1.2;ctx.beginPath();ctx.moveTo(LEFT-R,TOP+ROW*(ROWS-1)+R);ctx.lineTo(RIGHT+R,TOP+ROW*(ROWS-1)+R);ctx.stroke();ctx.restore();
 eachBubble((r,c,v)=>{const p=center(r,c),bounce=!reducedMotion&&impact?.r===r&&impact?.c===c?Math.sin(impact.life/impact.max*Math.PI)*1.3:0;drawBubble(p.x,p.y,v,R+bounce)});
 if(!projectile&&state==='playing')drawPath(now);
 for(const p of trail){p.life-=dt;ctx.save();ctx.globalAlpha=Math.max(0,p.life/p.max)*.32;ctx.fillStyle=p.rainbow?'#fbe6ae':COLORS[p.color];ctx.beginPath();ctx.arc(p.x,p.y,4+p.life*23,0,Math.PI*2);ctx.fill();ctx.restore()}trail=trail.filter(p=>p.life>0);
 drawLauncher();if(projectile)drawBubble(projectile.x,projectile.y,projectile.color,18,projectile.rainbow);
 drawEffects(state==='paused'?0:dt);requestAnimationFrame(frame);
}
let promptInstall;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptInstall=e;$('install').hidden=false});$('install').onclick=async()=>{if(!promptInstall)return;await promptInstall.prompt();promptInstall=null;$('install').hidden=true};
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
start(Math.min(save.last,save.unlocked));setLanguage();requestAnimationFrame(frame);

