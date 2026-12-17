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
seam(world(154),west179,1);
assert.ok(east179>1066&&east179<1067);
assert.equal(typeof els.get('schiessberg181View').onclick,'function');
assert.ok(regions178.get(325).length>=4);
let run181=0,arm181=0;
for(let i=1;i<eastLine.length;i++){
 const a=eastLine[i-1],b=eastLine[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),N=L/.65;
 for(let j=.337;j<N;j++){
  const [x,z]=mix(a,b,j/N);
  if(x<901||x>east179-.025)continue;
  for(const d of [-.79,.037,.81]){
   const X=x-d*(b[1]-a[1])/L,Z=z+d*(b[0]-a[0])/L;
   if(X>=east179-.006)continue;
   const hit=query(g,X,Z,true);assert.equal(hit.length,1,`east ribbon at ${X},${Z}`);
   assert.ok(hit[0].object===east);
   assert.ok(Math.abs(hit[0].point.y-h(X,Z)-lift)<.002);
   assert.equal(query(regular,X,Z).length,0);
   run181++;
  }
 }
}
const arm=world(325);
for(let i=1;i<arm.length;i++)for(let j=.31;j<20;j++){
 const [x,z]=mix(arm[i-1],arm[i],j/20);
 if(z<=top181+.012)continue;
 const hit=query(g,x,z,true);
 assert.equal(hit.length,1,`branch missing/stacked at ${x} ${z}`);
 if(hit[0].object===spur181)arm181++;
 assert.equal(query(regular,x,z).length,0);
}
assert.ok(run181>=730&&arm181>=62);
for(const m of [east,spur181]){
 const P=m.geometry.attributes.position;
 for(let i=0;i<P.count;i++)assert.ok(P.getX(i)<=east179+.001);
}
const pEdge=eastLine.findIndex((p,i)=>i>0&&p[0]>=east179&&eastLine[i-1][0]<east179);
assert.ok(pEdge>0);
const e0=eastLine[pEdge-1],e1=eastLine[pEdge],nz=x=>mix(e0,e1,(x-e0[0])/(e1[0]-e0[0]))[1];
assert.equal(query(east,east179-.037,nz(east179-.037)).length,1);
assert.equal(query(east,east179+.037,nz(east179+.037)).length,0);
const z0=top181,q0=atZ(arm,z0+.025).C,q1=atZ(arm,z0-.025).C;
assert.equal(query(spur181,...q0).length,1);
assert.equal(query(spur181,...q1).length,1);
assert.equal(query(regular,...q1).length,0);
assert.equal(typeof els.get('schiessberg182View').onclick,'function');
assert.equal(loop182.arms.length,3);
assert.ok(Math.hypot(...loop182.A[19].map((x,i)=>x-loop182.C[i]))<.001);
let loopHits=0;
for(let i=1;i<arm.length;i++){
 const a=arm[i-1],b=arm[i],dist=Math.hypot(a[0]-b[0],a[1]-b[1]);
 for(let d=.43;d<dist-.13;d+=.67){
  const [x,z]=mix(a,b,d/dist);
  if(z>top181-.3||Math.hypot(x-loop182.C[0],z-loop182.C[1])<5.7)continue;
  const nx=(a[1]-b[1])/dist,nz=(b[0]-a[0])/dist;
  for(const off of [-.64,.013,.66]){
   const X=x+off*nx,Z=z+off*nz,hit=query(spur181,X,Z);
   assert.equal(hit.length,1,`clear loop geometry at ${i}:${X},${Z}`);
   assert.ok(Math.abs(hit[0].point.y-h(X,Z)-lift)<.002);
   assert.equal(query(regular,X,Z).length,0);
   loopHits++;
  }
 }
}
for(const {center,u,rib} of loop182.arms)for(const d of [-.03,.03]){
 for(const t of [.20,.45,.69]){const q=mix(...rib,t).map((x,i)=>x+d*u[i]);assert.equal(query(spur181,...q).length,1,`junction seam at ${q}`);}
 const q=center.map((x,i)=>x+d*u[i]);assert.equal(query(spur181,...q).length,1);
}
assert.equal(query(spur181,...loop182.C).length,1);
for(const q of [[1016.2,-895.4],[1017.8,-901.7],[1011.4,-889.1],[1021.7,-891.9],[1022.6,-868.4]])assert.equal(query(spur181,...q).length,0);
const bp=scene.getObjectByName('Osthang · Gras und niedriger Bewuchs in der Wegschleife').userData.insel182.plants;
for(const {x,z,clearance} of bp){
 assert.ok(clearance>=.86);
 assert.equal(query(spur181,x,z).length,0);
}
assert.ok(loopHits>590&&bp.length>420,`${loopHits} ${bp.length}`);
console.log(`${loopHits} loop/approach probes, three round join ribs, ${bp.length} plants, both clear inner islands`);
const saumb=scene.getObjectByName('Dürnach · Saumbäume am östlichen Wirtschaftsweg');
assert.equal(saumb.userData.hang177.placed.length,11);
assert.ok(saumb.userData.hang177.placed.every(t=>t.clearance>=.24));
console.log(`${run181} new road probes, ${arm181} north branch probes, exact map cut and ${saumb.userData.hang177.placed.length} measured tree crowns`);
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

