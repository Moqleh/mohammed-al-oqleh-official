'use strict';
/* Original WebGL 3D renderer, with lower-detail software fallback using the same course geometry. */
const JADRenderer=(()=>{
const {clamp,mix,surface,platformOff,obstacleOff,rngSeed}=JAD,TAU=Math.PI*2;
const canvas=document.getElementById('view'),force=new URLSearchParams(location.search).get('renderer')==='canvas';
let gl=null,ctx=null;try{if(!force)gl=canvas.getContext('webgl',{antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){}if(!gl)ctx=canvas.getContext('2d',{alpha:false});
const loc={},V=(x,y,z)=>[x,y,z],sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{let n=Math.hypot(...a)||1;return a.map(v=>v/n)},dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
function shader(kind,src){let s=gl.createShader(kind);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
if(gl){let p=gl.createProgram();
gl.attachShader(p,shader(gl.VERTEX_SHADER,`attribute vec3 p,n,c;uniform mat4 vp,model;uniform vec3 eye,fogColor,tint;uniform float fogNear,fogRange,light;varying vec3 col,world,normal;varying float fog;void main(){vec4 w=model*vec4(p,1.);world=w.xyz;normal=normalize(mat3(model)*n);col=c*tint;fog=clamp((distance(eye,w.xyz)-fogNear)/fogRange,0.,.96);gl_Position=vp*w;}`));
gl.attachShader(p,shader(gl.FRAGMENT_SHADER,`precision mediump float;varying vec3 col,world,normal;varying float fog;uniform vec3 fogColor,eye;uniform float light,carMat,texReady,groundTile;uniform sampler2D terrainAtlas;float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}void main(){vec3 N=normalize(normal),L=normalize(vec3(-.55,.78,.35)),V=normalize(eye-world);float diffuse=max(dot(N,L),0.);float ambient=.51+.10*max(N.y,0.);vec3 base=col*(ambient+.62*diffuse)*light; if(carMat<.5){float grit=noise(world*9.)*.10+noise(world*33.)*.06+noise(world*1.8)*.13-.12;float strata=(sin(world.y*5.4+noise(world*.8)*3.)*.035)*(1.-abs(N.y));base*=1.+grit*1.75+strata;
if(texReady>.5&&col.r>.18&&col.g>.12&&!(col.g>col.r*1.38&&col.b>col.r*1.2)&&!(col.r>.88&&col.g>.60&&col.b<.40)){
  float isground=step(.62,abs(N.y));float tile=mix(0.,groundTile,isground);vec2 cell=vec2(mod(tile,2.),floor(tile/2.));vec2 uv=abs(N.y)>.62?world.xz*.49:vec2(abs(N.x)>abs(N.z)?world.z:world.x,world.y)*.30;
  vec3 tex=texture2D(terrainAtlas,(cell+fract(uv)*.98+.01)*.5).rgb;
  float lum=dot(tex,vec3(.299,.587,.114));base*=clamp(.68+lum*.78,.65,1.22);base=mix(base,tex*(ambient+.65*diffuse)*light,.28);
}}else{float spec=pow(max(dot(N,normalize(L+V)),0.),22.);float rim=pow(1.-max(dot(N,V),0.),3.);base+=vec3(.22,.26,.29)*spec+vec3(.09,.12,.14)*rim;}gl_FragColor=vec4(mix(base,fogColor,fog),1.);}`));
gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);for(let k of ['p','n','c'])loc[k]=gl.getAttribLocation(p,k);for(let k of ['vp','model','eye','fogColor','tint','fogNear','fogRange','light','carMat','texReady','groundTile','terrainAtlas'])loc[k]=gl.getUniformLocation(p,k);gl.enable(gl.DEPTH_TEST)}
let terrainTex=null,terrainReady=false,patterns=[],patternTiles=[],texImage=null;
if(typeof Image!=='undefined'){
 texImage=new Image();texImage.onload=()=>{
  try{
   if(gl){terrainTex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,terrainTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,texImage);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)}
   else if(ctx){for(let i=0;i<4;i++){let tile=document.createElement('canvas');tile.width=tile.height=384;let t=tile.getContext('2d');t.drawImage(texImage,(i%2)*texImage.width/2,Math.floor(i/2)*texImage.height/2,texImage.width/2,texImage.height/2,0,0,384,384);patternTiles.push(tile);patterns.push(ctx.createPattern(tile,'repeat'))}}
   terrainReady=true;lastFrameKey='';
  }catch(e){console.warn('Terrain material not available',e)}
 };texImage.src='./terrain-atlas.webp';
}
function mul(a,b){let o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)o[i*4+j]+=a[k*4+j]*b[i*4+k];return o}
function perspective(f,a,n,f2){let q=1/Math.tan(f/2);return new Float32Array([q/a,0,0,0,0,q,0,0,0,0,(f2+n)/(n-f2),-1,0,0,2*f2*n/(n-f2),0])}
function view(eye,target){let z=unit(sub(eye,target)),x=unit(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1])}
function T(x=0,y=0,z=0,yaw=0,pitch=0,scale=1){let a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(pitch),d=Math.sin(pitch),[sx,sy,sz]=Array.isArray(scale)?scale:[scale,scale,scale];return new Float32Array([a*sx,0,-b*sx,0,b*d*sy,c*sy,a*d*sy,0,b*c*sz,-d*sz,a*c*sz,0,x,y,z,1])}
const I=T();let verts=[];
function tri(a,b,c,col){let n=unit(cross(sub(b,a),sub(c,a)));for(let p of [a,b,c])verts.push(...p,...n,...col)}
function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col)}
function box(x,y,z,w,h,l,col){let a=[x-w/2,y-h/2,z-l/2],b=[x+w/2,y-h/2,z-l/2],c=[x+w/2,y-h/2,z+l/2],d=[x-w/2,y-h/2,z+l/2],e=[a[0],y+h/2,a[2]],f=[b[0],y+h/2,b[2]],g=[c[0],y+h/2,c[2]],h1=[d[0],y+h/2,d[2]];quad(b,c,d,a,col);quad(h1,g,f,e,col);quad(e,f,b,a,col);quad(f,g,c,b,col);quad(g,h1,d,c,col);quad(h1,e,a,d,col)}
function cone(x,y,z,r,h,c,n=7,top=0){for(let i=0;i<n;i++){let a=i*TAU/n,b=(i+1)*TAU/n,p=[x+Math.cos(a)*r,y,z+Math.sin(a)*r],q=[x+Math.cos(b)*r,y,z+Math.sin(b)*r],u=[x+Math.cos(a)*top,y+h,z+Math.sin(a)*top],v=[x+Math.cos(b)*top,y+h,z+Math.sin(b)*top];if(top)quad(p,u,v,q,c);else tri(p,u,q,c)}}
function mesh(data=verts){const count=data.length/9;let out={count};if(gl){out.buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,out.buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW)}else out.data=new Float32Array(data);verts=[];return out}
function destroy(m){if(gl&&m?.buffer)gl.deleteBuffer(m.buffer)}
const color=(c,v)=>c.map(q=>clamp(q+v,0,1));
let chunks=[],dynamic=[],level=null,quality='auto',camera=null,softQueue=[],vp=null,eye=null,light=1,fogNear=32,fogRange=95,fogColor=[.7,.7,.7],draws=0,tris=0,lastFrameKey='',frameScale=1,lastDraw=0;
function roadPt(l,s,off,inside=s){return [l.C(s)+off,surface(l,inside,l.C(inside)+off,0)+.023,-s]}
function arch(l,s,c,off=0,w=l.road*1.9,check=false){const x=l.C(s)+off,y=surface(l,s,x,0);for(const k of [-1,1]){box(x+k*w/2,y+1.48,-s,.18,2.96,.23,c);box(x+k*w/2,y+.10,-s,.45,.2,.4,[.19,.22,.20])}box(x,y+2.98,-s,w+.22,.25,.19,c);if(check){for(let i=0;i<10;i++)box(x-w/2+(i+.5)*w/10,y+2.76,-s,w/10,.19,.20,i%2?[.09,.12,.15]:[.95,.94,.81])}}
function rock(l,x,s,r,h,random,detail){let rings=detail?10:7,N=detail?13:10,arr=[],y=l.base(s),shape=Array.from({length:N},()=>.80+random()*.39),offsetX=(random()-.5)*r*.65,offsetZ=(random()-.5)*r*.35;
 h=Math.min(h,r*2.6);for(let j=0;j<rings;j++){let t=j/(rings-1),profile=(1-.32*t)*(1+.09*Math.sin(j*2.6));if(j===rings-1)profile*=.78;let rr=r*profile;for(let k=0;k<N;k++){let a=k*TAU/N,w=rr*shape[k]*(.94+.12*random());arr.push([x+Math.cos(a)*w+offsetX*t,y+h*t+(random()-.5)*.28-r*.12*Math.sin(a+1)*t,-s+Math.sin(a)*w*.88+offsetZ*t])}}
 for(let j=0;j<rings-1;j++)for(let k=0;k<N;k++){let i=j*N+k,b=j*N+(k+1)%N;quad(arr[i],arr[i+N],arr[b+N],arr[b],color(l.theme.rock,(j%3===1?-.035:j%3===2?.025:0)+(random()-.5)*.035))}
 for(let k=1;k<N-1;k++)tri(arr[(rings-1)*N],arr[(rings-1)*N+k],arr[(rings-1)*N+k+1],color(l.theme.rock,.03))}
