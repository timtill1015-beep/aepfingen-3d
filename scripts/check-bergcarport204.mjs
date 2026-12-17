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
assert.equal(typeof els.get('carport204View')?.onclick,'function');
const root204=scene.getObjectByName('Äpfinger Berg · roter Fensterrahmen und offener Carport');
const {openings,roofs,court,posts,joists,ground,cap,solar,h}=root204.userData.bergcarport204;
assert.equal(roofs.length,4);
assert.equal(openings.length,4);
assert.equal(posts.length,4);
assert.equal(joists.length,13);
assert.equal(ground.length,36);
assert.equal(solar.length,16);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
let count=0;
for(const {F,m,back,poly} of openings)for(const j of [.17,.5,.83])for(const k of [.2,.52,.79]){
 const [a,c]=poly[0],[b]=poly[1],d=poly[2][1],s=T.MathUtils.lerp(a,b,j),y=T.MathUtils.lerp(c,d,k);
 ray.set(new T.Vector3(...F.p(s,y,.75)),new T.Vector3(...F.N).negate());
 assert.equal(ray.intersectObject(m,false).length,0);
 const hits=ray.intersectObject(back,false);
 assert.ok(hits.length&&Math.abs(hits[0].distance-.961)<.001);count++;
}
for(const {A,B} of posts){
 const [x,y,z]=B;assert.ok(Math.abs(y-h(x,z)-.035)<.0001);
 ray.set(new T.Vector3(A[0],A[1]+1,A[2]),down);
 assert.ok(ray.intersectObject(cap).some(p=>p.point.y>A[1]));
}
const fixed=roofs.find(o=>o.i===20).m;
for(const m of solar){
 const u=m.geometry.attributes.position;
 for(let j=0;j<u.count;j++){
   const x=u.getX(j),y=u.getY(j),z=u.getZ(j);
   ray.set(new T.Vector3(x,y+1,z),down);
   const p=ray.intersectObject(fixed);
   assert.ok(p.length&&y-p[0].point.y>0&&y-p[0].point.y<.3,JSON.stringify([x,y,z,p[0]?.point?.y]));
 }
}
let pavement=0;
for(let x=546.03;x<568;x+=.29)for(let z=134.08;z<154.2;z+=.29){
 ray.set(new T.Vector3(x,53,z),down);const p=court.map(m=>ray.intersectObject(m)).filter(q=>q.length);
 assert.ok(p.length<=1,'overlapped court and rock bed at '+x+','+z);
 if(!p.length)continue;
 assert.ok(Math.abs(p[0][0].point.y-h(x,z)-.038)<.001);pavement++;
}
assert.ok(pavement>380,pavement+' surface samples');
console.log({openedRayChecks:count,roofSurfaces:roofs.length,canopySupports:posts.length,solarModules:solar.length,pavement});
