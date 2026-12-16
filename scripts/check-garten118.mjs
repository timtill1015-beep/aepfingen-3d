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
const q=scene.getObjectByName('Hauptstraße · Garten am westlichen Ortsrand');assert.ok(q);
const f=q.userData.h118,V=(...a)=>new T.Vector3(...a),ray=new T.Raycaster();
assert.equal(f.panes,30);assert.equal(f.arches,2);assert.ok(f.stickBatches<20);assert.equal(f.boughs,8);assert.ok(f.leaves>14000);assert.equal(f.stones,87);
assert.ok(f.center[0]>-140&&f.center[0]<-107&&f.center[1]<-445);
const names=['Ortsrand-Gewächshaus · seitliche Einzelscheibe','Ortsrand-Gewächshaus · schräge Dachscheibe','Ortsrand-Gewächshaus · Glas an der Stirnseite'];
assert.equal(q.children.filter(o=>names.includes(o.name)&&o.material.transparent).length,30);
const entrance=q.getObjectByName(f.entry);for(const [x,z] of f.joins){ray.set(V(x,60,z),V(0,-1,0));assert.ok(ray.intersectObject(entrance,false).length,'entry misses road at '+x+','+z);}
for(const dim of [[1280,850],[390,844]])for(const button of ['hauptGarten118View','hauptGartenOben118View']){
 [globalThis.innerWidth,globalThis.innerHeight]=dim;els.get(button).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 const p=V(f.center[0],11.66,f.center[1]).project(c);assert.ok(Math.abs(p.x)<.90&&Math.abs(p.y)<.82&&p.z>0&&p.z<1,button+': '+p.toArray());
}
console.log(f.panes,'glass panes;',f.leaves,'geometrical leaves;',f.wires,'diamond mesh wires;',f.joins.length,'road-edge connections');
