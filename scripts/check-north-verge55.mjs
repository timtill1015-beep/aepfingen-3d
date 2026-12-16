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
const verge=scene.getObjectByName('Hintere Straße · Nordkante mit Naturstein und Garten'),roads=scene.getObjectsByProperty('name','Hintere Straße · Brückenzufahrt').filter(o=>o.isMesh);
assert.ok(verge&&roads.length);
const pavers=verge.getObjectByName('Nordrand · durchgehende Pflasterrinne mit unterbrochener Mauerkante');
const stone=verge.getObjectByName('Einzelne Natursteine mit versetzten Fugen'),core=verge.getObjectByName('Durchgehender Mauerkern und eingefasste Enden');
assert.ok(pavers&&stone&&core);
const conifers=verge.getObjectByName('Koniferen mit ungleichen seitlichen Astkränzen');
assert.ok(conifers.isInstancedMesh&&conifers.count>80);
scene.updateMatrixWorld(true);
const ray=new T.Raycaster(),D=new T.Vector3(0,-1,0);
const hit=(objects,x,z)=>{ray.set(new T.Vector3(x,130,z),D);return ray.intersectObjects(objects,false)[0]?.point?.y;};
const [lng,lat]=data.origin,M=111195,C=Math.cos(lat*Math.PI/180);
const [a,b,c]=data.roads[189].points.slice(3,6).map(([x,z])=>[(x-lng)*M*C,(lat-z)*M]);
const s=(b[1]-a[1])/(b[0]-a[0]),t=(c[1]-b[1])/(c[0]-b[0]),lo=2.5*Math.hypot(s,1),hi=2.5*Math.hypot(t,1),m=b[0]+(lo-hi)/(s-t);
const edge=x=>b[1]+(x-b[0])*(x<=m?s:t)-(x<=m?lo:hi);
let n=0,clear=0,maxDelta=0;
for(let x=281;x<=314.5;x+=.5){
 const z=edge(x),r=hit(roads,x,z+.065),p=hit([pavers],x,z-.063);
 assert.ok(Number.isFinite(r)&&Number.isFinite(p),'missing road edge at x='+x);n++;maxDelta=Math.max(maxDelta,Math.abs(r-p));
}
for(let x=295.9;x<=298.7;x+=.4)for(let d=.4;d<=2.9;d+=.42){
 const z=edge(x)-d,p=hit([pavers],x,z);assert.ok(Number.isFinite(p),'missing driveway surface '+[x,z]);
 const w=hit([stone,core],x,z);assert.ok(!Number.isFinite(w)||w<p+.02,'wall obstructs driveway '+[x,z]);clear++;
}
assert.ok(maxDelta<.052);
const spot=els.get('northVerge55View');assert.equal(typeof spot.onclick,'function');
for(const [w,H] of [[1200,760],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});spot.onclick();frame(performance.now());assert.equal(lastRender.camera.fov,w<H?83:60);
}
console.log(JSON.stringify({edgeSamples:n,maxEdgeDiffM:maxDelta,clearDrivewaySamples:clear,coniferMeshInstances:conifers.count,stoneFaces:stone.geometry.attributes.position.count/3}));
