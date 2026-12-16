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
const q=scene.getObjectByName('Berblingerstraße · weißes Haus mit grauem Vorbau');assert.ok(q);
const f=q.userData.h88;assert.equal(f.refs.length,8);assert.ok(f.stoneCount>1700);
const V=(x,y,z)=>new T.Vector3(x,y,z),down=(m,x,z)=>new T.Raycaster(V(x,85,z),V(0,-1,0)).intersectObject(m,false)[0]?.point?.y;
for(const {name,p,normal,k} of f.refs){
 const at=new T.Vector3(...p),out=V(normal[0],0,normal[1]);
 const ray=new T.Raycaster(at.clone().addScaledVector(out,1),out.clone().negate(),0,1.35);
 assert.equal(ray.intersectObject(q.getObjectByName(name),false).length,0,name+' blocks '+k);
 assert.ok(ray.intersectObjects(q.children,false).some(x=>x.distance>1.015),'opening lacks joinery: '+k);
}
assert.equal(q.getObjectByName('Nachbarhaus · 32 angenäherte Solarmodule').count,32);
const yard=q.getObjectByName('Weißes Haus · durchgehend gepflasterte Auffahrt'), walk=q.getObjectByName('Wohnseite · verlängerter Gehweg bis zur gelben Garage'),next=scene.getObjectByName('Wohnseite · durchgehender Gehweg');
const [A,B]=f.checks,dx=B[0]-A[0],dz=B[1]-A[1],L=Math.hypot(dx,dz),nx=-dz/L*.067,nz=dx/L*.067;
for(let j=1;j<=23;j++){
 const t=j/24,x=T.MathUtils.lerp(A[0],B[0],t),z=T.MathUtils.lerp(A[1],B[1],t);
 const p=down(yard,x+nx,z+nz)??down(yard,x-nx,z-nz),r=down(walk,x+nx,z+nz)??down(walk,x-nx,z-nz);
 assert.ok(Number.isFinite(p)&&Number.isFinite(r)&&Math.abs(p-r)<.035,'open driveway transition '+[x,z,p,r]);
}
const [S,E]=f.join;
for(let j=1;j<=9;j++){
 const t=j/10,x=T.MathUtils.lerp(S[0],E[0],t),z=T.MathUtils.lerp(S[1],E[1],t);
 const X=dx/L*.073,Z=dz/L*.073;
 const p=down(walk,x-X,z-Z),r=down(next,x+X,z+Z);
 assert.ok(Number.isFinite(p)&&Number.isFinite(r)&&Math.abs(p-r)<.018,'sidewalk stop between houses '+[x,z,p,r]);
}
assert.ok(f.curb.length>=48);
for(const id of ['weissesHaus88View','weisseGarage88View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 const d=V(-116.51,id==='weissesHaus88View'?17.9:16.5,-301.02).project(c);
 assert.ok(Math.abs(d.x)<.92&&Math.abs(d.y)<.92,id+' misses landmark '+d.toArray());
}
console.log(f.stoneCount+' individual pavers, 8 facade openings, 23 driveway probes, 9 sidewalk continuity probes, 4 views');
