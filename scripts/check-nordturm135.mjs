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
const g=scene.getObjectByName('Hauptstraße Nord · weißer Turm mit Ziegeldach');
assert(g);
const labels=[];g.traverse(o=>labels.push(o.name));
assert.equal(labels.filter(x=>x.startsWith('Kalkputz · amtliche')).length,5);
assert.equal(labels.filter(x=>x.startsWith('Steildach · Tonziegel')).length,2);
assert.equal(labels.filter(x=>x.startsWith('Kabelschlaufe')).length,8);
const vent=g.getObjectByName('Westgiebel · Öffnung im Kalkputz');
const ray=new T.Raycaster();
const outside=(u,y)=>vent.parent.localToWorld(new T.Vector3(u,y,-1));
const target=(u,y)=>vent.parent.localToWorld(new T.Vector3(u,y,1));
ray.set(outside(1.44,18.83),target(1.44,18.83).sub(outside(1.44,18.83)).normalize());
assert.equal(ray.intersectObject(vent,false).length,0,'gable opening is not a painted patch');
assert(ray.intersectObject(g.getObjectByName('Lüftung · dunkle Rückwand'),false).length);
ray.far=1.10;
assert.equal(ray.intersectObjects(scene.children.filter(m=>m.userData.owners),false).length,0,'old LoD2 shell overlaps the new gable');
ray.far=Infinity;
const old=scene.getObjectByName('Hauptstraße Nord · Fahrbahn');
const road=scene.getObjectByName('Hauptstraße Nord · durchgehender Asphalt am Turm');
const gutter=scene.getObjectByName('Hauptstraße Nord · bündige Pflasterrinne');
const path=scene.getObjectByName('Hauptstraße Nord · Gehweg zum Turm');
const west=scene.getObjectByName('Hauptstraße Nord · westlicher Gehweg zum Turm');
assert(old&&road&&gutter&&path&&west);
const cast=(x,z,meshes)=>{ray.set(new T.Vector3(x,40,z),new T.Vector3(0,-1,0));return ray.intersectObjects(meshes,false);};
let probes=0;
for(let i=1;i<100;i++){
 const t=i/100,x=110.8+9.8*t,z=-145.9+1.65*t;
 const a=cast(x-.015,z+.084,[old,road]),b=cast(x+.015,z-.084,[old,road]);
 assert(a.length&&b.length,'missing ground at exact road seam');
 assert(a[0].object===old&&b[0].object===road,'road seam crosses into the wrong surface');
 assert(Math.abs(a[0].point.y-b[0].point.y)<.06);
 probes+=2;
}
for(const [x,z] of [[120.0,-156],[123,-168],[126,-179],[130,-189],[132,-201]])assert(cast(x,z,[road]).length);
const lamp=g.getObjectByName('Hauptstraße Nord · Glockenleuchte neben dem Turm').position;
assert(!cast(lamp.x,lamp.z,[road]).length,'lamp stands in the carriageway');
assert(cast(lamp.x,lamp.z,[path]).length,'lamp is not on the new footway');
console.log('PASS: '+probes+' road-seam probes; exact gable hole, 8 cable loops, lamp on footway');
