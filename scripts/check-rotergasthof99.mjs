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
const q=scene.getObjectByName('Ulmer Straße · roter Gasthof mit Erker und Hof');assert.ok(q);
const f=q.userData.h99;assert.equal(f.holeCount,44);assert.equal(f.bay.length,5);assert.ok(f.ornamentFaces>1700);
assert.equal(q.getObjectsByProperty('name','Gasthofeingang · einzelne breite Stufe').length,4);
assert.equal(q.getObjectsByProperty('name','Erker · gefaltete dunkle Dachhaube').length,5);
assert.equal(q.children.filter(m=>m.name.startsWith('Hofgiebel · Reliefbuchstabe')).length,7);
const V=(x,y,z)=>new T.Vector3(x,y,z),down=(ms,x,z)=>new T.Raycaster(V(x,85,z),V(0,-1,0)).intersectObjects(ms,false)[0]?.point?.y;
for(const {name,p,n} of f.holes){
 const at=new T.Vector3(...p),out=V(n[0],0,n[1]),ray=new T.Raycaster(at.clone().addScaledVector(out,1),out.clone().negate(),0,1.52);
 assert.equal(ray.intersectObject(q.getObjectByName(name),false).length,0,name+' blocks the opening at '+p.join(','));
 assert.ok(ray.intersectObjects(q.children,false).some(x=>x.distance>1.015),name+' missing inset joinery');
}
for(const [x,z] of f.court)assert.ok(Number.isFinite(down([q.getObjectByName('Gasthof · befahrbarer Hof mit durchgehendem Pflaster')],x,z)),'missing courtyard at '+[x,z]);
for(const id of ['roterGasthof99View','gasthofErker99View','gasthofPortal99View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 const p=id==='gasthofErker99View'?V(28.6,17.6,-342.21):V(41.8,14.4,-362.77);
 const d=p.project(c);assert.ok(Math.abs(d.x)<.94&&Math.abs(d.y)<.94,id+' misses landmark '+d.toArray());
}
console.log(f.holeCount+' real openings, five bay facets, rail and canopy, 3 courtyard probes, relief lettering and 6 cameras');
