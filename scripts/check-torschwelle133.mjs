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
const g=scene.getObjectByName('Bachstraße · Torschwelle und schmaler Vortritt');
assert(g);
const {basis,u,depth,sill}=g.userData.apron133;
const [dx,dz,bx,bz]=basis;
const p=(u,d)=>new T.Vector3(bx+dx*u+dz*d,35,bz+dz*u-dx*d);
const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
const a=g.getObjectByName('Toranschluss · ebene Steinschwelle'), b=g.getObjectByName('Toranschluss · schmaler mineralischer Vortritt');
const grass=scene.getObjectByName('Balkonhaus · begrünte Vorfläche'),plinth=g.getObjectByName('Traufwand · geländefolgender Sockel');
assert(a&&b&&grass&&plinth);
assert(depth<.75,'not an inferred driveway');
const test=(u,d,o)=>{ray.ray.origin.copy(p(u,d));return ray.intersectObjects(o,false);};
let probes=0,largest=0;
for(let i=1;i<=21;i++){
 const x=u[0]+(u[1]-u[0])*i/22;
 let prev=null;
 for(let j=1;j<=32;j++){
  const d=depth*j/33,hit=test(x,d,[a,b,grass])[0];
  assert(hit&&hit.object!==grass,'grass intersects threshold');
  assert.equal(new Set(test(x,d,[a,b,grass]).map(h=>h.object)).size,1,'finish layers overlap');
  if(d<.18)assert(Math.abs(hit.point.y-sill)<.00025,'sill must be level');
  if(prev)largest=Math.max(largest,Math.abs(prev-hit.point.y));
  prev=hit.point.y;probes++;
 }
 const garden=test(x,depth+.003,[grass])[0];
 assert(garden&&Math.abs(garden.point.y-prev)<.005,'apron should meet lawn without a lip');
}
assert(largest<.006);
const house=scene.getObjectByName('Bachstraße · Backstein-Traufwand am Spielgarten');
const gate=house.userData.facade132.openings.find(e=>e[4]==='gate');
assert(Math.abs(house.position.y+gate[1]-sill-.004)<.001,'door bottom flush with the sill');
const face=plinth.geometry.attributes.position;
assert(face.count>300);
els.get('farmSill133View').onclick();
frame(performance.now());
assert(Math.abs(lastRender.camera.position.x-p(6.9,4.65).x)<.02);
console.log('PASS: '+probes+' sill/apron points, no doubled covering; door sill match and garden connection');
