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
const q=scene.getObjectByName('Hauptstraße · südliche Dachzeile');assert.ok(q);
const f=q.userData.h109,V=(...a)=>new T.Vector3(...a),ray=new T.Raycaster();
assert.equal(f.roofInfo.length,4);assert.equal(f.gutterProbes.length,4);assert.equal(f.leaves,2200);
const names=scene.children.flatMap(o=>o.userData.owners??[]);
for(const info of f.roofInfo){
 const obj=q.getObjectByName('Dachzeile · LoD2-Dachfläche '+info.id.slice(-2)+':'+info.face);
 assert.ok(obj&&info.tiles>400);
 const v=V(...info.probe);ray.set(v.clone().add(V(0,1.0,0)),V(0,-1,0));const hit=ray.intersectObject(obj,false)[0];
 assert.ok(hit&&Math.abs(hit.point.y-v.y)<.045);
}
for(const {name,x,y,z} of f.groundProbes){ray.set(V(x,y+3,z),V(0,-1,0));const hit=ray.intersectObject(q.getObjectByName(name),false)[0];assert.ok(hit&&Math.abs(hit.point.y-y)<.17,name);}
for(const dim of [[1280,850],[390,844]])for(const button of ['hauptDach109View','hauptGaerten109View']){
 [globalThis.innerWidth,globalThis.innerHeight]=dim;els.get(button).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 const v=V(-12.15,15,-399.1).project(c);assert.ok(Math.abs(v.x)<.7&&Math.abs(v.y)<.75&&v.z>0&&v.z<1,button);
}
console.log(f.roofInfo.map(i=>i.tiles),'geformte Ziegel; 4 Dachflächen, 4 Rinnen, 2 Bodenflächen, 4 Kameraprüfungen');
