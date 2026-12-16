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
const q=scene.getObjectByName('Saubach · geformtes Bachbett und Ufer an der Ulmer Brücke');assert.ok(q);
const f=q.userData.h105,V=(x,y,z)=>new T.Vector3(x,y,z),R=(ms,p)=>new T.Raycaster(V(p[0],95,p[1]),V(0,-1,0)).intersectObjects(ms,false)[0]?.point.y;
const river=scene.getObjectByName(f.channel),tiles=scene.getObjectByName('Gelände · nahtlose Kacheln').children;
assert.ok(f.len105>48&&f.len105<59&&f.tuftCount>410&&f.stoneCount>250);
assert.ok(tiles.some(t=>t.userData.grid==='Saubachbett'));
const counts=[];
for(const [x,z,y] of f.probes){
 const bed=R(tiles,[x,z]),surf=R([river],[x,z]);
 assert.ok(Number.isFinite(surf)&&Math.abs(surf-y)<.018,'water datum '+[x,z,surf,y]);
 assert.ok(surf-bed>.24&&surf-bed<.51,'water not above its bed '+[x,z,surf,bed]);
 counts.push(surf-bed);
}
const bridge=scene.getObjectByName('Brücke · Ulmer Straße'),walk=scene.getObjectByName('Blauer Fußgängersteg · eigenes Betondeck');
assert.ok(f.probes.some(([x,z,y])=>R([bridge],[x,z])>y+1.6));
for(const id of ['saubachUfer105View','saubachWasser105View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);const p=V(81.35,9.43,-397.85).project(c);assert.ok(Math.abs(p.x)<.91&&Math.abs(p.y)<.91);
}
console.log(f.len105.toFixed(1)+' m channel, '+f.tuftCount+' grass clumps, '+f.stoneCount+' rocks; 7 pool depth checks '+counts.map(x=>x.toFixed(2)).join('/'));
