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
const q=scene.getObjectByName('Breite Straße · hintere Hofscheune und Obstwiese');assert.ok(q);
assert.equal(q.getObjectsByProperty('name','Hofseite · breite senkrechte verwitterte Bretter').length,51);
assert.equal(q.getObjectsByProperty('name','Hofwagen · Reifen').length,4);
assert.equal(q.getObjectsByProperty('name','Hofwagen · feiner senkrechter Gitterdraht').length,56);
assert.equal(q.getObjectByName('Zweiter Obstbaum · einzelne Blätter statt runder Krone').count,4620);
assert.equal(q.getObjectByName('Maschinenhalle · einzeln geformte Sicken im Blechdach').count,126);
const apron=q.getObjectByName('Hinterer Hof · durchgehende Kieszunge'),old=scene.getObjectByName('Hofzufahrt · zusammenhängende Kiesfläche'),br=q.getObjectByName('Kiesanschluss bis vor die Maschinenhalle');
assert.ok(apron&&old&&br);
const down=(m,x,z)=>new T.Raycaster(new T.Vector3(x,85,z),new T.Vector3(0,-1,0)).intersectObject(m,false)[0]?.point?.y;
let probes=0;
function seam(near,far,path,tolerance){
 for(let i=1;i<path.length;i++){
  const [a,b]=path.slice(i-1,i+1),dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),nx=-dz/L*.037,nz=dx/L*.037;
  for(let j=1;j<=6;j++){
   const t=j/7,x=T.MathUtils.lerp(a[0],b[0],t),z=T.MathUtils.lerp(a[1],b[1],t);
   const pt=[down(near,x+nx,z+nz),down(near,x-nx,z-nz),down(far,x+nx,z+nz),down(far,x-nx,z-nz)];
   assert.ok(Number.isFinite(pt[0]??pt[1])&&Number.isFinite(pt[2]??pt[3]),'seam geometry absent near '+x+' '+z+' '+pt);
   assert.ok(Math.abs((pt[0]??pt[1])-(pt[2]??pt[3]))<tolerance,'large apron discontinuity '+pt);probes++;
  }
 }
}
seam(apron,old,q.userData.hof78.seam,.025);
seam(apron,br,[[-52.16,-149.28],[-42.55,-147.44],[-38.65,-150.9]],.025);
for(const id of ['breiteRearBarn78View','breiteWagon78View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 const f=(id==='breiteRearBarn78View'?new T.Vector3(-38.64,21,-155.00):new T.Vector3(...q.userData.hof78.wagon).add(new T.Vector3(0,1,0))).project(c);
 assert.ok(Math.abs(f.x)<.92&&Math.abs(f.y)<.92,id+' misses landmark '+f.toArray());
}
console.log('51 boards, 4 tyres, 56 cage wires, 126 roof ribs, '+probes+' shared-apron checks and 4 views');
