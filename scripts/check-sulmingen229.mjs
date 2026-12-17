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
assert.equal(typeof els.get('sulmingen229View')?.onclick,'function');
const g=scene.getObjectByName('Sulmingen · weißer Giebel und Dürnachbrücke');
const {holes,roofs,deck,walk,rails,apron,ribs,h}=g.userData.sulmingen229;
assert.equal(roofs.length,6);assert.equal(holes.length,6);assert.equal(rails.length,14);
assert.equal(deck.length,2);assert.equal(walk.length,4);assert.equal(apron.length,3);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
for(const {m,inner,p,n} of holes){
 const N=new T.Vector3(n[0],0,n[1]).normalize();ray.set(new T.Vector3(...p).addScaledVector(N,.71),N.clone().negate());
 assert.equal(ray.intersectObject(m).length,0,'modeled front must have a real opening');
 assert(ray.intersectObject(inner).some(hit=>hit.distance>.9&&hit.distance<.97),'inner mesh must be recessed .225 m');
}
const before=scene.getObjectByName('Baltringer Straße · Dächer, Vorplätze und Kurvenanschluss').userData.baltringer228.road;
const hit=(group,x,z)=>{ray.set(new T.Vector3(x, h(x,z)+3,z),down);return ray.intersectObjects(group,false);};
let probes=0;
for(let i=1;i<ribs.length;i++){
 for(let j=1;j<26;j++)for(let k=1;k<11;k++){
  const t=j/26,u=k/11;const at=(r)=>r[0].map((p,m)=>p+(r[1][m]-p)*u);
  const a=at(ribs[i-1]),b=at(ribs[i]),p=a.map((v,m)=>v+(b[m]-v)*t);
  assert(hit(deck,...p).length,'missing bridge deck');assert.equal(hit(walk,...p).length,0,'pavement overlaps bridge');probes++;
 }
}
for(const [i,r] of [[0,ribs[0]],[1,ribs.at(-1)]]){
 const next=i?deck.slice(1):before;
 for(let j=0;j<=10;j++){
  const t=j/10,x=r[0][0]+t*(r[1][0]-r[0][0]),z=r[0][1]+t*(r[1][1]-r[0][1]);
  const cen=r[0].map((q,k)=>(q+r[1][k])*.5),q=ribs[1][0].map((p,k)=>(p+ribs[1][1][k])*.5);
  const dx=q[0]-cen[0],dz=q[1]-cen[1],l=Math.hypot(dx,dz),sign=1;
  if(j===0||j===10)continue;
  const left=hit(deck.slice(0,1),x+sign*dx/l*.015,z+sign*dz/l*.015)[0];
  const right=hit(next,x-sign*dx/l*.015,z-sign*dz/l*.015)[0];
  assert(left&&right,`gap at abutment ${i} ${j}`);
  const lErr=left.point.y-h(left.point.x,left.point.z),rErr=right.point.y-h(right.point.x,right.point.z);
  assert(Math.abs(lErr-rErr)<.004,`abutment ${i} ${j}: ${lErr} vs ${rErr}`);probes++;
 }
}
console.log({roof:roofs.length,openings:holes.length,pilars:rails.length,bridgeProbes:probes,forecourts:apron.length});
