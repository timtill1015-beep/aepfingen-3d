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
frame(performance.now());
const {scene}=lastRender,T=lib;scene.updateMatrixWorld(true);
const q=scene.getObjectByName('Hauptstraße · Einmündung mit Gehwegen und Vorplätzen');assert.ok(q);
const f=q.userData.h107,V=(x,y,z)=>new T.Vector3(x,y,z),R=(ms,p)=>new T.Raycaster(V(p[0],95,p[1]),V(0,-1,0)).intersectObjects(ms,false)[0]?.point.y;
const joint=scene.getObjectByName('Hauptstraße · lückenlose Vierwege-Einmündung'),
 sides=scene.getObjectsByProperty('name','Ulmer Straße · Brückenzufahrt').concat(['Ulmer Straße · durchgehende Fahrbahn am Fachwerkgiebel','Hauptstraße · Asphalt bis zu den Wohnhäusern'].map(n=>scene.getObjectByName(n)));
assert.ok(joint&&sides.every(Boolean)&&f.numCurb>210&&f.numPaver>900&&f.sidewalks.length===4);
for(const [i,[a,b]] of f.arms.entries()){
 const C=a.map((x,j)=>.5*(x+b[j])),D=f.center.map((x,j)=>x-C[j]),l=Math.hypot(...D);
 for(let k=1;k<7;k++){
  const p=a.map((x,j)=>x+(b[j]-x)*k/7),e=.044;
  const over=p.map((x,j)=>x+e*D[j]/l),adj=p.map((x,j)=>x-e*D[j]/l);
  assert.ok(Math.abs(R([joint],over)-R(sides,adj))<.035,'approach seam mismatch '+i+' '+k+' '+R([joint],over)+' '+R(sides,adj));
 }
}
assert.ok(Number.isFinite(R(sides,[63.0,-366.28])),'east leg invisible with orthophoto on');
const ramp=q.getObjectByName('Weißes Eckhaus · geneigter Anschluss an das Holztor'),
  terrain=scene.getObjectByName('Gelände · nahtlose Kacheln').children;
assert.ok(R([ramp],f.threshold)-R(terrain,f.threshold)>.31);
assert.ok(Math.abs(R([ramp],f.drive)-R(terrain,f.drive)-.05)<.035);
for(const id of ['hauptEinmuendung107View','hauptGehwege107View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);const p=V(f.center[0],10,f.center[1]).project(c);assert.ok(Math.abs(p.x)<.94&&Math.abs(p.y)<.94);
}
console.log(f.numCurb+' curb stones, '+f.numPaver+' edge pavers; 24 arm seam checks and 2 ramp ends');
