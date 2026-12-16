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
const q=scene.getObjectByName('Ulmer Straße · Fachwerkgiebel mit Gasthofschrift');assert.ok(q);
const f=q.userData.h98;
assert.equal(f.sign,'GASTHOF');assert.ok(f.timber>=40);assert.ok(f.leaf>=5200);
assert.equal(q.getObjectsByProperty('name','Nebentor · einzelne vergraute Holzbohle').length,17);
assert.equal(q.getObjectsByProperty('name','Solarfeld · einzelnes gerahmtes Modul').length,f.pv);
assert.equal(q.children.filter(m=>m.name.startsWith('Gasthofschrift · Reliefbuchstabe')).length,7);
assert.ok(q.getObjectByName('Ulmer Straße · schmaler Gehweg vor der Giebelwand').geometry.attributes.position.count>30);
const V=(x,y,z)=>new T.Vector3(x,y,z),{p,n}=f.gate;
const at=new T.Vector3(...p),out=V(n[0],0,n[1]),ray=new T.Raycaster(at.clone().addScaledVector(out,1),out.clone().negate(),0,1.35);
assert.equal(ray.intersectObject(q.getObjectByName('Nebentor · Putzwand mit echter Öffnung'),false).length,0,'old wall still occludes the gate');
assert.ok(ray.intersectObjects(q.getObjectsByProperty('name','Nebentor · einzelne vergraute Holzbohle'),false).some(x=>x.distance>1.015),'gate is not recessed');
const roads=['Berblingerstraße · anschließende Fahrbahnen','Ulmer Straße · durchgehende Fahrbahn am Fachwerkgiebel'].map(n=>scene.getObjectByName(n));assert.ok(roads.every(Boolean));
let junctionHits=0;
for(let x=-3.05;x<-.50;x+=.31)for(let z=-330.51;z<-326.85;z+=.29){
 const y=new T.Raycaster(V(x,90,z),V(0,-1,0)).intersectObjects(roads,false);
 assert.ok(new Set(y.map(h=>h.object)).size<=1,'two overlapping asphalt surfaces near the junction');
 if(y.length)junctionHits++;
}
assert.ok(junctionHits>36);
for(const id of ['fachwerkgiebel98View','gasthofschrift98View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 for(const p of [V(8.96,22.26,-330.13),V(8.2,17.4,-329.4)]){
  const d=p.project(c);assert.ok(Math.abs(d.x)<.94&&Math.abs(d.y)<.94,id+' misses landmark '+d.toArray());
 }
}
console.log(f.timber+' visible timbers, '+f.leaf+' ivy elements, 7 solid letters, deep gate, '+f.pv+' mounted solar modules and 4 cameras');
