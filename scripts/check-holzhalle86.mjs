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
const q=scene.getObjectByName('Berblingerstraße · Holzhalle mit vier Toren');assert.ok(q);
const f=q.userData.hall86;assert.equal(f.apertures.filter(a=>a.k==='gate').length,4);assert.equal(f.apertures.filter(a=>a.k==='win').length,5);
assert.equal(q.getObjectsByProperty('name','Tor · einzelnes getöntes Sichtfeld').length,16);
assert.ok(f.boardCount>600,'missing cladding');
const V=(x,y,z)=>new T.Vector3(x,y,z);
for(const {name,p,normal,k} of f.apertures){
 const at=new T.Vector3(...p),out=V(normal[0],0,normal[1]);
 const ray=new T.Raycaster(at.clone().addScaledVector(out,1),out.clone().negate(),0,1.37);
 assert.equal(ray.intersectObject(q.getObjectByName(name),false).length,0,name+' blocks '+k);
 assert.ok(ray.intersectObjects(q.children,false).some(x=>x.distance>1.012),'opening lacks joinery: '+k);
}
const yard=q.getObjectByName('Hof · helle Betonplatte vor den vier Toren'), gravel=q.getObjectByName('Hof · flacher Kiesanschluss zum Holzplatz');
const down=(m,x,z)=>new T.Raycaster(V(x,85,z),V(0,-1,0)).intersectObject(m,false)[0]?.point?.y;
assert.ok(Number.isFinite(down(yard,...f.land)));
for(let i=4;i<7;i++){
 const a=f.apron[i],b=f.apron[i+1],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),nx=-dz/L*.075,nz=dx/L*.075;
 for(let j=1;j<=7;j++){
  const t=j/8,x=T.MathUtils.lerp(a[0],b[0],t),z=T.MathUtils.lerp(a[1],b[1],t);
  const p=down(yard,x+nx,z+nz)??down(yard,x-nx,z-nz),r=down(gravel,x+nx,z+nz)??down(gravel,x-nx,z-nz);
  assert.ok(Number.isFinite(p)&&Number.isFinite(r)&&Math.abs(p-r)<.07,'open apron transition '+[x,z,p,r]);
 }
}
for(const id of ['holzhalle86View','holztore86View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 const d=V(-163.66,18.75,-289.58).project(c);
 assert.ok(Math.abs(d.x)<.92&&Math.abs(d.y)<.92,id+' misses landmark '+d.toArray());
}
console.log(f.boardCount+' board segments, 9 facade cutouts, 16 gate panes, 21 approach seam probes, 4 views');
