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
let frame,rendererOpts;
globalThis.fakeThree={...lib,
 WebGLRenderer:class {
  constructor(opts){rendererOpts=opts} shadowMap={};capabilities={getMaxAnisotropy:()=>1};domElement=element();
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
const g=scene.getObjectByName('Saubach · Ufergeländer nördlich des Turms');
const curve=scene.getObjectByName('Hauptstraße · geschlossene Kurve am Saubach');
const town=scene.getObjectByName('Einmündung Breite Straße · texturierte Fahrbahn');
const prior=scene.getObjectByName('Hauptstraße Nord · durchgehender Asphalt am Turm');
const rill=scene.getObjectByName('Saubachkurve · schmale bündige Steinrinne');
const grass=g.getObjectByName('Saubach · Grünstreifen zwischen Rinne und Wasser');
assert(g&&curve&&town&&prior&&rill&&grass);
const {positions,east,inner,water}=g.userData.ufer137;
const ray=new T.Raycaster();
const cast=(x,z,meshes)=>{ray.set(new T.Vector3(x,38,z),new T.Vector3(0,-1,0));return ray.intersectObjects(meshes,false);};
const array=curve.geometry.getAttribute('position').array;
assert(array.every(Number.isFinite));
let count=0;
for(let i=1;i<100;i++){
 const x=128.4+8*i/100;
 const a=cast(x,-203.95,[curve,prior]),b=cast(x,-204.05,[curve,prior]);
 assert(a.length&&b.length,'hole at previous main-road section');
 assert(a[0].object===prior&&b[0].object===curve);
 assert(Math.abs(a[0].point.y-b[0].point.y)<.045);
 count+=2;
}
for(const [a,b] of [[[128.84658878,-205.15],[129.23261083,-208.45290457]],[[129.23261083,-208.45290457],[128.95363008,-211.75]]]){
 for(let i=2;i<=20;i++){
  const t=i/22,x=T.MathUtils.lerp(a[0],b[0],t),z=T.MathUtils.lerp(a[1],b[1],t);
  const W=cast(x-.023,z,[curve,town]),E=cast(x+.023,z,[curve,town]);
  assert(W.length&&E.length,'hole at Breite Straße seam '+z);
  assert(W[0].object===town&&E[0].object===curve,'mesh overlaps at Breite Straße seam');
  assert(Math.abs(W[0].point.y-E[0].point.y)<.025);
  count+=2;
 }
}
assert.equal(positions.length,23);
for(const [x,y,z] of positions){
 assert(!cast(x,z,[curve,rill]).length,'post on asphalt or rill');
 const a=cast(x,z,[grass]);assert(a.length&&Math.abs(a[0].point.y-y)<.09,'post not seated on verge');
}
for(const n of ['Saubachgeländer · brauner oberer Rechteckholm','Saubachgeländer · verzinktes Rundrohr unten'])assert.equal(g.getObjectByName(n).count,22);
const channel=g.getObjectByName('Saubach · Grünstreifen zwischen Rinne und Wasser');
for(let z=-211;z>=-249;z-=2){
 const i=water.findIndex((a,i)=>i>0&&z<=water[i-1][1]&&z>=a[1]);assert(i>0);
 const a=water[i-1],b=water[i],x=T.MathUtils.lerp(a[0],b[0],(z-a[1])/(b[1]-a[1]));
 assert(!cast(x,z,[channel]).length,'grass intersects mapped stream center');
}
const mature=scene.getObjectByName('Saubach Nord · drei Uferbäume mit Einzelblättern');
assert.equal(mature.userData.trees102.length,3);
assert(mature.userData.trees102.every(o=>o.leaves>4600));
const waterMat=scene.children.flatMap(o=>o.children).map(o=>o.material).find(m=>m?.customProgramCacheKey?.()==='northstream-tone137');
assert(waterMat);
const shader={vertexShader:'#include <common>\n#include <begin_vertex>',fragmentShader:'#include <common>\n#include <color_fragment>'};
waterMat.onBeforeCompile(shader);
assert.match(shader.fragmentShader,/sel137/);
console.log('PASS: '+count+' road junction and seam probes; 23 seated posts and grass clear of Saubach center');
