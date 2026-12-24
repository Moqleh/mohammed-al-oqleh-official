const vm=require('vm'),fs=require('fs'),assert=require('assert');
const base=__dirname+'/';
for(const kind of ['canvas','webgl']){
 let ctx={createLinearGradient:()=>({addColorStop(){}}),fillRect(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){},stroke(){}};
 let gl=new Proxy({COMPILE_STATUS:1,LINK_STATUS:1,ARRAY_BUFFER:1,STATIC_DRAW:1,VERTEX_SHADER:1,FRAGMENT_SHADER:1,DEPTH_TEST:1,TRIANGLES:1,FLOAT:1,COLOR_BUFFER_BIT:1,DEPTH_BUFFER_BIT:2,getShaderParameter:()=>true,getProgramParameter:()=>true,getAttribLocation:()=>0,getUniformLocation:()=>0,createBuffer:()=>({}),createShader:()=>({}),createProgram:()=>({})},{get(o,k){return o[k]??(()=>{})}});
 const canvas={clientWidth:390,clientHeight:844,width:0,height:0,getContext:(t)=>t==='webgl'?(kind==='webgl'?gl:null):ctx};
 const context={console,URLSearchParams,location:{search:''},document:{getElementById:()=>canvas},performance:{now:()=>10},devicePixelRatio:1,atob,Uint8Array,Float32Array,DataView,Math};vm.createContext(context);for(const file of ['stages.js','car.js','renderer.js'])vm.runInContext(fs.readFileSync(base+file,'utf8'),context);
 let results=vm.runInContext(`(()=>{let maxTriangles=0,maxDraws=0;for(let i=1;i<=60;i++){let l=JAD.config(i);JADRenderer.load(l,'auto');for(let v=0;v<3;v++){let p=JAD.state(l,v);p.s=l.end*.45;p.x=l.C(p.s);p.y=JAD.surface(l,p.s,p.x,0);JADRenderer.render(l,p,'play',.016,0,1);let m=JADRenderer.metrics();maxTriangles=Math.max(maxTriangles,m.triangles);maxDraws=Math.max(maxDraws,m.draws);if(!m.triangles)throw Error('Empty render '+i)}}return {maxTriangles,maxDraws}})()`,context);console.log(kind,results)
}
