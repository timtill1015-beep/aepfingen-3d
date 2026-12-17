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
let frame,rendererOpts;
globalThis.fakeThree={...lib,
 WebGLRenderer:class {
  constructor(opts){rendererOpts=opts} shadowMap={};capabilities={getMaxAnisotropy:()=>1};domElement=element();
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
assert.equal(typeof els.get('bergmauer205View')?.onclick,'function');
assert.equal(typeof els.get('gaube218View')?.onclick,'function');
const g=scene.getObjectByName('Äpfinger Straße · graues Haus mit Schleppgaube');
const {apertures,roof,roofHole,gutters,curbs,paving}=g.userData.grotte218;
assert.equal(apertures.length,7);assert.equal(gutters.length,3);assert(curbs.length>=7);assert(paving.geometry.attributes.position.count>0);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
for(const {label,front,back,pos,normal} of apertures){
 const N=new T.Vector3(...normal).normalize();
 ray.set(new T.Vector3(...pos).addScaledVector(N,.7),N.clone().negate());
 assert.equal(ray.intersectObject(front,false).length,0,label);
 const hit=ray.intersectObject(back,false)[0];assert(hit&&Math.abs(hit.distance-.872)<.001,label);
}
const cp=roofHole.reduce((t,p)=>t.map((a,i)=>a+p[i]/4),[0,0,0]);
ray.set(new T.Vector3(cp[0],100,cp[2]),down);assert.equal(ray.intersectObject(roof,false).length,0,'roof must be cut below dormer');
for(const [x,z] of [[779.05,183.0],[785.93,183.32]]){
 ray.set(new T.Vector3(x,100,z),down);assert(ray.intersectObject(roof,false).length,'missing sloping shoulder');
}
const previous=scene.getObjectByName('Äpfinger Straße · beigefarbener Straßengiebel').userData.giebel217.road;
for(const c of curbs){
 ray.set(c.position.clone().setY(100),down);assert.equal(ray.intersectObjects(previous,false).length,0,'kerb enters carriageway');
}
console.log(JSON.stringify({apertures:apertures.length,curbs:curbs.length,gutters:gutters.length,roofOpening:true,status:'pass'}));
