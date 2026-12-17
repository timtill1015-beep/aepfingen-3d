import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const read=name=>fs.readFile(new URL(name,root),'utf8');
const lib=await import(new URL('vendor/three.module.js',root));
const noop=()=>{};
const ctx=new Proxy({}, {get:(x,k)=>x[k]||noop});
const element=()=>{const attrs=new Map();return {width:200,height:200,style:{},classList:{add:noop,remove:noop,toggle:noop},firstElementChild:{style:{}},addEventListener:noop,setAttribute:(k,v)=>attrs.set(k,v),getAttribute:k=>attrs.get(k)??null,append:noop,appendChild:noop,getContext:()=>ctx};};
const html=await read('index.html');
const els=new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(([,id])=>[id,element()]));
let lastRender;
let frame,rendererOpts;
globalThis.fakeThree={...lib,
 WebGLRenderer:class {
  constructor(opts){rendererOpts=opts} shadowMap={};capabilities={getMaxAnisotropy:()=>1};domElement=element();
  setPixelRatio(){}setSize(){}setAnimationLoop(fn){frame=fn}render(scene,camera){lastRender={scene,camera}}
 },
 TextureLoader:class {load(uri,cb){const tex=new lib.Texture();tex.userData.uri=uri;if(cb&&/orthophoto|lgl-dop20/.test(uri))queueMicrotask(()=>cb(tex));return tex}}
};
globalThis.orbitStub=class {constructor(){this.target=new lib.Vector3()}update(){}getAzimuthalAngle(){return 0}};
globalThis.document={body:element(),getElementById:id=>els.get(id),createElement:element};
globalThis.window=globalThis;
Object.assign(globalThis,{innerWidth:1280,innerHeight:850,devicePixelRatio:1,matchMedia:()=>({matches:false}),addEventListener:noop});
const data=JSON.parse(await read('data/village.json'));
globalThis.fetch=async()=>({ok:true,json:async()=>data});
const js=(await read('viewer.js'))
 .replace("import * as T from 'three';","const T=globalThis.fakeThree;")
 .replace("import {OrbitControls} from 'three/addons/controls/OrbitControls.js';","const OrbitControls=globalThis.orbitStub;");
await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
assert.equal(typeof frame,'function',els.get('status')?.textContent);
frame(performance.now());
const {scene}=lastRender,T=lib;scene.updateMatrixWorld(true);
const channel=scene.getObjectByName('Dürnach · Waldsaum mit Wasserkante'),{at172,h,length,half172,stations,waveY172,rush,line173,nodes173,project172,refinedCells,boxCells,top,ditch174,guard174,station175,old192,nodes192,legacy193}=channel.userData.duernach172;
const water=channel.getObjectByName('Dürnach Waldsaum · bewegte Wasseroberfläche'),
 terrain=scene.getObjectByName('Gelände · nahtlose Kacheln');
