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
const g=scene.getObjectByName('Ulmer Straße · Einmündung von der Nordhauptstraße');assert(g);
const {P,U,N,d0,letters,dashes,stop,drain,grate,completeRight,innerR,completeLeft,innerL,layerNames}=g.userData.knoten141;
const road=['Hauptstraße · lückenlose Vierwege-Einmündung','Hauptstraße · Asphalt bis zu den Wohnhäusern','Ulmer Straße · durchgehende Fahrbahn am Fachwerkgiebel'].map(n=>scene.getObjectByName(n));
const pieces=layerNames.map(n=>g.getObjectByName(n));
assert(road.every(Boolean)&&pieces.every(Boolean));
const ray=new T.Raycaster();
const cast=(x,z,meshes)=>{ray.set(new T.Vector3(x,39,z),new T.Vector3(0,-1,0));return ray.intersectObjects(meshes,false);};
const at=(s,d)=>[P[0]+s*U[0]+d*N[0],P[1]+s*U[1]+d*N[1]];
const old=scene.getObjectByName('Einmündung · schlanker Metallpfosten am Stoppschild');
assert(old&&Math.hypot(old.position.x-stop[0],old.position.z-stop[1])>9,'opposite sign must remain');
assert(!cast(...stop,road).length,'north sign inside carriageway');
const a=scene.getObjectByName('Gelände · nahtlose Kacheln').children;
assert(cast(...stop,a).length,'unseated post');
let paint=0;
for(const [s,d] of [
 ...Array.from({length:36},(_,i)=>[5.245,-2.36+2.28*(i+.48)/36]),
 ...letters.flatMap(([n])=>[8.17,8.7,9.52].flatMap(s=>[.02,.18,.38].map(k=>[s,n-k]))),
 ...dashes.flatMap(([s,l,a,b])=>[.05,.5,.94].map(t=>[s+l*t,T.MathUtils.lerp(a,b,t)]))
]){assert(cast(...at(s,d),road).length,'STOP paint outside the road '+[s,d]);paint++;}
const R=road[1].material,shader={vertexShader:'#include <common>\n#include <begin_vertex>',fragmentShader:'#include <common>\n#include <map_fragment>'};
R.onBeforeCompile(shader);assert.match(shader.fragmentShader,/patch140/);assert.match(shader.fragmentShader,/mask141/);
const drainFloor=g.getObjectByName('Ulmer Einmündung · Gussrahmen im Rinnenausschnitt');
assert(drainFloor&&cast(...drain,[drainFloor]).length&&!cast(...drain,[pieces[0],...road]).length,'drain must sit in a real hole in the setts');
assert.equal(g.children.filter(o=>o.name==='Einlauf · dunkler Gussrostschlitz').length,8);
let seams=0;
for(const [line,f] of [[completeRight,pieces[0]],[completeLeft,pieces[3]]]){
 for(let i=1;i<line.length;i++){
  const [a,b]=[line[i-1],line[i]],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),n=[-dz/l*.028,dx/l*.028];
  if(l<.065)continue;
  for(let j=2;j<8;j++){
   const k=j/9,x=T.MathUtils.lerp(a[0],b[0],k),z=T.MathUtils.lerp(a[1],b[1],k);
   const p=cast(x-n[0],z-n[1],[...road,f]),q=cast(x+n[0],z+n[1],[...road,f]);
   assert(p.length&&q.length,'uncovered surface at '+[x,z]);
   assert(Math.abs(p[0].point.y-q[0].point.y)<.045,'vertical curb mismatch');
   seams+=2;
  }
 }
}
console.log('PASS: '+paint+' paint samples inside the asphalt, '+seams+' curb samples, physical sign and inset drain');
