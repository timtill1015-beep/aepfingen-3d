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
assert.equal(typeof els.get('bergmauer205View')?.onclick,'function');
assert.equal(typeof els.get('holz220View')?.onclick,'function');
const g=scene.getObjectByName('Grotteweg Ost · Holzgiebel und Dachglas');
const {windows,roof,boards,glass,chimneys,rails}=g.userData.holz220;
assert.equal(windows.length,8);assert.equal(roof.length,5);assert(boards.length>=50);assert.equal(glass.length,4);assert.equal(chimneys.length,2);assert(rails.length>=50);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
for(const {n,front,back,position,normal} of windows){
 const N=new T.Vector3(...normal).normalize();
 ray.set(new T.Vector3(...position).addScaledVector(N,.68),N.clone().negate());
 assert.equal(ray.intersectObject(front,false).length,0,n);
 assert.equal(ray.intersectObjects(boards,false).length,0,n+' blocked by board');
 const hit=ray.intersectObject(back,false)[0];assert(hit&&Math.abs(hit.distance-.88)<.002,n);
}
for(const m of glass){
 const A=m.geometry.attributes.position,x=(A.getX(0)+A.getX(1)+A.getX(2))/3,y=(A.getY(0)+A.getY(1)+A.getY(2))/3,z=(A.getZ(0)+A.getZ(1)+A.getZ(2))/3;
 ray.set(new T.Vector3(x,85,z),down);
 const on=ray.intersectObjects(roof.map(o=>o.m),false)[0];assert(on&&y>on.point.y+.05&&y<on.point.y+.13,'roof glass not attached');
}
console.log(JSON.stringify({windows:windows.length,boards:boards.length,glass:glass.length,chimneys:chimneys.length,fenceSlats:rails.length,status:'pass'}));
