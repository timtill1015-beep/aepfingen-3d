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
const by=n=>scene.getObjectByName(n);
const stair=by('St. Blasius · Kirchhofaufgang'), walk=by('Kirchhof · äußerer Gehweg'),toe=by('Kirchhof · Streifen am Mauerfuß'),cap=by('Kirchhof · Natursteinabdeckung der Wegmauer');
assert(stair&&walk&&toe&&cap);
assert(!by('Kirchhof · ebener Anschluss am Treppenfuß'),'old duplicate overlay');
assert(cap.receiveShadow&&cap.material.map&&cap.geometry.attributes.uv);
const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
const sample=(u,w,meshes)=>{
 const p=stair.localToWorld(new T.Vector3(u,0,w));ray.ray.origin.set(p.x,50,p.z);
 return ray.intersectObjects(meshes,false);
};
let count=0,maxTravel=0;
for(const w of [-.42,-.22,0,.22,.42]){
 let prev=null;
 for(let i=0;i<32;i++){
  const u=-1.52+i*.047;
  const hits=sample(u,w,[walk,toe]);
  assert(hits.length,`no connected stair approach at ${u}, ${w}`);
  assert.equal(new Set(hits.map(hit=>hit.object)).size,1,`overlapping approach at ${u}, ${w}`);
  const y=hits[0].point.y;
  if(prev!==null)maxTravel=Math.max(maxTravel,Math.abs(y-prev));
  prev=y;count++;
 }
 const platform=sample(-.07,w,stair.children)[0];
 assert(platform&&Math.abs(prev-platform.point.y)<.024,'lower stair slab floats above footway');
}
assert(maxTravel<.014,`jump between neighbouring samples: ${maxTravel}`);
const under=by('Kirchhofgrund · Wiese');
for(let i=0;i<32;i++)for(const w of [-.70,-.40,0,.4,.7]){
 const u=.025+.04*i;
 assert(sample(u,w,stair.children).length,'missing tread at '+u+','+w);
 assert(!sample(u,w,[under,toe,...by('Gelände · nahtlose Kacheln').children]).length,'paving or grass remains inside tread at '+u+','+w);
}
const p=cap.geometry.attributes.position, joins=cap.userData.profile126;
for(const [x,z,_,nx,nz] of joins.slice(1,-1)){
 for(const sign of [-1,1]){
  let count=0;
  for(let i=0;i<p.count;i++)if(Math.hypot(p.getX(i)-x-sign*nx*.155,p.getZ(i)-z-sign*nz*.155)<.00003)count++;
  assert(count>=2,'wall cap control points must belong to both legs');
 }
}
console.log('PASS: '+count+' approach samples, no double surface or ground intrusion; max step '+(maxTravel*1000).toFixed(1)+' mm; shared wall corners');
