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
assert.equal(typeof els.get('baltringer228View')?.onclick,'function');
const g=scene.getObjectByName('Baltringer Straße · Dächer, Vorplätze und Kurvenanschluss');
const {road,court,roof,wall,metal,mark,h}=g.userData.baltringer228;
const old=scene.getObjectByName('L266 · weißer Fenstergiebel am Abzweig').userData.giebel227.road;
assert(g.getObjectByName('Ostgiebel · sichtbares Wandband über dem Anbau'));
assert(g.getObjectByName('Rückseite · sichtbares Wandband über dem niedrigeren Dach'));
assert.equal(roof.length,7);assert.equal(wall.length,25);assert.equal(court.length,5);assert(metal.length>=7&&road.length>=3);
const down=new T.Vector3(0,-1,0),ray=new T.Raycaster();
const hit=(group,x,z)=>{ray.set(new T.Vector3(x, h(x,z)+3,z),down);return ray.intersectObjects(group,false);};
let probes=0;
const line=[[957.139,234.065],[969.342,231.53],[984.207,224.569],[998.687,211.86],[1005.868,204.599],[1012.225,197.727]];
for(let i=1;i<line.length;i++){
 const [a,b]=line[i-1],[x,z]=line[i],L=Math.hypot(x-a,z-b),nx=-(z-b)/L,nz=(x-a)/L;
 for(let f=(i===1?.26:.035);f<.98;f+=.055) for(const d of [-2.5,-1.25,0,1.25,2.5]){
  const X=a+(x-a)*f+d*nx,Z=b+(z-b)*f+d*nz;
  const hits=hit([...old,...road],X,Z);
  assert(hits.length,`gap ${X},${Z}`);assert.equal(new Set(hits.map(e=>e.object)).size,1,`overlap ${X},${Z}`);
  assert(Math.abs(hits[0].point.y-h(X,Z)-.035)<.003,'road not draped');
  assert.equal(hit(court,X,Z).length,0,'court covers asphalt');probes++;
 }
}
for(const m of mark){const p=m.geometry.attributes.position;
 for(let i=0;i<p.count;i+=3){const X=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,Z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3;
  assert(hit([...old,...road],X,Z).length,`mark off road ${X},${Z}`);
 }
}
console.log({roof:roof.length,walls:wall.length,roadPatches:road.length,courts:court.length,matrices:metal.length,mark:mark.length,roadProbes:probes});
