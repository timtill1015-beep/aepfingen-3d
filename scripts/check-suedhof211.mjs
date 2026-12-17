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
assert.equal(typeof els.get('suedhof211View')?.onclick,'function');
const g=scene.getObjectByName('Holderweg Süd · helles Haus, Tor und Südrand');
const {walls,roofs,skylights,gates,court,stones,h}=g.userData.hof211;
assert.equal(roofs.length,3);assert.equal(walls.length,21);assert.equal(skylights.length,2);assert.equal(gates.length,3);assert(stones.length>=35);assert.equal(court.length,3);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);let roofChecks=0,courtChecks=0;
for(const {R,m,back} of skylights)for(const fx of [.24,.49,.77])for(const fz of [.18,.52,.76]){
 const a=new T.Vector3(...R[0]).lerp(new T.Vector3(...R[1]),fx),b=new T.Vector3(...R[3]).lerp(new T.Vector3(...R[2]),fx),p=a.lerp(b,fz);
 ray.set(p.clone().add(new T.Vector3(0,1.3,0)),down);assert.equal(ray.intersectObject(m,false).length,0);
 assert(ray.intersectObject(back,false)[0]);roofChecks++;
}
for(const m of court){
 const pos=m.geometry.attributes.position;assert(pos.count>0,m.name);
 for(let i=0;i<pos.count;i+=3){
  const x=(pos.getX(i)+pos.getX(i+1)+pos.getX(i+2))/3,y=(pos.getY(i)+pos.getY(i+1)+pos.getY(i+2))/3,z=(pos.getZ(i)+pos.getZ(i+1)+pos.getZ(i+2))/3;
  assert(Math.abs(y-h(x,z)-.035)<.0025,m.name+' not terrain aligned');
  ray.set(new T.Vector3(x,y+1,z),down);
  for(const other of court)if(other!==m)assert.equal(ray.intersectObject(other,false).length,0,m.name+' overlaps '+other.name);
  courtChecks++;
 }
}
console.log(JSON.stringify({roofChecks,courtChecks,gateLeaves:gates.length,skylights:skylights.length,stones:stones.length,status:'pass'}));
