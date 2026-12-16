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
const q=scene.getObjectByName('K7504 · weißes Haus vor der B30');assert.ok(q);
const f=q.userData.h121,V=(...a)=>new T.Vector3(...a),ray=new T.Raycaster();
assert.equal(f.openings.length,6);assert.equal(f.sky.length,3);assert.equal(f.shadeTrees,2);assert.ok(f.solar>=25);
assert.ok(f.tiles>380);assert.ok(f.pavers>250);
const fallback=scene.children.filter(o=>o.userData.owners);
for(const {name,center,normal} of f.openings){
 const a=V(...center),n=V(normal[0],0,normal[1]);ray.set(a.clone().addScaledVector(n,.068),n.clone().negate());ray.far=.12;
 assert.equal(ray.intersectObject(q.getObjectByName(name),false).length,0,name+' filled old wall');
 assert.equal(ray.intersectObjects(fallback,false).length,0,'fallback wall intersects opening '+name);
}
const roof=q.getObjectByName(f.roofFace);for(const [x,y,z] of f.sky){
 ray.set(V(x,y+.22,z),V(0,-1,0));ray.far=.56;
 assert.equal(ray.intersectObject(roof,false).length,0,'skylight must open through roof');
 assert.ok(ray.intersectObjects(q.getObjectsByProperty('name','K7504 · versenkte Dachfensterscheibe'),false).length);
}
const lane=q.getObjectByName(f.driveway);
const road=scene.getObjectByName('B30 · Überführung West mit freier K7504 und Saubach').children.filter(o=>o.name.startsWith('K7504 · ebene Fahrbahn'));
for(const [x,z] of f.join){
 ray.set(V(x,60,z),V(0,-1,0));ray.far=100;assert.ok(ray.intersectObject(lane,false).length,'driveway end uncovered '+x+','+z);
 const hits=[-.058,-.085,-.14].some(d=>{ray.set(V(x+d,60,z+d),V(0,-1,0));return ray.intersectObjects(road,false).length>0;});
 assert.ok(hits||ray.intersectObjects(road,false).length>0,'driveway does not reach lower roadway');
}
for(const dim of [[1280,850],[390,844]])for(const button of ['hauptBrueckenHaus121View','hauptBrueckenHausOben121View']){
 [globalThis.innerWidth,globalThis.innerHeight]=dim;els.get(button).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);const p=V(-172,11.9,-477).project(c);
 assert.ok(Math.abs(p.x)<.80&&Math.abs(p.y)<.82&&p.z>0&&p.z<1,button+': '+p.toArray());
}
console.log(f.openings.length,'physical openings;',f.sky.length,'real skylight openings;',f.tiles,'separate clay tiles;',f.solar,'rear modules;',f.pavers,'separate driveway stones;',f.join.length,'road-edge connections');
