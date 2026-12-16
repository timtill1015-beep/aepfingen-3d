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
const q=scene.getObjectByName('Breite Straße · weißes Haus mit Glasvordach');assert.ok(q);
const ref=q.userData.openings69;
assert.equal(ref.length,8);
for(const {name,p,normal,kind} of ref){
 const at=new T.Vector3(...p),out=new T.Vector3(...normal),ray=new T.Raycaster(at.clone().addScaledVector(out,1),out.clone().negate(),0,1.4);
 const mesh=q.getObjectByName(name);assert.ok(mesh);
 assert.ok(!ray.intersectObject(mesh,false).length,'wall covers intended opening '+kind+' '+p);
 const hits=ray.intersectObjects(q.children,false).filter(i=>i.distance>1.045);
 assert.ok(hits.length,'missing frame or surface behind aperture '+kind+' '+p);
}
assert.equal(q.children.filter(o=>o.name.startsWith('Glasvordach · ')&&o.name.includes('scheibe')).length,3);
assert.equal(q.children.filter(o=>o.name==='Sektionaltor · waagrechte Segmentfuge').length,4);
const roofWin=q.getObjectByName('Garagendach · eingelassenes Dachfenster');assert.ok(roofWin);
const r=roofWin.geometry.attributes.position,center=new T.Vector3().fromBufferAttribute(r,0).lerp(new T.Vector3().fromBufferAttribute(r,2),.53);
const high=new T.Raycaster(center.clone().add(new T.Vector3(0,8,0)),new T.Vector3(0,-1,0));
for(const ms of q.children.filter(o=>o.name.startsWith('Garagendach · Ziegel')))assert.ok(!high.intersectObject(ms,false).length,'roof overlays skylight');
assert.ok(high.intersectObject(roofWin,false).length,'skylight not visible from above');
const apron=scene.getObjectByName('Glasvordach · gepflasterte Hofzufahrt bis zum Tor');
const garden=scene.getObjectByName('Südhof · angehobene Gartenfläche hinter der Betonmauer');
assert.ok(apron&&garden);
for(const kind of ['garage','tuer']){
 const {p,normal}=ref.find(r=>r.kind===kind);
 const origin=new T.Vector3(...p).addScaledVector(new T.Vector3(...normal),.33);
 origin.y=50;
 const ray=new T.Raycaster(origin,new T.Vector3(0,-1,0));
 assert.ok(ray.intersectObject(apron,false).length,'missing paving in front of '+kind);
 assert.ok(!ray.intersectObject(garden,false).length,'lawn blocks '+kind);
}
for(const [width,height] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:width,innerHeight:height});
 els.get('breitePorch69View').onclick();frame(performance.now());
 assert.ok(els.get('flight').hidden!==true,'flight inoperative');
 assert.ok(lastRender.camera.position.x>50 && lastRender.camera.position.x<54.5);
}
console.log('8 Öffnungen, 3 Glasscheiben, 4 Sektionaltor-Fugen und freies Dachfenster; Menüposition Desktop/Mobil geprüft');
