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
let frame;
globalThis.fakeThree={...lib,
 WebGLRenderer:class {
  shadowMap={};capabilities={getMaxAnisotropy:()=>1};domElement=element();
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
const view=els.get('street26View');
frame(performance.now());
const scene=lastRender.scene, T=lib;
scene.updateMatrixWorld(true);
const q=scene.getObjectByName('Berblingerstraße Ost · Staketenzaun und Straßenentwässerung');assert.ok(q);
const f=q.userData.h97;assert.equal(f.holes.length,3);assert.ok(f.roofTiles>800);assert.ok(f.stakes>210);
assert.equal(q.getObjectsByProperty('name','Gully · einzelner tragender Roststab').length,8);
assert.equal(q.getObjectsByProperty('name','Bungalow · einzeln geformte dunkle Dachziegel').length,1);
const V=(x,y,z)=>new T.Vector3(x,y,z),down=(ms,x,z)=>new T.Raycaster(V(x,85,z),V(0,-1,0)).intersectObjects(ms,false)[0]?.point?.y;
const road=scene.getObjectByName('Berblingerstraße · anschließende Fahrbahnen'),walk=q.getObjectByName('Berblingerstraße Ost · Gehweg Süd am gemeinsamen Rand');assert.ok(road&&walk);
for(const [x,z] of f.tests)for(const d of [.03,.12,.205]){
 const a=down([road],x,z-d),b=down([walk],x,z+d);assert.ok(Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<.107,[x,z,a,b].join(' / '));
}
const [dx,dz]=f.drain,gy=f.drainCenter[1],basin=q.getObjectByName('Gully · dunkler Boden unter den offenen Schlitzen');
assert.equal(down([road],dx,dz),undefined,'road surface was not cut around the grate');
assert.ok(Math.abs((gy-down([basin],dx,dz))-.031)<.003,'open grate above distinct depth');
assert.ok(Number.isFinite(down([road],...f.shaft)),'round cover is off the road');
for(const {name,p,n} of f.holes){
 const at=new T.Vector3(...p),out=V(n[0],0,n[1]),ray=new T.Raycaster(at.clone().addScaledVector(out,1),out.clone().negate(),0,1.35);
 assert.equal(ray.intersectObject(q.getObjectByName(name),false).length,0,name+' blocks the opening');
 assert.ok(ray.intersectObjects(q.children,false).some(x=>x.distance>1.015),name+' missing inset joinery');
}
for(const id of ['staketenzaun97View','strasseneinlauf97View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 const p=id==='strasseneinlauf97View'?V(dx,gy,dz):V(-25.8,f.eave,-361.7);
 const d=p.project(c);assert.ok(Math.abs(d.x)<.94&&Math.abs(d.y)<.94,id+' misses landmark '+d.toArray());
}
console.log(f.roofTiles+' individual hip-roof tiles, '+f.stakes+' stakes, 3 facade apertures, 8 open grate bars, '+f.tests.length*3+' road/walk probes and 4 cameras');
