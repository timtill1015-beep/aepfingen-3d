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
const by=n=>scene.getObjectByName(n);
const G=by('Breite Straße · Doppelgarage mit Glasbausteinen'),front=by('Weißer Giebel mit zwei ausgeschnittenen Toren'),
 side=by('Weiße Traufwand mit zwei ausgeschnittenen Glasfeldern'),drive=by('Pflastervorplatz bis an beide Torschwellen'),
 asphalt=by('Einmündung Breite Straße · texturierte Fahrbahn');
assert(G&&front&&side&&drive&&asphalt);
assert.equal(by('Zwei Raster aus einzelnen Glasbausteinen').count,50);
assert.equal(G.getObjectsByProperty('name','Tor · senkrechtes Holzbrett').length,34);
assert.ok(by('Drei Reihen sichtbare Sockelziegel').count>140);
const A=new T.Vector3(115.82,0,-219.3),B=new T.Vector3(108.59,0,-216.94),u=B.clone().sub(A).normalize(),n=new T.Vector3(u.z,0,-u.x);
const ray65=new T.Raycaster(),D=new T.Vector3(0,-1,0);
function trace(x,z,g){ray65.set(new T.Vector3(x,130,z),D);return ray65.intersectObject(g,false)[0]?.point?.y;}
for(const x of [2.24,5.41]){
 const targ=A.clone().addScaledVector(u,x);targ.y=11.52;
 ray65.set(targ.clone().addScaledVector(n,1.58),n.clone().negate());
 assert.equal(ray65.intersectObject(front,false).length,0,'true opening');
 const d=ray65.intersectObjects(G.children.filter(o=>o.name==='Tor · senkrechtes Holzbrett'||o.name==='Tor · dunkler Falz'),false)[0]?.distance;
 assert.ok(d>=1.68&&d<1.90,'timber should be recessed');
 const y=trace(targ.x+n.x*.22,targ.z+n.z*.22,drive);
 const sills=G.getObjectsByProperty('name','Tor · Sockelschwelle');
 const sill=x===2.24?sills[0]:sills[1];
 assert.ok(Math.abs(y-sill.position.y)<.080,'threshold not connected '+[y,sill.position.y]);
}
let nTest=0,dMax=0;
const [[x0,z0],[x1,z1]]=drive.userData.garageRoadSeam65;
for(let i=1;i<=38;i++){
 const t=i/39,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t,a=trace(x,z-.024,drive),b=trace(x,z+.024,asphalt);
 assert.ok(Number.isFinite(a)&&Number.isFinite(b),'uncovered road join '+[x,z]);
 dMax=Math.max(dMax,Math.abs(a-b));nTest++;
}
assert.ok(dMax<.024,'road seam higher than expected '+dMax);
for(const [w,H] of [[900,594],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get('garageBreite65View').onclick();
 frame(performance.now());assert.equal(lastRender.camera.fov,w>H?63:87);
}
console.log(JSON.stringify({glassBlocks:50,doorPlanks:34,roadSeamTests:nTest,maxModelSeamM:dMax}));
