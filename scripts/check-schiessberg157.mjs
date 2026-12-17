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
const {surfaces157,built157,plant157,rib157}=g.userData.hof157;
assert.deepEqual(built157.map(d=>[d.id.slice(-2),d.W.length,d.R.length]),[['uD',10,2],['uA',4,1],['uC',5,1],['A6',4,1],['v2',10,2]]);
assert.equal(scene.getObjectByName('Schießberg · Laubbaum am Straßenknick').userData.trees102[0].id,619);
assert.equal(g.getObjectsByProperty('name','Schießberg · sichtbarer Dachversatz zwischen den Sattelbauten').length,4);
assert.equal(surfaces157.length,4);assert.equal(plant157.length,8);
assert.equal(typeof els.get('schiessberg157View').onclick,'function');
assert.deepEqual(surfaces157[0].P[0],rib157[0]);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
const sample=(o,x,z)=>{ray.set(new T.Vector3(x,39,z),down);ray.far=45;return ray.intersectObject(o,false);};
const covers=surfaces157.map(d=>g.getObjectByName(d.n)),old=[...g.userData.hof155.layouts155,...g.userData.hof156.surfaces156].map(d=>g.getObjectByName(d.n));
const street=scene.getObjectByName('Am Schießberg · Fahrbahn bis zum Hof');assert(street);old.push(street);
const a=rib157[0],b=rib157[1];
for(const x of [317.6,318.1,319.2,320.6,322.2]){
 const z=a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
 const p=sample(covers[0],x,z-.052),q=sample(street,x,z+.052);
 assert(p.length&&q.length,'street seam gap');assert(Math.abs(p[0].point.y-q[0].point.y)<.025,'street seam height');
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
for(const [x,z] of [[318,-475.3],[320,-481],[318.6,-486],[318.7,-490],[331.1,-477.4],[336.7,-488.1]])assert(covers.some(o=>sample(o,x,z).length),'visible terrain gap '+x+','+z);
assert(count>100);
console.log('PASS:',count,'surface probes, six terrain/garden probes, five road seam probes, 33 walls and seven roofs.');
