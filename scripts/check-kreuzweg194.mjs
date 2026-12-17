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
assert.equal(typeof els.get('schiessberg178View').onclick,'function');
const g=scene.getObjectByName('Dürnach · Osthangstraße und Parallelweg');
const [asphalt,path,link,west,east,spur181,field183]=g.children;
const {regions178,lo178,hi178,h,lift,west179,east179,top181,loop182,cap183,path183}=g.userData.hang178;
assert.equal(g.children.length,8);
assert.ok(asphalt.name.includes('Fahrbahn')&&path.name.includes('Parallelweg')&&link.name.includes('Verbindungsweg'));
assert.ok(regions178.get(230).length>0);
const regular=scene.getObjectByName('Straßen · an Geländedreiecke angepasst');
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),[lo,la]=data.origin;
const p=([x,z])=>[(x-lo)*111195*Math.cos(la*Math.PI/180),(la-z)*111195];
const world=id=>data.roads[id].points.map(p);
const mix=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];
function query(mesh,x,z,recursive=false){
 ray.set(new T.Vector3(x,65,z),down);ray.far=80;return ray.intersectObject(mesh,recursive);
}
function atZ(line,z0){
 for(let i=1;i<line.length;i++){
  const a=line[i-1],b=line[i];
  if(z0<=Math.max(a[1],b[1])&&z0>=Math.min(a[1],b[1])){
   const tt=(z0-a[1])/(b[1]-a[1]),l=Math.hypot(a[0]-b[0],a[1]-b[1]);
   return {C:mix(a,b,tt),nx:(a[1]-b[1])/l,nz:(b[0]-a[0])/l};
  }
 }
}
const trail=scene.getObjectByName('Dürnach · Wiesenpfad zum Kreuzweg');
const F=trail.userData.kreuz194;
const old=scene.getObjectByName('Dürnach · schmale Fußgängerquerung am Uferweg').userData.steg193;
const meshes=[F.foot,F.fan,...F.branch.values(),old.arms.get(110),regular];
for(const m of meshes)m.geometry.computeBoundingBox();
assert.deepEqual(F.C,world(110)[0]);
assert.deepEqual(F.C,world(161).at(-1));
assert.deepEqual(F.C,world(163)[0]);
assert.deepEqual(F.C,world(166)[11]);
assert.equal(F.arms.size,5);
assert.equal(typeof els.get('kreuzweg194View').onclick,'function');
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
for(let i=0;i<F.P.length;i++)for(let j=i+2;j<F.P.length;j++){
 if(i===0&&j===F.P.length-1)continue;
 const a=F.P[i],b=F.P[(i+1)%F.P.length],c=F.P[j],d=F.P[(j+1)%F.P.length];
 assert.ok(!(cross(a,b,c)*cross(a,b,d)<-1e-8&&cross(c,d,a)*cross(c,d,b)<-1e-8),`junction outline crosses ${i}:${j}`);
}
const hits=(x,z)=>meshes.flatMap(o=>query(o,x,z));
function single(x,z){
 const p=hits(x,z);
 assert.equal(p.length,1,`surface count at ${x},${z}`);
 assert.ok(Math.abs(p[0].point.y-h(x,z)-lift)<.002);
 return p[0].object;
}
let samples=0,joints=0,clear=0,total=0;
const W=world(110);
for(let i=1;i<W.length;i++){
 const a=W[i-1],b=W[i],L=Math.hypot(a[0]-b[0],a[1]-b[1]);
 total+=L;
 for(let s=i===1?4.8:.22;s<L-.23;s+=.283){
  const [x,z]=mix(a,b,s/L),u=(b[0]-a[0])/L,v=(b[1]-a[1])/L;
  for(const d of [-.40,.036,.41]){
   const X=x-d*v,Z=z+d*u;
   const m=single(X,Z);
   if(x<775.6)assert.ok(m===F.foot);
   if(x>776.4)assert.ok(m===old.arms.get(110));
   samples++;
  }
  if(i===3&&s>.9&&s<L-.9){
   for(const d of [-1.46,1.51])assert.equal(hits(x-d*v,z+d*u).length,0);
   clear++;
  }
 }
}
for(const {rib,u} of F.arms.values()){
 for(const f of [.12,.35,.64,.87]){
  const X=mix(...rib,f);
  for(const d of [-.027,.027]){single(...X.map((v,k)=>v+u[k]*d));joints++;}
 }
}
assert.ok(single(...F.C)===F.fan);
const [a,b]=W.slice(3,5);
for(const x of [775.96,776.04]){
 const z=mix(a,b,(x-a[0])/(b[0]-a[0]))[1];single(x,z+.061);joints++;
}
for(const [x,z,y] of F.plants.filter((_,i)=>!(i%5))){
 assert.equal(y,h(x,z));assert.equal(hits(x,z).length,0);
}
const trees194=scene.getObjectByName('Kreuzweg · Laubkronen am Hang').userData.hang177.placed;
assert.ok(trees194.length>=6);
for(const {stem:[x,z]} of trees194)assert.equal(hits(x,z).length,0);
assert.ok(samples>900&&joints===42&&clear>90&&F.plants.length>300);
console.log(`${total.toFixed(1)} m path, ${samples} unique pavement probes and ${joints} joined ribs; ${F.plants.length} grass clumps, ${trees194.length} nDOM crowns, open meadow shoulders.`);
