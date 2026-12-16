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
const g=scene.getObjectByName('Bachstraße · Backstein-Traufwand am Spielgarten');
assert(g);
const {bricks,openings,length}=g.userData.facade132;
const hasGradedPlinth=!!scene.getObjectByName('Traufwand · geländefolgender Sockel');
assert(bricks>(hasGradedPlinth?2700:3000)&&openings.length===6&&length>14);
const brick=g.getObjectByName('Traufwand · einzelne Ziegel');
assert.equal(brick.count,bricks);
const fallback=scene.children.filter(m=>m.userData.owners);
const ray=new T.Raycaster();
for(const [x,y,w,H,kind] of openings){
 const V=(a,b,c)=>g.localToWorld(new T.Vector3(a,b,c));
 const u=x+(kind==='gate'?.20*w:0),p=V(u,y+H*.47,-.37),q=V(u,y+H*.47,1);
 ray.set(p,q.sub(p).normalize());ray.far=.415;
 assert(!ray.intersectObject(brick,false).length,'brick obstructs '+kind);
 assert(!ray.intersectObjects(fallback,false).length,'LoD2 wall obstructs '+kind);
 ray.far=.74;
 assert(ray.intersectObject(g,true).length,'no model behind the aperture: '+kind);
}
assert(scene.getObjectByName('Bachstraße · verdeckter nördlicher Wandabschnitt'));
els.get('brickFarm132View').onclick();
frame(performance.now());
assert(Math.abs(lastRender.camera.position.x-75.85)<.02);
console.log('PASS: '+bricks+' separate bricks; 6 unobstructed openings; original hidden return preserved');
