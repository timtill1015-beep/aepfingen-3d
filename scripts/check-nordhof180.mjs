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
assert.equal(typeof els.get('schiessberg180View').onclick,'function');
const sector=scene.getObjectByName('Dürnach · Nordhof mit zwei LoD2-Gebäuden');
const {roofs180,shells180,west180,cuts180,h,lift}=sector.userData.nordhof180;
const court=sector.getObjectByName('Nordhof · mineralischer Vorplatz und westliche Hofspur');
const roads=scene.getObjectByName('Dürnach · Osthangstraße und Parallelweg');
assert.equal(roofs180.length,2);
assert.ok(roofs180[0].len>47&&roofs180[0].len<49);
assert.ok(roofs180[1].len>9.7&&roofs180[1].len<10.5);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
function hits(mesh,x,z,recursive=false){
 ray.set(new T.Vector3(x,80,z),down);ray.far=95;return ray.intersectObject(mesh,recursive);
}
for(const {id,plan,g} of shells180){
 assert.equal(g.children.length,15);
 const roof=data.city.find(b=>b[0]===id)[3].slice(6);
 for(const [i,[k,rs]] of roof.entries()){
  const arr=Array.from({length:rs[0].length/3},(_,j)=>rs[0].slice(j*3,j*3+3));
  for(const w of [[.33,.17,.22,.28],[.15,.42,.29,.14],[.05,.27,.39,.29]]){
   const [x,y,z]=arr.reduce((p,q,j)=>q.map((v,k)=>p[k]+v*w[j]),[0,0,0]);
   const roofHits=hits(g,x,z,true);
   assert.equal(roofHits.length,1,`duplicate or missing roof at ${id} ${i}`);
   assert.ok(Math.abs(roofHits[0].point.y-y)<.003);
   assert.equal(hits(court,x,z).length,0,`court overlaps hall footprint: ${id}`);
  }
 }
 for(const p of plan)assert.ok(Number.isFinite(h(...p)));
}
function inRing(P,x,z){
 let inside=false;
 for(let i=0,j=P.length-1;i<P.length;j=i++){
  const [a,b]=P[i],[c,d]=P[j];
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside;
 }
 return inside;
}
function edge(P,x,z){
 return Math.min(...P.map(([a,b],i)=>{
  const [c,d]=P[(i+1)%P.length],u=c-a,v=d-b,l=u*u+v*v,t=l?Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/l)):0;
  return Math.hypot(x-a-u*t,z-b-v*t);
 }));
}
let n=0,masked=0;
for(let x=843.23;x<888;x+=1.38)for(let z=-922.12;z<-837;z+=1.37){
 if(!inRing(west180,x,z)||edge(west180,x,z)<.06||cuts180.some(P=>edge(P,x,z)<.04))continue;
 const found=hits(court,x,z);
 if(cuts180.some(P=>inRing(P,x,z))){assert.equal(found.length,0,`court clipping failed at ${x} ${z}`);masked++;continue;}
 assert.equal(found.length,1,`gap or duplicate in court at ${x} ${z}`);
 assert.equal(hits(roads,x,z,true).length,0);
 assert.ok(Math.abs(found[0].point.y-h(x,z)-lift)<.0015);
 n++;
}
assert.ok(n>330&&masked>6,`${n},${masked}`);
for(const q of [[896.2,-879.1],[906.1,-860.3],[928.2,-848.4],[944.9,-855.4]])assert.equal(hits(court,...q).length,0);
console.log(`${n} court/ground probes and ${masked} exclusions; twelve exact LoD2 roof samples, no doubled roofs`);
const crowns=scene.getObjectByName('Dürnach · Nordhofbäume').userData.hang177.placed;
assert.equal(crowns.length,18);
const baseTrees=scene.getObjectByName('Standardbäume · Stämme'),m=new T.Matrix4(),v=new T.Vector3(),generic=[];
for(let i=0;i<baseTrees.count;i++){baseTrees.getMatrixAt(i,m);v.setFromMatrixPosition(m);generic.push([v.x,v.z]);}
for(const {x,z,stem,clearance} of crowns){
 assert.ok(clearance>.3);
 assert.ok(generic.every(q=>Math.hypot(x-q[0],z-q[1])>.015));
 assert.ok(shells180.every(s=>!inRing(s.plan,...stem)));
}
console.log(`${crowns.length} detailed yard trees replacing generic crowns, no trunks on roads or in buildings`);
