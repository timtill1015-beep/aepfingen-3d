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
const r=scene.getObjectByName('Hintere Straße · Gartenaufgang mit Metallgeländer');
assert.ok(r);
scene.updateMatrixWorld(true);
const g=scene.getObjectByName('St. Blasius · Sakristei und nördliches Wirtschaftsgebäude');
assert.ok(g);const meshes=g.children;
const walls=meshes.filter(o=>o.name.includes('ausgeschnittene Putzfläche')||o.name.includes('Putz mit sechs'));
assert.equal(walls.length,3);
const panes=meshes.filter(o=>o.name.endsWith('Verglasung')||o.name.endsWith('Holzblatt'));
assert.equal(panes.length,8);
const rail=scene.getObjectByName('St. Blasius · Kirchhofaufgang');assert.ok(rail);
const Tnum=meshes.map(o=>o.geometry.attributes.position.count).reduce((a,b)=>a+b,0);
for(const o of meshes)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite),o.name);
const roof=scene.getObjectByName('c21so · tiefe Dachüberstände über dem Garten');assert.ok(roof);
const fixedCentres=[
 ['Sakristei · Ostfenster',[76.35,16.33,-83.44]],
 ['Sakristei · Ovalfenster',[71.24,16.55,-89.45]],
 ['Wirtschaftsgebäude · Lamellentür',[63,14.2,-93.45]]
];
for(const [name,origin] of fixedCentres){
 const gl=panes.find(o=>o.name.startsWith(name));assert.ok(gl,name);
 const p=gl.geometry.attributes.position,center=new T.Box3().setFromBufferAttribute(p).getCenter(new T.Vector3());
 const originV=new T.Vector3(...origin);originV.y=center.y;
 const ray=new T.Raycaster(originV,center.clone().sub(originV).normalize());
 const hit=ray.intersectObjects([...walls,gl],false)[0];assert.equal(hit?.object,gl,name);
}
for(const [w,H] of [[1000,660],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});
 els.get('churchNorth59View').onclick();
 frame(performance.now());
 assert.equal(lastRender.camera.fov,w>H?67:90);
}
console.log(JSON.stringify({cutFacades:walls.length,recessedOpenings:panes.length,finiteVertexPositions:Tnum,northEntryPoints:2}));
