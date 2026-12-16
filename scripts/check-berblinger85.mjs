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
const q=scene.getObjectByName('Berblingerstraße · Einmündung und Holzplatz');assert.ok(q);
const f=q.userData.berblinger85;assert.equal(f.logCount,70);
const local=q.getObjectByName('Berblingerstraße · durchgehende texturierte Fahrbahn'),regular=scene.getObjectByName('Straßen · an Geländedreiecke angepasst');
const added=scene.getObjectByName('Berblingerstraße · anschließende Fahrbahnen');assert.ok(added);
const V=(x,y,z)=>new T.Vector3(x,y,z),down=(m,x,z)=>new T.Raycaster(V(x,85,z),V(0,-1,0)).intersectObject(m,false);
const xy=([x,z])=>[(x-data.origin[0])*111195*Math.cos(data.origin[1]*Math.PI/180),(data.origin[1]-z)*111195];
let samples=0;const failures=[];
for(const i of [80,82]){
 const points=data.roads[i].points.map(xy);
 for(let j=1;j<points.length;j++){
  const a=points[j-1],b=points[j],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
  if(![a,b].some(([x,z])=>Math.hypot(x-f.P[0],z-f.P[1])<.1))continue;
  for(let k=1;k<42;k++)for(const d of [-2.10,-1.47,-.74,.013,.78,1.52,2.1]){
   const t=k/42,x=T.MathUtils.lerp(a[0],b[0],t)-(b[1]-a[1])/L*d,z=T.MathUtils.lerp(a[1],b[1],t)+(b[0]-a[0])/L*d;
   if(Math.hypot(x-f.P[0],z-f.P[1])>18.35)continue;
   const hit=down(local,x,z).length+down(regular,x,z).length+down(added,x,z).length;if(hit!==1)failures.push([i,x,z,hit]);samples++;
  }
 }
}
assert.deepEqual(failures.slice(0,20),[],'one continuous road surface after clipping');
for(const [x,z] of f.lids)assert.equal(down(local,x,z).length,1,'no carriageway under the manhole');
assert.equal(down(regular,...f.L).length+down(local,...f.L).length+down(added,...f.L).length,0,'mast stands in carriageway');
assert.ok(f.curbPts.length>=35);
for(const id of ['berblinger85View','berblingerLamp85View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 const d=(id==='berblinger85View'?V(f.P[0],16.8,f.P[1]):q.getObjectByName('Berblingerstraße · blaues Straßenschild am Mast').position.clone()).project(c);
 assert.ok(Math.abs(d.x)<.92&&Math.abs(d.y)<.92,id+' misses landmark '+d.toArray());
}
console.log(samples+' carriageway probes, '+f.curbPts.length+' curb sections, flood free fixtures, 4 views');
