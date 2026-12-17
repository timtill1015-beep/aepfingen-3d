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
const g=scene.getObjectByName('Am Schießberg · Winkelgiebel und zweite Hofzufahrt');
const fill=g.getObjectByName('Östlicher Feldweg · Waldboden entlang des Abzweigs');
const m=scene.getObjectByName('Waldpfad · schmaler Tritt im Wald'),q=scene.getObjectByName('Waldpfad · Anschluss an den Waldwirtschaftsweg'),
 d=scene.getObjectByName('Waldpfad · Laub und schmale Böschung').userData.waldpfad170;
assert.equal(typeof els.get('schiessberg170View').onclick,'function');
const close=(a,b,t=.0002)=>assert.ok(Math.abs(a-b)<t,`${a} vs ${b}`);
const capWidth=d.cap[0].map((x,i)=>x-d.cap[1][i]);close(Math.hypot(...capWidth),1.25);
close(Math.hypot(d.C[0]-d.start[0],d.C[1]-d.start[1]),67.218,.02);
assert.ok(d.leafCount>460&&d.bladeCount>710&&d.debrisCount>40);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
const samples=(o,x,z)=>{ray.set(new T.Vector3(x,39,z),down);ray.far=45;return ray.intersectObjects(o,false);};
const [x0,z0]=d.start,[a,b]=d.axis,y=[];
let probes=0,seams=0;
for(let s=.30;s<d.trailLen170-.2;s+=.39){
 const x=x0-a*s,z=z0-b*s;
 for(const d0 of [-.54,-.22,.04,.33,.57]){
  const X=x-d0*b,Z=z+d0*a,hits=samples([m,q],X,Z);
  assert.equal(hits.length,1,`tread gap or overlap ${s} / ${d0}`);
  assert.equal(samples([fill],X,Z).length,0,`forest floor obscures tread ${s} / ${d0}`);
  if(d0===.04)y.push(hits[0].point.y);probes++;
 }
}
assert.ok(y[0]-y.at(-1)>11&&y[0]-y.at(-1)<12.7);
assert.ok(y.every((v,i)=>!i||v<y[i-1]+.015));
for(const arm of [d.w,d.n,d.s]){
 const [P,Q]=arm.rib;
 for(let j=1;j<=9;j++)for(const r of [-.065,.065]){
  const t=j/10,x=P[0]+(Q[0]-P[0])*t+arm.u[0]*r,z=P[1]+(Q[1]-P[1])*t+arm.u[1]*r;
  assert.equal(samples([m,q],x,z).length,1,`open or duplicated eastern joint ${x} ${z}`);seams++;
 }
}
for(const t of [.20,.45,.75,2,4,8]){
 const x=x0+a*t,z=z0+b*t;
 assert.equal(samples([m,q],x,z).length,0,`invented trail west of mapped end: ${t}`);
}
const crown=scene.getObjectByName('Mozartweg · gemessene Baumstandorte am Waldrand').userData.trees102.find(t=>t.id===417);
assert.ok(crown);
const near=(x,z)=>Math.abs((x-x0)*(-b)+(z-z0)*a);
assert.ok(near(crown.x,crown.z)<.625);
assert.ok(near(...crown.stem)>1.30,'estimated trunk must clear narrow trail');
const regular=scene.getObjectByName('Straßen · an Geländedreiecke angepasst');
if(regular){
 for(const l of [.49,12.41,40.86,60.1]){
  const x=x0-a*l,z=z0-b*l;
  assert.equal(samples([regular],x,z).length,0,'old generic road duplicated the trail');
 }
}
console.log(`${probes} tread checks, ${seams} eastern seam checks; texture-floor cut clean; ${(y[0]-y.at(-1)).toFixed(2)} m drop to junction approach`);
