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
assert.equal(typeof els.get('hof196View')?.onclick,'function');
const root197=scene.getObjectByName('Grotteweg · Walmdachhaus und Hofgebäude');
const {openings,posts,framing,under,treads}=root197.userData.front197;
assert.equal(openings.length,7);
assert.equal(posts.length,6);
assert.equal(framing.length,17);
assert.ok(treads.length>=2);
const ray=new T.Raycaster();
let checked=0;
for(const o of openings){
 const {a,b,c,d,r,F,back,wall,type}=o;
 assert.ok(d-c>.66,type+':'+c+','+d);
 for(const sx of [.2,.5,.8])for(const sy of [.21,.53,.80]){
  const x=T.MathUtils.lerp(a,b,sx),y=T.MathUtils.lerp(c,d,sy);
  ray.set(new T.Vector3(...F.p(x,y,.9)),new T.Vector3(...F.N).negate());
  const solid=ray.intersectObject(wall,false);assert.equal(solid.length,0,type);
  const hits=ray.intersectObject(back,false);
  assert.ok(hits.length&&Math.abs(hits[0].distance-.9-r)<.001,type);
  checked++;
 }
}
const {h}=root197.userData.hof196;
for(const m of posts)assert.ok(Math.abs((m.position.y-m.geometry.parameters.height*.5)-h(m.position.x,m.position.z)-.02)<.0001);
assert.ok(!root197.children.some(o=>o.name==='Hofgebäude · Putz'));
for(const [x,z] of [[716.9,48.5],[717.8,51.15],[720.1,54.29]]){
 ray.set(new T.Vector3(x,33,z),new T.Vector3(0,-1,0));
 const hits=ray.intersectObject(under);
 assert.ok(hits.length&&Math.abs(hits[0].point.y-h(x,z)-.017)<.001);
 const y=h(x,z)+1.55;ray.set(new T.Vector3(714,y,z),new T.Vector3(1,0,0));ray.far=5.1;
 assert.ok(root197.children.filter(m=>m.name.includes('Hofgebäude ·')).every(m=>!ray.intersectObject(m).length));
 ray.far=Infinity;
}
console.log({openedRayChecks:checked,posts:posts.length,roofTimbers:framing.length,treads:treads.length,carportSightLines:3});
