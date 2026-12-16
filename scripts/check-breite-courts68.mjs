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
scene.updateMatrixWorld(true);
const q=scene.getObjectByName('Breite Straße · Höfe, Mauer und Gärten');
assert.ok(q);
const find=n=>{const m=q.getObjectByName(n);assert.ok(m,n);return m;};
const north1=find('Nordhof · breiter Einfahrtsplatz'),north2=find('Nordhof · schmalere zweite Zufahrt');
const green=find('Nordhof · Rasen zwischen beiden Zufahrten'),west=find('Nordhof · gestufter Grünrand bei der Leuchte');
const south=find('Südhof · Pflaster bis zur niedrigen Garage');
const lawn=find('Südhof · angehobene Gartenfläche hinter der Betonmauer');
const wall=find('Südhof · massive Betonstützmauer mit geschlossenen Enden');
const hedge=find('Südhecke · geschnittener geschlossener Körper');
assert.equal(find('Hofpflanzen · hedge').count,648);
assert.equal(q.getObjectsByProperty('name','Nordgarten · schmale hohe Thuja').length,1);
assert.ok(wall.geometry.attributes.position.count>180);
assert.ok(hedge.geometry.attributes.position.count>420);
const gN=scene.getObjectByName('Bergauf · schmale Pflasterrinne Nord');
const gS=scene.getObjectByName('Bergauf · schmaler Randstein Süd');
const trace=(m,x,z)=>new T.Raycaster(new T.Vector3(x,85,z),new T.Vector3(0,-1,0)).intersectObject(m,false)[0]?.point?.y;
const B=q.userData.boundaries68;
let max=0,probes=0;
function seam(line,first,second,normal){
 for(let i=1;i<line.length;i++){
  const [a,b]=[line[i-1],line[i]];
  const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),nx=normal?0:-dz/L*.009,nz=normal?normal*.009:dx/L*.009;
  for(let j=1;j<=7;j++){
   const t=j/8,x=a[0]+dx*t,z=a[1]+dz*t;
   let y0=trace(first,x-nx,z-nz),y1=trace(second,x+nx,z+nz);
   if(!normal&&!(Number.isFinite(y0)&&Number.isFinite(y1))){
    y0=trace(first,x+nx,z+nz);y1=trace(second,x-nx,z-nz);
   }
   assert.ok(Number.isFinite(y0)&&Number.isFinite(y1),'gap '+[x,z,first.name,second.name]);
   max=Math.max(max,Math.abs(y0-y1));probes++;
  }
 }
}
seam(B.narrowDrive.slice(0,3),gN,north2,-1);
seam(B.northMain.slice(0,3),gN,north1,-1);
seam(B.southPave.slice(0,4),gS,south,1);
seam([[54.93,-200.65],[55.49,-205.85]],north2,scene.getObjectByName('Orange Garage · Pflaster vom Granitstreifen zur Torschwelle'),0);
seam([[70.99,-204.42],[71.65,-209.6],[73.30,-212.38]],north1,green,0);
assert.ok(max<.035,'unacceptable height mismatch '+max);
for(const [x,z] of [[74,-204],[58,-201],[72.8,-194.5]])assert.ok(
 [north1,north2,south].some(m=>Number.isFinite(trace(m,x,z))), 'empty paving '+[x,z]);
for(const [x,z] of [[50.03,-198.96],[50.17,-197.55],[41.80,-194.18]]){
 assert.ok(Number.isFinite(trace(west,x,z)),'floating plant '+[x,z]);
 assert.ok(!Number.isFinite(trace(north2,x,z)),'tree in the driveway '+[x,z]);
}
for(const x of [46.9,48.6,50.3]){
 const i=B.wallXY.findIndex(p=>p[0]>=x),a=B.wallXY[i-1],b=B.wallXY[i];
 const z=a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
 assert.ok(Number.isFinite(trace(lawn,x,z+.63)),'missing lawn '+[x,z]);
 const top=trace(wall,x,z+.1),grass=trace(lawn,x,z+.25);
 assert.ok(Math.abs(top-grass)<.07, 'wall-to-garden height gap '+[x,z,top,grass]);
}
for(const [x,z] of [[53,-193],[65,-196.5],[76,-199.7]]){
 for(const m of [north1,north2,green,west,south,lawn,wall,hedge])assert.ok(!Number.isFinite(trace(m,x,z)),'courtyard lies on carriageway '+[x,z,m.name]);
}
for(const [width,height] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:width,innerHeight:height});
 for(const name of ['breiteCourts68View','breiteGardens68View']){
  els.get(name).onclick();frame(performance.now());
  assert.ok(els.get('flight').hidden!==true);
  assert.ok(lastRender.camera.position.x>55&&lastRender.camera.position.x<80);
 }
}
console.log(JSON.stringify({sharedGroundEdgeSamples:probes,maxModelGapM:max,hedgeLeaves:648}));
