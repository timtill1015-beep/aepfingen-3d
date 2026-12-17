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
const {surfaces156,built156,plant156,roadCap156}=g.userData.hof156;
assert.deepEqual(built156.map(d=>[d.key,d.W.length,d.R.length]),[['uo',13,3],['up',4,1],['uz',4,1]]);
assert.equal(surfaces156.length,4);assert.equal(plant156.length,8);
assert.equal(typeof els.get('schiessberg156View').onclick,'function');
assert.deepEqual(surfaces156[2].P.slice(5,7),roadCap156);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
const sample=(o,x,z)=>{ray.set(new T.Vector3(x,39,z),down);ray.far=45;return ray.intersectObject(o,false);};
const covers=surfaces156.map(d=>g.getObjectByName(d.n)),old=[...g.userData.hof154.yards154,...g.userData.hof155.layouts155].map(d=>g.getObjectByName(d.n));
const street=scene.getObjectByName('Am Schießberg · Fahrbahn bis zum Hof');assert(street);
const midpoint=roadCap156[0].map((v,i)=>(v+roadCap156[1][i])/2);
for(const offset of [.18,.52,.86]){
 const P=roadCap156[0].map((v,i)=>T.MathUtils.lerp(v,roadCap156[1][i],offset));
 const a=sample(covers[2],P[0]-.042,P[1]),b=sample(street,P[0]+.042,P[1]);
 assert(a.length&&b.length,'road connection gap');
 assert(Math.abs(a[0].point.y-b[0].point.y)<.024,'road seam height');
}
old.push(street);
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
for(const [x,z] of [[288,-465.4],[294,-467.8],[302,-470.8],[314.9,-470.6],[316.85,-471.1],[317.0,-469.4]])assert(covers.some(o=>sample(o,x,z).length),'visible terrain gap '+x+','+z);
assert(count>100);
console.log('PASS:',count,'surface probes, six seam/pocket probes, 21 external walls and five roof planes.');
