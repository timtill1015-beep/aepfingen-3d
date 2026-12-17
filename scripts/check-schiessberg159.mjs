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
const g=scene.getObjectByName('Am Schießberg · Winkelgiebel und zweite Hofzufahrt');
const {surfaces159,built159,shrubs159,endFork159,paths159}=g.userData.hof159;
assert.deepEqual(built159.map(d=>[d.key,d.W.length,d.R.length]),[['uP',10,2],['uQ',4,1],['uG',12,4],['uH',5,1]]);
assert.equal(surfaces159.length,6);assert.equal(shrubs159.length,10);
assert.equal(typeof els.get('schiessberg159View').onclick,'function');
assert.equal(endFork159.arcs.length,3);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
const sample=(o,x,z)=>{ray.set(new T.Vector3(x,39,z),down);ray.far=45;return ray.intersectObject(o,false);};
const covers=surfaces159.map(d=>g.getObjectByName(d.n)),old=g.userData.hof158.surfaces158.map(d=>g.getObjectByName(d.n));
const street=scene.getObjectByName('Am Schießberg · Fahrbahn bis zum Hof'),
walk=scene.getObjectByName('Schießberg · schmaler Weg am Ortsrand'),spur=scene.getObjectByName('Schießberg · eigenständige südliche Zufahrt');
assert(street&&walk&&spur);old.push(street,walk,spur);
const mix=(p,q,t)=>p.map((x,i)=>x+(q[i]-x)*t);
for(const [arm,surface,width] of [[endFork159.main,street,5],[endFork159.walk,walk,1.25],[endFork159.spur,spur,3]]){
 assert(Math.abs(Math.hypot(...arm.rib[0].map((x,i)=>x-arm.rib[1][i]))-width)<1e-8);
 for(const t of [.1,.24,.5,.75,.9]){
  const p=mix(...arm.rib,t);
  for(const d of [-.21,-.055,.055,.21]){
   const q=p.map((x,i)=>x+arm.u[i]*d),v=d<0?street:surface;
   assert.equal(sample(v,...q).length,1,'missing or duplicate road surface '+q);
   for(const other of [street,walk,spur])if(other!==v)assert.equal(sample(other,...q).length,0,'strip overlap '+q);
  }
 }
}
let count=0;
for(const o of covers){
 const p=o.geometry.getAttribute('position');
 for(let i=0;i<p.count;i+=3){
  const area=(p.getX(i+1)-p.getX(i))*(p.getZ(i+2)-p.getZ(i))-(p.getZ(i+1)-p.getZ(i))*(p.getX(i+2)-p.getX(i));
  if(Math.abs(area)<.014)continue;
  const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3;
  assert(sample(o,x,z).length);
  for(const other of [...covers,...old])if(other!==o)assert(!sample(other,x,z).length,other.name+' vs '+o.name+' '+x+','+z);
  count++;
 }
}
assert(count>190);
console.log('PASS:',count,'surface probes, 60 split seam probes, 31 walls and eight roofs.');
