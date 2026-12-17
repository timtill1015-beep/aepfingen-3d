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
let frame,rendererOpts;
globalThis.fakeThree={...lib,
 WebGLRenderer:class {
  constructor(opts){rendererOpts=opts} shadowMap={};capabilities={getMaxAnisotropy:()=>1};domElement=element();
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
const g=scene.getObjectByName('Am Schießberg · Winkelgiebel und zweite Hofzufahrt');
const {surfaces164,shrubs164,mozartFork164,mozartMouth164}=g.userData.hof164;
assert.equal(shrubs164.length,13);
assert.equal(typeof els.get('schiessberg164View').onclick,'function');
assert.deepEqual(scene.getObjectByName('Mozartweg · Baum am Feldrain').userData.trees102.map(t=>t.id),[448]);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
const sample=(o,x,z)=>{ray.set(new T.Vector3(x,39,z),down);ray.far=45;return ray.intersectObject(o,false);};
const covers=surfaces164.map(d=>g.getObjectByName(d.n)),old=g.userData.hof162.surfaces162.map(d=>g.getObjectByName(d.n));
const west=scene.getObjectByName('Auhaldenstraße · Fahrbahn am Feuerwehrhof'),mozart=scene.getObjectByName('Mozartweg · Fahrbahn und Dreiwegeanschluss');
assert(west&&mozart);old.push(west,mozart);
let seams=0;
for(const arm of [mozartFork164.west,mozartFork164.east,mozartFork164.south]){
 for(const t of [.1,.24,.5,.75,.9]){
  const p=arm.rib[0].map((x,i)=>x+(arm.rib[1][i]-x)*t);
  for(const d of [-.21,-.055,.055,.21]){
   const q=p.map((x,i)=>x+arm.u[i]*d),found=sample(west,...q).length+sample(mozart,...q).length;
   assert.equal(found,1,'missing or doubled surface at '+q);
   seams++;
  }
 }
}
const cap=g.userData.hof162.road165Ribs162[0];
for(const t of [.1,.3,.5,.7,.9]){
 const p=cap[0].map((x,i)=>x+(cap[1][i]-x)*t);
 assert.equal(sample(west,p[0]-.06,p[1]).length,1,'western road step');
 assert.equal(sample(mozart,p[0]+.06,p[1]).length,1,'Mozartweg road step');
 assert.equal(sample(west,p[0]+.06,p[1]).length+sample(mozart,p[0]-.06,p[1]).length,0,'road name transition overlaps');
}
for(const [x,z] of [[504,-586],[517,-589],[529,-591],[490,-585]]){
 assert(sample(covers[3],x,z).length,'missing grass separator');
 assert(!sample(covers[0],x,z).length,'bright area overruns grass boundary');
}
let count=0;
for(const o of covers){
 const p=o.geometry.getAttribute('position');
 for(let i=0;i<p.count;i+=3){
  const area=(p.getX(i+1)-p.getX(i))*(p.getZ(i+2)-p.getZ(i))-(p.getZ(i+1)-p.getZ(i))*(p.getX(i+2)-p.getX(i));
  if(Math.abs(area)<.014)continue;
  const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3;
  assert(sample(o,x,z).length);
  for(const other of [...covers,...old])if(other!==o)assert(!sample(other,x,z).length,other.name+' vs '+o.name+' '+x+','+z);
  count++;
 }
}
assert(count>190);
console.log('PASS:',count,'surface probes,',seams,'junction seam probes and one measured tree.');
