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
assert.equal(typeof els.get('schiessberg177View').onclick,'function');
const g=scene.getObjectByName('Dürnach · gestufte Kronen am Osthang');
const {placed,terrainPaths,clearance,chunks}=g.userData.hang177;
assert.ok(placed.length>=44&&placed.length<=52,placed.length);
assert.equal(new Set(placed.map(p=>p.id)).size,placed.length);
assert.equal(new Set(placed.map(p=>p.style)).size,3);
assert.ok(chunks>3&&g.children.length===chunks*2);
const trees=scene.getObjectByName('Standardbäume · Stämme'),m=new T.Matrix4(),v=new T.Vector3(),generic=[];
for(let i=0;i<trees.count;i++){ trees.getMatrixAt(i,m);v.setFromMatrixPosition(m);generic.push([v.x,v.z]); }
const terrain=scene.getObjectByName('Gelände · nahtlose Kacheln');
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),[lo,la]=data.origin;
let leaves=0,wood=0,maxMove=0;
for(const p of placed){
 const [lon,lat,H]=data.trees[p.id],x=(lon-lo)*111195*Math.cos(la*Math.PI/180),z=(la-lat)*111195;
 assert.ok(Math.hypot(x-p.x,z-p.z)<.00001);
 assert.equal(p.H,H);
 assert.ok(generic.every(q=>Math.hypot(x-q[0],z-q[1])>.015),`old tree duplicated: ${p.id}`);
 assert.ok(p.clearance>=Math.min(.6,H*.019)+.23,`tree trunk enters the road: ${p.id}`);
 const [sx,sz]=p.stem;maxMove=Math.max(maxMove,Math.hypot(sx-x,sz-z));
 ray.set(new T.Vector3(sx,70,sz),down);ray.far=90;
 const hits=ray.intersectObject(terrain,true);
 assert.equal(hits.length,1);assert.ok(Math.abs(hits[0].point.y-p.floor)<.003);
 assert.ok(p.extent.every(([x,y,z,k,l])=>y+l<=p.y+H*1.03&&k>0));
 leaves+=p.leaves;wood+=p.wood;
}
assert.ok(maxMove<4.4);
for(const [a,b] of terrainPaths)assert.ok(clearance((a[0]+b[0])/2,(a[1]+b[1])/2)<0);
const ownTriangles=g.children.reduce((sum,c)=>sum+c.geometry.attributes.position.count/3,0);
assert.equal(leaves+wood,ownTriangles);
assert.ok(ownTriangles<390000);
console.log(`${placed.length} measured crown anchors / ${chunks} batches; ${ownTriangles} triangles, maximum estimated root shift ${maxMove.toFixed(2)} m; no duplicate trees or trunks in the traffic corridor`);
