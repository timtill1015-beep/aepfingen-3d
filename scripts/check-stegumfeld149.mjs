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
const g=scene.getObjectByName('Ulmer Straße · Wege und Vorplätze am blauen Steg');assert(g);
const {linkW,linkE,names,bevel,plants,samples}=g.userData.steg149;
assert.equal(bevel.length,16);assert.equal(plants.length,400);assert.equal(samples.length,64);
const old=scene.getObjectByName('Ulmer Straße · Saubachbrücke und blauer Fußgängersteg');
const ramps=old.getObjectsByProperty('name','Blauer Fußgängersteg · stufenloser Gehweganschluss');
assert.equal(ramps.length,2);
const legacy=scene.getObjectByName('Straßen · an Geländedreiecke angepasst');
const ray=new T.Raycaster(),v=(x,y,z)=>new T.Vector3(x,y,z),down=v(0,-1,0);
function probe(obj,x,z){
 ray.set(v(x,36,z),down);ray.far=45;
 return ray.intersectObjects(Array.isArray(obj)?obj:[obj],false);
}
let n=0,max=0;
for(const [F,key,oldRamp] of [[linkW,'west',ramps[0]],[linkE,'ost',ramps[1]]]){
 const mm=['stufenloses Betonpflaster','gebundener Feinbelag'].map(n=>g.getObjectByName('Steganschluss '+key+' · '+n));
 const L=F.rows.length-1,cols=6,div=2;
 function at(i,j,k){
  const lerp=lib.MathUtils.lerp,t=j/(cols+1),aa=F.rows[i],bb=F.rows[i+1];
  return aa.left.map((l,d)=>lerp(lerp(l,aa.right[d],t),lerp(bb.left[d],bb.right[d],t),k));
 }
 for(let i=0;i<L;i++)for(let j=1;j<=cols;j++)for(let k=1;k<=div;k++){
  const p=at(i,j,k/(div+1));
  assert(probe(mm,...p).length,'missing path');
  assert(!probe(legacy,...p).length,'duplicate generic path');n++;
 }
 for(let j=1;j<=cols;j++){
  const from=at(0,j,-.11),to=at(0,j,.11),before=probe(oldRamp,...from),after=probe(mm,...to);
  assert(before.length&&after.length);max=Math.max(max,Math.abs(before[0].point.y-after[0].point.y));
  const p=at(L-1,j,1.14),q=at(L-1,j,.86),e=probe(key==='ost'?scene.getObjectByName('Östlicher Ortsausgang · durchgehender Fußwegbelag')??legacy:legacy,...p),newer=probe(mm,...q);
  assert(e.length&&newer.length,'new path must meet retained OSM path');max=Math.max(max,Math.abs(e[0].point.y-newer[0].point.y));
 }
}
assert(max<.05,'sampled path seam delta exceeds 5 cm: '+max);
assert.equal(typeof els.get('stegumfeld149View').onclick,'function');
console.log('PASS: '+n+' path probes, no duplicated generic path, sampled seam height difference '+max.toFixed(3)+' m.');
