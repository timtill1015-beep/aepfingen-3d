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
const {surfaces161,built161,shrubs161,aushubEast161,lawn161}=g.userData.hof161;
assert.deepEqual(built161.map(d=>[d.key,d.W.length,d.R.length]),[['d7',8,1],['d6',3,1],['d8',2,1],['d9',4,1],['d4',4,1],['d5',9,1],['de',2,1]]);
assert.equal(shrubs161.length,14);
assert.equal(typeof els.get('schiessberg161View').onclick,'function');
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
const sample=(o,x,z)=>{ray.set(new T.Vector3(x,39,z),down);ray.far=45;return ray.intersectObject(o,false);};
const covers=surfaces161.map(d=>g.getObjectByName(d.n)),old=g.userData.hof160.surfaces160.map(d=>g.getObjectByName(d.n));
const street=scene.getObjectByName('Auhaldenstraße · Fahrbahn am Gartenweg'),walk=scene.getObjectByName('Schießberg · schmaler Weg am Ortsrand');
assert(street&&walk);old.push(street,walk);
const edge=z=>{
 for(let i=1;i<aushubEast161.length;i++){
  const p=aushubEast161[i-1],q=aushubEast161[i];if(z>=p[1]&&z<=q[1])return p[0]+(q[0]-p[0])*(z-p[1])/(q[1]-p[1]);
 }
 throw new Error('point outside surveyed lane '+z);
};
let seams=0;
for(const [o,zs] of [[covers[0],[-532.8,-531.8,-530.7,-529.35,-528.03,-525.1,-522.2]],[covers[1],[-503.5,-502.5,-501.6,-500.4,-498.7,-496.5]]]){
 for(const z of zs){
  const x=edge(z),w=sample(o,x+.045,z),r=sample(street,x-.045,z);
  assert(w.length&&r.length,'road gap '+x+','+z);
  assert(!sample(o,x-.045,z).length&&!sample(street,x+.045,z).length,'overlapping driveway lip');
  assert(Math.abs(w[0].point.y-r[0].point.y)<.022,'height jump');
  seams++;
 }
}
const checkz=-508.08,checkx=edge(checkz);
assert(sample(covers[2],checkx+.32,checkz).length,'preserve green frontage opposite path');
for(const [x,z] of lawn161)assert(sample(covers[2],x,z).length,'lawn sample '+x+','+z);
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
console.log('PASS:',count,'surface probes,',seams,'driveway seam probes, 32 walls and seven flat roofs.');
