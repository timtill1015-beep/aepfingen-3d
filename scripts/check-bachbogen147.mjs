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
const g=scene.getObjectByName('Saubach · Bachbogen hinter dem Rankengiebel');assert(g);
const {names,samples,seq,inner,stems,clusters,centers}=g.userData.bank147;
assert.equal(samples.length,159);assert.equal(stems,1020);assert.equal(clusters,8);
assert.equal(names.length,7);
assert(seq.length>75);
const v=(x,y,z)=>new T.Vector3(x,y,z),R=new T.Raycaster(),down=v(0,-1,0);
function probe(mesh,x,z){
 R.set(v(x,36,z),down);R.far=45;
 return R.intersectObjects(Array.isArray(mesh)?mesh:[mesh],false);
}
let n=0;
for(const sign of [-1,1]){
 const {a,b,c,d}=inner[sign],side=sign===1?'Ostufer':'Westufer',
 sheets=['feuchter Steinsaum','Böschung mit Moos und Gras','durchgehender grüner Gartenrand'].map(n=>g.getObjectByName(side+' · '+n));
 for(let i=1;i<seq.length;i++){
  const z=(seq[i-1]+seq[i])/2,offset=k=>(k[i][0]+k[i-1][0])/2,p=[a,b,c,d].map(offset);
  for(let j=0;j<3;j++){
   const x=(p[j]+p[j+1])*.5;
   assert(probe(sheets[j],x,z).length,'Gap in '+sheets[j].name);
   n++;
  }
  assert(!probe(sheets,(centers[i][0]+centers[i-1][0])*.5,z).length,'Ufer bedeckt den Wasserlauf');
 }
}
const terrain=scene.getObjectsByProperty('isMesh',true).filter(m=>m.name.includes('Saubachbett Nord'));
assert(terrain.length);
let findDeep=0;
for(let i=13;i<seq.length-14;i++){
 const a=centers[i],mid=probe(terrain,...a),east=probe(terrain,a[0]+2.36,a[1]),west=probe(terrain,a[0]-2.36,a[1]);
 assert(mid.length&&east.length&&west.length);
 if((east[0].point.y+west[0].point.y)*.5-mid[0].point.y>.44)findDeep++;
}
assert(findDeep>=seq.length*.61);
assert.equal(typeof els.get('bachbogen147View').onclick,'function');
console.log('PASS: '+n+' bank-strip probes, no mesh in channel center, '+findDeep+' clear bed profiles.');
