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
const bridge193=scene.getObjectByName('Dürnach · schmale Fußgängerquerung am Uferweg');
const R=bridge193.userData.steg193,{A,B,L,S,E,at,arms,walk,deck,point}=R;
const ufer=scene.getObjectByName('Baltringer · westlicher Feldweg und Queranschluss').children[3];
const models=[ufer,deck,...walk,...arms.values(),regular];
for(const m of models)m.geometry.computeBoundingBox();
assert.deepEqual(A,world(110).at(-1));
assert.deepEqual(B,world(158).at(-1));
assert.deepEqual(B,world(112)[0]);
assert.equal(typeof els.get('steg193View').onclick,'function');
assert.ok(E-S>4.8&&E-S<5.2);
let probes=0,threshold=0,span=0,bed=0;
function select(x,z){
 const p=models.flatMap(o=>query(o,x,z));
 assert.equal(p.length,1,`surface count at ${x},${z}`);
 return p[0];
}
for(let s=.053;s<L-2.50;s+=.089)for(const f of [-.74,-.39,.011,.43,.75]){
 const q=at(s,R.w(s)*f),hit=select(...q);
 assert.ok(Math.abs(hit.point.y-point(s,R.w(s)*f)[1])<.045);
 if(s>S+.004&&s<E-.004){
  assert.ok(hit.object===deck);
  const x=hit.point.y-h(...q);
  assert.ok(x>.19);
  bed=Math.max(bed,x);
  span++;
 }else assert.ok(walk.includes(hit.object));
 probes++;
}
for(const s of [-.043,.043,S-.043,S+.043,E-.043,E+.043,L-2.486,L-2.434]){
 for(const off of [-.24,.036,.26]){select(...at(s,off));threshold++;}
}
const q=world(158);
for(let z=-264.3;z<-124;z+=.433){
 const c=atZ(q,z);if(!c)continue;
 for(const d of [-.94,.035,.97]){
  const X=[c.C[0]+c.nx*d,c.C[1]+c.nz*d],m=select(...X);
  assert.ok(m.object===ufer, `bank path at ${z},${d}`);
  assert.ok(Math.abs(m.point.y-h(...X)-lift)<.002);
  probes++;
 }
}
for(const [id,{u,rib}] of R.east){
 for(const f of [.15,.34,.62,.86])for(const d of [-.038,.038]){
  const q=mix(...rib,f).map((v,k)=>v+u[k]*d);
  const actual=select(...q);
  assert.ok(Math.abs(actual.point.y-h(...q)-lift)<.046);
  threshold++;
 }
}
const treeSet=scene.getObjectByName('Dürnach · Baumreihe am Steg und Uferweg').userData.hang177.placed;
assert.ok(treeSet.length>=12);
for(const {stem:[x,z]} of treeSet){
 assert.equal(models.flatMap(o=>query(o,x,z)).length,0);
}
assert.ok(probes>1200&&span>260&&threshold===48&&bed>.52);
console.log(`${probes} path/deck observations, ${span} above the channel, ${threshold} join checks; ${treeSet.length} rooted trees away from the routes. Span/cross section estimated, no rail inferred.`);
const creek193=scene.getObjectByName('Dürnach Waldsaum · bewegte Wasseroberfläche');
let wet193=0;
for(let s=S+.051;s<E-.05;s+=.13){
 const xy=at(s,.031),wh=query(creek193,...xy);
 assert.ok(wh.length<=1);
 if(wh.length){
  const upper=query(deck,...xy);
  assert.equal(upper.length,1);
  assert.ok(upper[0].point.y-wh[0].point.y>.26);
  wet193++;
 }
}
assert.ok(wet193>=12&&wet193<=20);
console.log(`${wet193} wet-channel samples underneath the deck; deck clear of moving water.`);
