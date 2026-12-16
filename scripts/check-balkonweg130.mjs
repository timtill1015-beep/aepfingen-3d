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
const root130=scene.getObjectByName('Hauptstraße · Gehweg und Hecke am Balkonhaus');
assert(root130);
const info=root130.userData.w130,ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
const names=['Balkonhaus · flache Pflasterrinne','Balkonhaus · durchgehender Gehweg','Balkonhaus · begrünte Vorfläche'];
const [gutter,walk,grass]=names.map(n=>root130.getObjectByName(n));
const hit=(mesh,x,z)=>{ray.ray.origin.set(x,35,z);return ray.intersectObject(mesh,false)[0];};
let n=0,maxJoin=0;
for(let i=1;i<info.road.length;i++)for(let j=1;j<=17;j++){
 const t=j/18,p=['road','drain','walk'].map(k=>info[k][i-1].map((x,d)=>T.MathUtils.lerp(x,info[k][i][d],t)));
 const [[a,z],[b],[c]]=p;
 assert(hit(gutter,(a+b)*.5,z),'gutter missing');
 assert(hit(walk,(b+c)*.5,z),'sidewalk missing');
 assert(hit(grass,c+.25,z),'terrain misses grass immediately landward');
 assert(!hit(walk,b-.10,z)&&!hit(gutter,b+.10,z),'walk and gutter overlap in plan');
 assert(!hit(gutter,a-.05,z),'gutter intrudes on asphalt');
 const s=hit(gutter,b-.0005,z).point.y,q=hit(walk,b+.0005,z).point.y;
 maxJoin=Math.max(maxJoin,Math.abs(s-q));
 n++;
}
assert(maxJoin<.004,'step between drain and walk');
const sprigs=root130.getObjectByName('Balkonhaus · einzelne grüne Zweiggruppen');
assert.equal(sprigs.count,17*110);
assert.equal(root130.getObjectsByProperty('name','Gussrost · Einzelrippe').length,8);
assert.equal(scene.getObjectsByProperty('name','Hauptstraße · Gitterzaun').length,1);
els.get('balconyWalk130View').onclick();frame(performance.now());
assert(Math.abs(lastRender.camera.position.x-75.7)<.02);
console.log('PASS: '+n+' sidewalk cross-sections; gap-free material boundary; 17 individual hedges and existing fence retained');