function tree(l,x,s,h,random,detail){let z=-s,y=l.base(s);box(x,y+h*.27,z,.19,h*.54,.19,[.26,.18,.11]);for(let k=0;k<(detail?3:2);k++)cone(x,y+h*(.28+k*.21),z,h*(.28-k*.055),h*.45,color([.17,.33,.18],random()*.055),detail?7:5)}
function tower(l,x,s,w,h){let y=l.base(s),c=l.theme.rock;box(x,y+h/2,-s,w,h,w,color(c,.02));box(x,y+h,-s,w*1.12,.25,w*1.12,color(c,.12));for(let q of [-1,1])for(let k of [-1,1])box(x+q*w*.37,y+h+.4,-s+k*w*.37,.42,.7,.42,color(c,.08));box(x,y+h*.66,-s+w*.505,.35,.95,.035,[.13,.12,.11])}
function building(l,x,s,r,random,detail){const y=l.base(s);if(l.theme.style==='forest'){tree(l,x,s,3.5+random()*5,random,detail);return}
 if(l.theme.style==='port'&&Math.abs(x-l.C(s))<17){let c=[[.29,.47,.55],[.62,.26,.18],[.77,.57,.20],[.31,.49,.33]][Math.floor(random()*4)];box(x,y+1.25,-s,2.6,2.5,5.2,c);if(detail)for(let z=-2.2;z<2.2;z+=.55)box(x-1.31,y+1.25,-s+z,.025,2.25,.06,color(c,-.14));if(random()>.6)box(x,y+3.75,-s,2.6,2.5,5.2,color(c,.08));return}
 if(l.theme.style==='castle'&&random()<.48){tower(l,x,s,3.2+random()*2,5+random()*6);return}
 if(l.theme.style==='petra'&&random()<.24){let h=8+random()*4;box(x,y+h/2,-s,5,h,3,color(l.theme.rock,.04));for(let k of [-1,1])box(x+k*1.8,y+h*.32,-s+1.57,.48,h*.60,.58,color(l.theme.rock,.17));box(x,y+h*.63,-s+1.64,5.2,.46,.7,color(l.theme.rock,.14));box(x,y+h*.24,-s+1.54,1.55,h*.45,.09,[.27,.13,.10]);return}
 rock(l,x,s,r,3+random()*(l.theme.style==='salt'?6:17),random,detail)
}
function load(l,q='auto'){
 chunks.forEach(m=>destroy(m.mesh));dynamic.forEach(m=>destroy(m.mesh));chunks=[];dynamic=[];level=l;quality=q;camera=null;lastFrameKey='';
 const detail=!!gl&&q!=='low',random=rngSeed(l.id*9287);
 for(let start=-14;start<l.end+22;start+=14){let end=Math.min(start+14,l.end+23);verts=[];let cuts=[start,end];for(let s=start+(detail?1:2);s<end;s+=detail?1:2)cuts.push(s);for(const o of l.structures)for(const v of [o.a,o.b,o.a-7])if(v>start&&v<end)cuts.push(v);cuts=[...new Set(cuts)].sort((a,b)=>a-b);
 for(let i=0;i<cuts.length-1;i++){let s=cuts[i],t=cuts[i+1],mid=(s+t)/2,structure=l.structures.find(o=>mid>=o.a&&mid<o.b),voided=structure&&structure.type!=='water';let r=structure?.type==='water'?l.road*.78:l.road;
  const outer=(u,off)=>[l.C(u)+off,l.base(u)+(Math.abs(off)-l.road)*.035-.035+Math.min(1,Math.max(0,(Math.abs(off)-l.road)/8))*(.62*Math.sin(u*.13+off*.22)+.45*Math.cos(u*.19-off*.32)),-u];
  for(let sign of [-1,1]){
   let edge=sign*r, far=sign*(l.theme.style==='salt'&&sign===1?60:35),near=sign*(r+5);
   const edgept=u=>voided?[l.C(u)+edge,l.base(u)-.05,-u]:roadPt(l,u,edge,u===s?s+.001:t-.001);
   if(sign>0){quad(edgept(s),outer(s,near),outer(t,near),edgept(t),color(l.theme.land,(random()-.5)*.045));quad(outer(s,near),outer(s,far),outer(t,far),outer(t,near),color(l.theme.land,-.035))}else{quad(outer(s,near),edgept(s),edgept(t),outer(t,near),color(l.theme.land,(random()-.5)*.045));quad(outer(s,far),outer(s,near),outer(t,near),outer(t,far),color(l.theme.land,-.035))}
  }
  if(voided){box(l.C(mid),l.base(mid)-5.6,-mid,l.road*2,.15,t-s,structure.type==='gap'?[.28,.20,.14]:[.22,.34,.37]);if(structure.type==='bridge'){let col=color(l.theme.wood,(random()-.5)*.11);quad([l.C(s)-r,l.base(s),-s],[l.C(s)+r,l.base(s),-s],[l.C(t)+r,l.base(t),-t],[l.C(t)-r,l.base(t),-t],col);for(let sign of [-1,1]){box(l.C(mid)+sign*(r-.10),l.base(mid)+.42,-mid,.12,.12,t-s,col);if(detail||i%2===0)box(l.C(mid)+sign*(r-.1),l.base(mid)+.24,-mid,.13,.48,.13,col)}}continue}
  const wet=structure?.type==='water',zone=l.slow.find(o=>mid>=o.a&&mid<o.b);let roadColor=wet?[.32,.60,.61]:zone?.type==='grip'?color(l.theme.road,-.13):zone?.type==='rough'?color(l.theme.road,-.07):l.theme.road;
  const p=(u,o)=>roadPt(l,u,o,u===s?s+.001:t-.001);let lanes=detail?4:2;for(let k=0;k<lanes;k++){let a=-r+2*r*k/lanes,b=-r+2*r*(k+1)/lanes;quad(p(s,a),p(s,b),p(t,b),p(t,a),color(roadColor,(random()-.5)*.035))}
  // Subtle wheel ruts and dusty shoulders, not artificial painted lanes.
  if(!wet){for(const sign of [-1,1]){const a=sign*.89-.21,b=sign*.89+.21;const lift=q=>[q[0],q[1]+.007,q[2]];quad(lift(p(s,a)),lift(p(s,b)),lift(p(t,b)),lift(p(t,a)),color(roadColor,-.065))}}
  // Edge strips and chevrons provide readable route markers at every lighting setting.
  for(let k of [-1,1]){let a=k*(r-.08),b=k*(r-.20);quad(p(s,Math.min(a,b)),p(s,Math.max(a,b)),p(t,Math.max(a,b)),p(t,Math.min(a,b)),wet?[.8,.9,.86]:color(l.theme.road,.16))}
  if(detail&&i%3===0&&l.theme.style==='port'){let a=p(s,-.06),b=p(s,.06),c=p(Math.min(t,s+.50),.06),d=p(Math.min(t,s+.50),-.06);quad(a,b,c,d,[.89,.81,.54])}
 }
 for(let s=start+4;s<end;s+=detail?6:10){for(let k of [-1,1]){if(l.theme.style==='salt'&&k===1||l.theme.style==='port'&&k===1&&random()<.4)continue;let r=2.5+random()*3.5,x=l.C(s)+k*(l.road+4+r+random()*4);building(l,x,s,r,random,detail);if(detail&&random()<.52)building(l,x+k*(6+r),s+2,r*1.35,random,detail)}}
 if(l.theme.style==='salt'||l.theme.style==='port'){const a=l.C(start)+l.road+7,b=l.C(end)+l.road+7,y=l.base(start)-.20;quad([a,y,-start],[a+55,y,-start],[b+55,y,-end],[b,y,-end],[.16,.51,.60])}
 if(['desert','petra','castle'].includes(l.theme.style)){for(let k of [-1,1]){let s=start+8,x=l.C(s)+k*(24+random()*9);rock(l,x,s,8+random()*7,7+random()*14,random,detail)}}
 for(let s=start+2;s<end;s+=detail?2.2:4.5){for(let k of [-1,1]){if(l.theme.style==='salt'&&k===1)continue;let x=l.C(s)+k*(l.road+.7+random()*3.1),y=l.base(s);let a=.11+random()*.30;cone(x,y+.01,-s,a,.09+random()*.23,color(l.theme.rock,-.07),5,.04);if(random()<.5&&!['salt','port'].includes(l.theme.style)){let grass=l.theme.style==='forest'?[.26,.39,.18]:[.35,.34,.16];for(let j=0;j<3;j++)cone(x+(j-1)*.12,y,-s+j*.055,.10,.19+random()*.20,grass,4)}}}
 for(let s=start+1;s<end;s+=detail?5:9){if(l.structures.some(o=>s>o.a-1&&s<o.b+1))continue;for(let k of [-1,1]){let x=l.C(s)+k*(l.road+.30),y=l.base(s);box(x,y+.22,-s,.10,.44,.10,[.21,.28,.27]);box(x,y+.43,-s,.15,.10,.14,[.99,.78,.30])}}
 for(const cp of l.cps)if(cp>=start&&cp<end)arch(l,cp,[.20,.67,.61]);
 for(const g of l.gates)if(g.s>=start&&g.s<end)arch(l,g.s,[.99,.73,.24],g.off,g.width*2);
 if(l.end>=start&&l.end<end)arch(l,l.end,[.98,.77,.32],0,l.road*1.85,true);
 if(l.has('tunnel')&&start>=l.end*.3&&start<l.end*.65){let s=start+7,x=l.C(s),y=l.base(s),r=l.road;box(x-r-.55,y+1.5,-s,1,3,12,l.theme.rock);box(x+r+.55,y+1.5,-s,1,3,12,l.theme.rock);box(x,y+3.3,-s,r*2+2,.6,12,l.theme.rock)}
 chunks.push({start,end,mesh:mesh()})
 }
 for(const q of l.structures)if(q.type==='platform'){let w=l.road*.77*2;box(0,0,0,w,.22,q.b-q.a,l.theme.wood);for(let k of [-1,1])box(k*(w/2-.08),.46,0,.13,.12,q.b-q.a,color(l.theme.wood,.16));dynamic.push({q,mesh:mesh(),kind:'platform'})}
 for(const o of l.obstacles){if(o.kind==='rock'){cone(0,0,0,.74,1.0,[.63,.36,.24],8,.30);box(0,.23,0,.95,.46,.77,[.63,.37,.26])}else if(o.kind==='log'){box(0,.35,0,1.6,.67,.72,[.43,.27,.13]);box(0,.35,.38,1.5,.55,.04,[.68,.47,.24])}else{box(0,.53,0,o.width*2,1.06,.72,o.kind==='barrier'?[.89,.40,.11]:[.33,.51,.55]);for(let k of [-1,1])box(k*o.width*.57,.55,.375,.12,.94,.04,[.95,.78,.36])}dynamic.push({o,mesh:mesh(),kind:'obstacle'})}
}
function makeCar(index){let data=[];if(gl&&typeof VEHICLE_MESHES!=='undefined'){const raw=atob(VEHICLE_MESHES[index]),buf=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)buf[i]=raw.charCodeAt(i);let d=new DataView(buf.buffer);for(let i=0;i<buf.length;i+=12)data.push(d.getInt16(i,true)/1000,d.getInt16(i+2,true)/1000,d.getInt16(i+4,true)/1000,d.getInt8(i+6)/127,d.getInt8(i+7)/127,d.getInt8(i+8)/127,d.getUint8(i+9)/255,d.getUint8(i+10)/255,d.getUint8(i+11)/255);return mesh(data)}
 // Deliberately small compatibility mesh. Same scale, collision and handling.
 box(0,.68,0,1.75,.74,3.40,[.63,.66,.47]);box(0,1.24,.22,1.62,.70,1.92,[.78,.77,.65]);box(0,1.27,1.20,1.38,.48,.04,[.15,.24,.28]);box(0,1.62,.21,1.70,.12,2.05,[.86,.84,.73]);box(0,.37,1.72,1.85,.24,.18,[.14,.17,.17]);
 for(let x of [-.88,.88])for(let z of [-1.15,1.15])box(x,.38,z,.44,.77,.72,[.09,.11,.11]);for(let x of [-.64,.64])box(x,.87,1.74,.34,.26,.06,[.91,.14,.10]);
 cone(0,.82,1.79,.43,.24,[.14,.16,.15],10,.4);box(0,.66,1.89,.75,.42,.08,[.13,.15,.16]);return mesh()
}
const cars=[0,1,2].map(makeCar);
const sprites={};if(!gl&&typeof Image!=='undefined'){for(let i=0;i<3;i++)for(const name of ['left','rear','right']){const key=i+'-'+name;let img=new Image();img.onload=()=>{lastFrameKey=''};img.src='./vehicle-'+key+'-hd.webp';sprites[key]=img}}
function spriteCar(p,v,paint,portrait){
 if(!ctx)return false;
 const cx=eye[0]-p.x,cz=eye[2]+p.s,local=cx*Math.cos(p.angle)-cz*Math.sin(p.angle),key=p.vehicle+'-'+(local<-.70?'left':local>.70?'right':'rear'),img=sprites[key];
 if(!img?.complete||!img.naturalWidth)return false;
 const x=p.x,y=p.y+.97,z=-p.s,d=vp[3]*x+vp[7]*y+vp[11]*z+vp[15];if(d<=.15)return false;
 const sx=(.5+.5*(vp[0]*x+vp[4]*y+vp[8]*z+vp[12])/d)*canvas.width,sy=(.5-.5*(vp[1]*x+vp[5]*y+vp[9]*z+vp[13])/d)*canvas.height;
 const pixels=5.15*canvas.height/(2*Math.tan((portrait?59:50)*Math.PI/360)*d),ww=pixels,hh=pixels;
 ctx.save();ctx.translate(sx,sy+pixels*.032);ctx.rotate(clamp(-p.pitch*.42,-.15,.15));
 if('filter'in ctx){const tints=['none','hue-rotate(40deg) saturate(1.2)','hue-rotate(75deg) saturate(.8)','hue-rotate(172deg) saturate(1.3)','brightness(.7) saturate(.45)'];ctx.filter=tints[paint];ctx.globalAlpha=level.weather==='night'?.90:1}
 ctx.drawImage(img,-ww/2,-hh/2,ww,hh);ctx.restore();return true;
}
for(let j=0;j<16;j++){let a=j*TAU/16,b=(j+1)*TAU/16,r=.38,p=[Math.cos(a)*r,Math.sin(a)*r,.08],q=[Math.cos(b)*r,Math.sin(b)*r,.08];tri([0,0,.08],p,q,[1,.82,.20]);tri([0,0,-.08],[q[0],q[1],-.08],[p[0],p[1],-.08],[.93,.59,.08]);quad(p,[p[0],p[1],-.08],[q[0],q[1],-.08],q,[.80,.53,.07])}const token=mesh();
for(let j=0;j<16;j++){let a=j*TAU/16,b=(j+1)*TAU/16;tri([0,0,0],[Math.cos(a)*1.03,0,Math.sin(a)*1.88],[Math.cos(b)*1.03,0,Math.sin(b)*1.88],[.19,.18,.14])}const shadow=mesh();
function draw(m,model=I,tint=[1,1,1]){draws++;tris+=m.count/3;if(gl){gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer);for(let [k,i] of [['p',0],['n',12],['c',24]]){gl.enableVertexAttribArray(loc[k]);gl.vertexAttribPointer(loc[k],3,gl.FLOAT,false,36,i)}gl.uniformMatrix4fv(loc.model,false,model);gl.uniform3fv(loc.tint,tint);gl.drawArrays(gl.TRIANGLES,0,m.count);return}
 const a=m.data,P=mul(vp,model),w=canvas.width,h=canvas.height,identity=model===I;
 for(let i=0;i<a.length;i+=27){if(identity&&(eye[0]-a[i])*a[i+3]+(eye[1]-a[i+1])*a[i+4]+(eye[2]-a[i+2])*a[i+5]<-.08)continue;let pts=[],depth=0,valid=true;for(let j=0;j<3;j++){let n=i+9*j,x=a[n],y=a[n+1],z=a[n+2],d=P[3]*x+P[7]*y+P[11]*z+P[15];if(d<.14||d>95){valid=false;break}let px=(.5+.5*(P[0]*x+P[4]*y+P[8]*z+P[12])/d)*w,py=(.5-.5*(P[1]*x+P[5]*y+P[9]*z+P[13])/d)*h;pts.push(px,py);depth+=d}
 if(!valid||Math.max(pts[0],pts[2],pts[4])<0||Math.min(pts[0],pts[2],pts[4])>w||Math.max(pts[1],pts[3],pts[5])<0||Math.min(pts[1],pts[3],pts[5])>h)continue;
 let area=(pts[2]-pts[0])*(pts[5]-pts[1])-(pts[3]-pts[1])*(pts[4]-pts[0]);if(Math.abs(area)<.65)continue;
 const shade=(.52+.57*Math.max(0,-.5*a[i+3]+.86*a[i+4]+.4*a[i+5]))*light,f=clamp((depth/3-fogNear)/fogRange,0,.94),rgb=[0,1,2].map(j=>Math.max(0,Math.min(255,Math.round(mix(a[i+6+j]*tint[j]*shade,fogColor[j],f)*63)*4)));
 let terrain=identity&&a[i+6]>.18&&a[i+7]>.12&&!(a[i+7]>a[i+6]*1.38&&a[i+8]>a[i+6]*1.2)&&!(a[i+6]>.88&&a[i+7]>.6&&a[i+8]<.4);let tile=terrain?(Math.abs(a[i+4])>.62?(['forest'].includes(level.theme.style)?2:level.theme.style==='salt'?3:1):0):-1;softQueue.push({pts,dep:depth/3,color:'rgb('+rgb.join(',')+')',tile})
 }}
