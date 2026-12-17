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
const H=scene.getObjectByName('Kreuzweg · Hangpfad und Anschluss am Grotteweg').userData.hang195;
const F=scene.getObjectByName('Dürnach · Wiesenpfad zum Kreuzweg').userData.kreuz194;
const oldBranch=F.branch.get(161);
const {topK195,grotte195,main,spur,out,plants}=H,models=[main,spur,out,regular,oldBranch];
for(const m of models)m.geometry.computeBoundingBox();
assert.deepEqual(topK195.C,world(161).at(-2));
assert.deepEqual(topK195.C,world(162)[0]);
assert.deepEqual(grotte195.C,world(161)[0]);
assert.deepEqual(grotte195.C,world(186).at(-2));
assert.deepEqual(world(186).at(-1),world(27)[5]);
assert.equal(typeof els.get('kreuzhang195View').onclick,'function');
const hit=(x,z)=>models.flatMap(o=>query(o,x,z));
function single(x,z){
 const p=hit(x,z);
 assert.equal(p.length,1,`surface count at ${x},${z}`);
 assert.ok(Math.abs(p[0].point.y-h(x,z)-lift)<.002);
 return p[0].object;
}
let route=0,branches=0,gap=0,gauge=0;
for(let z=-145.17;z<60.56;z+=.333){
 const q=atZ(world(161),z);
 for(const d of [-.42,.022,.43]){
  const X=[q.C[0]+q.nx*d,q.C[1]+q.nz*d],m=single(...X);
  if(z<-142.65)assert.ok(m===oldBranch);
  if(z>-141.63&&z<57.65)assert.ok(m===main);
  route++;
 }
 if(z>-126&&z<35&&z%1.05<.32){
  const u=atZ(world(166),z),x=(q.C[0]+u.C[0])*.5;
  assert.equal(hit(x,z).length,0);
  gap++;
 }
}
for(const [id,m] of [[162,spur],[186,out]]){
 const P=id===186?world(id).slice(-3):world(id);
 for(let i=1;i<P.length;i++){
  const [a,b]=P.slice(i-1,i+1),L=Math.hypot(a[0]-b[0],a[1]-b[1]);
  for(let d=.081;d<L-.081;d+=.129){
   const q=mix(a,b,d/L);if(id===186&&q[1]<40)continue;
   const o=single(...q);if(o===m)branches++;
  }
 }
}
for(const F of [topK195,grotte195])for(const [id,{rib,u}] of F.arms){
 for(const f of [.15,.37,.64,.84]){
  const q=mix(...rib,f);
  for(const d of [-.032,.032]){
   single(...q.map((x,j)=>x+d*u[j]));gauge++;
  }
 }
}
for(const [x,z,y] of plants.filter((_,i)=>!(i%7))){assert.equal(y,h(x,z));assert.equal(hit(x,z).length,0);}
const forest=scene.getObjectByName('Kreuzweg · Laubkronen entlang des Waldhangs').userData.hang177.placed;
assert.ok(forest.length>=19);
for(const {stem:[x,z]} of forest){assert.equal(hit(x,z).length,0);}
assert.ok(route>1780&&branches>240&&gauge===48&&gap>110&&plants.length>580,[route,branches,gauge,gap,plants.length]);
console.log(`${route} path probes, ${gauge} exact joins, ${branches} branch probes and ${gap} separate-corridor checks. ${forest.length} nDOM crowns, ${plants.length} rooted grasses.`);
