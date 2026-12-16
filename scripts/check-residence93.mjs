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
const q=scene.getObjectByName('Berblingerstraße · Wohnhaus mit rotem Walmdach');assert.ok(q);
const f=q.userData.h93;assert.equal(f.refs.length,8);
assert.equal(q.getObjectsByProperty('name','Walmdachflügel · eines von drei hohen Glasfeldern').length,3);
assert.equal(q.getObjectsByProperty('name','Wohnfenster · geschlossener heller Rollladen').length,1);
const V=(x,y,z)=>new T.Vector3(x,y,z),down=(ms,x,z)=>new T.Raycaster(V(x,85,z),V(0,-1,0)).intersectObjects(ms,false)[0]?.point?.y;
for(const {name,p,n} of f.refs){
 const at=new T.Vector3(...p),out=V(n[0],0,n[1]);
 const ray=new T.Raycaster(at.clone().addScaledVector(out,1),out.clone().negate(),0,1.35);
 assert.equal(ray.intersectObject(q.getObjectByName(name),false).length,0,name+' blocks the window');
 assert.ok(ray.intersectObjects(q.children,false).some(x=>x.distance>1.015),'opening lacks joinery');
}
assert.ok(f.roofMeshes.length>=10);
assert.ok(q.getObjectByName('Ziegeldach · versetzte Reihen mit gewölbten Einzelziegeln').geometry.attributes.position.count>2000);
const roofs=f.roofMeshes.map(n=>q.getObjectByName(n));
for(const [x,z,yMin] of [[-105.82,-357.49,17],[-100.14,-365.63,17],[-114.55,-355.9,19],[-97.9,-366.23,17]])
 assert.ok(down(roofs,x,z)>yMin,'no roof at '+x+' '+z);
for(const [x,z] of f.grade)assert.ok(Number.isFinite(down([q.getObjectByName('Vorgarten · helle Kieszufahrt an der Kurve')],x,z)),'missing gravel at '+x+' '+z);
for(const id of ['wohnhaus93View','walmdach93View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 for(const p of [V(-101.41,16.0,-362.17),V(-98.02,16,-364.40),V(-104.5,15,-358.39)]){
  const d=p.project(c);assert.ok(Math.abs(d.x)<.92&&Math.abs(d.y)<.92,id+' misses landmark '+d.toArray());
 }
}
console.log('8 true openings, 3 tall separate panes, 1 shutter, 4 roof and 3 gravel probes; 4 camera checks');