function flush(sky,horizon,p){
 const w=canvas.width,h=canvas.height,g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,sky);g.addColorStop(.78,horizon);g.addColorStop(1,horizon);ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 if(ctx.createRadialGradient){let sun=ctx.createRadialGradient(w*.67,h*.09,0,w*.67,h*.09,w*.22);sun.addColorStop(0,'#fff5d477');sun.addColorStop(1,'#fff5d400');ctx.fillStyle=sun;ctx.fillRect(0,0,w,h)}
 let bands=new Map();for(const o of softQueue){let d=Math.round(o.dep*3);if(!bands.has(d))bands.set(d,new Map());let colors=bands.get(d),key=o.color+'|'+o.tile;if(!colors.has(key))colors.set(key,[]);colors.get(key).push(o.pts)}
 const path=group=>{ctx.beginPath();for(const pts of group){ctx.moveTo(pts[0],pts[1]);ctx.lineTo(pts[2],pts[3]);ctx.lineTo(pts[4],pts[5]);ctx.closePath()}};
 for(const d of [...bands.keys()].sort((a,b)=>b-a)){
  const surfaces=[[],[],[],[]];
  for(const [key,group] of bands.get(d)){let [color,tileStr]=key.split('|'),tile=Number(tileStr);ctx.fillStyle=ctx.strokeStyle=color;ctx.lineWidth=.40;path(group);ctx.fill();ctx.stroke();if(tile>=0)surfaces[tile].push(...group)}
  if(terrainReady&&d<200)for(let tile=0;tile<4;tile++){
   const group=surfaces[tile],pat=patterns[tile];if(!group.length||!pat)continue;
   const scale=clamp(12/(d+10),.16,1.2);if(pat.setTransform&&typeof DOMMatrix!=='undefined'){const move=p.s*13*scale,side=p.x*20*scale;pat.setTransform(new DOMMatrix([scale,0,0,scale,-side,move]))}
   path(group);ctx.globalCompositeOperation='soft-light';ctx.globalAlpha=clamp(.95-d*.002,.42,.92);ctx.fillStyle=pat;ctx.fill();ctx.globalAlpha=clamp(.23-d*.0008,.08,.22);ctx.globalCompositeOperation='source-over';ctx.fill();ctx.globalAlpha=1;
  }
 }softQueue=[]
}
function groundShadow(p,portrait){
 if(!ctx||p.air||!ctx.createRadialGradient)return;
 let x=p.x,y=p.y+.013,z=-p.s,d=vp[3]*x+vp[7]*y+vp[11]*z+vp[15];if(d<=.12)return;
 let sx=(.5+.5*(vp[0]*x+vp[4]*y+vp[8]*z+vp[12])/d)*canvas.width,sy=(.5-.5*(vp[1]*x+vp[5]*y+vp[9]*z+vp[13])/d)*canvas.height;
 let scale=canvas.height/(2*Math.tan((portrait?59:50)*Math.PI/360)*d);ctx.save();ctx.translate(sx,sy);ctx.rotate(p.angle*.23);ctx.scale(scale*1.33,scale*.84);let g=ctx.createRadialGradient(0,0,.2,0,0,1.25);g.addColorStop(0,'rgba(37,25,17,.52)');g.addColorStop(.55,'rgba(37,25,17,.37)');g.addColorStop(1,'rgba(37,25,17,0)');ctx.fillStyle=g;ctx.fillRect(-1.25,-1.25,2.5,2.5);ctx.restore()
}
function render(l,p,mode,dt,paint,time){
 if(!gl&&!ctx)return;let w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 const aspect=w/h,portrait=aspect<.85,menu=mode==='menu',weather=l.weather,rtl=document.body?.dir==='rtl',menuSide=rtl?1:-1;
 const dpr=Math.min(devicePixelRatio||1,gl?(quality==='high'?2:quality==='low'?1:1.6):(quality==='low'?.8:1.15),gl?1920/w:1280/w,gl?1440/h:1100/h);
 const rw=Math.max(1,Math.floor(w*dpr)),rh=Math.max(1,Math.floor(h*dpr));let key=rw+'x'+rh+'-'+l.id+'-'+p.vehicle+'-'+paint+'-'+Number(rtl);
 if(menu&&lastFrameKey===key)return;lastFrameKey=menu?key:'';
 if(canvas.width!==rw||canvas.height!==rh){canvas.width=rw;canvas.height=rh}draws=tris=0;
 light=weather==='night'?.67:weather==='rain'?.87:1;fogNear=weather==='dust'?10:weather==='rain'?17:weather==='night'?15:35;fogRange=weather==='dust'?27:weather==='rain'?60:weather==='night'?50:95;fogColor=weather==='dust'?[.73,.56,.39]:weather==='night'?[.19,.24,.32]:l.theme.fog;
 let sky=weather==='night'?'#253246':weather==='dust'?'#bd9976':weather==='rain'?'#6f8994':l.theme.sky,horizon=weather==='night'?'#4b5667':weather==='dust'?'#d8ad81':l.theme.horizon;
 if(gl){gl.viewport(0,0,rw,rh);let c=sky.match(/[0-9a-f]{2}/gi).map(v=>parseInt(v,16)/255);canvas.style.background='radial-gradient(ellipse at 72% 8%, #fff1cf99, transparent 30%),linear-gradient('+sky+','+horizon+' 67%)';gl.clearColor(...c,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)}
 const back=portrait?6.5:6.65,height=portrait?3.55:3.30;
 let dest=[p.x+(menu&&!portrait?3.65*menuSide:0),p.y+height,-p.s+back],target=[p.x+(menu&&!portrait?.25*menuSide:0),p.y+.90,-p.s-(portrait?4:5.15)];
 if(menu&&portrait){dest[1]+=.5;dest[2]+=1.5;target[1]-=3.2;target[2]+=2.8}
 if(!camera||Math.abs(camera[2]-dest[2])>20||menu)camera=dest;else camera=camera.map((v,i)=>mix(v,dest[i],Math.min(1,dt*7.5)));
 eye=camera;vp=mul(perspective((portrait?59:50)*Math.PI/180,aspect,.12,145),view(camera,target));
 if(gl){gl.uniformMatrix4fv(loc.vp,false,vp);gl.uniform3fv(loc.eye,camera);gl.uniform3fv(loc.fogColor,fogColor);gl.uniform1f(loc.fogNear,fogNear);gl.uniform1f(loc.fogRange,fogRange);gl.uniform1f(loc.light,light);gl.uniform1f(loc.carMat,0);gl.uniform1f(loc.texReady,terrainReady?1:0);gl.uniform1f(loc.groundTile,l.theme.style==='forest'?2:l.theme.style==='salt'?3:1);if(terrainReady){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,terrainTex);gl.uniform1i(loc.terrainAtlas,0)}}
 for(const c of chunks)if(c.end>p.s-13&&c.start<p.s+(gl?105:65))draw(c.mesh);
 for(const o of dynamic){if(o.kind==='platform'){let q=o.q,m=(q.a+q.b)/2;if(Math.abs(m-p.s)<90)draw(o.mesh,T(l.C(m)+platformOff(q,p.time),l.base(m)+.08*Math.sin(p.time*1.15+q.phase),-m))}else{let q=o.o;if(Math.abs(q.s-p.s)<90)draw(o.mesh,T(l.C(q.s)+obstacleOff(q,p.time),l.base(q.s),-q.s))}}
 for(let i=0;i<l.tokens.length;i++){let q=l.tokens[i];if(!p.tokens[i]&&q.s>p.s-5&&q.s<p.s+82){let x=l.C(q.s)+q.off;draw(token,T(x,surface(l,q.s,x,p.time)+1.3+.12*Math.sin(time*2+i),-q.s,time*1.8+i))}}
 if(gl&&!p.air)draw(shadow,T(p.x,p.y+.045,-p.s,p.angle,0,[1.15,1,1.12]));
 let v=JAD.vehicles[p.vehicle],tint=v.paint.map((a,i)=>a*JAD.paints[paint].m[i]);const carTransform=T(p.x,p.y+.03,-p.s,p.angle,p.pitch,v.scale);const spriteAvailable=!gl&&['left','rear','right'].every(k=>sprites[p.vehicle+'-'+k]?.complete&&sprites[p.vehicle+'-'+k]?.naturalWidth);
 if(!spriteAvailable){if(gl)gl.uniform1f(loc.carMat,1);draw(cars[p.vehicle],carTransform,tint);if(gl)gl.uniform1f(loc.carMat,0)}
 if(!gl){flush(sky,horizon,p);if(spriteAvailable){groundShadow(p,portrait);spriteCar(p,v,paint,portrait)}}lastDraw=performance.now()
}
return {available:!!(gl||ctx),renderer:gl?'WebGL 3D':'Canvas compatibility',load,render,resetCamera:()=>{camera=null;lastFrameKey=''},metrics:()=>({draws,triangles:tris,renderer:gl?'WebGL 3D':'Canvas compatibility',lastDraw})};
})();
