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
let frame,rendererOpts;
globalThis.fakeThree={...lib,
 WebGLRenderer:class {
  constructor(opts){rendererOpts=opts} shadowMap={};capabilities={getMaxAnisotropy:()=>1};domElement=element();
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
frame(performance.now());
const {scene}=lastRender,T=lib;scene.updateMatrixWorld(true);
const g=scene.getObjectByName('Saubach Nord · kleine Hofbrücke');assert(g);
const {a,b,L,W,rails,across,apronW,approachE,deck:d,west:w,east:e}=g.userData.bridge138;
const deck=g.getObjectByName(d),west=g.getObjectByName(w),east=g.getObjectByName(e);
const town=scene.getObjectByName('Einmündung Breite Straße · texturierte Fahrbahn');
const prev=scene.getObjectByName('Hauptstraße · geschlossene Kurve am Saubach');
const tiles=scene.getObjectByName('Gelände · nahtlose Kacheln').children.filter(o=>o.userData.grid==='Saubachbett Nord');
assert(tiles.length);
const slab=g.getObjectByName('Hofbrücke · sichtbare Betonkante und Unterseite');
assert(L>7&&L<7.03&&W===1.5);
assert(rails.length===2&&rails.every(r=>r.length===4));
const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,nx=-uz,nz=ux;
const at=(u,v)=>[a[0]+u*ux+v*nx,a[1]+u*uz+v*nz];
const ray=new T.Raycaster();
const cast=(x,z,meshes)=>{ray.set(new T.Vector3(x,35,z),new T.Vector3(0,-1,0));return ray.intersectObjects(meshes,false);};
let probes=0,steps=[];
for(let i=1;i<30;i++){
 const v=-1.42+2.84*i/30;
 for(const [u,arm,direction] of [[0,west,1],[L,east,-1]]){
  const A=cast(...at(u+direction*.027,v),[deck,arm]),B=cast(...at(u-direction*.027,v),[deck,arm]);
  assert(A.length&&B.length,'missing deck seam '+u+' '+v);
  assert(A[0].object===deck&&B[0].object===arm,'overlapping approach '+u+' '+v);
  steps.push(Math.abs(A[0].point.y-B[0].point.y));
  probes+=2;
 }
}
assert(Math.max(...steps)<.04,'vertical bump along the seam: '+Math.max(...steps));
const both=[town,prev,west];
for(let i=2;i<apronW.length-1;i++){
 const a=apronW[i],b=apronW[i+1];
 for(let k=1;k<11;k++){
  const t=k/11,x=T.MathUtils.lerp(a[0],b[0],t),z=T.MathUtils.lerp(a[1],b[1],t);
  const W=cast(x-.023,z,both),E=cast(x+.023,z,both);assert(W.length&&E.length,'disconnected mainline joint: '+x+','+z);
  assert(W[0].object!==west&&E[0].object===west,'overlap along mainline joint');
  assert(Math.abs(W[0].point.y-E[0].point.y)<.045);probes+=2;
 }
}
const hole=cast(...across,[slab,deck,...tiles]);
const top=hole.find(x=>x.object===deck),base=hole.find(x=>tiles.includes(x.object));
assert(top&&base&&top.point.y-base.point.y>.63,'channel still blocked under the new bridge');
console.log('PASS: '+probes+' road/deck seam probes; maximum sample step '+(100*Math.max(...steps)).toFixed(2)+' cm; open channel clearance '+(top.point.y-base.point.y-.265).toFixed(2)+' m above modeled bed');
