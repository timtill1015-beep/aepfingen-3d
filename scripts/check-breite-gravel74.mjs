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
const q=scene.getObjectByName('Breite Straße · Holzgiebel und Kieshof');assert.ok(q);
const refs=q.userData.openings74;assert.equal(refs.length,18);
for(const {name,p,normal,k} of refs){
 const at=new T.Vector3(...p),out=new T.Vector3(...normal);
 const ray=new T.Raycaster(at.clone().addScaledVector(out,1),out.clone().negate(),0,1.35);
 assert.equal(ray.intersectObject(q.getObjectByName(name),false).length,0,name+' blocks '+k);
 assert.ok(ray.intersectObjects(q.children,false).some(x=>x.distance>1.045),'recess lacks installed joinery');
}
assert.ok(refs.find(o=>o.k==='gate').p[0]<refs[2].p[0],'gate belongs west of main windows');
assert.equal(q.getObjectsByProperty('name','Glasbalkon · Betonplatte').length,2);
assert.equal(q.getObjectsByProperty('name','Schleppgaube · Glas').length,7);
assert.ok(q.getObjectsByProperty('name','Holzgiebel · horizontale Stülpschalung').length>24);
const gr=q.getObjectByName('Breite Straße · zusammenhängender Kieshof');
for(let i=1;i<q.userData.gravel74.rims.length;i++){
 const a=q.userData.gravel74.rims[i-1],b=q.userData.gravel74.rims[i];
 for(let j=1;j<=4;j++){
  const t=j/5,x=T.MathUtils.lerp(a[0],b[0],t),z=T.MathUtils.lerp(a[1],b[1],t)+.20;
  const ray=new T.Raycaster(new T.Vector3(x,70,z),new T.Vector3(0,-1,0));
  assert.ok(ray.intersectObject(gr,false).length,'gap beside road '+x+' '+z);
 }
}
for(const id of ['breiteGravelHouse74View','breiteGlassBalcony74View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});
 els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 const focus=new T.Vector3(14.98,19,-173.45).project(c);
 assert.ok(Math.abs(focus.x)<.85&&Math.abs(focus.y)<.85,id+' misses house');
}
console.log('18 wall openings, 2 glass balconies, 7 dormer windows, 28 near-edge gravel raycasts and 4 desktop/mobile views OK');
