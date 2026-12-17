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
const [west159,link231]=side.children;
const junction=scene.getObjectByName('Baltringer Straße · Einmündung Sonnenrain');
const line=world(95),walk=world(228),baltringer=world(102),last=[...baltringer,...line.slice(1)];
assert.deepEqual(line[0],baltringer.at(-1));
assert.equal(typeof els.get('baltringer190View').onclick,'function');
let samples=0,clear=0,westHits=0,eastHits=0,joints=0;
const surfaces=[asphalt,path,west159,link231,...junction.children.slice(0,2),regular];
const hits=(x,z)=>surfaces.flatMap(o=>query(o,x,z));
function single(x,z){
 const p=hits(x,z);
 assert.equal(p.length,1,`surface count at ${x},${z}`);
 assert.ok(Math.abs(p[0].point.y-h(x,z)-lift)<.002);
 return p[0].object;
}
for(const [A,beg,end,m,wide] of [[last,-515.9,-323.75,asphalt,2.38],[walk,-515.9,-371.44,path,.47]]){
 for(let z=beg;z<end;z+=.347){
  const q=atZ(A,z);
  for(const d of [-wide,-.51*wide,.043,.53*wide,wide]){
   const X=q.C[0]+q.nx*d,Z=q.C[1]+q.nz*d;
   assert.ok(single(X,Z)===m,`misassigned strip at ${z},${d}`);
   samples++;
  }
 }
}
for(let z=-514.624;z<-371.2;z+=.931){
 if(z>-497.4&&z<-488.9)continue;
 const a=atZ(last,z).C,b=atZ(walk,z).C;
 for(const t of [.66,.735,.81]){
  const X=mix(a,b,t);
  assert.equal(hits(...X).length,0,`grass separator at ${X}`);
  clear++;
 }
}
for(const [A,Z] of [[last,-323],[last,line[0][1]],[last,-516],[walk,-516],[walk,-371]]){
 for(const d of [-.04,.04]){
  const q=atZ(A,Z+d);
  for(const off of [-.37,.011,.41]){single(q.C[0]+q.nx*off,q.C[1]+q.nz*off);joints++;}
 }
}
for(const [a,b,n,which] of [[...world(159).slice(-2),159,west159],[...world(231),231,link231]]){
 for(let t=.006;t<.999;t+=.0087){
  const q=mix(a,b,t),hit=single(...q);
  if(hit===which){if(n===159)westHits++;else eastHits++;}
 }
}
assert.ok(samples>4700&&clear>400&&joints===30&&westHits>80&&eastHits>37,[samples,clear,joints,westHits,eastHits]);
const trees190=scene.getObjectByName('Baltringer · drei verzweigte Bäume am Straßensaum');
assert.equal(trees190.userData.hang177.placed.length,3);
for(const {stem:[x,z]} of trees190.userData.hang177.placed)assert.equal(hits(x,z).length,0);
console.log(`${samples} unique pavement probes, ${joints} across joins, ${clear} grass gap checks, ${westHits}/${eastHits} clipped connector probes; 3 mapped tree stems outside road meshes.`);
const grass190=scene.getObjectByName('Baltringer · Gras zwischen Straße und Weg');
const plants=grass190.userData.streifen190.plants;
assert.ok(plants.length>700);
for(let i=0;i<plants.length;i+=9){
 const [x,z,y]=plants[i];
 assert.equal(y,h(x,z));
 assert.equal(hits(x,z).length,0);
}
console.log(`${plants.length} rooted grass clumps, disconnected from traffic surfaces.`);
