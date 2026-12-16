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
const q=scene.getObjectByName('Hauptstraße · Wohnhaus und Garagenzufahrt am Ortsrandgarten');assert.ok(q);
const f=q.userData.h119,V=(...a)=>new T.Vector3(...a),ray=new T.Raycaster();
assert.equal(f.openings.length,5);assert.equal(f.panes,6);assert.ok(f.tiles>500);assert.ok(f.pavers>1000);assert.equal(f.walkway,81);
const fallback=scene.children.filter(o=>o.userData.owners);
for(const {name,p,normal} of f.openings){
 const a=V(...p),dir=V(normal[0],0,normal[1]);ray.set(a.clone().addScaledVector(dir,.08),dir.clone().negate());ray.far=.135;
 assert.equal(ray.intersectObject(q.getObjectByName(name),false).length,0,name+' filled old wall');
 assert.equal(ray.intersectObjects(fallback,false).length,0,'fallback wall intersects opening '+name);
}
const e=q.getObjectByName('Garagenzufahrt · durchgehendes Pflaster bis zur Hauptstraße'),a=q.getObjectByName('Hauptstraße · Asphalt an der Garageneinfahrt');
for(const [x,z] of f.pathOpen){ray.set(V(x,60,z),V(0,-1,0));ray.far=100;assert.ok(ray.intersectObject(e,false).length&&ray.intersectObject(a,false).length,'driveway misses road at '+x+','+z);}
for(const dim of [[1280,850],[390,844]])for(const button of ['hauptWohnGarten119View','hauptGarage119View']){
 [globalThis.innerWidth,globalThis.innerHeight]=dim;els.get(button).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 const p=(button.includes('Garage')?V(-102,10.4,-436):V(-120,11.1,-444)).project(c);assert.ok(Math.abs(p.x)<.80&&Math.abs(p.y)<.82&&p.z>0&&p.z<1,button+': '+p.toArray());
}
console.log(f.openings.length,'physical openings;',f.tiles,'separate clay tiles;',f.pavers,'separate driveway stones;',f.pathOpen.length,'road-edge connections');
