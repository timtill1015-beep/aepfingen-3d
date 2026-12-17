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
assert.equal(typeof els.get('bogen214View')?.onclick,'function');
const g=scene.getObjectByName('Äpfinger Straße · gemauerter Bogen in der Böschung');
const {arch,blocks,mesh,roads,back,facade,h}=g.userData.bogen214;
assert.equal(arch.length,21);assert.equal(blocks.length,16);assert(mesh.length>=40);assert(roads.length>=4);assert(back&&facade);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);let roadChecks=0,holes=0;
for(const m of roads){
 const P=m.geometry.attributes.position;
 for(let i=0;i<P.count;i+=3){
  const x=(P.getX(i)+P.getX(i+1)+P.getX(i+2))/3,y=(P.getY(i)+P.getY(i+1)+P.getY(i+2))/3,z=(P.getZ(i)+P.getZ(i+1)+P.getZ(i+2))/3;
  assert(Math.abs(y-h(x,z)-.035)<.0025,m.name);
  ray.set(new T.Vector3(x,y+1,z),down);
  for(const other of roads)if(other!==m)assert.equal(ray.intersectObject(other,false).length,0,m.name);
  roadChecks++;
 }
}
const N=new T.Vector3(-.1975,0,-.9803),U=new T.Vector3(-.9803,0,.1975);
for(const s of [-.57,0,.57])for(const y of [29.88,30.18,30.80,31.09]){
 ray.set(new T.Vector3(586.615,y,193.07).addScaledVector(U,s).addScaledVector(N,.66),N.clone().negate());
 assert.equal(ray.intersectObject(facade,false).length,0,'opening occluded by front mesh');
 assert(ray.intersectObject(back,false)[0],'opening has no dark rear stop');
 holes++;
}
for(const s of [-.45,0,.45])for(const d of [-.65,-.18,.44]){
 const p=new T.Vector3(586.615,0,193.07).addScaledVector(U,s).addScaledVector(N,d);
 assert(h(p.x,p.z)<29.66,'terrain must not fill visible niche floor');
}
console.log(JSON.stringify({roadChecks,openingRays:holes,archBricks:arch.length,gatePieces:mesh.length,status:'pass'}));
