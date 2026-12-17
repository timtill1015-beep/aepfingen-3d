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
assert.equal(typeof els.get('giebel209View')?.onclick,'function');
const g=scene.getObjectByName('Äpfinger Berg · Ziegeldach, Anbau und Hofzugänge');
const {roofs,walls,court,pv,h,front,hof208,giebel209}=g.userData.sattel206;
assert.equal(roofs.length,7);assert(walls.length>=50);assert.equal(court.length,11);assert(pv.length>=18,'visible PV count: '+pv.length);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),target=roofs.find(q=>q.house===0&&q.i===44).m;
let roofChecks=0,pavementChecks=0;
for(const {cell,frame} of pv)for(const m of [cell,frame]){
 const pos=m.geometry.attributes.position;
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);ray.set(new T.Vector3(x,y+1,z),down);
  const hits=ray.intersectObject(target,false);assert(hits[0],x+','+z);
  assert(Math.abs(y-hits[0].point.y-(m===cell?.099:.089))<.021,'PV not flush with roof');
  roofChecks++;
 }
}
for(const {m} of court){
 const pos=m.geometry.attributes.position;assert(pos.count>0,m.name);
 for(let i=0;i<pos.count;i+=3){
  const x=(pos.getX(i)+pos.getX(i+1)+pos.getX(i+2))/3,y=(pos.getY(i)+pos.getY(i+1)+pos.getY(i+2))/3,z=(pos.getZ(i)+pos.getZ(i+1)+pos.getZ(i+2))/3;
  assert(Math.abs(y-h(x,z)-.038)<.0025,m.name+' not terrain aligned');
  ray.set(new T.Vector3(x,y+1,z),down);
  for(const other of court)if(other.m!==m)assert.equal(ray.intersectObject(other.m,false).length,0,m.name+' overlaps '+other.m.name);
  pavementChecks++;
 }
}
console.log(JSON.stringify({retainedLoD2Roofs:roofs.length,facadeSurfaces:walls.length,visiblePVRaster:pv.length,roofChecks,groundMeshes:court.length,pavementChecks,status:'pass'}));
assert.equal(front.cut.length,4);assert.equal(front.tiers.length,2);assert.equal(front.foundation,2);
assert(front.glazing.length>=18);assert(front.rails.length>=105);
let apertureChecks=0;
for(const {F,dep,wall,back,n,a,b,c,d} of front.cut)for(const fx of [.13,.5,.87])for(const fy of [.16,.5,.83]){
 const s=T.MathUtils.lerp(a,b,fx),y=T.MathUtils.lerp(c,d,fy);
 ray.set(new T.Vector3(...F.p(s,y,.5)),new T.Vector3(...F.N).negate());
 assert.equal(ray.intersectObject(wall,false).length,0,n);
 const H=ray.intersectObject(back,false);assert(H[0]&&Math.abs(H[0].distance-.50-dep)<.001,n);apertureChecks++;
}
const uniqueRailPoints=new Set(front.rails.map(m=>m.position.toArray().map(i=>i.toFixed(4)).join(',')));
assert.equal(uniqueRailPoints.size,front.rails.length);
assert(front.glazing.every(m=>m.material.transparent&&m.material.depthWrite===false));
console.log(JSON.stringify({glassPanes:front.glazing.length,balconies:front.tiers.length,apertureChecks,railStanchions:front.rails.length,status:'pass'}));
assert.equal(hof208.gates.length,3);assert.equal(hof208.steps.length,33);assert.equal(hof208.ledges.length,2);
assert(hof208.rocks.length>=30);assert.equal(hof208.landings.length,2);
let gates=0;
for(const {K,m,back,a,b,c,d,dep} of hof208.gates)for(const fx of [.13,.5,.87])for(const fy of [.16,.5,.83]){
 const s=T.MathUtils.lerp(a,b,fx),y=T.MathUtils.lerp(c,d,fy);
 ray.set(new T.Vector3(...K.p(s,y,.5)),new T.Vector3(...K.N).negate());
 assert.equal(ray.intersectObject(m,false).length,0,m.name);
 const hits=ray.intersectObject(back,false);assert(hits[0]&&Math.abs(hits[0].distance-.50-dep)<.001,m.name);gates++;
}
for(const {m,Y,name,bottom} of hof208.steps){const p=m.position;assert(bottom<h(p.x,p.z)+.004,name);assert(Y>=p.y);}
for(const L of hof208.landings){
 const set=hof208.steps.filter(x=>x.name===L.name);
 assert(set[0].Y<set.at(-1).Y,L.name);
 assert.equal(set.at(-1).Y,L.Y,L.name);
}
console.log(JSON.stringify({gates,stairs:hof208.steps.length,rocks:hof208.rocks.length,status:'pass'}));

const G=hof208.gates[0];
let entranceQ=0;
for(let i=0;i<19;i++)for(const d of [.04,.15,.25,.5]){
 const [x,,z]=G.K.p(T.MathUtils.lerp(G.a+.06,G.b-.07,i/18),0,d);
 assert(h(x,z)<G.c+.065,'terrain buries garage gate at '+[x,z,h(x,z),G.c]);
 entranceQ++;
}
console.log('Approach samples without buried garage threshold:',entranceQ);
assert.equal(giebel209.openings.length,5);
assert.equal(giebel209.steps.length,15);
assert.equal(giebel209.roof.length,3);
assert.equal(giebel209.trellis[0].geometry.attributes.position.count,3660);
let whiteGableChecks=0;
for(const {K,m,bk,a,b,c,d,dep,name} of giebel209.openings)for(const fx of [.13,.5,.87])for(const fy of [.16,.5,.83]){
 const s=T.MathUtils.lerp(a,b,fx),y=T.MathUtils.lerp(c,d,fy);
 ray.set(new T.Vector3(...K.p(s,y,.5)),new T.Vector3(...K.N).negate());
 assert.equal(ray.intersectObject(m,false).length,0,name);
 const H=ray.intersectObject(bk,false);assert(H[0]&&Math.abs(H[0].distance-.50-dep)<.001,name);whiteGableChecks++;
}
for(const {m,bb} of giebel209.steps){const p=m.position;assert(bb<h(p.x,p.z)+.004,m.name);}
assert.equal(giebel209.steps.at(-1).y,35.63);
console.log(JSON.stringify({whiteGableChecks,upperStairs:giebel209.steps.length,leaves:610,status:'pass'}));
