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

// 2.32: old tests only sampled the middle of the walk. Probe both sides of
// the actual asphalt edge, including the final metres in orthophoto mode.
const {lamp,signPost,sign,join,apron}=g.userData.kopf230;
const roads232=[...bridge.deck,...scene.getObjectByName('Baltringer Straße · Dächer, Vorplätze und Kurvenanschluss').userData.baltringer228.road];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),center=r=>mix(...r,.5);
let kerbs=0,roofRays=0,apronRays=0;
for(const [adj,k] of [[ribs[0],1],[ribs[1],0]]){
 const [a,b]=adj,D=center(b).map((v,i)=>v-center(a)[i]),L=Math.hypot(...D);
 for(let s=.04;s<Math.min(L,k?29:9.55)-.005;s+=.04){
  assert(hit(roads232,...mix(center(a),center(b),s/L)).length,'road centre unpaved');
  for(const j of [0,1]){
   const edge=mix(a[j],b[j],s/L),point=d=>edge.map((v,i)=>v+normals[k][i]*d*(j?-1:1));
   assert(hit(roads232,...point(-.002)).length,'gap at edge of asphalt');
   assert(!hit(curb,...point(-.002)).length,'curb covers asphalt');
   assert(!hit(roads232,...point(.002)).length,'asphalt extends beneath curb');
   assert(hit(curb,...point(.002)).length,'gap at inner curb: '+[s,k,j,point(.002)]);kerbs++;
  }
 }
}
for(const mast of [lamp,signPost]){
 const {x,z}=mast.position,p=hit(walk,x,z)[0];
 assert(p&&!hit(roads232,x,z).length,'pole standing in roadway');
 const depth=p.point.y-new T.Box3().setFromObject(mast).min.y;
 assert(depth>0&&depth<.04,'pole not seated on paving');
}
const clearance=new T.Vector3(0,0,1).applyQuaternion(sign.quaternion).dot(sign.position.clone().sub(signPost.position));
assert(clearance>signPost.geometry.parameters.radiusTop+.02,'post intersects sign face');
for(const post of bridge.rails){
 const {x,z}=post.position;
 assert(Math.abs(hit(bridge.walk,x,z)[0].point.y-new T.Box3().setFromObject(post).min.y)<.0002,'unsupported railing post');
}
const south=scene.getObjectByName('Sulmingen · weißer Giebel und Dürnachbrücke');
for(const {p,n} of bridge.holes){
 const N=new T.Vector3(n[0],0,n[1]).normalize();ray.set(new T.Vector3(...p).addScaledVector(N,.71),N.clone().negate());
 assert(!ray.intersectObject(south,true).some(a=>a.distance<.74&&a.object.name.endsWith('Außenwand')),'original wall obstructs lower window');
}
const wall=[[1032.43,184.42],[1038.80,173.16],[1039.30,172.29],[1042.64,168.30]];
for(let j=1;j<wall.length;j++)for(let i=1;i<=100;i++){
 const w=mix(wall[j-1],wall[j],i/101);
 for(let d=.015;d<1.10;d+=.015){
  const pos=w.map((v,k)=>v-d*normals[1][k]);
  const count=[walk,curb,apron].filter(group=>hit(group,...pos).length).length;
  assert.equal(count,1,'gap or overlap between facade and paving: '+pos);apronRays++;
 }
}
// Inspect sections between both measured LoD2 gable edges independently of
// the generated 3D seam; neither an interior gable nor a single wedge works.
const A=[1038.8,173.16],B=[1045.67,177.35],L=Math.hypot(B[0]-A[0],B[1]-A[1]);
const U=B.map((v,i)=>(v-A[i])/L),N=new T.Vector3(-U[1],0,U[0]);
const top=(s,a,b,c,p)=>{const u=(p[0]-A[0])*U[0]+(p[1]-A[1])*U[1];return s<u?a+(b-a)*s/u:b+(c-b)*(s-u)/(L-u);};
for(let s=.01;s<L;s+=.02){
 const low=top(s,15.83,20.02,16.63,[1041.96,175.08]),high=top(s,15.85,20.34,15.62,[1042.18,175.22]);
 for(let j=0;j<5;j++){
  const p=new T.Vector3(A[0]+s*U[0],low+(high-low)*(j+.5)/5,A[1]+s*U[1]);
  ray.set(p.addScaledVector(N,-.2),N);
  assert(ray.intersectObject(join).some(a=>a.distance<.4),'roof connection open');roofRays++;
 }
}
const sill=g.getObjectByName('Fenster · äußere Sohlbank');
const sillGround=hit(apron,sill.position.x,sill.position.z)[0];
assert(sillGround&&new T.Box3().setFromObject(sill).min.y>sillGround.point.y+.1,'paving obscures lower sill');

let upperErr=0,rayMiss=0;
for(let i=1;i<bridge.ribs.length;i++)for(let j=0;j<2;j++)for(let r=1;r<100;r++){
 const p=mix(bridge.ribs[i-1][j],bridge.ribs[i][j],r/100),q=(d)=>p.map((x,k)=>x+bridge.normal[k]*d*(j?-1:1));
 const bot=hit(bridge.deck,...q(-.002))[0].point.y;
 const top=hit(bridge.walk,...q(.002))[0].point.y;
 upperErr=Math.max(upperErr,Math.abs(top-bot-.115));
 const [x,z]=q(-.03); ray.set(new T.Vector3(x,bot+.057,z),new T.Vector3(bridge.normal[0]*(j?-1:1),0,bridge.normal[1]*(j?-1:1)));
 if(!ray.intersectObject(bridge.kerbs).some(x=>x.distance<.05))rayMiss++;
}
assert.equal(rayMiss,0,'open bridge kerb');
assert(upperErr<.009,'deviation from 115 mm kerb exceeds tolerance');
console.log({kerbs,apronRays,roofRays,postSeats:bridge.rails.length,bridgeKerbs:396});
