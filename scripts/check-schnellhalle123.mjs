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
const q=scene.getObjectByName('An der Schnellstraße · Metallhalle mit zwei Toren');assert.ok(q);
const f=q.userData.h123,V=(...a)=>new T.Vector3(...a),ray=new T.Raycaster();
assert.equal(f.slots.length,2);assert.equal(f.doorPanels,14);assert.equal(f.roofRibs,62);assert.ok(f.pavers>600);assert.ok(f.curbs>80);
const fallback=scene.children.filter(o=>o.userData.owners);
for(const {p,normal,name} of f.slots){
 const a=V(...p),n=V(normal[0],0,normal[1]);ray.set(a.clone().addScaledVector(n,.068),n.clone().negate());ray.far=.12;
 assert.equal(ray.intersectObject(q.getObjectByName(name),false).length,0,name+' filled old wall');
 assert.equal(ray.intersectObjects(fallback,false).length,0,'fallback wall intersects opening '+name);
}
const e=q.getObjectByName(f.walkName),apron=q.getObjectByName(f.apron),road=q.getObjectByName('Schnellstraße · Asphalt bis an die Metallhalle');
for(const [x,z] of f.walk){ray.set(V(x,65,z),V(0,-1,0));ray.far=100;assert.ok(ray.intersectObject(e,false).length,'gap in sidewalk');}
for(const [x,z] of f.joins){
 ray.set(V(x,65,z),V(0,-1,0));ray.far=100;
 assert.ok(ray.intersectObject(apron,false).length,'apron misses the edge');
 assert.ok(ray.intersectObjects([e,road],false).length,'apron never reaches the public road');
}
for(const dim of [[1280,850],[390,844]])for(const button of ['hauptMetallhalle123View','hauptHallenweg123View']){
 [globalThis.innerWidth,globalThis.innerHeight]=dim;els.get(button).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);const p=V(-151,11.0,-436.5).project(c);
 assert.ok(Math.abs(p.x)<.80&&Math.abs(p.y)<.82&&p.z>0&&p.z<1,button+': '+p.toArray());
}
console.log(f.slots.length,'physical bays;',f.doorPanels,'door panels;',f.roofRibs,'roof ribs;',f.pavers,'separate apron pavers;',f.curbs,'curb segments;',f.joins.length,'road-edge connections');
