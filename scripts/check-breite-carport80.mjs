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
scene.updateMatrixWorld(true);
const q=scene.getObjectByName('Breite Straße · Holzcarport und moderner Anbau');assert.ok(q);
const f=q.userData.holes80;assert.equal(f.length,11);
for(const {name,p,normal,k} of f){
 const at=new T.Vector3(...p),out=new T.Vector3(...normal);
 const ray=new T.Raycaster(at.clone().addScaledVector(out,1),out.clone().negate(),0,1.45);
 assert.equal(ray.intersectObject(q.getObjectByName(name),false).length,0,name+' blocks '+k);
 assert.ok(ray.intersectObjects(q.children,false).some(x=>x.distance>1.025),'opening lacks joinery: '+k);
}
assert.equal(q.getObjectsByProperty('name','Carport · eigener dunkler Holzpfosten').length,4);
assert.equal(q.getObjectsByProperty('name','Carport · schräge Kopfstrebe').length,8);
assert.equal(q.getObjectsByProperty('name','Eingang · tatsächliche einzelne Betonstufe').length,5);
const over=q.getObjectByName('Carport · schlichtes leicht geneigtes Dach'),canopy=q.getObjectByName('Anbau · helle Untersicht über den Eingangsstufen');
const down=(m,x,z)=>new T.Raycaster(new T.Vector3(x,85,z),new T.Vector3(0,-1,0)).intersectObject(m,false)[0]?.point?.y;
for(let i=0;i<8;i++){assert.ok(Number.isFinite(down(over,-87.56,-168.31+i*.928)),'canopy gap');}
assert.ok(down(canopy,-90.1,-170.95)>19.8,'entrance overhang missing');
const apron=q.getObjectByName('Anbau und Carport · zusammenhängende gepflasterte Einfahrt'),lawn=q.getObjectByName('Garten · durchgehender Rasen neben dem Carport');
for(const [target,key] of [[apron,'drive'],[lawn,'green']]){
 const road=q.userData.road80[key];
 for(let i=1;i<road.length;i++){
  const a=road[i-1],b=road[i];for(let j=1;j<=4;j++){
   const t=j/5,x=T.MathUtils.lerp(a[0],b[0],t),z=T.MathUtils.lerp(a[1],b[1],t)+.19;
   assert.ok(Number.isFinite(down(target,x,z)),'gap at verge '+x);
  }
 }
}
for(const id of ['breiteCarport80View','breiteEntry80View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 const d=new T.Vector3(-89.5,20.80,-171.3).project(c);
 assert.ok(Math.abs(d.x)<.92&&Math.abs(d.y)<.92,id+' misses extension '+d.toArray());
}
console.log('11 wall cutouts, four canopy posts, 8 braces, 5 stair risers, 32 ground/roof points and 4 views');
