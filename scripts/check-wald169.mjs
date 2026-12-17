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
const wood=scene.getObjectByName('Mozartweg · strukturierter Waldrand');
const {details,low,segments}=wood.userData.wald169,existing=scene.getObjectByName('Mozartweg · gemessene Baumstandorte am Waldrand').userData.trees102;
assert.equal(typeof els.get('schiessberg169View').onclick,'function');
assert.equal(wood.children.length,3);
assert.equal(details.length,19);
assert.deepEqual(new Set(details.map(d=>d.type)),new Set(['breit','hoch','gestuft']));
assert.equal(new Set(details.map(d=>d.id)).size,details.length);
assert.ok(details.every(d=>!existing.some(e=>e.id===d.id)));
const [lon,lat]=data.origin,C=111195*Math.cos(lat*Math.PI/180);
for(const {x,z,H,id,pathClearance,leafCards} of details){
 const [L,A,dh]=data.trees[id];
 assert.ok(Math.abs((L-lon)*C-x)<.002&&Math.abs((lat-A)*111195-z)<.002);
 assert.equal(H,dh);
 assert.ok(pathClearance>.18&&leafCards>2100);
}
assert.ok(low.length>=65);
for(const d of low){
 assert.ok(d.pathClearance>=d.scale*1.35);
 for(const [a,b,w] of segments){
  const u=b[0]-a[0],v=b[1]-a[1],t=Math.min(1,Math.max(0,((d.x-a[0])*u+(d.z-a[1])*v)/(u*u+v*v)));
  assert.ok(Math.hypot(d.x-a[0]-u*t,d.z-a[1]-v*t)-w>=d.scale*1.35);
 }
}
for(const m of wood.children){
 const p=m.geometry.getAttribute('position'),n=m.geometry.getAttribute('normal'),c=m.geometry.getAttribute('color');
 assert.equal(p.count%3,0);
 assert.equal(p.count,n.count);assert.equal(p.count,c.count);
 assert.ok(p.array.every(Number.isFinite));
}
const faces=wood.children.reduce((sum,m)=>sum+m.geometry.getAttribute('position').count/3,0);
assert.ok(faces<250000);
console.log(`${details.length} trees retain nDOM location and height; ${low.length} groups exclude all paths; ${faces} triangles in 3 meshes`);
