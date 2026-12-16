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
const q=scene.getObjectByName('Adler-Hof · hinteres Wirtschaftsgebäude');
const grove=scene.getObjectByName('Adler-Hof · acht individuelle Baumkronen');
assert.ok(q&&grove);const f=q.userData.h101,ts=grove.userData.trees102;
assert.equal(ts.length,8);assert.equal(new Set(ts.map(t=>t.id)).size,8);
const foliage=grove.children[1],bark=grove.children[0];
assert.ok(ts.every(t=>t.leaves>2500&&t.branchTriangles>1400));
assert.equal(foliage.geometry.attributes.position.count,ts.reduce((s,t)=>s+t.leaves*12,0));
assert.ok(grove.children.every(m=>m.castShadow&&m.receiveShadow));
let off=0;const bp=bark.geometry.attributes.position;
for(const t of ts){
 let floor=Infinity;
 for(let j=off;j<off+t.branchTriangles*3;j++)if(Math.hypot(bp.getX(j)-t.x,bp.getZ(j)-t.z)<.56)floor=Math.min(floor,bp.getY(j));
 assert.ok(floor<t.Y&&floor>t.Y-.67,'trunk not anchored');off+=t.branchTriangles*3;
}
const targets=q.children.filter(o=>o.name.startsWith('Garagentor · einzeln')||o.name.startsWith('Dachlüftung · tiefer'));
assert.equal(f.holes.length,4);assert.ok(f.stoneCount>550);
for(const [i,p] of f.faces.entries()){
 const at=new T.Vector3(...p.p),out=new T.Vector3(...p.n),ray=new T.Raycaster(at.clone().addScaledVector(out,1),out.clone().negate(),0,1.56);
 assert.equal(ray.intersectObject(q.getObjectByName(i===3?f.gable:f.front),false).length,0,'opening obstructed');
 assert.ok(ray.intersectObjects(targets,false).length,'missing recessed geometry');
}
for(const id of ['adlerhof101View','adlerTor101View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);const d=new T.Vector3(43.7,14.4,-313).project(c);assert.ok(Math.abs(d.x)<.95&&Math.abs(d.y)<.95,id+' camera misses garage '+d.toArray());
}
assert.equal(typeof els.get('adlerBaeume102View').onclick,'function');
for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get('adlerBaeume102View').onclick();frame(performance.now());
 const c=lastRender.camera,t=ts.find(t=>t.id===865);c.updateMatrixWorld(true);
 const p=new T.Vector3(t.x,t.Y+t.H*.74,t.z).project(c);assert.ok(Math.abs(p.x)<.94&&Math.abs(p.y)<.94,'tree camera misses crown '+p.toArray());
}
console.log(ts.reduce((s,t)=>s+t.leaves,0)+' geometric leaves, 8 anchored trunks, 4 recessed openings and 4 desktop/mobile landmark checks');
