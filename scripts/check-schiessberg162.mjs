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
const g=scene.getObjectByName('Am Schießberg · Winkelgiebel und zweite Hofzufahrt');
const {surfaces162,built162,shrubs162,plazaRoad162,curb66Ribs162,road165Ribs162}=g.userData.hof162;
assert.deepEqual(built162.map(d=>[d.id.slice(-2),d.W.length,d.R.length]),[['sG',15,4],['sH',9,3],['zd',4,1]]);
assert.equal(shrubs162.length,12);
assert.equal(typeof els.get('schiessberg162View').onclick,'function');
assert.deepEqual(scene.getObjectByName('Auhaldenstraße · Baumkronen nördlich des Vorplatzes').userData.trees102.map(t=>t.id),[458,465,479]);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
const sample=(o,x,z)=>{ray.set(new T.Vector3(x,39,z),down);ray.far=45;return ray.intersectObject(o,false);};
const covers=surfaces162.map(d=>g.getObjectByName(d.n)),old=g.userData.hof161.surfaces161.map(d=>g.getObjectByName(d.n));
const west=scene.getObjectByName('Auhaldenstraße · Fahrbahn am Gartenweg'),north=scene.getObjectByName('Auhaldenstraße · Fahrbahn am Feuerwehrhof');
assert(west&&north);old.push(west,north);
let seams=0;
for(const [a,b,o,v] of [[plazaRoad162[0],plazaRoad162[1],west,[.05,0]],[plazaRoad162[2],plazaRoad162[3],north,[0,.05]]]){
 for(const t of [.06,.2,.4,.6,.8,.94]){
   const p=a.map((x,i)=>x+(b[i]-x)*t),P=p.map((x,i)=>x+v[i]),Q=p.map((x,i)=>x-v[i]);
   const w=sample(covers[0],...P),r=sample(o,...Q);
   assert(w.length&&r.length,'yard entrance gap '+P);
   assert(!sample(covers[0],...Q).length&&!sample(o,...P).length,'yard entrance overlap');
   assert(Math.abs(w[0].point.y-r[0].point.y)<.022,'height jump');
   seams++;
 }
}
let count=0;
for(const o of covers){
 const p=o.geometry.getAttribute('position');
 for(let i=0;i<p.count;i+=3){
  const area=(p.getX(i+1)-p.getX(i))*(p.getZ(i+2)-p.getZ(i))-(p.getZ(i+1)-p.getZ(i))*(p.getX(i+2)-p.getX(i));
  if(Math.abs(area)<.014)continue;
  const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3;
  assert(sample(o,x,z).length);
  for(const other of [...covers,...old])if(other!==o)assert(!sample(other,x,z).length,other.name+' vs '+o.name+' '+x+','+z);
  count++;
 }
}
assert(count>190);
console.log('PASS:',count,'surface probes,',seams,'driveway seam probes, 28 walls, eight roofs and three measured trees.');
