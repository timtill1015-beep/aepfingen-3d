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
assert.equal(typeof els.get('wohn224View')?.onclick,'function');
const g=scene.getObjectByName('L266 · Wohnhof mit Holzläden und Dachfenstern');
const {apertures,roof,skylights,gates,shutters,fence,court,gabion,h}=g.userData.hof224;
assert.equal(apertures.length,7);assert.equal(roof.length,7);assert.equal(skylights.length,2);
assert(gates.length>=45&&shutters.length===8&&fence.length>=120&&court.length===3&&gabion);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
for(const {n,front,back,pos,normal,dp} of apertures){
 const N=new T.Vector3(...normal).normalize();
 ray.set(new T.Vector3(...pos).addScaledVector(N,.68),N.clone().negate());
 assert.equal(ray.intersectObject(front,false).length,0,n);
 const hit=ray.intersectObject(back,false)[0];assert(hit&&Math.abs(hit.distance-(.68+dp))<.002,n);
}
for(const {surface,back,center:[x,y,z]} of skylights){
 ray.set(new T.Vector3(x,85,z),down);
 assert.equal(ray.intersectObject(surface,false).length,0,'roof not cut under skylight');
 const hit=ray.intersectObject(back,false)[0];assert(hit&&Math.abs(y-hit.point.y-.105)<.02,'missing skylight recess');
}
let t=0;
for(const m of court){
 const p=m.geometry.attributes.position;
 for(let i=0;i<p.count;i+=12){
  const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,y=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3;
  assert(Math.abs(y-h(x,z)-.037)<.003,'court is not terrain-conforming');
  ray.set(new T.Vector3(x,85,z),down);assert.equal(ray.intersectObjects(court,false).length,1,'overlapping patio');t++;
 }
}
console.log(JSON.stringify({apertures:apertures.length,skylights:skylights.length,gateBoards:gates.length,shutters:shutters.length,fenceSlats:fence.length,courtTests:t,status:'pass'}));
