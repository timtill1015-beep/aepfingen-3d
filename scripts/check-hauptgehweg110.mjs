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
frame(performance.now());
const {scene}=lastRender,T=lib;scene.updateMatrixWorld(true);
const q=scene.getObjectByName('Hauptstraße · westlicher Gehweg und Hofanschlüsse');assert.ok(q);
const f=q.userData.h110,V=(...a)=>new T.Vector3(...a),ray=new T.Raycaster();
const R=(objects,[x,z])=>{ray.set(V(x,80,z),V(0,-1,0));return ray.intersectObjects(objects,false)[0]?.point.y;};
assert.equal(f.metres,86);assert.ok(f.numSetts>=6400);assert.equal(f.grates.length,2);
assert.equal(q.children.filter(x=>x.name.includes('verbreiterte Hofzufahrt')).length,10);
for(const {samples,names} of f.covered)for(const probe of samples)assert.ok(Number.isFinite(R(names.map(n=>q.getObjectByName(n)),probe)),probe.join(','));
const old=q.parent.children.filter(x=>x.name.includes('durchgehender Gehweg um Ecke'));
for(const {previous,off} of f.ends){
 const a=R(old,previous),b=R(q.children,off);assert.ok(Number.isFinite(a)&&Number.isFinite(b),'open top at join');assert.ok(Math.abs(a-b)<.085,'step at join');
}
for(const p of f.grates)assert.ok(Number.isFinite(R(q.children.filter(x=>x.name.includes('dunkle Schlitze')),p)));
for(const dim of [[1280,850],[390,844]])for(const button of ['hauptWest110View','hauptWestOben110View']){
 [globalThis.innerWidth,globalThis.innerHeight]=dim;els.get(button).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 const projected=V(-23,10,-423).project(c);assert.ok(Math.abs(projected.x)<.7&&Math.abs(projected.y)<.75&&projected.z>0&&projected.z<1,button);
}
const road=[scene.getObjectByName('Hauptstraße · Asphalt bis zu den Wohnhäusern'),scene.getObjectByName('Straßen · an Geländedreiecke angepasst')];
for(const samples of f.edges)for(const [inside,join,sett] of samples){
 const a=R(road,inside),b=R(q.children,join),c=R(q.children,sett);
 assert.ok([a,b,c].every(Number.isFinite),'broken asphalt-to-sett overlap '+join.join(','));
 assert.ok(Math.abs(a-b)<.11,'asphalt / sett lip too high at '+join.join(','));
}
console.log(f.edges.map(e=>e.length), 'actual asphalt join samples',JSON.stringify(f.edges[0].filter((_,i)=>i%20===0)));
console.log(f.metres,'m per side;',f.numSetts,'stones;',f.covered.reduce((n,x)=>n+x.samples.length,0),'continuous surface probes');
