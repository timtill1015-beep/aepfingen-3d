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
frame(performance.now());
const {scene}=lastRender,T=lib;scene.updateMatrixWorld(true);
const g=scene.getObjectByName('Ulmer Straße · Saubachbrücke und blauer Fußgängersteg');
assert.ok(g);
const f=g.userData.g104,V=(x,y,z)=>new T.Vector3(x,y,z),R=(ms,p)=>new T.Raycaster(V(p[0],95,p[1]),V(0,-1,0)).intersectObjects(ms,false)[0]?.point.y;
const deck=scene.getObjectByName('Brücke · Ulmer Straße'),foot=g.getObjectByName('Blauer Fußgängersteg · eigenes Betondeck'),walks=g.children.filter(m=>m.name.startsWith('Saubachbrücke · Beton-Gehweg')&&!m.name.includes('Blende'));
assert.equal(walks.length,2);
assert.equal(f.rails.length,36);
for(const p of f.foot)assert.ok(Number.isFinite(R([foot],p))&&!Number.isFinite(R([deck],p)));
for(const p of f.drive)assert.ok(Number.isFinite(R([deck],p))&&!Number.isFinite(R([foot],p)));
for(const {name,p,y} of f.rails){
 const footings=name.includes('blau')?[foot,...g.getObjectsByProperty('name','Blauer Fußgängersteg · stufenloser Gehweganschluss')]:walks;
 assert.ok(Math.abs((R(footings,p)??y+9)-y)<.077,'rail outside deck '+name+' '+p);
}
const approach=scene.getObjectsByProperty('name','Ulmer Straße · Brückenzufahrt');
assert.equal(approach.length,2);
for(const [i,[a,b]] of f.seams.entries()){
 const C=a.map((x,j)=>.5*(x+b[j])),D=f.seams[i?0:1][0].map((x,j)=>x-C[j]),l=Math.hypot(...D);
 for(let k=1;k<7;k++){
  const p=a.map((x,j)=>x+(b[j]-x)*k/7),e=.025;
  const over=p.map((x,j)=>x+e*D[j]/l),adj=p.map((x,j)=>x-e*D[j]/l);
  assert.ok(Math.abs(R([deck],over)-R(approach,adj))<.035,'approach seam mismatch '+i+' '+k);
 }
}
for(const id of ['ulmerBruecke104View','ulmerSteg104View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);const p=V(79.4,10.96,-400.41).project(c);assert.ok(Math.abs(p.x)<.94&&Math.abs(p.y)<.94);
}
console.log('Two continuous asphalt approaches, 36 rooted rail posts, clear separate road and footbridge decks, 4 camera checks');
