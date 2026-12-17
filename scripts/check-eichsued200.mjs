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
assert.equal(typeof els.get('sued200View')?.onclick,'function');
const group=scene.getObjectByName('Eichweg Süd · Holzgiebel und vier Garagentore');
const {openings,roofs,court,treads,hedges,h}=group.userData.eichsued200;
assert.equal(roofs.length,4);
assert.equal(openings.length,10);
assert.equal(openings.filter(o=>o.type==='garage').length,4);
assert.ok(hedges.length>45);
assert.ok(treads.length>=2);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
let checked=0;
for(const {F,poly,wall,back,dep,type} of openings){
 const [a,c]=poly[0],[b]=poly[1],d=poly[2][1];
 for(const j of [.18,.5,.82])for(const k of [.20,.53,.80]){
  const x=T.MathUtils.lerp(a,b,j),y=T.MathUtils.lerp(c,d,k);
  ray.set(new T.Vector3(...F.p(x,y,.75)),new T.Vector3(...F.N).negate());
  assert.equal(ray.intersectObject(wall,false).length,0,type);
  const hits=ray.intersectObject(back,false);
  assert.ok(hits.length&&Math.abs(hits[0].distance-.75-dep)<.001,type);
  checked++;
 }
}
for(const {m,P} of roofs){
 const V=m.geometry.attributes.position,U=m.geometry.attributes.uv;
 for(let j=0;j<V.count;j++)assert.ok(P.some(([a,b,c])=>Math.hypot(a-V.getX(j),b-V.getY(j),c-V.getZ(j))<.00012));
 for(let j=0;j<U.count;j+=3)assert.ok(Math.abs((U.getX(j+1)-U.getX(j))*(U.getY(j+2)-U.getY(j))-(U.getY(j+1)-U.getY(j))*(U.getX(j+2)-U.getX(j)))>1e-6);
}
let n=0;
for(let x=653.01;x<684;x+=.28)for(let z=70.02;z<93;z+=.28){
 ray.set(new T.Vector3(x,43,z),down);const p=court.map(m=>ray.intersectObject(m)).filter(h=>h.length);
 assert.ok(p.length<=1,'overlapped court and walkway at '+x+','+z);
 if(!p.length)continue;
 assert.ok(Math.abs(p[0][0].point.y-h(x,z)-.033)<.001);n++;
}
assert.ok(n>680,n+' apron samples');
console.log({openedRayChecks:checked,roofs:roofs.length,treads:treads.length,pavingChecks:n,hedgeCenters:hedges.length});
