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
assert.equal(typeof els.get('brueckenkopf230View')?.onclick,'function');
const g=scene.getObjectByName('Sulmingen · Holzgiebel und durchgehende Gehwege');
const {holes,roof,board,walk,curb,ribs,normals,h}=g.userData.kopf230;
assert.equal(holes.length,4);assert.equal(roof.length,4);assert(board.length>107);assert.equal(walk.length,4);assert.equal(curb.length,4);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),bridge=scene.getObjectByName('Sulmingen · weißer Giebel und Dürnachbrücke').userData.sulmingen229;
for(const {m,inside,p,n} of holes){
 const N=new T.Vector3(n[0],0,n[1]).normalize();ray.set(new T.Vector3(...p).addScaledVector(N,.71),N.clone().negate());
 assert.equal(ray.intersectObject(m).length,0,'opening obstructed by front wall');
 assert(ray.intersectObject(inside).some(hit=>hit.distance>.92&&hit.distance<.97),'opening is not recessed');
}
const hit=(group,x,z)=>{ray.set(new T.Vector3(x,h(x,z)+3,z),down);return ray.intersectObjects(group,false);};
let probes=0,seams=0;
for(const [adj,k] of [[ribs[0],1],[ribs[1],0]]){
 const n=normals[k],start=adj[0],b=adj[1],M=start[0].map((x,i)=>(x+start[1][i])/2),N=b[0].map((x,i)=>(x+b[1][i])/2),D=N.map((x,i)=>x-M[i]),L=Math.hypot(...D);
 for(const j of [0,1]){
  const sign=j?-1:1;
  for(let dist=.16;dist<(k?28.7:9.4);dist+=.34)for(const d of [.34,.58,.82,1.04]){
   const t=dist/L,p=start[j].map((x,i)=>x+t*(b[j][i]-x)+d*sign*n[i]);
   assert(hit(walk,...p).length,`walk hole at side ${j}, s=${dist.toFixed(2)} d=${d}: ${p}`);
   assert.equal(hit(bridge.walk,...p).length,0,'new sidewalk overlaps bridge');probes++;
  }
  for(const d of [.34,.52,.70,.88,1.06,1.23]){
   const P=start[j].map((x,i)=>x+d*sign*bridge.normal[i]),delta=D.map(x=>x/L*.013);
   const from=hit(bridge.walk,...P.map((x,i)=>x-delta[i]))[0],to=hit([...walk,...curb],...P.map((x,i)=>x+delta[i]))[0];
   assert(from&&to,'gap at sidewalk joint');
   const a=from.point,b=to.point;
   assert(Math.abs((a.y-h(a.x,a.z))-(b.y-h(b.x,b.z)))<.009,'step at sidewalk joint');seams++;
  }
 }
}
console.log({roof:roof.length,windowsAndVents:holes.length,boards:board.length,sidewalkProbes:probes,sharedEdgeProbes:seams});
