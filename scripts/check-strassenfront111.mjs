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
const q=scene.getObjectByName('Hauptstraße · Rundbogentür und Nachbarfassade');assert.ok(q);
const f=q.userData.h111,V=(...a)=>new T.Vector3(...a),ray=new T.Raycaster();
assert.equal(f.openings.length,13);assert.equal(f.treeLeaves,3685);assert.equal(f.steps.length,4);
for(const {name,p,n} of f.openings){
 const a=V(...p),dir=V(n[0],0,n[1]);ray.set(a.clone().addScaledVector(dir,.11),dir.clone().negate());ray.far=.5;
 assert.equal(ray.intersectObject(q.getObjectByName(name),false).length,0,name+' filled old wall');
 const candidates=scene.children.filter(o=>o.userData.owners);
 assert.equal(ray.intersectObjects(candidates,false).length,0,'fallback wall intersects opening');
 const fills=q.children.filter(o=>o.name==='Fenster · zurückgesetzte Verglasung 111'||o.name==='Hauptstraße · gewölbtes Glas der Haustür');
 assert.ok(ray.intersectObjects(fills,false)[0]?.distance>.22);
}
assert.ok(f.steps.every((x,i)=>i===0||x[1]-f.steps[i-1][1]>.10&&x[1]-f.steps[i-1][1]<.28));
assert.ok(Math.abs(f.steps.at(-1)[1]-f.threshold)<.03);
for(const dim of [[1280,850],[390,844]])for(const button of ['hauptFront111View','hauptTuer111View']){
 [globalThis.innerWidth,globalThis.innerHeight]=dim;els.get(button).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 const projected=V(-5.3,11.6,-400.85).project(c);assert.ok(Math.abs(projected.x)<.8&&Math.abs(projected.y)<.8&&projected.z>0&&projected.z<1,button);
}
console.log(f.openings.length,'recessed openings;',f.steps.length,'connected steps;',f.treeLeaves,'individual leaves;',f.steps.map(p=>Number(p[1].toFixed(3))));