assert.equal(typeof els.get('schiessberg183View').onclick,'function');
assert.equal(field183.geometry.attributes.tread183.count,field183.geometry.attributes.position.count);
assert.ok(path183.b-path183.a>420&&path183.b-path183.a<540,`${path183.b-path183.a}`);
let fieldProbes=0,maxY=0;
for(let s=path183.a+1.613;s<path183.b-.82;s+=.947){
 for(const d of [-.61,.043,.66]){
  const [x,z]=path183.at(s,d);
  if(x>=east179-.02||z>=cap183-.02)continue;
  const hit=query(g,x,z,true);
  assert.equal(hit.length,1,`field-track coverage at ${s} ${d}`);
  assert.ok(hit[0].object===field183);
  assert.equal(query(regular,x,z).length,0);
  maxY=Math.max(maxY,Math.abs(hit[0].point.y-h(x,z)-lift));
  fieldProbes++;
 }
}
assert.ok(fieldProbes>1300&&maxY<.002);
const F=world(14),qa=atZ(F,cap183-.034).C,qb=atZ(F,cap183+.034).C;
assert.equal(query(field183,...qa).length,1);
assert.equal(query(regular,...qa).length,0);
assert.equal(query(field183,...qb).length,1);
assert.equal(query(regular,...qb).length,0);
assert.equal(query(field183,...path183.at(path183.b-.035)).length,1);
assert.equal(query(field183,...path183.at(path183.b+.035)).length,0);
for(let x=941.31;x<1065;x+=1.17){
 const [s,d]=path183.nearest(x,-797.12);
 const [tx,tz]=path183.at(s,-5.7);
 assert.equal(query(field183,tx,tz).length,0);
}
const grass183=scene.getObjectByName('Osthang · Gras und Kräuter am Ackerrain').userData.rain183.plants;
assert.ok(grass183.length>=800&&grass183.length<2900);
for(let i=0;i<grass183.length;i+=4){
 const {x,y,z,d}=grass183[i];
 assert.ok(Math.abs(d)>=1.17&&y===h(x,z));
 assert.equal(query(field183,x,z).length,0);
}
console.log(`${(path183.b-path183.a).toFixed(1)} m, ${fieldProbes} route/height probes, ${grass183.length} clear verge plants, exact boundary joins`);
const sun187=g.children[7], {width187}=g.userData.hang178;
assert.equal(typeof els.get('sonnenrain187View').onclick,'function');
assert.deepEqual(world(13)[8],path183.A[0]);
assert.ok(sun187.name.includes('Sonnenrain'));
assert.ok(Math.abs(width187(path183.a)-1)<1e-8);
let route187=0,junction187=0;
function single187(x,z){
 const hits=query(g,x,z,true);
 assert.equal(hits.length,1,`surface count at ${x} ${z}`);
 assert.equal(query(regular,x,z).length,0,`old overlap at ${x} ${z}`);
 assert.ok(Math.abs(hits[0].point.y-h(x,z)-lift)<.002);
 return hits[0].object;
}
for(let s=.163;s<path183.a+.431;s+=.283){
 for(const f of [-.84,-.43,.017,.41,.83]){
  const X=path183.at(s,f*width187(s)),mesh=single187(...X);
  if(s<3.41&&mesh===sun187)junction187++;
  else if(s>5)assert.ok(mesh===field183);
  route187++;
 }
}
assert.ok(junction187>23);
for(let s=20;s<path183.a-2;s+=1.17){
 for(const f of [-1.12,1.14])assert.equal(query(g,...path183.at(s,f*width187(s)),true).length,0);
}
const S=world(13);
let sunHits=0;
for(let i=1;i<S.length;i++){
 const a=S[i-1],b=S[i],L=Math.hypot(a[0]-b[0],a[1]-b[1]);
 for(let d=.149;d<L-.11;d+=.623){
  const [x,z]=mix(a,b,d/L);
  for(const off of [-1.32,.031,1.36]){
   const X=x+(a[1]-b[1])*off/L,Z=z+(b[0]-a[0])*off/L;
   if(X>=east179-.02||Z>-350.024)continue;
   assert.ok(single187(X,Z)===sun187);
   sunHits++;
  }
 }
}
console.log(`${path183.a.toFixed(1)} m apron/track, ${route187} approach probes including ${junction187} on asphalt, ${sunHits} Sonnenrain probes, open shoulders, no doubled road.`);

const sunTrees=scene.getObjectByName('Sonnenrain · drei verzweigte Baumkronen');
assert.equal(sunTrees.userData.hang177.placed.length,3);
for(const {stem:[sx,sz]} of sunTrees.userData.hang177.placed){
 assert.ok(Number.isFinite(sx)&&Number.isFinite(sz));
 assert.equal(query(g,sx,sz,true).length,0);
}
