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
const {createHash}=await import('node:crypto');
const groups=[
 ['Dürnach · gestufte Kronen am Osthang',50,'53a6a4f12bd3de9a6f8d777cc5ac2eb7e55e896deb28964612e5c1316d95caa0'],
 ['Dürnach · Nordhofbäume',18,'b745f0c72868cabd1724d0dc77af26d82351229628a58f2c2c2cede4b97823e0'],
 ['Dürnach · Saumbäume am östlichen Wirtschaftsweg',11,'77214345c3706574ed9e22447107c9effdda728f8658f7d439e5f5d1ed0c4e84']
];
assert.equal(typeof els.get('schiessberg186View').onclick,'function');
let normalized=0,trees=0,triangles=0;
for(const [name,count,sha] of groups){
 const g=scene.getObjectByName(name),{placed,crownModel}=g.userData.hang177;
 assert.equal(placed.length,count);assert.equal(crownModel,186);
 trees+=placed.length;
 const regs=g.children.filter(m=>m.name.startsWith('wood')),objects=g.children.filter(m=>m.name.startsWith('canopy')),hash=createHash('sha256');
 for(const m of regs)hash.update(Buffer.from(m.geometry.attributes.position.array.buffer));
 assert.equal(hash.digest('hex'),sha,`trunks and branches changed under ${name}`);
 for(const m of objects){
  const pos=m.geometry.attributes.position,n=m.geometry.attributes.normal;
  assert.equal(pos.count,n.count);
  triangles+=pos.count/3;
  for(let i=0;i<n.count;i+=113){
   const mag=Math.hypot(n.getX(i),n.getY(i),n.getZ(i));
   assert.ok(Math.abs(1-mag)<.000003);normalized++;
  }
 }
 for(const p of placed){
  const m=objects.find(m=>m.name==='canopy '+p.batch),pos=m.geometry.attributes.position;
  let y=-Infinity,rad=0;
  for(let i=p.leafStart*3;i<(p.leafStart+p.leaves)*3;i++){
   y=Math.max(y,pos.getY(i));
   rad=Math.max(rad,Math.hypot(pos.getX(i)-p.x,pos.getZ(i)-p.z));
  }
  assert.ok(y>=p.y+p.H*.97&&y<=p.y+p.H*1.004);
  assert.ok(rad>p.rad*.85&&rad<p.rad*2.35);
 }
}
assert.equal(trees,79);
assert.ok(triangles>=390000&&triangles<=415000);
assert.ok(normalized>3000);
console.log(`${trees} individualized 3D crowns; ${triangles} canopy triangles; ${normalized} curved normals sampled; old trunk and branch buffers identical`);
