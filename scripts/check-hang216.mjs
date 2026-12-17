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
assert.equal(typeof els.get('hang216View')?.onclick,'function');
const g=scene.getObjectByName('L266 Ost · Walmdach und Doppelnebendach');
const {roofs,wall,base,trim,fixture,foliage}=g.userData.hang216;
assert.equal(roofs.length,8);assert(wall.length>=15);assert(base.length>=12);assert(trim.length>=9);
assert(fixture&&fixture.position.y>37.5&&fixture.position.y<38.6);
assert.equal(foliage.geometry.attributes.position.count,8*3400*6);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
const surfaces=roofs.map(x=>x.m);
function at(x,z){ray.set(new T.Vector3(x,52,z),down);return ray.intersectObjects(surfaces,false);}
let checks=0;
for(const f of roofs){
 const P=f.m.geometry.attributes.position;
 for(let i=0;i<P.count;i+=3){
  const x=(P.getX(i)+P.getX(i+1)+P.getX(i+2))/3,y=(P.getY(i)+P.getY(i+1)+P.getY(i+2))/3,z=(P.getZ(i)+P.getZ(i+1)+P.getZ(i+2))/3;
  const hit=at(x,z);assert.equal(hit.length,1,`overlapping roof at ${x},${z}`);assert(Math.abs(hit[0].point.y-y)<.003);checks++;
 }
}
for(const [x,z] of [[674.49,222.89],[674.52,222.88],[675.15,226.48],[675.18,226.48]])assert.equal(at(x,z).length,1,'joint gap');
console.log(JSON.stringify({roofPlanes:roofs.length,checks,walls:wall.length,foundations:base.length,foliageTriangles:foliage.geometry.attributes.position.count/3,status:'pass'}));
