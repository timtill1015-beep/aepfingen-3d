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
const home=scene.getObjectByName('Grotteweg · weißes Giebelhaus mit Bogenfenstern');
const {op,nRects,North,East,openingCount}=home.userData.giebel195;
const gardens=scene.getObjectByName('Grotteweg · Vorgarten und gebogener Gehweg').userData.garten195;
assert.equal(openingCount,6);
assert.equal(op.filter(p=>p.round).length,2);
assert.equal(nRects.length,2);
assert.ok(gardens.curbs.length>74);
assert.equal(new Set(gardens.greenery.map(p=>p.H)).size,3);
assert.equal(typeof els.get('giebel195View').onclick,'function');
let openRays=0,solidRays=0;
const probe=(F,o,x,y)=>{
 ray.set(new T.Vector3(...F.p(x,y,.80)),new T.Vector3(...F.N).negate());
 ray.far=1.35;return ray.intersectObject(o);
};
for(const [F,forms,wallName] of [[East,op,'Weiße Traufseite mit Bogenöffnungen'],[North,nRects,'Weißer Giebel mit zwei Öffnungen']]){
 const wall=home.getObjectByName(wallName);
 const windows=home.children.filter(m=>m.name.includes('zurückgesetztes Glas'));
 for(const {u,w,y,H} of forms){
  for(const d of [-.21,.183])for(const f of [.22,.70]){
   const x=u+w*d,Y=y+H*f;assert.equal(probe(F,wall,x,Y).length,0);
   const p=windows.flatMap(m=>probe(F,m,x,Y));
   assert.equal(p.length,1);assert.ok(Math.abs(p[0].distance-.945)<.002);openRays++;
  }
  for(const d of [-.59,.61]){
   assert.equal(probe(F,wall,u+w*d,y+H*.47).length,1);solidRays++;
  }
 }
}
const roofs=home.children.filter(m=>m.name==='Amtliches anthrazitfarbenes Ziegeldach');
assert.equal(roofs.length,2);
const roofElevations=roofs.flatMap(m=>{
 const p=m.geometry.attributes.position;return Array.from({length:p.count},(_,i)=>p.getY(i));
});
assert.ok(Math.abs(Math.max(...roofElevations)-32.63)<.00001);
assert.ok(gardens.greenery.every(t=>t.y===gardens.h(t.x,t.z)));
console.log(`${openRays} rays into modeled openings, ${solidRays} opaque wall checks, two LoD2 roof planes, ${gardens.curbs.length} curb segments.`);
