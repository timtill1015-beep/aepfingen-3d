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
assert.equal(typeof els.get('grotte219View')?.onclick,'function');
const g=scene.getObjectByName('Einmündung Grotteweg · Pflasterbogen und Entwässerung');
const {road,walk,curbs,drain,manhole,h}=g.userData.knoten219;
assert(road.length>=10&&walk.length===2&&curbs.length>=8);
assert.equal(drain.parts.length,15);assert(manhole);
const old=scene.getObjectByName('Äpfinger Straße · beigefarbener Straßengiebel').userData.giebel217.road;
const all=[...old,...road],ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
const at=(x,z,G=all)=>{ray.set(new T.Vector3(x,100,z),down);return ray.intersectObjects(G,false);};
let probes=0;
for(const m of [...road,...walk]){
 const A=m.geometry.attributes.position;
 for(let i=0;i<A.count;i+=15){
  const x=(A.getX(i)+A.getX(i+1)+A.getX(i+2))/3,y=(A.getY(i)+A.getY(i+1)+A.getY(i+2))/3,z=(A.getZ(i)+A.getZ(i+1)+A.getZ(i+2))/3;
  assert(Math.abs(y-h(x,z)-.035)<.003,'outside sampled terrain');
  const hits=at(x,z,[...all,...walk]);assert.equal(hits.length,1,`overlap or hole at ${x} ${z}`);probes++;
 }
}
for(const [x,z] of [[797.843,194.914],[798.64,193.19],[799.33,190.61],[795.1,183.65],[787.8,173.1]])assert.equal(at(x,z).length,1,'no continuous junction');
assert.equal(at(797.91,192.53).length,0,'drain bed covered by asphalt');
assert(at(797.91,192.53,[drain.bottom]).length>0,'missing recess');
for(const c of curbs)assert.equal(at(c.position.x,c.position.z).length,0,'curb enters the carriageway');
console.log(JSON.stringify({probes,curbs:curbs.length,drainBars:11,drainHasCutout:true,status:'pass'}));
