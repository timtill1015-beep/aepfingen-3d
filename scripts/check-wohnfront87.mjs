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
const q=scene.getObjectByName('Berblingerstraße · Wohngiebel und gelbe Doppelgarage');assert.ok(q);
const f=q.userData.h87;assert.equal(f.refs.length,10);
const V=(x,y,z)=>new T.Vector3(x,y,z),down=(m,x,z)=>new T.Raycaster(V(x,85,z),V(0,-1,0)).intersectObject(m,false)[0]?.point?.y;
for(const {name,p,normal,k} of f.refs){
 const at=new T.Vector3(...p),out=V(normal[0],0,normal[1]);
 const ray=new T.Raycaster(at.clone().addScaledVector(out,1),out.clone().negate(),0,1.35);
 assert.equal(ray.intersectObject(q.getObjectByName(name),false).length,0,name+' blocks '+k);
 const hits=ray.intersectObjects(q.children,false).filter(x=>x.distance>1.015);
 if(k==='open'){
  assert.equal(hits.length,0,'open garage is blocked');
  ray.far=5.8;assert.ok(ray.intersectObject(q.getObjectByName('Offene Garage · Rückwand'),false).length);
 }else assert.ok(hits.length,'opening lacks joinery: '+k);
}
const yard=q.getObjectByName('Einfahrt · gepflasterter Garagen- und Eingangshof'), walk=q.getObjectByName('Wohnseite · durchgehender Gehweg'),street=scene.getObjectByName('Berblingerstraße · anschließende Fahrbahnen');
for(const ramp of q.getObjectsByProperty('name','Doppelgarage · flache Rampe vom Pflaster zur Schwelle')){
 const pos=ramp.geometry.attributes.position;
 for(const i of [0,1]){
  const x=pos.getX(i),z=pos.getZ(i),y=pos.getY(i),base=down(yard,x,z);
  assert.ok(Number.isFinite(base)&&Math.abs(y-base)<.018,'ramp suspended above the driveway '+[x,z,y,base]);
 }
}
const [A,B]=f.checks,dx=B[0]-A[0],dz=B[1]-A[1],L=Math.hypot(dx,dz),nx=-dz/L*.067,nz=dx/L*.067;
for(let j=1;j<=23;j++){
 const t=j/24,x=T.MathUtils.lerp(A[0],B[0],t),z=T.MathUtils.lerp(A[1],B[1],t);
 const p=down(yard,x+nx,z+nz)??down(yard,x-nx,z-nz),r=down(walk,x+nx,z+nz)??down(walk,x-nx,z-nz);
 assert.ok(Number.isFinite(p)&&Number.isFinite(r)&&Math.abs(p-r)<.035,'open driveway transition '+[x,z,p,r]);
}
const [S,E]=f.roadPoints;
for(let j=1;j<=10;j++){
 const t=j/11,x=T.MathUtils.lerp(S[0],E[0],t),z=T.MathUtils.lerp(S[1],E[1],t);
 assert.ok(Number.isFinite(down(street,x-nx*2,z-nz*2))&&Number.isFinite(down(walk,x+nx*2,z+nz*2)),'street and walk do not share curb '+[x,z]);
}
assert.ok(!down(street,...f.mast),'light mast in carriageway');
assert.ok(f.curb.length>=47);
for(const id of ['wohnfront87View','einfahrt87View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 const d=V(-96.4,id==='wohnfront87View'?18.94:15.5,-331.52).project(c);
 assert.ok(Math.abs(d.x)<.92&&Math.abs(d.y)<.92,id+' misses landmark '+d.toArray());
}
console.log('10 facade openings, open-garage cavity, 23 driveway probes, 10 curb probes, 4 views');
