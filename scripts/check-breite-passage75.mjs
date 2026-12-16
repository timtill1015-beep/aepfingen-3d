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
const q=scene.getObjectByName('Breite Straße · weißer Giebel mit Durchgang');assert.ok(q);
const refs=q.userData.openings75;assert.equal(refs.length,7);
for(const {name,p,normal,type} of refs){
 const at=new T.Vector3(...p),out=new T.Vector3(...normal);
 const ray=new T.Raycaster(at.clone().addScaledVector(out,1),out.clone().negate(),0,1.35);
 assert.equal(ray.intersectObject(q.getObjectByName(name),false).length,0,name+' blocks '+type);
 assert.ok(ray.intersectObjects(q.children,false).some(x=>x.distance>1.045),'recess lacks installed joinery');
}
const {p,d}=q.userData.passage75;
const at=new T.Vector3(...p),out=new T.Vector3(...d);
for(const off of [-.40,0,.40])for(const H of [15.92,16.59,17.42]){
 const from=at.clone().add(new T.Vector3(off,H-at.y,0)).addScaledVector(out,1);
 const ray=new T.Raycaster(from,out.clone().negate(),0,2.77);
 assert.equal(ray.intersectObjects(q.children,false).length,0,'canopy passage blocked at '+off+', '+H);
}
const through=new T.Raycaster(at.clone().addScaledVector(out,1),out.clone().negate(),0,3.8);
assert.ok(through.intersectObjects(q.children,false).some(i=>i.distance>2.9),'passage missing recessed back');
const pave=q.getObjectByName('Hofzunge · Pflaster vom Kies bis in den Durchgang'),
 gravel=scene.getObjectByName('Breite Straße · zusammenhängender Kieshof');
const down=(o,x,z)=>new T.Raycaster(new T.Vector3(x,70,z),new T.Vector3(0,-1,0)).intersectObject(o,false)[0]?.point?.y;
for(let i=1;i<=16;i++){
 const t=i/17,x=T.MathUtils.lerp(23.52,27.54,t),z=T.MathUtils.lerp(-172.07,-179.38,t);
 const a=down(gravel,x-.035,z),b=down(pave,x+.035,z);
 assert.ok(Number.isFinite(a)&&Number.isFinite(b),'surface missing near shared edge '+x+' '+z);
 assert.ok(Math.abs(a-b)<.036,'paving and gravel visibly stepped '+x+' '+z);
}
assert.equal(q.getObjectsByProperty('name','Garage · senkrechte Torfuge').length,29);
assert.ok(q.getObjectByName('Hofzunge · versetzte Pflastersteine').count>400);
for(const id of ['breitePassageHouse75View','breiteOpenPassage75View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 const f=new T.Vector3(28.7,18.64,-168.1).project(c);
 assert.ok(Math.abs(f.x)<.85&&Math.abs(f.y)<.85,id+' misses house');
}
console.log('7 recessed openings, 9 clear passage rays, 16 gravel-to-paver grade probes, 4 views');
