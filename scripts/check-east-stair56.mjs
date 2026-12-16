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
const scene=lastRender.scene, T=lib;
const r=scene.getObjectByName('Hintere Straße · Gartenaufgang mit Metallgeländer');
assert.ok(r);
scene.updateMatrixWorld(true);
const {A,B,start,L,lo,hi,rise,half,N,run}=r.userData.layout56;
const ax=(B[0]-A[0])/L,az=(B[1]-A[1])/L;
const world=(u,v)=>[A[0]+u*ax+v*az,A[1]+u*az-v*ax];
const treads=r.getObjectByName('Gestufte Betonauftritte und Abdeckungen');
const lower=r.getObjectByName('Unteres Podest schließt an den Kiesvorplatz an'),upper=r.getObjectByName('Oberes Podest mit anschließendem Gartenweg');
const near=scene.getObjectByName('Kiesiger Vorplatz nach dem Holzgiebel'),far=scene.getObjectByName('Pflaster entlang der östlichen Garagentore');
const terrain=scene.getObjectByName('Gelände · nahtlose Kacheln');
assert.ok(treads&&lower&&upper&&near&&far&&terrain);
const ray=new T.Raycaster(),D=new T.Vector3(0,-1,0);
function hit(objects,x,z){ray.set(new T.Vector3(x,130,z),D);return ray.intersectObjects(objects,false)[0]?.point?.y;}
let treadRays=0,landRays=0,maxCover=-Infinity;
for(let i=0;i<N;i++)for(const f of [.15,.45,.82])for(const w of [-.38,0,.38]){
 const point=world(start+(i+f)*run,w),y=hit([treads],...point),ground=hit(terrain.children,...point);
 assert.ok(Math.abs(y-(lo+rise*(i+1)/N))<.004,'bad tread surface');
 maxCover=Math.max(maxCover,ground-y);assert.ok(ground<y+.012,'terrain covers tread');
 treadRays++;
}
for(const [mesh,u,y] of [[lower,start-.032,lo],[upper,L+.19,hi]])for(const v of [-.5,-.25,0,.25,.5]){
 const point=world(u,v),p=hit([mesh],...point),g=hit(terrain.children,...point);
 assert.ok(Math.abs(p-y)<.035,'landing height disconnected: '+[u,v,p,y]);
 assert.ok(g<p+.018,'terrain covers landing '+[u,v,g,p]);landRays++;
}
const [lng,lat]=data.origin,M=111195,C=Math.cos(lat*Math.PI/180);
const [a,b,c]=data.roads[189].points.slice(3,6).map(([x,z])=>[(x-lng)*M*C,(lat-z)*M]);
const s=(b[1]-a[1])/(b[0]-a[0]),t=(c[1]-b[1])/(c[0]-b[0]),joinX=293.1;
const mouthZ=b[1]+(joinX-b[0])*t+2.5*Math.hypot(1,t)+.009;
let seam=0,n=0;
for(let i=1;i<=16;i++){
 const f=i/17,x=T.MathUtils.lerp(joinX,294.5,f),z=T.MathUtils.lerp(mouthZ,-115.62,f);
 const left=hit([near],x-.013,z),right=hit([far],x+.013,z);
 assert.ok(Number.isFinite(left)&&Number.isFinite(right),'uncovered join');
 seam=Math.max(seam,Math.abs(left-right));n++;
}
assert.ok(seam<.02,'paving seam height '+seam);
assert.equal(r.getObjectsByProperty('name','Geneigter Handlauf').length,2);
assert.equal(r.getObjectsByProperty('name','Geländerpfosten mit Fuß').length,10);
console.log(JSON.stringify({riseMetres:rise/N,treadRays,landRays,terrainProtrusionM:maxCover,joinedSurfaceSamples:n,maxSurfaceStepM:seam}));
