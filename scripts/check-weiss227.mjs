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
assert.equal(typeof els.get('weiss227View')?.onclick,'function');
const g=scene.getObjectByName('L266 · weißer Fenstergiebel am Abzweig');
const {apertures,roof,stone,fence,greenhouse,walk,road,court,h}=g.userData.giebel227;
assert.equal(apertures.length,13);assert.equal(roof.length,2);assert.equal(greenhouse.length,24);
assert(stone.length>=65&&fence.length>=120&&road.length>=7&&walk.length===1&&court.length===2);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
for(const {n,front,back,pos,normal,dp} of apertures){
 const N=new T.Vector3(...normal).normalize();
 ray.set(new T.Vector3(...pos).addScaledVector(N,.68),N.clone().negate());
 assert.equal(ray.intersectObject(front,false).length,0,n);
 const hit=ray.intersectObject(back,false)[0];assert(hit&&Math.abs(hit.distance-(.68+dp))<.002,n);
}
const old=scene.getObjectByName('Dürnachweg · Solarscheune mit langem Vorplatz').userData.halle225.road;
const all=[...old,...road],at=(x,z,G=all)=>{ray.set(new T.Vector3(x,110,z),down);return ray.intersectObjects(G,false);};
for(const [x,z] of [[953,234.17],[956.92,234.08],[957.37,234.03],[958.6,239.1],[969.34,231.53],[981.8,225.70]])assert.equal(at(x,z).length,1,`gap or duplicate at ${x} ${z}`);
let t=0;
for(const m of [...road,...court,...walk]){
 const p=m.geometry.attributes.position;
 for(let i=0;i<p.count;i+=21){
  const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,y=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3;
  assert(Math.abs(y-h(x,z)-.037)<.003,'surface not attached to ground');
  assert.equal(at(x,z,[...all,...court,...walk]).length,1,'hardscape overlaps');t++;
 }
}
console.log(JSON.stringify({apertures:apertures.length,stoneTrim:stone.length,greenhousePanes:greenhouse.length,fenceSlats:fence.length,surfaceTests:t,status:'pass'}));
