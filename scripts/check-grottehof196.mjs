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
assert.equal(typeof els.get('hof196View')?.onclick,'function');
const root196=scene.getObjectByName('Grotteweg · Walmdachhaus und Hofgebäude');
const {roofFaces,facadeFaces,capEdges,ridgeEdges,hedgeCenters,court,h}=root196.userData.hof196;
assert.equal(roofFaces.length,9);
assert.equal(new Set(roofFaces.map(f=>f.id)).size,2);
assert.ok(facadeFaces>=20);
assert.ok(capEdges>=8 && ridgeEdges>=3);
assert.ok(hedgeCenters.length>55);
assert.ok(Math.max(...hedgeCenters.map(([x,y,z])=>Math.abs(h(x,z)-y)))<.0001);
const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
for(const {mesh,source} of roofFaces){
 const pos=mesh.geometry.attributes.position,uv=mesh.geometry.attributes.uv;
 for(let i=0;i<pos.count;i++)assert.ok(source.some(p=>len(p,[pos.getX(i),pos.getY(i),pos.getZ(i)])<.0001));
 for(let i=0;i<uv.count;i+=3){
  const u1=uv.getX(i+1)-uv.getX(i),v1=uv.getY(i+1)-uv.getY(i),u2=uv.getX(i+2)-uv.getX(i),v2=uv.getY(i+2)-uv.getY(i);
  assert.ok(Math.abs(u1*v2-u2*v1)>1e-6,'degenerate roofing UV');
 }
}
let hits=0;
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
for(let z=45.2;z<59;z+=.23)for(let x=694;x<723;x+=.23){
 ray.set(new T.Vector3(x,39,z),down);
 const layers=court.filter(({mesh})=>ray.intersectObject(mesh).length);
 assert.ok(layers.length<=1,'overlapping patches at '+x+','+z);
 if(layers.length){
  const height=ray.intersectObject(layers[0].mesh)[0].point.y;
  assert.ok(height-h(x,z)>.001 && height-h(x,z)<.063, 'floating or hidden court at '+x+','+z+' : '+(height-h(x,z)));
  hits++;
 }
}
assert.ok(hits>1250,hits+' samples');
console.log({roofFaces:roofFaces.length,facadeFaces,capEdges,ridgeEdges,hedgeCenters:hedgeCenters.length,groundHits:hits,overlaps:0});
