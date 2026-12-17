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
const g=scene.getObjectByName('Hauptstraße · Weißes Solarhaus am Saubach');assert(g);
const {faces,panels,wire,slats,posts}=g.userData.solar144;
assert.equal(faces.length,2);assert.equal(panels.length,16);assert.equal(new Set(panels.map(String)).size,16);
assert(slats>150);
assert.equal(g.getObjectsByProperty('name','Solarmodul · feines Zellraster').length,16);
assert.equal(g.getObjectsByProperty('name','Vorgarten · Metallpfosten').length,4);
assert(g.getObjectByName(wire).geometry.getAttribute('position').count>1400);
const ordinary=scene.children.filter(m=>m.userData.owners);
const ray=new T.Raycaster();
let n=0;
for(const d of faces){
 const f=g.getObjectByName(d.name),wall=f.getObjectByName(d.wall);
 const wp=(u,y,z)=>f.localToWorld(new T.Vector3(u,y,z));
 for(const [x,y,w,l] of d.cuts){
  const origin=wp(x,y+.42*l,.63);ray.set(origin,wp(x,y+.42*l,-.3).sub(origin).normalize());
  ray.far=.725;assert(!ray.intersectObject(wall,false).length);
  assert(!ray.intersectObjects(ordinary,false).length,'Generic geometry blocks an opening');
  ray.far=.89;assert(ray.intersectObjects(f.getObjectsByProperty('name','Fenster · zurückgesetzte Verglasung'),false).length);
  n++;
 }
}
assert.equal(n,7);
for(const [x,,z] of posts){
 const names=['Straßen · an Geländedreiecke angepasst','Hauptstraße · Asphalt bis zu den Wohnhäusern'];
 ray.set(new T.Vector3(x,25,z),new T.Vector3(0,-1,0));ray.far=30;
 assert(!ray.intersectObjects(names.map(n=>scene.getObjectByName(n)).filter(Boolean),false).length,'Fence enters street');
}
const d=g.userData.solar144,old=scene.getObjectByName('Hauptstraße Nord · Gehweg und Laterne am Rankengiebel').userData.verge140;
assert(d.R.length>=8);
assert.deepEqual(d.R.at(-1),old.w[0]);
assert.deepEqual(d.border.at(-1),old.wi[0]);
assert.deepEqual(d.walk.at(-1),old.wo[0]);
const walkway=g.getObjectByName('Solarhaus · Fußweganschluss zum Rankengiebel');
const channel=g.getObjectByName('Solarhaus · Granitsaum bündig an der Fahrbahn');
let walkProbes=0;
for(let i=1;i<d.R.length;i++)for(let j=1;j<=7;j++){
 for(const [a,b,o] of [[d.R,d.border,channel],[d.border,d.walk,walkway]]){
  const pos=(k,v)=>lib.MathUtils.lerp(a[k][v],b[k][v],.52);
  const x=lib.MathUtils.lerp(pos(i-1,0),pos(i,0),j/8),z=lib.MathUtils.lerp(pos(i-1,1),pos(i,1),j/8);
  ray.set(new T.Vector3(x,39,z),new T.Vector3(0,-1,0));ray.far=45;
  assert(ray.intersectObject(o,false).length,'Missing walking surface');walkProbes++;
 }
}
console.log(walkProbes+' path and gutter probes, 3 exact shared boundary coordinates.');
assert.equal(typeof els.get('solargiebel144View').onclick,'function');
console.log('PASS: 7 unobstructed recesses, 16 independent solar modules, 150+ shutter slats, chain-link mesh, posts off asphalt and camera shortcut.');
