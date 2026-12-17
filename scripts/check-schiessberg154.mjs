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
const road=scene.getObjectByName('Ulmer Straße · durchgehende Fahrbahn am Schießberg');
const {yards154,sheds154,beds154,shared154,newPlantings}=g.userData.hof154;
assert.deepEqual(sheds154.map(d=>[d.key,d.sides154.length,d.roofs154.length]),[['un',4,1],['uj',3,1],['um',4,1]]);
assert.equal(yards154.length,5);assert.equal(beds154.length,2);assert.equal(newPlantings.length,4);
assert.equal(typeof els.get('schiessberg154View').onclick,'function');
const origin=g.userData.hof152.yard153[0];assert.deepEqual(shared154,origin.p.slice(-3,-1));
assert.deepEqual(yards154[0].p.slice(0,2),shared154);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
const sample=(o,x,z)=>{ray.set(new T.Vector3(x,38,z),down);ray.far=45;return ray.intersectObject(o,false);};
const covers=yards154.map(d=>g.getObjectByName(d.n)),old=[road,...g.userData.hof152.yard153.map(d=>g.getObjectByName(d.name)),g.getObjectByName('Östliches Hofhaus · Kieszufahrt auf dem Hang')];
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
for(const [x,z] of [[268.75,-452.4],[267.9,-456.9],[267.5,-462],[268,-470.5],[265.8,-474.9],[273.1,-474.9]])assert(sample(covers[0],x,z).length,'missing yard '+x+','+z);
for(const [x,z] of [[265.412,-451.185],[265.023,-450.588],[265.641,-452.102],[275.365,-477.827]])assert(covers.some(o=>sample(o,x,z).length),'visible terrain gap '+x+','+z);
assert(count>75);
console.log('PASS:',count,'surface probes, six driveway centre probes, exact apron seam and 3 LoD2 sheds.');
