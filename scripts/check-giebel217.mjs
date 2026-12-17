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
assert.equal(typeof els.get('bergmauer205View')?.onclick,'function');
assert.equal(typeof els.get('giebel217View')?.onclick,'function');
const g=scene.getObjectByName('Äpfinger Straße · beigefarbener Straßengiebel');
const {apertures,roof,road,plinth,h}=g.userData.giebel217;
assert.equal(apertures.length,7);assert.equal(roof.length,2);assert(road.length>=7&&plinth.length>=4);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
for(const {name,front,backing,pos,normal} of apertures){
 const N=new T.Vector3(...normal).normalize();
 ray.set(new T.Vector3(...pos).addScaledVector(N,.71),N.clone().negate());
 assert.equal(ray.intersectObject(front,false).length,0,name);
 const hit=ray.intersectObject(backing,false)[0];assert(hit&&Math.abs(hit.distance-.94)<.001,name);
}
const before=scene.getObjectByName('Äpfinger Straße · östlicher Abzweig').userData.abzweig215.main;
const all=[...before,...road];let samples=0;
for(const m of road){
 const p=m.geometry.attributes.position;
 for(let i=0;i<p.count;i+=12){
  const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,y=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3;
  assert(Math.abs(y-h(x,z)-.035)<.003,'road is not attached to site grade');
  ray.set(new T.Vector3(x,110,z),down);assert.equal(ray.intersectObjects(all,false).length,1,'duplicate roadway');
  samples++;
 }
}
for(const x of [721.39,721.449,721.494,721.55]){
 ray.set(new T.Vector3(x,100,179.58),down);assert.equal(ray.intersectObjects(all,false).length,1,'geometry seam');
}
console.log(JSON.stringify({apertures:apertures.length,roadSamples:samples,roadPatches:road.length,seamSamples:4,status:'pass'}));
