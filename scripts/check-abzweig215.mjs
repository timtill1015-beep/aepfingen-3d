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
assert.equal(typeof els.get('abzweig215View')?.onclick,'function');
const g=scene.getObjectByName('Äpfinger Straße · östlicher Abzweig');
const {main,lane,walk,grass,court}=g.userData.abzweig215;
assert(main.length>=3&&lane.length>=3&&walk.length>=1);
const before=scene.getObjectByName('Äpfinger Straße · gemauerter Bogen in der Böschung').userData.bogen214;
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),all=[...before.roads,...main,...lane,...walk,grass,...court];
let tests=0;
const at=(x,z)=>{ray.set(new T.Vector3(x,110,z),down);return ray.intersectObjects(all,false);};
for(const list of [main,lane,walk,[grass],court]){
 let n=0;
 for(const m of list){
  const pos=m.geometry.attributes.position;
  for(let i=0;i<pos.count;i+=3){
   const x=(pos.getX(i)+pos.getX(i+1)+pos.getX(i+2))/3,y=(pos.getY(i)+pos.getY(i+1)+pos.getY(i+2))/3,z=(pos.getZ(i)+pos.getZ(i+1)+pos.getZ(i+2))/3;
   assert(Math.abs(y-before.h(x,z)-.035)<.003,'surface does not conform to terrain');
   if(n++%9===0){assert.equal(at(x,z).length,1,`duplicate or absent surface at ${x},${z}`);tests++;}
  }
 }
}
for(const x of [601.90,601.98,602.02,602.10])assert.equal(at(x,185.64).length,1,'seam gap');
assert(main.includes(at(627,183)[0]?.object),'missing main road');
assert(main.includes(at(630.85,182.47)[0]?.object),'missing junction');
assert(lane.includes(at(655.85,190.61)[0]?.object),'missing lane');
assert(walk.includes(at(654.36,171.54)[0]?.object),'missing footway');
assert.equal(at(647,185.5)[0]?.object,grass,'missing verge');
console.log(JSON.stringify({tests,main:main.length,lane:lane.length,walk:walk.length,court:court.length,status:'pass'}));
