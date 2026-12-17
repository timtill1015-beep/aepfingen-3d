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
const q=scene.getObjectByName('Hauptstraße · Wohnhaus und Eckhaus am Brückenkopf');assert.ok(q);
const f=q.userData.h106;assert.equal(f.cutouts.length,17);
assert.ok(f.boardCount>125&&f.plantCount===80&&f.tiles>1200&&f.pavers>950);
for(const {n,p,out} of f.cutouts){
 const wall=q.getObjectByName(n),P=new T.Vector3(...p),dir=new T.Vector3(out[0],0,out[1]),ray=new T.Raycaster(P.clone().addScaledVector(dir,1),dir.clone().negate(),0,1.49);
 assert.equal(ray.intersectObject(wall,false).length,0,n+' closed above former wall');
 const targets=q.getObjectsByProperty('name','Öffnung · sichtbarer Einsatz');
 assert.ok(ray.intersectObjects(targets,false).length,n+' missing recessed detail');
}
for(const id of ['hauptWohnhaus106View','hauptEckhaus106View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 const p=(id.includes('Eck')?new T.Vector3(46.80,13.12,-393.58):new T.Vector3(26.15,12.24,-403.0)).project(c);
 assert.ok(Math.abs(p.x)<.91&&Math.abs(p.y)<.91);
}
console.log(f.cutouts.length+' cutouts, '+f.tiles+' individual roof tiles, '+f.pavers+' driveway setts, 4 camera checks');
