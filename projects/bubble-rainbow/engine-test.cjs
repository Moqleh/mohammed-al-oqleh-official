const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
class El{constructor(){this.style={};this.dataset={};this.children=[];this.classList={add(){},remove(){},toggle(){}};this.open=false;}addEventListener(){}setAttribute(){}focus(){}append(...x){this.children.push(...x)}replaceChildren(){this.children=[]}get lastElementChild(){return this._last??=new El()}showModal(){this.open=true}close(){this.open=false}getContext(){return {}}}
const els={};const fakeDocument={documentElement:{},querySelectorAll(){return []},getElementById(id){return els[id]??=new El()},createElement(){return new El()},addEventListener(){},hidden:false};
const mem={};const sandbox={document:fakeDocument,localStorage:{getItem(k){return mem[k]},setItem(k,v){mem[k]=v}},Audio:class{cloneNode(){return this}play(){return Promise.resolve()}},window:{addEventListener(){}},navigator:{},location:{protocol:'file:'},requestAnimationFrame(){},setTimeout(){return 1},clearTimeout(){},setInterval(){return 1},clearInterval(){},console};vm.createContext(sandbox);
vm.runInContext(fs.readFileSync('game.js','utf8'),sandbox);
const out=vm.runInContext(`
(()=>{
const check=(ok,m)=>{if(!ok)throw Error(m)};
for(let n=1;n<=60;n++){start(n);check(grid.length===14,'rows '+n);check(grid.every((r,i)=>r.length===(i%2?9:10)),'geometry '+n);check(total()>=47,'fill '+n);check(new Set(grid.flat().filter(v=>v!==null)).size>=3,'colors '+n);check(shots>=26,'shots '+n);
const old=total();check(dropDisconnected()===0&&total()===old,'starting board connected '+n)}
const shapeSignatures=new Set();for(let n=4;n<=20;n++){start(n);shapeSignatures.add(grid.map(row=>row.map(v=>v===null?0:1).join('')).join('/'))}check(shapeSignatures.size>=5,'varied stage silhouettes');
start(1);ballColor=0;nextColor=1;const oldShots=shots;$('next-swap').onclick();check(ballColor===1&&nextColor===0&&shots===oldShots,'direct next-bubble swap');$('swap').onclick();check(ballColor===0&&nextColor===1&&shots===oldShots,'swap back without spending shot');angle=-Math.PI/2;shoot();const beforeSwap=ballColor;swapBubbles();check(ballColor===beforeSwap&&$('next-swap').disabled,'no swap in flight');for(let i=0;i<240&&projectile;i++)stepProjectile(.016);check(state!=='playing'||!$('next-swap').disabled,'swap restored after firing');
start(1);const before=total();$('bomb').onclick();check(powers.bomb===1&&total()<=before-7&&score>=700,'bomb');$('rainbow').onclick();check(rainbowActive&&powers.rainbow===1,'rainbow');angle=-Math.PI/2;shoot();check(!!projectile,'shoot');for(let i=0;i<240&&projectile;i++)stepProjectile(.016);check(!projectile&&shots===initialShots-1,'settle');
start(1);grid=Array.from({length:ROWS},(_,r)=>Array(countCols(r)).fill(null));grid[0][4]=0;grid[0][5]=0;grid[1][4]=0;check(forMatch(1,4,0).length===3,'hex match');grid[4][4]=2;check(dropDisconnected()===1&&falling.length===1,'animated drop');removeCells([[0,4],[0,5],[1,4]]);checkEnd();check(state==='won'&&save.stars[1]>=1,'win');
start(1);shots=0;checkEnd();check(state==='lost','loss');start(1);pauseGame();check(state==='paused','pause');resumeGame();check(state==='playing','resume'); 
// Validate every shooting direction on several dense levels.
for(const n of [1,10,20,30,40,50,60]){for(const a of [-2.94,-2.5,-2,-1.57,-1,-.5,-.2]){start(n);angle=a;shoot();for(let i=0;i<360&&projectile;i++)stepProjectile(.016);check(!projectile,'stalled shot '+n+' '+a);check(shots===initialShots-1||state==='lost','shot count '+n+' '+a)}}
return {levels:60,shots:49,passed:['generation','hex geometry','matching','detached clusters','bomb','rainbow','victory','loss','pause','bouncing and settling','persistence','connected stage shapes','layout variety','direct and reversible swap','animated drops']}
})()
`,sandbox);console.log(JSON.stringify(out,null,2));

