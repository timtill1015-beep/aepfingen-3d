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
const q=scene.getObjectByName('Breite Straße · westliche Einmündung zur Ulmer Straße');assert.ok(q);
const f=q.userData.west82;assert.equal(f.markings.length,10);
const paved=scene.getObjectByName('Einmündung Breite Straße · texturierte Fahrbahn'),
 generic=scene.getObjectByName('Straßen · an Geländedreiecke angepasst');
const trace=(m,x,z)=>new T.Raycaster(new T.Vector3(x,85,z),new T.Vector3(0,-1,0)).intersectObject(m,false);
const approach85=scene.getObjectByName('Berblingerstraße · anschließende Fahrbahnen');
const approachHits=(x,z)=>approach85?trace(approach85,x,z).length:0;
const xy=([x,z])=>[(x-data.origin[0])*111195*Math.cos(data.origin[1]*Math.PI/180),(data.origin[1]-z)*111195];
let samples=0;const roads=[77,222,223,244,82],checks=[];
for(const i of roads){
 const points=data.roads[i].points.map(xy);
 for(let j=1;j<points.length;j++){
  const a=points[j-1],b=points[j],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
  if(![a,b].some(([x,z])=>x>-133&&x<-96&&z>-211&&z<-173))continue;
  for(let k=1;k<14;k++)for(const d of [-1.5,-.74,.013,.78,1.52]){
   const t=k/14,x=T.MathUtils.lerp(a[0],b[0],t)-(b[1]-a[1])/L*d,z=T.MathUtils.lerp(a[1],b[1],t)+(b[0]-a[0])/L*d;
   if(x< -130.2||x> -96.18||z< -208.4||z> -173.51)continue;
   const hit=trace(paved,x,z).length+trace(generic,x,z).length+approachHits(x,z);
   if(hit!==1)checks.push([i,x,z,hit]);samples++;
  }
 }
}
assert.deepEqual(checks.slice(0,20),[],'one continuous road surface after clipping');
for(const [x,z] of f.markings)assert.ok(trace(paved,x,z).length,'paint outside asphalt '+x+' '+z);
for(const [x,z] of [f.S,f.L]){
 assert.equal(trace(paved,x,z).length+trace(generic,x,z).length+approachHits(x,z),0,'street furniture stands in lane '+x+','+z);
}
assert.ok(q.getObjectsByProperty('name','Nordostseite · einzeln modellierter Kurvenbord').length>24);
assert.equal(q.getObjectsByProperty('name','Vorfahrt gewähren · rotes Dreieck in Fahrtrichtung').length,1);
for(const id of ['breiteWest82View','breiteYield82View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 const d=(id==='breiteWest82View'?new T.Vector3(-114.44,18.3,-189.99):new T.Vector3(f.S[0],19.78,f.S[1])).project(c);
 assert.ok(Math.abs(d.x)<.92&&Math.abs(d.y)<.92,id+' misses landmark '+d.toArray());
}
console.log(samples+' one-surface road probes, 10 markings, two roadside fittings clear of traffic, 4 views');
