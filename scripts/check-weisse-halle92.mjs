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
const q=scene.getObjectByName('Berblinger Wiese · weiße Halle mit hohen Fenstergruppen');assert.ok(q);
const f=q.userData.h92;assert.equal(f.refs.length,2);
assert.equal(q.getObjectsByProperty('name','Fenster · getrenntes mittleres Sichtfeld').length,8);
assert.equal(q.getObjectsByProperty('name','Fenster · seitliches dunkleres Glasfeld').length,4);
const V=(x,y,z)=>new T.Vector3(x,y,z),down=(ms,x,z)=>new T.Raycaster(V(x,85,z),V(0,-1,0)).intersectObjects(ms,false)[0]?.point?.y;
for(const {name,p,normal} of f.refs){
 const at=new T.Vector3(...p),out=V(normal[0],0,normal[1]);
 const ray=new T.Raycaster(at.clone().addScaledVector(out,1),out.clone().negate(),0,1.35);
 assert.equal(ray.intersectObject(q.getObjectByName(name),false).length,0,name+' blocks the window');
 assert.ok(ray.intersectObjects(q.children,false).some(x=>x.distance>1.015),'opening lacks joinery');
}
const roof=q.getObjectsByProperty('name','Weiße Halle · flach geneigtes Blechdach');assert.equal(roof.length,2);
const [a,b,c,d]=f.corners;
const center=[(a[0]+b[0]+c[0]+d[0])/4,(a[1]+b[1]+c[1]+d[1])/4],ridge=down(roof,...center);
assert.ok(Math.abs(ridge-f.first)<.10,'not a joined two-sided roof');
for(const [x,z] of f.groundMarks)
 assert.ok(Number.isFinite(down([q.getObjectByName('Weiße Halle · schmaler Kiesstreifen zur Wiese')],x,z)),'floating plinth approach');
const nearby=scene.children.filter(m=>m.userData.foundation&&m.geometry?.boundingBox===null);
const baselineFloor=nearby.filter(m=>{
 m.geometry.computeBoundingBox();const b=m.geometry.boundingBox;
 return Math.abs((b.min.x+b.max.x)/2-center[0])<.20&&Math.abs((b.min.z+b.max.z)/2-center[1])<.20;
});
assert.equal(baselineFloor.length,0,'generic shed retained behind the new model');
for(const id of ['weisseHalle92View','fenster92View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 const d=V(-197.53,f.base+2.52,-326.35).project(c);
 assert.ok(Math.abs(d.x)<.92&&Math.abs(d.y)<.92,id+' misses landmark '+d.toArray());
}
console.log('Two deep facade openings, 12 visible glass surfaces, joined pitched roof, 3 apron probes and 4 views');
