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
const q=scene.getObjectByName('Berblingerstraße · Wiese mit flacher Mulde');assert.ok(q);
const f=q.userData.meadow90;assert.ok(f.grassCount>=13000);assert.ok(f.curb.length>=100);
const V=(x,y,z)=>new T.Vector3(x,y,z),down=(ms,x,z)=>new T.Raycaster(V(x,85,z),V(0,-1,0)).intersectObjects(ms,false)[0]?.point?.y;
const strips=q.getObjectsByProperty('name','Wiese · Geländeabschnitt der flachen Mulde');assert.equal(strips.length,13);
const main=q.getObjectByName('Wiese · unversiegelte Hauptfläche auf DGM');
const access=q.getObjectByName('Holzhalle · kurze unbefestigte Kieszufahrt zur Wiese');
const road=scene.getObjectByName('Berblingerstraße · anschließende Fahrbahnen'),paved=[access,main,...strips];
for(const [p,bank,b,h] of f.probes){
 const bed=down(strips,...p),top=down(strips,...bank);
 assert.ok(Number.isFinite(bed)&&Number.isFinite(top)&&top-h-(bed-b)>.068,'not enough relative bank relief '+[...p,bed,top,b,h]);
 assert.equal(down([road],...p),undefined);
}
assert.ok(Number.isFinite(down([road],...f.gutter)));
assert.ok(Number.isFinite(down([road],...f.cap)));
assert.equal(down(paved,...f.cap),undefined,'grass obstructs the road');
assert.ok(q.getObjectByName('Wiese · hintere Heckenkante mit sichtbaren Unterbrechungen').count>900);
for(const id of ['wiese90View','wieseLuft90View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 const d=V(-152.3,15.48,-328.1).project(c);
 assert.ok(Math.abs(d.x)<.92&&Math.abs(d.y)<.92,id+' misses landmark '+d.toArray());
}
console.log(f.grassCount+' grass clumps, '+f.curb.length+' low kerb pieces, five depression profiles, gully clear, four views');
