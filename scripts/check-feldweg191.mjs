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
const side=scene.getObjectByName('Baltringer · westlicher Feldweg und Queranschluss');
const [track,,north,south]=side.children;
const B=g.userData.hang178.feld191;
const surfaces=[track,north,south,asphalt,regular];
assert.equal(typeof els.get('feldweg191View').onclick,'function');
assert.equal(B.arms.size,3);
assert.deepEqual(world(159)[0],world(155).at(-1));
assert.deepEqual(world(159)[0],world(158)[0]);
const hit=(x,z)=>surfaces.flatMap(o=>query(o,x,z));
function single(x,z){
 const p=hit(x,z);
 assert.equal(p.length,1,`surface count at ${x},${z}`);
 assert.ok(Math.abs(p[0].point.y-h(x,z)-lift)<.002);
 return p[0].object;
}
let route=0,banks=0,seams=0,clear=0,total=0;
for(const [i,[a,b]] of B.A.slice(1).map((b,j)=>[B.A[j],b]).entries()){
 const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);total+=L;
 for(let d=(i===0?5.7:.17);d<L-(i===3?4.7:.22);d+=.42){
  const [x,z]=mix(a,b,d/L);
  for(const off of [-.99,-.48,.027,.51,1.04]){
   assert.ok(single(x-dz*off/L,z+dx*off/L)===track);
   route++;
  }
  if(i===1&&d>4.5&&d<L-4.5){
   for(const off of [-2.35,2.4]){
    assert.equal(hit(x-dz*off/L,z+dx*off/L).length,0);
    clear++;
   }
  }
 }
}
for(const [id,beg,end,m] of [[155,-323.65,-298.15,north],[158,-287.17,-267.29,south]]){
 for(let z=beg;z<end;z+=.291){
  const q=atZ(world(id),z);assert.ok(q);
  for(const off of [-.89,.038,.87]){assert.ok(single(q.C[0]+q.nx*off,z+q.nz*off)===m);banks++;}
 }
}
for(const [id,{u,rib}] of B.arms){
 for(const f of [.15,.34,.57,.79,.87]){
  const q=mix(...rib,f);
  for(const d of [-.024,.024]){
   single(...q.map((x,j)=>x+d*u[j]));seams++;
  }
 }
}
assert.ok(single(...B.C)===track);
for(const x of [770.3,771.2,772.25,773.32,774.4,775.25]){
 assert.equal(hit(x,B.C[1]).length,0,`no westward link at ${x}`);clear++;
}
for(const [id,z] of [[155,-324],[158,-267]])for(const d of [-.024,.024]){
 single(...atZ(world(id),z+d).C);seams++;
}
const trees=scene.getObjectByName('Dürnach · Laubbäume an der Feldgabel').userData.hang177.placed;
assert.ok(trees.length>=5);
const stream=data.waterways[0].points.map(p);
for(const {stem:[x,z]} of trees){
 let best=Infinity;
 for(let i=1;i<stream.length;i++){
  const [a,b]=stream[i-1],[c,d]=stream[i],u=c-a,v=d-b,L=u*u+v*v;
  if(L<1.e-10)continue;
  const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/L));
  best=Math.min(best,Math.hypot(x-a-u*t,z-b-v*t));
 }
 assert.ok(best>=1.35);assert.equal(hit(x,z).length,0);
}
assert.ok(total>204&&total<214&&route>2200&&banks>430&&seams===34);
console.log(`${total.toFixed(1)} m field track, ${route} wheel-track probes, ${banks} bank-path probes, ${seams} exact joins, ${clear} meadow/crop/bank checks, ${trees.length} measured crowns. No deck crossing the Dürnach.`);
const gs=scene.getObjectByName('Dürnach · niedrige Gräser am Feldweg').userData.feldrain191.plants;
assert.ok(gs.length>500);
for(let i=0;i<gs.length;i+=9){
 const [x,z,y]=gs[i];assert.equal(y,h(x,z));assert.equal(hit(x,z).length,0);
}
console.log(`${gs.length} rooted clumps off the tire tracks.`);
