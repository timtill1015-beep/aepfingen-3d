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
const q=scene.getObjectByName('Breite Straße · Ziergiebel und Hofzufahrt');assert.ok(q);
const f=q.userData.holes77;assert.equal(f.length,13);
for(const {name,p,normal,k} of f){
 const at=new T.Vector3(...p),out=new T.Vector3(...normal);
 const ray=new T.Raycaster(at.clone().addScaledVector(out,1),out.clone().negate(),0,1.45);
 assert.equal(ray.intersectObject(q.getObjectByName(name),false).length,0,name+' blocks '+k);
 if(k==='zweite rote Stalltür')assert.equal(ray.intersectObject(q.getObjectByName('Stall · gemauerte Füllung neben dem Haupttor'),false).length,0);
}
assert.equal(q.getObjectsByProperty('name','Doppeltor · einzelne verwitterte Holzbohle').length,40);
assert.ok(q.getObjectsByProperty('name','Horizontales Ziergesims · einzeln geformte Zahnung').length>140);
assert.equal(q.getObjectsByProperty('name','Kuhfigur · Huf').length,4);
assert.ok(q.getObjectByName('Kuhfigur · Rumpf mit Farbflecken').geometry.attributes.color.count>50);
const lane=q.getObjectByName('Hofzufahrt · zusammenhängende Kiesfläche');
for(let i=1;i<q.userData.drive77.length;i++){
 const a=q.userData.drive77[i-1],b=q.userData.drive77[i];for(let j=1;j<=6;j++){
 const t=j/7,x=T.MathUtils.lerp(a[0],b[0],t),z=T.MathUtils.lerp(a[1],b[1],t)+.2;
 assert.ok(new T.Raycaster(new T.Vector3(x,85,z),new T.Vector3(0,-1,0)).intersectObject(lane).length,'gap at apron '+x);}
}
for(const id of ['breiteFarm77View','breiteCow77View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 const f=(id==='breiteFarm77View'?new T.Vector3(-38.64,20,-170.00):q.getObjectByName('Kuhfigur · Rumpf mit Farbflecken').position.clone()).project(c);
 assert.ok(Math.abs(f.x)<.95&&Math.abs(f.y)<.95,id+' misses landmark '+f.toArray());
}
console.log('13 wall cutouts, 40 gate boards, four figure hooves, 24 road-edge checks, 4 views');
