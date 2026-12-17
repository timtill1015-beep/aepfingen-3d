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
const hof=scene.getObjectByName('Sonnenrain · Hofzufahrt und Solardach');
assert.ok(hof);
const {court,courtMesh,restored,roofMasks,roofSurfaces,panels}=hof.userData.hof188;
assert.equal(restored.size,4);
assert.equal(roofSurfaces.length,10);
assert.equal(panels.length,24);
assert.equal(typeof els.get('sonnenhof188View').onclick,'function');
const sun=g.getObjectByName('Sonnenrain · asphaltierte Hangstraße');
const inside=([x,z],P)=>P.reduce((v,a,i)=>{
 const b=P[(i+1)%P.length];
 return (a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]?!v:v;
},false);
let yard=0,road=0,masked=0,zero=0,maxErr=0;
for(let x=1022.93;x<1051.5;x+=.31)for(let z=-409.52;z<-371.74;z+=.333){
 const hit=query(courtMesh,x,z),r=query(sun,x,z);
 const assumed=inside([x,z],court),roof=roofMasks.some(poly=>inside([x,z],poly));
 if(!assumed||roof||r.length){
  assert.equal(hit.length,0,`clipped area ${x},${z}`);
  if(assumed&&(roof||r.length))masked++;
  continue;
 }
 const diff=Math.abs(hit[0]?.point.y-h(x,z)-lift);
 assert.equal(hit.length,1,`court gap ${x},${z}`);
 maxErr=Math.max(maxErr,diff);
 assert.ok(diff<.002);
 yard++;
}
for(const x of [1030.6,1031.6,1032.6,1033.6,1034.6,1035.6,1036.6])
 for(let z=-405.16;z<-392.9;z+=.147){
  const r=query(sun,x,z),y=query(courtMesh,x,z);
  assert.equal(r.length+y.length,1,`driveway seam ${x},${z}`);
  if(r.length)road++;else zero++;
 }
assert.ok(yard>3100&&masked>400&&road>70&&zero>320,[yard,masked,road,zero].join());
const pv=roofSurfaces.find(x=>x.id.endsWith('c2ny6')&&x.j===11);
for(const {center:[x,y,z]} of panels){
 const hit=query(pv.m,x,z);
 assert.equal(hit.length,1,`module off west roof ${x} ${z}`);
 assert.ok(y-hit[0].point.y>.04&&y-hit[0].point.y<.15,`module gap ${y-hit[0].point.y}`);
}
assert.ok(!query(courtMesh,1049.5,-367).length);
console.log(`${yard} court probes, ${masked} roof/road exclusions, ${road+zero} driveway seam probes, 10 original roof planes, 24 modeled modules on the measured west roof, maximum height error ${(maxErr*1000).toFixed(3)} mm.`);
assert.equal(hof.getObjectByName('Sonnenrain · LoD2 c2ny4').getObjectByName('LoD2 · Wandfläche 3'),undefined);
const hedge=hof.getObjectByName('Sonnenrain · schmale Hofhecke');
assert.ok(hedge&&hedge.count>60);
for(const {x,y,z} of hof.userData.hof188.hedges){
 assert.equal(y,h(x,z));
 assert.equal(query(courtMesh,x,z).length,0);
 assert.equal(query(sun,x,z).length,0);
}
assert.equal(scene.getObjectByName('Sonnenrain · drei verzweigte Hofbäume').userData.hang177.placed.length,3);
