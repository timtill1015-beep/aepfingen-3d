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
const {join153,yard153,dark153}=g.userData.hof152;
assert.equal(join153.length,5);assert.equal(dark153.length,21);
assert.equal(g.getObjectsByProperty('name','Dunkler Giebel · Firstkappe').length,30);
assert.equal(g.getObjectsByProperty('name','Dunkler Giebel · Fallrohr').length,2);
assert.equal(typeof els.get('schiessberg153View').onclick,'function');
assert.equal(scene.getObjectByName('Schießberg · Einzelbaum an der Ulmer Straße').userData.trees102[0].id,720);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
const sample=(o,x,z)=>{ray.set(new T.Vector3(x,38,z),down);ray.far=45;return ray.intersectObject(o,false);};
const gap=g.getObjectByName('Schießberg · geschlossener Wiesenanschluss');
for(const [x,z] of [[243.35,-436.5],[244.55,-440.5],[246.15,-444.0]]){
 assert(sample(gap,x,z).length,'gap not closed '+x+','+z);
 assert(!sample(road,x,z).length,'grass overlaps road');
}
const covers=yard153.map(d=>g.getObjectByName(d.name));
let count=0;
for(const o of covers){
 const p=o.geometry.getAttribute('position');
 for(let i=0;i<p.count;i+=3){
  const area=(p.getX(i+1)-p.getX(i))*(p.getZ(i+2)-p.getZ(i))-(p.getZ(i+1)-p.getZ(i))*(p.getX(i+2)-p.getX(i));
  if(Math.abs(area)<.006)continue;
  const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3;
  assert(sample(o,x,z).length);assert(!sample(road,x,z).length,'pavement overlays road '+x+','+z);
  for(const other of covers)if(other!==o)assert(!sample(other,x,z).length,'new surfaces double up');
  count++;
 }
}
assert(count>40);
console.log('PASS:',count,'surface probes, three strip-gap probes, 21 official shell faces, gutter details and photo point.');
