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
const q=scene.getObjectByName('Breite Straße · Gartengiebel mit französischem Balkon'),old=scene.getObjectByName('Breite Straße · weißer Giebel und Solarscheune');
assert.ok(q&&old);
assert.equal(q.userData.openings72.length,5);
for(const {name,p,normal,kind} of q.userData.openings72){
 const at=new T.Vector3(...p),out=new T.Vector3(...normal);
 const ray=new T.Raycaster(at.clone().addScaledVector(out,1),out.clone().negate(),0,1.4);
 const mesh=q.getObjectByName(name);assert.ok(mesh);
 assert.ok(!ray.intersectObject(mesh,false).length,'wall covers intended opening '+kind+' '+name);
 assert.ok(ray.intersectObjects(q.children,false).some(i=>i.distance>1.045),'recess has no glass '+kind);
}
assert.equal(q.getObjectsByProperty('name','Französischer Balkon · gebogener Stab').length,39);
assert.equal(q.getObjectsByProperty('name','Quergiebel · sichtbarer Sparrenkopf').length,8);
assert.equal(q.getObjectByName('Vorgarten · 32 gealterte Einfassungssteine').count,32);
const roof=old.getObjectByName('Wohnhaus · Tonziegel über dem weißen Giebel');
const newRoofs=q.children.filter(o=>o.name.startsWith('Quergiebel · Tonziegel auf'));
assert.equal(newRoofs.length,2);
const pv=q.getObjectByName('Kleine PV-Felder am Wohnhaus · Glasmodule');
const m=new T.Matrix4(),D=new T.Vector3(0,-1,0);let min=Infinity,max=0;
assert.equal(pv.count,16);
assert.equal(q.getObjectsByProperty('name','Kleine PV-Felder · Dachhaken').length,64);
for(let i=0;i<pv.count;i++){
 pv.getMatrixAt(i,m);const a=new T.Vector3().setFromMatrixPosition(m);
 const ray=new T.Raycaster(new T.Vector3(a.x,80,a.z),D);
 const under=ray.intersectObject(roof,false)[0]?.point?.y;
 assert.ok(Number.isFinite(under),'PV outside the original roof '+i+' '+a.toArray());
 const delta=a.y-under;
 assert.ok(delta>.043&&delta<.39,'PV touches attic or floats '+i+' '+delta);
 assert.ok(!ray.intersectObjects(newRoofs,false).length,'PV cell falls under crossing roof '+i);
 max=Math.max(max,delta);min=Math.min(min,delta);
}
const road=scene.getObjectByName('Einmündung Breite Straße · texturierte Fahrbahn');
const blocks=q.getObjectByName('Vorgarten · 32 gealterte Einfassungssteine');
for(let i=0;i<blocks.count;i++){blocks.getMatrixAt(i,m);const p=new T.Vector3().setFromMatrixPosition(m);
 assert.ok(!new T.Raycaster(new T.Vector3(p.x,70,p.z),D).intersectObject(road,false).length,'garden kerb blocks road '+p.toArray());}
for(const [width,height] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:width,innerHeight:height});
 els.get('breiteBalcony72View').onclick();frame(performance.now());
 assert.ok(els.get('flight').hidden!==true,'flight inoperative');
 assert.ok(lastRender.camera.position.x>43&&lastRender.camera.position.x<49);
}
console.log(JSON.stringify({genuineOpenings:5,PVModulesSupported:pv.count,roofNormalClearanceMin:min,roofNormalClearanceMax:max,stonesOffRoad:blocks.count}));
