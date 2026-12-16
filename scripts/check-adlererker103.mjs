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
const q=scene.getObjectByName('Ulmer Straße · roter Gasthof mit Erker und Hof');
assert.ok(q);const F=q.userData.erker103,V=(x,y,z)=>new T.Vector3(x,y,z);
const leaves=q.getObjectByName('Erker · einzelne Efeu- und Strauchblätter'),pavers=q.getObjectByName('Adler-Hof · versetzt verlegtes Einzelpflaster');
const bed=q.getObjectByName('Erkerbeet · erdiger Boden bis zur Pflasterkante');
assert.ok(F.ivyCount>6500&&F.shrubs103>5900);
assert.ok(F.stone103>2300);
assert.equal(leaves.geometry.attributes.position.count,(F.ivyCount+F.shrubs103)*30);
assert.equal(pavers.geometry.attributes.position.count,F.stone103*12);
const R=(o,[x,z],far)=>new T.Raycaster(V(x,80,z),V(0,-1,0),0,far).intersectObject(o,false);
assert.ok(R(bed,F.leader,100).length,'missing planted bed');
assert.equal(R(pavers,F.leader,100).length,0,'bed intersects yard paving');
const [,p0]=F.bed,mark=V(p0[0],14.8,p0[1]);
for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});
 els.get('adlerErker103View').onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);const p=mark.clone().project(c);
 assert.ok(Math.abs(p.x)<.95&&Math.abs(p.y)<.95,'erker camera misses bed '+p.toArray());
}
console.log(F.ivyCount+' ivy leaves, '+F.shrubs103+' shrub leaves, '+F.stone103+' paving stones, no paving through bed');
