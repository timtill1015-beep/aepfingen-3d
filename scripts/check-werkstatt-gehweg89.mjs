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
const q=scene.getObjectByName('Berblingerstraße · durchgehender Gehweg und Werkstatt');assert.ok(q);
const f=q.userData.h89;assert.equal(f.refs.length,4);assert.ok(f.curbs.length>=78);
assert.equal(q.getObjectsByProperty('name','Werkstatttor · einzelnes Sichtfenster').length,6);
const V=(x,y,z)=>new T.Vector3(x,y,z),down=(m,x,z)=>new T.Raycaster(V(x,85,z),V(0,-1,0)).intersectObject(m,false)[0]?.point?.y;
for(const {p,normal,k} of f.refs){
 const at=new T.Vector3(...p),out=V(normal[0],0,normal[1]);
 const ray=new T.Raycaster(at.clone().addScaledVector(out,1),out.clone().negate(),0,1.35);
 assert.equal(ray.intersectObject(q.getObjectByName('Werkstattgiebel · Blechfassade mit ausgesparten Öffnungen'),false).length,0,'cladding blocks '+k);
 assert.ok(ray.intersectObjects(q.children,false).some(x=>x.distance>1.015),'opening lacks joinery: '+k);
}
const fresh=q.getObjectByName('Berblingerstraße · geschlossener Gehweg zwischen Gewerbe und Wohnhäusern');
const apron=q.getObjectByName('Werkstatt · deutlich abgesetzter Pflasterhof'),corner=scene.getObjectByName('Berblingerstraße · Gehweg auf der Wohnseite');
const old=scene.getObjectByName('Wohnseite · verlängerter Gehweg bis zur gelben Garage');
const road=scene.getObjectByName('Berblingerstraße · anschließende Fahrbahnen'),[a,b]=f.axis;
for(const [A,B,left,right] of [[...f.begin,corner,fresh],[...f.end,fresh,old]]){
 for(let j=1;j<=11;j++){
  const t=j/12,x=T.MathUtils.lerp(A[0],B[0],t),z=T.MathUtils.lerp(A[1],B[1],t);
  const c=down(left,x-a*.075,z-b*.075),d=down(right,x+a*.075,z+b*.075);
  assert.ok(Number.isFinite(c)&&Number.isFinite(d)&&Math.abs(c-d)<.032,'open sidewalk joint '+[x,z,c,d]);
 }
}
const [S,E]=f.drive,nx=-b*.074,nz=a*.074;
for(let j=1;j<=17;j++){
 const t=j/18,x=T.MathUtils.lerp(S[0],E[0],t),z=T.MathUtils.lerp(S[1],E[1],t);
 const p=down(fresh,x-nx,z-nz),r=down(apron,x+nx,z+nz);
 assert.ok(Number.isFinite(p)&&Number.isFinite(r)&&Math.abs(p-r)<.035,'open driveway transition '+[x,z,p,r]);
}
assert.ok(!down(road,...f.fixtures),'lamppost in carriageway');
for(const id of ['gehweg89View','werkstatt89View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 const d=(id==='gehweg89View'?V(-136.48,16.75,-281.4):V(-136.52,20.0,-274.38)).project(c);
 assert.ok(Math.abs(d.x)<.92&&Math.abs(d.y)<.92,id+' misses landmark '+d.toArray());
}
console.log(f.curbs.length+' curb sections, symmetrical sidewalk joint scans (22), 17 driveway probes, 4 facade apertures, 4 views');
