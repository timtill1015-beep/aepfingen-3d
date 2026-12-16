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
const q=scene.getObjectByName('Berblingerstraße · Solarhaus an der Kurve');assert.ok(q);
const f=q.userData.h94;assert.equal(f.refs.length,5);assert.equal(f.windows.length,2);
assert.equal(f.panels.length,5);assert.ok(f.tileCount>850);
assert.ok(f.curbCount>=35);
const V=(x,y,z)=>new T.Vector3(x,y,z),down=(ms,x,z)=>new T.Raycaster(V(x,85,z),V(0,-1,0)).intersectObjects(ms,false)[0]?.point?.y;
for(const {name,p,n} of f.refs){
 const at=new T.Vector3(...p),out=V(n[0],0,n[1]),ray=new T.Raycaster(at.clone().addScaledVector(out,1),out.clone().negate(),0,1.35);
 assert.equal(ray.intersectObject(q.getObjectByName(name),false).length,0,name+' blocks the opening');
 assert.ok(ray.intersectObjects(q.children,false).some(x=>x.distance>1.015),name+" opening lacks joinery");
}
for(const {p,n} of f.windows){
 const at=new T.Vector3(...p),out=new T.Vector3(...n),ray=new T.Raycaster(at.clone().addScaledVector(out,.90),out.clone().negate(),0,1.35);
 assert.equal(ray.intersectObject(q.getObjectByName('Solardach · durchgehende Ziegelfläche mit zwei Dachöffnungen'),false).length,0,'roof covers the skylight');
 assert.ok(ray.intersectObjects(q.getObjectsByProperty('name','Dachfenster · vertieftes Glas'),false)[0]?.distance>.95,'skylight not recessed');
}
for(const {p,n} of f.panels){
 const at=new T.Vector3(...p),out=new T.Vector3(...n),ray=new T.Raycaster(at.clone().addScaledVector(out,.90),out.clone().negate(),0,1.35);
 const panel=ray.intersectObjects(q.getObjectsByProperty('name','PV · einzelnes Solarmodul mit Aluminiumkante'),false)[0];
 assert.ok(panel?.distance>.69&&panel?.distance<.74,'panel incorrectly mounted');
}
for(const [x,z] of f.grade)assert.ok(Number.isFinite(down([(q.getObjectByName('Solarhaus · zusammenhängende Kieszufahrt')??scene.getObjectByName('Kieseinfahrt · durchgehender Anschluss bis an die Fahrbahn'))],x,z)),'missing gravel at '+x+' '+z);
for(const id of ['solarhaus94View','solardach94View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 for(const p of [V(-79.01,18.2,-391.45),V(-86.16,18.4,-393.45)]){
  const d=p.project(c);assert.ok(Math.abs(d.x)<.92&&Math.abs(d.y)<.92,id+' misses landmark '+d.toArray());
 }
}
console.log(f.tileCount+' individually shaped dark tiles, 5 elevated PV modules, 2 recessed skylights, 5 facade/gate openings, '+f.curbCount+' kerbs, 3 driveway probes and 4 camera checks');
