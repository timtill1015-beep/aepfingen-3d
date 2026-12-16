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
const paved=scene.getObjectByName('Einmündung Breite Straße · texturierte Fahrbahn');
const road=scene.getObjectByName('Breite Straße · Rinnen und Einfahrtsanschlüsse');
const generic=scene.getObjectByName('Straßen · an Geländedreiecke angepasst');
assert.ok(paved&&road&&generic);
const xy=([lon,lat])=>[(lon-data.origin[0])*111195*Math.cos(data.origin[1]*Math.PI/180),(data.origin[1]-lat)*111195];
const coords=[...data.roads[77].points,...data.roads[222].points.slice(1)].map(xy);
const trace=(mesh,x,z)=>new T.Raycaster(new T.Vector3(x,130,z),new T.Vector3(0,-1,0)).intersectObject(mesh,false);
let count=0,length=0,junctions=0;
for(let i=1;i<coords.length;i++){
 const a=coords[i-1],b=coords[i],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);
 length+=L;
 if(i<2)continue;
 for(let j=1;j<=20;j++){
  const t=j/21;
  for(const off of [-2,-1,0,1,2]){
   if(i===2&&j<9)continue; // measured flare at the opposite end
   const x=a[0]+t*dx-off*dz/L,z=a[1]+t*dz+off*dx/L;
   assert.ok(trace(paved,x,z).length,'missing pavement '+[i,x,z]);count++;
  }
 }
}
// Entire 77-222 curve and former texture cutoff sampled on both sides.
for(const i of [3,9]){
 const a=coords[i-1],b=coords[i],c=coords[i+1],dx=c[0]-a[0],dz=c[1]-a[1],len=Math.hypot(dx,dz);
 for(const u of [-.06,.06])for(let off=-2.2;off<2.21;off+=.08){
  const x=b[0]+dx/len*u-dz/len*off,z=b[1]+dz/len*u+dx/len*off;
  assert.ok(trace(paved,x,z).length,'gap at miter '+[i,x,z]);junctions++;
 }
}
for(const arm of [78,223,244]){
 const route=data.roads[arm].points.map(xy),a=route.at(-2),b=route.at(-1),d=Math.hypot(b[0]-a[0],b[1]-a[1]);
 for(const m of [.15,.40,1.3,2.1,3.8,5.6]){
  const t=m/d,x=b[0]+(a[0]-b[0])*t+.018,z=b[1]+(a[1]-b[1])*t+.021;
  assert.equal(trace(paved,x,z).length,1,'uncovered or doubled junction '+arm+' '+m);
 }
}
for(const name of ['Bergauf · schmale Pflasterrinne Nord','Bergauf · schmaler Randstein Süd','Eckhaus · geschlossener Anschlusssaum zum Asphalt']){
 assert.ok(road.getObjectByName(name)?.geometry.attributes.position.count>30);
}
for(const [width,height] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:width,innerHeight:height});
 els.get('breiteUphill67View').onclick();
 frame(performance.now());
 assert.ok(els.get('flight').hidden!==true);
 const cam=lastRender.camera;
 assert.ok(cam.position.x>85&&cam.position.x<91);
}
console.log(JSON.stringify({lengthM:Math.round(length),carriagewaySamples:count,sharedRibSamples:junctions,independentJunctionChecks:18}));
