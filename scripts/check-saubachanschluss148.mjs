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
const g=scene.getObjectByName('Saubach · Wiesenanschluss zur Ulmer Straße');
const old=scene.getObjectByName('Saubach · Bachbogen hinter dem Rankengiebel').userData.bank147;
assert(g);
const {banks,stations,flowers,rocks,link,end,centers}=g.userData.connect148;
assert(stations.length>=38);
assert(link===old.seq.at(-1)&&end<-385);
assert(g.getObjectByName(rocks).count===96);
assert(flowers.length>25);
const ray=new T.Raycaster(),v=(x,y,z)=>new T.Vector3(x,y,z),down=v(0,-1,0);
function probe(obj,x,z){ray.set(v(x,36,z),down);ray.far=45;return ray.intersectObjects(Array.isArray(obj)?obj:[obj],false);}
let n=0,max=0;
for(const sign of [-1,1]){
 const keys=['a','b','c','d'],names=['Steine am Wasser','Moosböschung','bewachsener Uferstreifen'],
 side=sign===1?'Ost':'West',oldSide=sign===1?'Ostufer':'Westufer',
 meshes=names.map(name=>g.getObjectByName('Ulmer Anschluss '+side+' · '+name)),
 earlier=['feuchter Steinsaum','Böschung mit Moos und Gras','durchgehender grüner Gartenrand'].map(name=>scene.getObjectByName(oldSide+' · '+name));
 for(const k of keys)assert.deepEqual(banks[sign][k][0],old.inner[sign][k].at(-1));
 for(let i=1;i<stations.length;i++){
  const z=(stations[i-1]+stations[i])/2,p=keys.map(k=>(banks[sign][k][i-1][0]+banks[sign][k][i][0])/2);
  for(let j=0;j<3;j++){
   assert(probe(meshes[j],(p[j]+p[j+1])*.5,z).length);
   n++;
  }
  assert(!probe(meshes,(centers[i][0]+centers[i-1][0])*.5,z).length);
 }
 for(let j=0;j<3;j++){
  const k=keys[j],l=keys[j+1],a=banks[sign][k][0][0],b=banks[sign][l][0][0],x=(a+b)*.5;
  const before=probe(earlier[j],x,link+.031),after=probe(meshes[j],x,link-.031);
  assert(before.length&&after.length);max=Math.max(max,Math.abs(before[0].point.y-after[0].point.y));
 }
}
assert(max<.035);
const trees=scene.getObjectByName('Ulmer Anschluss · zwei Uferbäume aus nDOM').userData.trees102;
assert.deepEqual(trees.map(t=>t.id),[804,829]);assert(trees.every(t=>t.leaves>4600));
assert.equal(typeof els.get('saubachanschluss148View').onclick,'function');
console.log('PASS: '+n+' bank probes; previous profiles identical; 2 nDOM trees; max sampled seam delta '+max.toFixed(3)+' m.');
