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
assert.equal(typeof els.get('weiss198View')?.onclick,'function');
const root198=scene.getObjectByName('Eichweg · weißer Eckgiebel mit Holzbalkon');
const {walls,apertures,roof,pv,stairs,boundary,h}=root198.userData.eckgiebel198;
assert.equal(walls.length,2);
assert.equal(apertures.length,13);
assert.equal(roof.length,3);
assert.equal(pv.length,52);
assert.equal(stairs.length,11);
assert.ok(boundary.length>=38);
const ray=new T.Raycaster();
let rays=0;
for(const {a,b,c,d,dep,F,wall,back,n} of apertures){
 for(const sx of [.17,.5,.82])for(const sy of [.19,.5,.81]){
  const x=T.MathUtils.lerp(a,b,sx),y=T.MathUtils.lerp(c,d,sy);
  ray.set(new T.Vector3(...F.p(x,y,.8)),new T.Vector3(...F.N).negate());
  assert.equal(ray.intersectObject(wall,false).length,0,n);
  const hits=ray.intersectObject(back,false);
  assert.ok(hits.length&&Math.abs(hits[0].distance-.8-dep)<.001,n);rays++;
 }
}
const pts=m=>m.geometry.attributes.position;
const pvLift=[];
for(const m of pv){
 const v=pts(m);
 for(let i=0;i<v.count;i++){
  ray.set(new T.Vector3(v.getX(i),v.getY(i)+1,v.getZ(i)),new T.Vector3(0,-1,0));
  const hits=ray.intersectObject(roof[0].m);
  assert.ok(hits.length,'module must be above the official roof plane');
  const lift=v.getY(i)-hits[0].point.y;
  assert.ok(lift>.08&&lift<.13,lift);
  pvLift.push(lift);
 }
}
for(const [i,t] of stairs.entries()){
 const {position:p,geometry:{parameters:g}}=t;
 const top=p.y+g.height/2, bottom=p.y-g.height/2;
 assert.ok(bottom<h(p.x,p.z)+.004);
 if(i>0){const prev=stairs[i-1],prevTop=prev.position.y+prev.geometry.parameters.height/2;assert.ok(top-prevTop>=.1&&top-prevTop<.235);}
}
const {landing,plants}=root198.userData.eckgiebel198;
assert.equal(plants.length,2);
assert.ok(Math.abs(landing.exit[1]-h(landing.exit[0],landing.exit[2]))<=.09,'upper stair must rejoin grade');
const upper=root198.getObjectByName('Gartentreppe · oberes Podest');
console.log({openedRayChecks:rays,pvChecks:pvLift.length,treads:stairs.length,curbs:boundary.length,landingModelY:upper.position.y+.077,landingGroundY:h(upper.position.x,upper.position.z)});
