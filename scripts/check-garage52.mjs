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
let frame;
globalThis.fakeThree={...lib,
 WebGLRenderer:class {
  shadowMap={};capabilities={getMaxAnisotropy:()=>1};domElement=element();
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
const view=els.get('street26View');
frame(performance.now());
const scene=lastRender.scene, V=lib.Vector3;
for(const name of ['Hintere Straße · Doppelgarage mit gepflasterter Zufahrt','Garage · durchgehende Pflasterrampe bis zum Straßenrand','Gelände Garagenvorplatz 0:0'])assert.ok(scene.getObjectByName(name),name);
const group=scene.getObjectByName('Hintere Straße · Doppelgarage mit gepflasterter Zufahrt'),apron=scene.getObjectByName('Garage · durchgehende Pflasterrampe bis zum Straßenrand');
const doorNames=['Garage · linkes Tor zurückgesetzt','Garage · rechtes Tor zurückgesetzt'];
const toBase=(x,z)=>new V(x,70,z),down=new V(0,-1,0),ray=new lib.Raycaster();
const hit=(mesh,x,z)=>{ray.set(toBase(x,z),down);return ray.intersectObjects(Array.isArray(mesh)?mesh:[mesh],false)[0]?.point?.y;};
scene.updateMatrixWorld(true);
const gaps=[];
const thresholds=group.getObjectsByProperty('name','Schwellenplatte');
assert.equal(thresholds.length,2);
for(const [i,name] of doorNames.entries()){
 const m=group.getObjectByName(name);assert.ok(m);
 const b=new lib.Box3().setFromObject(m),t=thresholds[i],top=new lib.Box3().setFromObject(t).max.y;
 assert.ok(b.max.y<16.62, name+' breaks through roof');
 let n=0;
 for(const u of [-.79,-.56,-.27,0,.27,.56,.79]){
  const y=hit(apron,t.position.x+u,t.position.z-.2);
  assert.ok(Number.isFinite(y),'continuous pavement to threshold '+i);
  gaps.push(Math.abs(y-top));n++;
 }
 assert.equal(n,7);
}
assert.ok(Math.max(...gaps)<.10,'10 cm max threshold mismatch: '+gaps);
const raw=await read('viewer.js'),terrainCode=raw.slice(raw.indexOf(' const {origin,bounds,'),raw.indexOf(' // The material tint')).replace('await res.json()','data');
const {h,gx0,gz0,gx1,gz1,coarseTri}=new Function('data','T',terrainCode+'return {h,gx0,gz0,gx1,gz1,coarseTri};')(data,lib);
let samples=0,edgeOffset=0;
for(let i=0;i<=16;i++){const f=i/16,x=gx0+(gx1-gx0)*f,z=gz0+(gz1-gz0)*f;
 for(const [a,b] of [[x,gz0],[x,gz1],[gx0,z],[gx1,z]]){samples++;edgeOffset=Math.max(edgeOffset,Math.abs(h(a,b)-coarseTri(a,b)));}
}
assert.ok(edgeOffset<1e-8,'terrain seam mismatch');
const [lon,lat]=data.origin, m=111195, c=Math.cos(lat*Math.PI/180);
const [a,b,d]=data.roads[189].points.slice(1,4).map(([u,v])=>[(u-lon)*m*c,(lat-v)*m]);
const sl=(b[1]-a[1])/(b[0]-a[0]),sr=(d[1]-b[1])/(d[0]-b[0]),gl=2.5*Math.hypot(sl,1),gr=2.5*Math.hypot(sr,1),join=b[0]+(gr-gl)/(sl-sr);
const roads=scene.getObjectsByProperty('name','Hintere Straße · Brückenzufahrt').filter(o=>o.isMesh);
let maxApproach=0,nApproach=0;
for(let x=249.22;x<255.78;x+=.24){
 const z=b[1]+(x-b[0])*(x<join?sl:sr)+(x<join?gl:gr);
 const a=hit(roads,x,z-.055),p=hit(apron,x,z+.055);
 if(!Number.isFinite(a)||!Number.isFinite(p))continue;
 maxApproach=Math.max(maxApproach,Math.abs(a-p));nApproach++;
}
assert.ok(nApproach>=20,'insufficient road/driveway boundary samples: '+nApproach);
assert.ok(maxApproach<.045,'road/paving elevation gap');
console.log(JSON.stringify({gates:2,thresholdSamples:gaps.length,maxThresholdGapM:Math.max(...gaps),sharedTerrainSamples:samples,edgeOffset,roadApronSamples:nApproach,maxApproachM:maxApproach}));