assert.equal(typeof els.get('schiessberg172View').onclick,'function');
assert.ok(length>866&&length<888);
assert.ok(refinedCells>70&&refinedCells<boxCells*.47);
assert.ok(ditch174&&ditch174.w===.375);
assert.ok(Math.abs(at172(length)[1]-top-1.05)<.01);
assert.ok(water.material.vertexShader.includes('#include <logdepthbuf_vertex>'));
assert.ok(water.material.fragmentShader.includes('#include <logdepthbuf_fragment>'));
assert.ok(stations.length>340);
assert.ok(line173.length>80&&nodes173.length===14);
assert.equal(typeof els.get('schiessberg173View').onclick,'function');
assert.ok(rush.length>410);
assert.ok(terrain.children.some(m=>m.userData.grid==='Dürnach-Waldsaum'));
const ray=new lib.Raycaster(),down=new lib.Vector3(0,-1,0);
function sample(o,x,z,recursive=false){ray.set(new lib.Vector3(x,39,z),down);ray.far=45;return ray.intersectObject(o,recursive);}
let n=0;
for(let s=12.34;s<length-12;s+=1.46){
 const ref=waveY172(s);assert.ok(waveY172(s+.62)<ref);
 for(const d of [-.51,-.24,.037,.31,.52]){
  const [x,z]=at172(s,d),hits=sample(water,x,z),bottom=sample(terrain,x,z,true);
  assert.equal(hits.length,1,`water missing at ${s} ${d}`);
  assert.equal(bottom.length,1,`terrain overlapping/missing at ${s} ${d}`);
  assert.ok(Math.abs(hits[0].point.y-ref)<.005);
  assert.ok(hits[0].point.y-bottom[0].point.y>.10,`channel obstructed at ${s} ${d}`);
  assert.ok(Math.abs(bottom[0].point.y-h(x,z))<.002);
  n++;
 }
 for(const d of [-2.30,-1.62,1.63,2.31]){
  const [x,z]=at172(s,d);
  const [along,across]=ditch174.project(x,z);
  if(along>=ditch174.ends[1].l-1.6&&along<=ditch174.ends[1].r+1.6&&Math.abs(across)<1.86)continue;
  assert.equal(sample(water,x,z).length,0);
  assert.ok(h(x,z)>ref+.08,`bank underwater at ${s} ${d}`);
 }
}
for(const s of [-.18,.18,length-.18,length+.18]){
 const [x,z]=at172(s,.061),hits=sample(channel.parent,x,z,true).filter(o=>o.object===water||!o.object.name);
 assert.equal(hits.length,1,`joined water seam at ${s}`);
}
for(const s of [13,40,67,103]){
 const [x,z]=at172(s,half172(s)+.8);
 assert.equal(sample(water,x,z).length,0);
}
// The two roughly 70° mapped bends are visibly modeled, not a straight extension.
const [xA,zA]=at172(station175+187),[xB,zB]=at172(station175+201),[xC,zC]=at172(station175+221);
const L1=Math.hypot(xB-xA,zB-zA),L2=Math.hypot(xC-xB,zC-zB);
assert.ok(((xB-xA)*(xC-xB)+(zB-zA)*(zC-zB))/(L1*L2)<.84);
const crowns=scene.getObjectByName('Dürnach · Uferkronen im Bogen').userData.trees102;
assert.equal(crowns.length,20);
for(const t of crowns){
 const [p,d]=project172(t.x,t.z),[m,k]=project172(...t.stem);
 if(p>0&&p<length&&Math.abs(d)<1.81)assert.ok(Math.abs(k)>=1.77,`stem blocks the modeled channel (${t.id},${m})`);
}
let sideSamples=0;
for(let t=.075;t<.925;t+=.011){
 const {p:[x,z],y}=ditch174.point(t);
 const hits=sample(water,x,z),bottom=sample(terrain,x,z,true);
 assert.equal(hits.length,1,`parallel ditch missing or duplicated at ${t}`);
 assert.equal(bottom.length,1,`parallel ditch terrain duplicated at ${t}`);
 assert.ok(Math.abs(hits[0].point.y-y)<.006);
 assert.ok(hits[0].point.y-bottom[0].point.y>.035,`parallel ditch blocked at ${t}`);
 sideSamples++;
}
for(const s of [.26,.64,.97]){
 const [x,z]=at172(length+s,.013);assert.ok(z>=top-.03);
 assert.equal(sample(water,x,z).length,1,`water missing before north boundary ${s}`);
}
const pos=water.geometry.getAttribute('position');
assert.ok(Math.min(...Array.from({length:pos.count},(_,i)=>pos.getZ(i)))>=top-.00015);
assert.ok(Math.min(...Array.from({length:pos.count},(_,i)=>pos.getZ(i)))<top+.00016);
const [lo,la]=data.origin,[pLo,pLa]=data.roads[315].points[2],cx=(pLo-lo)*111195*Math.cos(la*Math.PI/180),cz=(la-pLa)*111195;assert.equal(guard174(cx,cz),0);
assert.equal(typeof els.get('schiessberg175View').onclick,'function');
assert.ok(station175-old192>126&&station175-old192<131);
assert.ok(Math.abs(waveY172(station175)-4.59)<1e-10);
const eastTrack=data.roads[155].points.slice(3,6).map(([pLo,pLa])=>[(pLo-lo)*111195*Math.cos(la*Math.PI/180),(la-pLa)*111195]);
for(let i=1;i<eastTrack.length;i++)for(let j=0;j<=12;j++){
 const t=j/12,p=eastTrack[i-1].map((v,k)=>(1-t)*v+t*eastTrack[i][k]);
 assert.equal(guard174(...p),0);
 assert.equal(sample(water,...p).length,0);
}
const oldClock=water.material.uniforms.clock172.value;
frame((oldClock+0.93)*1000);
assert.ok(Math.abs(water.material.uniforms.clock172.value-oldClock-.93)<1e-8);
assert.equal(channel.parent.visible,true);
els.get('water').onclick();assert.equal(channel.parent.visible,false);
els.get('water').onclick();assert.equal(channel.parent.visible,true);
console.log(`${n} open-water/bed samples, ${sideSamples} ditch samples, both ribbon seams, banks, animation and water toggle; ${length.toFixed(1)} m`);
assert.equal(typeof els.get('ufergabel192View').onclick,'function');
assert.equal(nodes192.length,7);
assert.ok(old192-legacy193>190&&old192-legacy193<205);
const fork=scene.getObjectByName('Dürnach · Laubbäume an der Feldgabel');
for(const {stem:[x,z]} of fork.userData.hang177.placed)
 assert.equal(sample(water,x,z).length,0);
const centerAtFork=project172(781.249,-292.599);
assert.ok(centerAtFork[0]-legacy193>18&&centerAtFork[0]-legacy193<27);
assert.ok(Math.abs(centerAtFork[1])>8.5);
for(const id of [155,158,159]){
 const P=data.roads[id].points.map(([x,z])=>[(x-lo)*111195*Math.cos(la*Math.PI/180),(la-z)*111195]);
 for(let i=1;i<P.length;i++)for(let j=0;j<=10;j++){
  const t=j/10,p=P[i-1].map((v,k)=>(1-t)*v+t*P[i][k]);
  const [s]=project172(...p);if(s<0||s>old192)continue;
  assert.equal(guard174(...p),0);
  assert.equal(sample(water,...p).length,0);
 }
}
console.log(`${(old192-legacy193).toFixed(1)} m new bed; upstream water joins original bank tracks without flooding them.`);
