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
const j=by('Breite Straße · Einmündung und Gartenmauer'),rill=by('Breite Straße · durchgehende Pflasterrinne'),
 walk=by('Breite Straße · Gehweg an der gerundeten Ecke'),wall=by('Gerundete Gartenmauer · Steinbau'),
 rail=by('Weißes Rohrgeländer mit zwei Holmen'),street=by('Einmündung Breite Straße · texturierte Fahrbahn');
assert(j&&rill&&walk&&wall&&rail&&street);
assert.ok(rail.count>200);
const ray64=new T.Raycaster(),D=new T.Vector3(0,-1,0);
function trace(x,z,g){ray64.set(new T.Vector3(x,130,z),D);return ray64.intersectObject(g,false)[0]?.point?.y;}
const shared=[[128.95363008,-211.75],[129.23261083,-208.45290457],[128.84658878,-205.15]];
let seam=0,n=0;
for(let i=1;i<shared.length;i++){
 const [a,b]=shared[i-1],[c,d]=shared[i];
 for(let k=1;k<=25;k++){
  const t=k/26,x=a+(c-a)*t,z=b+(d-b)*t,west=trace(x-.016,z,street),east=trace(x+.016,z,street);
  assert.ok(Number.isFinite(west)&&Number.isFinite(east),'road seam not covered '+[x,z]);
  seam=Math.max(seam,Math.abs(west-east));n++;
 }
}
assert.ok(seam<.026,'road seam too high '+seam);
let crosses=0;
for(const z of [-209.70,-208.41,-207.16]){
 for(let i=0;i<75;i++){
  const x=123.6+i*.096;assert.ok(Number.isFinite(trace(x,z,street)),'break in road '+[x,z]);crosses++;
 }
}
for(const [x,z] of [[118.0,-211.34],[123.0,-211.41],[124.45,-211.63],[128.48,-215.75]])assert.ok(Number.isFinite(trace(x,z,rill))||Number.isFinite(trace(x,z,walk)),'uncovered cobble/footway '+[x,z]);
assert.equal(j.getObjectsByProperty('name','Gusseiserner Einlauf in der Eckrinne').length,1);
for(const [w,H] of [[900,594],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get('breite64View').onclick();
 frame(performance.now());assert.equal(lastRender.camera.fov,w>H?69:88);
}
console.log(JSON.stringify({sharedRoadProbes:n,maxModelHeightDifferenceM:seam,roadCrossSamples:crosses,railingParts:rail.count}));
