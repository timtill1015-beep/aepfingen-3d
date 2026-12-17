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
const g=scene.getObjectByName('Ulmer Straße · Fußweg am östlichen Ortsausgang');assert(g);
const {start,end,A,B,roadEdge,roadTrim,middle,foot,fringe,outer,soft,bandNames,individuals}=g.userData.allee150;
assert(end-start>87&&end-start<91);
assert.equal(bandNames.length,7);
assert(individuals.length>920);
const path=scene.getObjectByName('Östlicher Ortsausgang · durchgehender Fußwegbelag');
const generic=scene.getObjectByName('Straßen · an Geländedreiecke angepasst'),knoten=scene.getObjectByName('Ulmer Straße · durchgehende Fahrbahn am Schießberg');
assert(knoten);
const ray=new T.Raycaster(),v=(x,y,z)=>new T.Vector3(x,y,z),down=v(0,-1,0),mix=(a,b,t)=>a.map((p,j)=>T.MathUtils.lerp(p,b[j],t));
function probe(obj,[x,z]){
 ray.set(v(x,36,z),down);ray.far=45;return ray.intersectObject(obj,false);
}
let n=0;
for(let i=1;i<A.length;i++){
 for(const t of [.20,.45,.75]){
  const p=mix(mix(A[i-1],B[i-1],t),mix(A[i],B[i],t),.48);
  const actual=probe(path,p),old=[...probe(generic,p),...probe(knoten,p)];
  if(i>=A.length-6)assert(actual.length||old.length,'gap at the Am Schießberg junction');
  else {assert(actual.length,'gap in path');assert(!old.length,'underlying duplicate path');}
  assert(!actual.length||!old.length,'duplicate surface near junction');n++;
 }
}
const roadSide=g.getObjectByName('Ulmer Ortsausgang · durchgehender Trennstreifen');
for(let i=1;i<middle.length;i++){
 const p=mix(mix(roadTrim[i-1],middle[i-1],.5),mix(roadTrim[i],middle[i],.5),.5);
 assert(probe(roadSide,p).length);
 assert(!probe(path,p).length,'roadside grass overlaps footway');
 assert(!probe(generic,p).length,'roadside grass sits on top of road');n++;
}
const trees=scene.getObjectByName('Ulmer Ortsausgang · vier Bäume am Fußweg').userData.trees102;
assert.deepEqual(trees.map(t=>t.id),[683,699,728,733]);assert(trees.every(t=>t.leaves>4600));
const prev=scene.getObjectByName('Ulmer Straße · Wege und Vorplätze am blauen Steg').userData.steg149.linkE.rows.at(-1);
for(const [a,b] of [[A[0],prev.left],[B[0],prev.right]])assert(Math.hypot(a[0]-b[0],a[1]-b[1])<.0005,'old path boundary mismatch');
const node=data.roads[199].points.at(-1),origin=data.origin,x=(node[0]-origin[0])*111195*Math.cos(origin[1]*Math.PI/180),z=(origin[1]-node[1])*111195;
for(const d of [[0,0],[.75,-.10],[.12,.65],[.75,.65],[.85,-.71]])assert(probe(knoten,[x+d[0],z+d[1]]).length,'gap in road junction');
assert.equal(typeof els.get('ortsausgang150View').onclick,'function');
console.log('PASS: '+n+' walking/green-strip probes, no duplicated footway, exact western connection and four individual tree stands.');
