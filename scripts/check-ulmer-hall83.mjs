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
const q=scene.getObjectByName('Ulmer Straße · Gewerbehalle mit verglasten Sektionaltoren');assert.ok(q);
const f=q.userData.hall83;assert.equal(f.refs.length,9);assert.equal(f.refs.filter(v=>v.k==='garage').length,2);
assert.equal(q.getObjectsByProperty('name','Sektionaltor · einzelnes Glasfeld').length,30);
assert.equal(q.getObjectsByProperty('name','Bürofenster · außenliegender Rollladenkasten').length,5);
for(const {name,p,normal,k} of f.refs){
 const at=new T.Vector3(...p),out=new T.Vector3(...normal);
 const ray=new T.Raycaster(at.clone().addScaledVector(out,1),out.clone().negate(),0,1.45);
 assert.equal(ray.intersectObject(q.getObjectByName(name),false).length,0,name+' blocks '+k);
 assert.ok(ray.intersectObjects(q.children,false).some(x=>x.distance>1.025),'opening lacks joinery: '+k);
}
assert.equal(f.details.length,2);
assert.ok(f.details[1].start-f.details[0].start-8.1>1.5,'no walkway between PV fields');
const roof=q.getObjectByName('Halle · flach geneigtes amtliches Pultdach'),pv=new T.Matrix4(),v=new T.Vector3();
for(let i=1;i<=2;i++){
 const a=q.getObjectByName('Dach · PV-Feld '+i+' mit einzelnen Modulen');assert.equal(a.count,90);
 for(let j=0;j<a.count;j++){
  a.getMatrixAt(j,pv);v.setFromMatrixPosition(pv);
  const hits=new T.Raycaster(v.clone(),new T.Vector3(0,-1,0)).intersectObject(roof,false);
  assert.ok(hits.length&&hits[0].distance<.31,'module not on hall roof: '+i+','+j);
 }
}
const a=q.getObjectByName('Halle · durchgehend befestigter Hof'),th=q.getObjectByName('Halle · Anschluss der Einfahrt an An der Schnellstraße'),
 road=scene.getObjectByName('Straßen · an Geländedreiecke angepasst');
const roads85=['Berblingerstraße · anschließende Fahrbahnen','Berblingerstraße · durchgehende texturierte Fahrbahn'].map(n=>scene.getObjectByName(n)).filter(Boolean);
const down=(m,x,z)=>{
 const ray=new T.Raycaster(new T.Vector3(x,85,z),new T.Vector3(0,-1,0));
 return ray.intersectObjects(m===road?[m,...roads85]:[m],false)[0]?.point?.y;
};
for(const [A,B,left,right] of [[f.throat[0],f.throat[3],a,th],[f.throat[1],f.throat[2],road,th]]){
 const dx=B[0]-A[0],dz=B[1]-A[1],L=Math.hypot(dx,dz),nx=-dz/L*.057,nz=dx/L*.057;
 for(let j=1;j<=9;j++){
  const t=j/10,x=T.MathUtils.lerp(A[0],B[0],t),z=T.MathUtils.lerp(A[1],B[1],t);
  const p=down(left,x+nx,z+nz)??down(left,x-nx,z-nz),q=down(right,x+nx,z+nz)??down(right,x-nx,z-nz);
  assert.ok(Number.isFinite(p)&&Number.isFinite(q)&&Math.abs(p-q)<.025,'open driveway transition '+[x,z,p,q]);
 }
}
for(const id of ['ulmerHall83View','ulmerHallGates83View','ulmerHallRoof83View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 const d=(id==='ulmerHall83View'?new T.Vector3(...f.main):id==='ulmerHallRoof83View'?new T.Vector3(-169.5,23.1,-185.7):new T.Vector3(...f.refs.find(p=>p.k==='garage').p)).project(c);
 assert.ok(Math.abs(d.x)<.92&&Math.abs(d.y)<.92,id+' misses landmark '+d.toArray());
}
console.log('9 wall cutouts, 30 gate panes, 180 supported PV modules, 18 apron/road seam checks, 6 views');
