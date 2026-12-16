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
const q=scene.getObjectByName('Hallen hinter der Berblinger Wiese');assert.ok(q);
const f=q.userData.h91;assert.equal(f.refs.length,12);assert.ok(f.boardCount>90);
assert.equal(q.getObjectsByProperty('name','Hohe Halle · separater waagrechter Sprossenriegel').length,6);
assert.equal(q.getObjectsByProperty('name','Fensterband · einzeln eingesetzte Scheibe').length,39);
const V=(x,y,z)=>new T.Vector3(x,y,z);
for(const {name,p,normal,k} of f.refs){
 const at=new T.Vector3(...p),out=V(normal[0],0,normal[1]);
 const ray=new T.Raycaster(at.clone().addScaledVector(out,1),out.clone().negate(),0,1.37);
 assert.equal(ray.intersectObject(q.getObjectByName(name),false).length,0,name+' blocks '+k);
 assert.ok(ray.intersectObjects(q.children,false).some(x=>x.distance>1.015),'opening lacks joinery: '+k);
}
for(const id of ['holzgiebel91View','fensterband91View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 const d=(id==='holzgiebel91View'?V(-195.4,19.0,-349.16):V(-189.58,20.05,-345.28)).project(c);
 assert.ok(Math.abs(d.x)<.92&&Math.abs(d.y)<.92,id+' misses landmark '+d.toArray());
}
console.log(f.boardCount+' separate wood sections, 12 cutouts, 39 glazed fields plus arched window, 4 views');
