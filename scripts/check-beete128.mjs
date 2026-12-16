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
let examined=0;
scene.traverse(o=>{
 if(!o.isMesh)return;
 for(const mat of [o.material].flat())if(mat.vertexColors){
  assert(o.geometry.attributes.color||o.instanceColor,'Missing per-vertex colors: '+(o.name||o.parent.name));
  examined++;
 }
});
const grass=scene.getObjectByName('Grüninsel am Kirchhofvorplatz');
const soil=scene.getObjectByName('Kirchhof · Erdbeet für den Solitärbaum');
const terrace=scene.getObjectByName('St. Blasius · begrünte obere Terrasse');
assert(new Set([grass.material,soil.material,terrace.material]).size===3);
for(const mesh of [grass,soil]){
 const {color,position,uv}=mesh.geometry.attributes;
 assert.equal(color.count,position.count);assert.equal(uv.count,position.count);
 assert(color.array.every(v=>Number.isFinite(v)&&v>.65&&v<1.10));
 assert(mesh.receiveShadow,'daylight shading must not be disabled to hide bad materials');
 for(let i=0;i<position.count;i++){
  const u=mesh.material.userData.meters;
  assert.ok(Math.abs(position.getX(i)/u-uv.getX(i))<1e-5);
 }
}
console.log('PASS: '+examined+' vertex-tinted materials with color data; planted surfaces retain real shadows');
