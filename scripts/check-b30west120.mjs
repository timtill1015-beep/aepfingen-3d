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
const q=scene.getObjectByName('B30 · Überführung West mit freier K7504 und Saubach');assert.ok(q);
const f=q.userData.h120,V=(...a)=>new T.Vector3(...a),ray=new T.Raycaster();
assert.equal(f.bridge.length,2);assert.equal(f.seams.length,4);assert.equal(f.piles.length,8);assert.equal(f.drains,8);
const probe=(x,z,o,above=60)=>{ray.set(V(x,above,z),V(0,-1,0));return ray.intersectObjects(Array.isArray(o)?o:[o],false)[0]?.point.y;};
let worst=0;
for(const a of f.seams)for(const [center,p,s] of a.points){
 const d=probe(...s,q.getObjectByName(a.deck)),e=probe(...p,q.getObjectByName(a.approach));assert.ok(d&&e,a.approach);
 worst=Math.max(worst,Math.abs(d-e));assert.ok(Math.abs(d-e)<.033,'gap between bridge and approach: '+d+' '+e);
}
const lanes=q.children.filter(o=>o.name.startsWith('K7504 · ebene Fahrbahn'));
for(const [x,z] of f.cover)assert.ok(Number.isFinite(probe(x,z,lanes)),x+':'+z);
const pillars=q.getObjectsByProperty('name','B30 · echter Betonpfeiler');
for(const [x,z] of f.cover)assert.equal(probe(x,z,pillars),undefined,'support penetrates K7504');
const lowest=Math.min(...f.under.map(p=>p.clear));
assert.ok(lowest>3.64,'unexpected low modeled clearance '+lowest);
for(const dim of [[1280,850],[390,844]])for(const button of ['hauptB30West120View','hauptB30Oben120View']){
 [globalThis.innerWidth,globalThis.innerHeight]=dim;els.get(button).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);const p=V(-194,11,-510).project(c);
 assert.ok(Math.abs(p.x)<.80&&Math.abs(p.y)<.82&&p.z>0&&p.z<1,button+': '+p.toArray());
}
console.log(f.bridge.map(b=>b.span.toFixed(2)), 'm span;', f.piles.length,'physical supports;',f.seams.length,'approaches within',Math.round(worst*1000),'mm;',f.cover.length,'open road probes;',lowest.toFixed(2),'m min modeled clearance (not survey)');
