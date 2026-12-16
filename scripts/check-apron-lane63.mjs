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
const group=by('Hofweg westlich des Gaubenhauses'),lane=by('Hofweg · an das Gelände angepasste Fahrfläche'),
 gravel=by('Heller Kies am Wirtschaftsgebäude'),path=by('Hofweg · Pflasterband zum verglasten Flügel');
assert(group&&lane&&gravel&&path);
const r63=new T.Raycaster(),D=new T.Vector3(0,-1,0);
function trace(x,z,g){r63.set(new T.Vector3(x,130,z),D);return r63.intersectObject(g,false)[0]?.point?.y;}
let seam=0,probes=0;
for(let i=1;i<lane.userData.gravelSeam63.length;i++){
 const [a,b]=lane.userData.gravelSeam63[i-1],[c,d]=lane.userData.gravelSeam63[i];
 for(let j=1;j<=20;j++){
  const t=j/21,x=a+t*(c-a),z=b+t*(d-b),y=trace(x+.014,z,lane),Y=trace(x-.014,z,gravel);
  assert.ok(Number.isFinite(y)&&Number.isFinite(Y),'missing gravel/lane seam '+[x,z]);seam=Math.max(seam,Math.abs(y-Y));probes++;
 }
}
assert.ok(seam<.017,'break at common gravel boundary '+seam);
const axis=[[73.42,-109.6],[73.35,-113.15],[72.6,-117.0],[70.0,-119.55],[68.68,-121.4],[66.72,-122.49]];
let corridor=0;
for(let i=1;i<axis.length;i++){
 const [a,b]=axis[i-1],[c,d]=axis[i];
 for(let j=0;j<=12;j++){
  const t=j/12,x=a+(c-a)*t,z=b+(d-b)*t;
  assert.ok(Number.isFinite(trace(x,z,lane)),'path discontinuity '+[x,z]);corridor++;
 }
}
for(const [x,z] of [[78.1,-110.33],[75.2,-113.8],[77.7,-113.9],[81.3,-113.7]])assert.ok(Number.isFinite(trace(x,z,path)),'uncovered walk at '+[x,z]);
assert.equal(trace(64.98,-122.42,lane),undefined,'clipped tree outside of service path');
assert.equal(by('Hofweg · Stamm des rund geschnittenen Gehölzes').count,1);
for(const [w,H] of [[900,594],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get('apronLane63View').onclick();
 frame(performance.now());assert.equal(lastRender.camera.fov,w>H?70:88);
}
console.log(JSON.stringify({sharedGravelProbes:probes,maxSeamMetres:seam,passageCenterChecks:corridor,hedgeAndCrownInstances:by('Hofweg · Formschnitt und Hecke').count}));
