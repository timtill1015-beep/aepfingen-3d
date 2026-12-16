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
const q=scene.getObjectByName('Berblingerkurve Süd · Eckhaus, Eingang und Gehweg');assert.ok(q);
const f=q.userData.h96;
assert.equal(f.openings.length,7);assert.equal(f.sky.length,3);assert.ok(f.tiles>700);assert.ok(f.pavers>600);
assert.equal(q.getObjectsByProperty('name','Eingang · einzelne massive Treppenstufe').length,5);
assert.ok(Math.abs(f.landing-f.base-.81)<1e-8);
const V=(x,y,z)=>new T.Vector3(x,y,z),down=(ms,x,z)=>new T.Raycaster(V(x,85,z),V(0,-1,0)).intersectObjects(ms,false)[0]?.point?.y;
const [cx,cy,cz]=f.canopyP,cu=down([q.getObjectByName('Eingang · Dachunterseite bis an die Fassade')],cx,cz),pole=down([q.getObjectByName('Eingang · durchgehende Dachstütze')],cx,cz);
assert.ok(Math.abs(pole-cy)<.003,'canopy support not continuous');
assert.ok(cu-.156<pole&&cu>pole,'support misses the roof soffit');
for(const {name,p,n} of f.openings){
 const at=new T.Vector3(...p),out=V(n[0],0,n[1]),ray=new T.Raycaster(at.clone().addScaledVector(out,1),out.clone().negate(),0,1.35);
 assert.equal(ray.intersectObject(q.getObjectByName(name),false).length,0,name+' blocks the opening');
 assert.ok(ray.intersectObjects(q.children,false).some(x=>x.distance>1.015),name+' missing inset joinery');
}
for(const {p,n} of f.sky){
 const at=new T.Vector3(...p),out=new T.Vector3(...n),ray=new T.Raycaster(at.clone().addScaledVector(out,.90),out.clone().negate(),0,1.35);
 assert.equal(ray.intersectObject(q.getObjectByName('Eckhaus · rotes Ziegeldach mit drei ausgesparten Dachfenstern'),false).length,0,'roof covers the skylight');
 assert.ok(ray.intersectObjects(q.getObjectsByProperty('name','Dachfenster · vertieftes Glas'),false)[0]?.distance>.95,'skylight not recessed');
}
const road=scene.getObjectByName('Berblingerstraße · anschließende Fahrbahnen'),walk=q.getObjectsByProperty('name','Eckhaus · durchgehender Gehweg an der Straßenkante');
assert.ok(road);assert.equal(walk.length,3);
for(const [x,z] of f.roadProbes)for(const d of [.03,.12,.205]){
 const a=down([road],x,z-d),b=down(walk,x,z+d);assert.ok(Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<.107,[x,z,a,b].join(' / '));
}
for(const id of ['eckhaus96View','eingang96View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 for(const p of [V(-69.8,f.landing+.58,-355.22),V(-72.3,18.4,-355.85)]){
  const d=p.project(c);assert.ok(Math.abs(d.x)<.92&&Math.abs(d.y)<.92,id+' misses landmark '+d.toArray());
 }
}
console.log(f.tiles+' individually shaped tiles, '+f.pavers+' pavers, 3 skylights, 7 facade and garage openings, '+f.roadProbes.length*3+' road/walk probes and 4 cameras');
