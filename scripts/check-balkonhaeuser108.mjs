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
frame(performance.now());
const {scene}=lastRender,T=lib;scene.updateMatrixWorld(true);
const q=scene.getObjectByName('Hauptstraße · Balkonhaus und Fensterband-Haus');assert.ok(q);
const f=q.userData.h108;assert.equal(q.getObjectsByProperty('name','Fensterband-Haus · durchgehende Haustürstufe').length,4);assert.equal(f.holes.length,21);
assert.ok(f.shutters>=140&&f.tiles>1140&&f.modules===15&&f.balconyBoards===5&&f.hedgeLeaves===4480);
const opening=q.getObjectsByProperty('name','Fenster · eingelassenes Glas oder Türblatt'),V=(x,y,z)=>new T.Vector3(x,y,z);
for(const {name,p,n} of f.holes){
 const P=new T.Vector3(...p),dir=V(n[0],0,n[1]),ray=new T.Raycaster(P.clone().addScaledVector(dir,1),dir.clone().negate(),0,1.52);
 assert.equal(ray.intersectObject(q.getObjectByName(name),false).length,0,name+' wall covers opening');
 assert.ok(ray.intersectObjects(opening,false).length,name+' lacks embedded opening');
}
const {p,n}=f.openBalcony,dir=V(n[0],0,n[1]),P=new T.Vector3(...p),test=new T.Raycaster(P.clone().addScaledVector(dir,1),dir.clone().negate(),0,1.60);
assert.equal(test.intersectObject(q.getObjectByName('Balkonhaus · weiße Straßenseite mit offener Loggia'),false).length,0,'loggia covered by front');
test.far=2.40;assert.ok(test.intersectObjects(opening,false).some(x=>x.distance>1.92),'loggia missing recessed back window');
for(const [i,t] of f.foot.entries())assert.ok(new T.Raycaster(V(t[0],100,t[1]),V(0,-1,0)).intersectObjects(q.children,false).length,'missing yard surface '+i);
for(const id of ['hauptBalkon108View','hauptFensterband108View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 const p=(id.includes('Fenster')?new T.Vector3(-4.76,13.01,-420.84):new T.Vector3(13.97,12.06,-411.92)).project(c);
 assert.ok(Math.abs(p.x)<.91&&Math.abs(p.y)<.91);
}
console.log(f.holes.length+' openings, '+f.tiles+' roof tiles, '+f.shutters+' shutter slats, fully recessed loggia and '+f.modules+' PV modules');
