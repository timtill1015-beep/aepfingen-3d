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
const g=scene.getObjectByName('Am Schießberg · Winkelgiebel und zweite Hofzufahrt');
const {blend168}=g.userData.hof168;
assert.equal(blend168.length,11);
const surfaces=[...g.userData.hof164.surfaces164,...g.userData.hof165.surfaces165,...g.userData.hof166.surfaces166,...g.userData.hof167.surfaces167];
const rect=els.get('photo');
assert.equal(rect.getAttribute('aria-pressed'),'true');
let segments=0;const uses=[];
for(const {n,segments:edges,width} of blend168){
 const o=g.getObjectByName(n),P=surfaces.find(v=>v.n===n).P;
 assert.ok(width>=3.5&&width<=10);
 assert.ok(!o.material.transparent&&o.material.depthWrite);
 for(const [a,b] of edges){
  const at=P.indexOf(a);assert.ok(at>=0&&P[(at+1)%P.length]===b);
  assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])>.10);
 }
 segments+=edges.length;
 const base={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <map_fragment>\n#include <tonemapping_fragment>'};
 o.material.onBeforeCompile(base);
 assert.equal(base.uniforms.aerialEdgeMap168.value.userData.uri,data.orthophoto);
 assert.ok(base.fragmentShader.includes('texture2D(aerialEdgeMap168,uv168)'));
 assert.equal((base.fragmentShader.match(/d168=min\(/g)||[]).length,edges.length);
 assert.ok(base.fragmentShader.indexOf('texture2D(aerialEdgeMap168')>base.fragmentShader.indexOf('#include <tonemapping_fragment>'));
 uses.push(base.uniforms.aerialEdgeOn168);
}
const F=g.userData.hof167.fields167,nz=p=>p.slice().sort((a,b)=>a[1]-b[1]);
const [tn,ts]=nz(F.town),[wn,ws]=nz(F.fork.west.rib),[en,es]=nz(F.fork.east.rib),[fn,fs2]=nz(F.far);
for(const [a,b] of [[tn,wn],[en,fn],[ts,ws],[es,fs2]]){
 const k=(p,q)=>p[0]===q[0]&&p[1]===q[1];
 assert.ok(blend168.every(e=>e.segments.every(([p,q])=>!(k(a,p)&&k(b,q)||k(a,q)&&k(b,p)))));
}
for(const n of ['Mozartweg · Fahrbahn und Dreiwegeanschluss','Mozartweg · helle Feldwege']){
 assert.ok(!scene.getObjectByName(n).material.customProgramCacheKey().includes('aerial-168'));
}
assert.ok(uses.every(u=>u.value===1));
rect.onclick();assert.equal(rect.getAttribute('aria-pressed'),'false');assert.ok(uses.every(u=>u.value===0));
rect.onclick();assert.ok(uses.every(u=>u.value===1));
console.log(`${segments} exposed edges on 11 opaque surfaces; road materials unchanged; aerial on/off verified`);
