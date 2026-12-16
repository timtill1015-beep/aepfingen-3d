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
const q=scene.getObjectByName('Breite Straße · weißer Giebel und Solarscheune');
assert.ok(q);
const ref=q.userData.openings70,b=q.userData.solar70;
assert.equal(ref.length,23);
assert.equal(b.reduce((a,m)=>a+m.N,0),118);
assert.equal(q.getObjectsByProperty('name','Sichtbare rote Rollladenblende').length,3);
for(const {name,p,normal,kind} of ref){
 const at=new T.Vector3(...p),out=new T.Vector3(...normal);
 const ray=new T.Raycaster(at.clone().addScaledVector(out,1),out.clone().negate(),0,1.4);
 const mesh=q.getObjectByName(name);assert.ok(mesh);
 assert.ok(!ray.intersectObject(mesh,false).length,'wall covers intended opening '+kind+' '+name);
 assert.ok(ray.intersectObjects(q.children,false).some(i=>i.distance>1.045),'recess has no glass/gate/door '+kind+' '+name);
}
const roof=q.children.filter(o=>o.name.startsWith('Solarscheune · ')&&o.name.includes('Tonziegelhang'));
assert.equal(roof.length,3);
const mat=new T.Matrix4(),D=new T.Vector3(0,-1,0);let samples=0,min=Infinity,max=0;
for(const {name,N} of b){
 const cells=q.getObjectByName(name+' · Glasmodule');
 assert.equal(cells.count,N);
 for(let i=0;i<N;i++){
  cells.getMatrixAt(i,mat);const p=new T.Vector3().setFromMatrixPosition(mat);
  const hits=new T.Raycaster(new T.Vector3(p.x,70,p.z),D).intersectObjects(roof,false);
  assert.ok(hits.length,'solar panel outside roof '+i+' '+name+' '+p.toArray());
  const gap=p.y-hits[0].point.y;
  assert.ok(gap>.055&&gap<.47,'bad clearance '+gap);
  min=Math.min(min,gap);max=Math.max(max,gap);samples++;
 }
}
const yard=scene.getObjectByName('Solarscheune · Auffahrt und Rasenkante');
assert.ok(yard);
assert.equal(yard.getObjectByName('Rasenkante · 31 einzelne Palisaden')?.count,31);
const baseSurf=scene.getObjectByName('Nordhof · breiter Einfahrtsplatz');
const yardSurf=yard.getObjectByName('Solarscheune · graue Hoffläche am großen Holztor');
assert.ok(baseSurf&&yardSurf);
const join=[[82.1,-213.72],[83.38,-210.58],[83.45,-205.1]];
function down(m,x,z){return new T.Raycaster(new T.Vector3(x,70,z),D).intersectObject(m,false)[0]?.point?.y;}
let joins=0,maxJoin=0;
for(let i=1;i<join.length;i++){
 const a=join[i-1],b=join[i];
 for(let k=1;k<=12;k++){
  const t=k/13,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
  const u=down(baseSurf,x-.012,z),v=down(yardSurf,x+.012,z);
  assert.ok(Number.isFinite(u)&&Number.isFinite(v),'Uncovered old/new yard joint '+[x,z]);
  maxJoin=Math.max(maxJoin,Math.abs(u-v));joins++;
 }
}
assert.ok(maxJoin<.012,'Yard does not align '+maxJoin);
for(const [width,height] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:width,innerHeight:height});
 for(const id of ['breiteSolar70View','breiteGable70View']){
  els.get(id).onclick();frame(performance.now());
  assert.ok(els.get('flight').hidden!==true,'flight inoperative');
  assert.ok(lastRender.camera.position.x>55&&lastRender.camera.position.x<80);
 }
}
console.log(JSON.stringify({genuineOpenings:ref.length,PVModulesSupported:samples,minVerticalClearanceM:min,maxVerticalClearanceM:max,drivewayJointProbes:joins,maxDrivewayJointM:maxJoin}));
