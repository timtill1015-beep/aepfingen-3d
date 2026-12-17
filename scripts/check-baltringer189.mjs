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
assert.equal(typeof els.get('schiessberg178View').onclick,'function');
const g=scene.getObjectByName('Dürnach · Osthangstraße und Parallelweg');
const [asphalt,path,link,west,east,spur181,field183]=g.children;
const {regions178,lo178,hi178,h,lift,west179,east179,top181,loop182,cap183,path183}=g.userData.hang178;
assert.equal(g.children.length,8);
assert.ok(asphalt.name.includes('Fahrbahn')&&path.name.includes('Parallelweg')&&link.name.includes('Verbindungsweg'));
assert.ok(regions178.get(230).length>0);
const regular=scene.getObjectByName('Straßen · an Geländedreiecke angepasst');
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),[lo,la]=data.origin;
const p=([x,z])=>[(x-lo)*111195*Math.cos(la*Math.PI/180),(la-z)*111195];
const world=id=>data.roads[id].points.map(p);
const mix=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];
function query(mesh,x,z,recursive=false){
 ray.set(new T.Vector3(x,65,z),down);ray.far=80;return ray.intersectObject(mesh,recursive);
}
function atZ(line,z0){
 for(let i=1;i<line.length;i++){
  const a=line[i-1],b=line[i];
  if(z0<=Math.max(a[1],b[1])&&z0>=Math.min(a[1],b[1])){
   const tt=(z0-a[1])/(b[1]-a[1]),l=Math.hypot(a[0]-b[0],a[1]-b[1]);
   return {C:mix(a,b,tt),nx:(a[1]-b[1])/l,nz:(b[0]-a[0])/l};
  }
 }
}
const bal=scene.getObjectByName('Baltringer Straße · Einmündung Sonnenrain');
assert.ok(bal);
const {P,road,lane,ribs189}=bal.userData.baltringer189;
const sun=g.getObjectByName('Sonnenrain · asphaltierte Hangstraße');
assert.equal(typeof els.get('baltringer189View').onclick,'function');
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
for(let i=0;i<P.length;i++)for(let j=i+2;j<P.length;j++){
 if(i===0&&j===P.length-1)continue;
 const a=P[i],b=P[(i+1)%P.length],c=P[j],d=P[(j+1)%P.length];
 assert.ok(!(cross(a,b,c)*cross(a,b,d)<-1e-8&&cross(c,d,a)*cross(c,d,b)<-1e-8),`outline crosses ${i}:${j}`);
}
let join=0,center=0,open=0;
function select(x,z){
 const H=[road,lane,sun,regular].flatMap(m=>query(m,x,z));
 assert.equal(H.length,1,`surface count at ${x},${z}`);
 assert.ok(Math.abs(H[0].point.y-h(x,z)-lift)<.002);
 return H[0].object;
}
for(const [id,beg,end,m,wide] of [[102,-322.48,-282.48,road,1.9],[13,-321.50,-300.22,road,.76],[228,-370.57,-310.08,lane,.47]]){
 for(let z=beg;z<end;z+=.163){
  const A=atZ(world(id),z);assert.ok(A);
  for(const d of [-wide,.037,wide]){
   const hit=select(A.C[0]+A.nx*d,z+A.nz*d);
   if(id!==228 || z<-310.63)assert.ok(hit===m,`unexpected ${id} ${z} ${d}`);
   center++;
  }
 }
}
for(const [key,rib] of Object.entries(ribs189)){
 const axis=key==='eE'?0:1;
 for(const f of [.15,.37,.62,.86]){
  const c=mix(...rib,f);
  for(const d of [-.019,.019]){
   const p=c.slice();p[axis]+=d;
   select(...p);join++;
  }
 }
}
for(const q of [[989.8,-322],[991.26,-317.8],[994.38,-312.5],
 [999.78,-321],[1000.20,-318],[1002,-315.55],[1003.6,-313.6]]){
 for(const m of [road,lane,sun,regular])assert.equal(query(m,...q).length,0,`grass separator at ${q}`);
 open++;
}
assert.ok(center>2080&&join===40&&open===7);
console.log(`${center} route probes, ${join} exact rib tests and ${open} open-island checks; no duplicate triangles or elevation break on tested routes.`);
const plants=bal.userData.baltringer189.plants;
assert.ok(plants.length>100);
for(const [x,z,y] of plants){
 assert.equal(y,h(x,z));
 assert.equal(query(road,x,z).length+query(lane,x,z).length,0);
}
const trees189=scene.getObjectByName('Baltringer · zehn verzweigte Laubbäume');
assert.equal(trees189.userData.hang177.placed.length,10);
for(const {stem:[x,z]} of trees189.userData.hang177.placed)
 assert.equal(query(road,x,z).length+query(lane,x,z).length+query(sun,x,z).length,0);
console.log(`${plants.length} grass clumps in open islands and 10 terrain-anchored local trees.`);
