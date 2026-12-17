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
const [asphalt,path,link,west,east]=g.children;
const {regions178,lo178,hi178,h,lift,west179,east179}=g.userData.hang178;
assert.equal(g.children.length,5);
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
let count=0,gap=Infinity;
for(const [id,m,width] of [[95,asphalt,6],[228,path,1.25]]){
 const line=world(id);
 for(let z=lo178+2.02;z<hi178-2.02;z+=1.24){
  const A=atZ(line,z);
  for(const d of [-.38,-.16,.031,.18,.39]){
   const x=A.C[0]+d*width*A.nx,pz=A.C[1]+d*width*A.nz;
   const hit=query(g,x,pz,true);
   assert.equal(hit.length,1,`surface missing/duplicated at ${id} ${z} ${d}`);
   assert.ok(hit[0].object===m);
   assert.ok(Math.abs(hit[0].point.y-h(x,pz)-lift)<.0015);
   count++;
  }
 }
 for(const [z,m] of [[lo178-.023,regular],[lo178+.023,g],[hi178-.023,g],[hi178+.023,regular]]){
  const q=atZ(line,z).C;
  assert.equal(query(m,...q,m===g).length,1,`edge missing at ${id} ${z}`);
 }
}
for(let z=lo178+6.53;z<hi178-6.53;z+=1.62){
 if(z> -698&&z< -685||z> -829&&z< -813)continue;
 const a=atZ(world(95),z).C,b=atZ(world(228),z).C;
 gap=Math.min(gap,b[0]-a[0]-3.2-.7);
 for(const t of [.45,.61,.77]){
  assert.equal(query(g,...mix(a,b,t),true).length,0,`grass separator covered ${z} ${t}`);
 }
}
const [a,b]=world(230);let linkHits=0;
for(let t=.011;t<.999;t+=.0097){
 const q=mix(a,b,t),hit=query(g,...q,true);
 assert.equal(hit.length,1,`connector seam at t=${t}`);
 if(hit[0].object===link)linkHits++;
}
assert.ok(linkHits>37);
assert.ok(gap>=3.2);
assert.equal(typeof els.get('schiessberg179View').onclick,'function');
assert.ok(regions178.get(154).length>=3&&regions178.get(229).length>5);
function trace(line,loX,hiX,m){
 let checks=0,own=0;
 for(let i=1;i<line.length;i++)for(let t=.02;t<.993;t+=.02701){
  const q=mix(line[i-1],line[i],t);if(q[0]<loX||q[0]>hiX)continue;
  const hit=query(g,...q,true);assert.equal(hit.length,1,`north fork: ${q}`);
  checks++;if(hit[0].object===m)own++;
 }
 assert.ok(own>=15);return checks;
}
const westChecks=trace(world(154),west179,850,west);
const eastLine=[...world(229).reverse(),...world(153).reverse().slice(1)];
const eastChecks=trace(eastLine,838,east179,east);
const junction=world(229)[2].map((v,i)=>v+(i?.011:.019));assert.equal(query(path,...junction).length,1);assert.equal(query(east,...junction).length,0);
function seam(line,x0,side){
 for(let i=1;i<line.length;i++){
  const [a,b]=[line[i-1],line[i]];
  if(x0<Math.min(a[0],b[0])||x0>Math.max(a[0],b[0]))continue;
  for(const d of [-.04,.04]){
   const x=x0+d,z=mix(a,b,(x-a[0])/(b[0]-a[0]))[1];
   assert.equal(query(d*side>0?g:regular,x,z,d*side>0).length,1,`approach cap ${x}`);
  }
  return;
 }
 assert.fail('seam line missing');
}
seam(world(154),west179,1);seam(eastLine,east179,-1);
console.log(`${westChecks} west approach probes, ${eastChecks} east approach probes; path crossing continuous and no stacked surfaces`);
assert.equal(els.get('photo').getAttribute('aria-pressed'),'true');
els.get('photo').onclick();
assert.equal(g.visible,true);
assert.equal(regular.parent.visible,true);
for(const [id,m] of [[95,asphalt],[228,path]]){
 const q=atZ(world(id),-625.2).C;
 assert.equal(query(m,...q).length,1);
 assert.equal(query(regular,...q).length,0,`duplicate standard geometry in schematic mode ${id}`);
}
console.log(`${count} draped surface probes, 8 exact cap checks, ${linkHits} connector probes, grass separator clear, no duplicate standard routes`);
