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
const q=scene.getObjectByName('Berblingerkurve · Vorgarten, Pflaster und Straßenkante');assert.ok(q);
const f=q.userData.h95;
assert.ok(f.pavers>600);assert.ok(f.wire>160);assert.equal(f.logs,20);assert.ok(f.plants>4700);
const curb=q.getObjectsByProperty('name','Kurvenkante · abgesenkter einzelner Bordstein');
assert.ok(curb.length>=40);
const V=(x,y,z)=>new T.Vector3(x,y,z),down=(ms,x,z)=>new T.Raycaster(V(x,85,z),V(0,-1,0)).intersectObjects(ms,false)[0]?.point?.y;
const road=scene.getObjectByName('Berblingerstraße · anschließende Fahrbahnen');
assert.ok(road);
assert.ok(f.edgeTests.length>=5);
for(const {name,x,z} of f.edgeTests){
 const patch=q.getObjectByName(name);
 for(const d of [.022,.08,.23]){
  const y1=down([road],x,z+d),y2=down([patch],x,z-d);
  assert.ok(Number.isFinite(y1)&&Number.isFinite(y2),[name,x,z,d,y1,y2].join(' / '));
  assert.ok(Math.abs(y1-y2)<.108,'transition jumps on slope');
 }
}
assert.equal(scene.getObjectByName('Versorgungskasten · eigener Pflastervorplatz'),undefined,'old pavement overlay remained');
assert.equal(scene.getObjectByName('Solarhaus · zusammenhängende Kieszufahrt'),undefined,'old gravel overlay remained');
for(const id of ['vorgarten95View','pflaster95View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 for(const p of [V(-83.4,14.01,-372.0),V(-82.5,13.07,-369.23)]){
  const d=p.project(c);assert.ok(Math.abs(d.x)<.92&&Math.abs(d.y)<.92,id+' misses landmark '+d.toArray());
 }
}
console.log(f.pavers+' pavers, '+f.wire+' wires, '+curb.length+' low kerbs, '+f.logs+' unique logs, '+(f.edgeTests.length*3)+' split road/yard probes and 4 cameras');
