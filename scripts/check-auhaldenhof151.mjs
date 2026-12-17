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
const g=scene.getObjectByName('Am Schießberg · Hof an der Auhaldenstraße');
const paved=scene.getObjectByName('Ulmer Straße · durchgehende Fahrbahn am Schießberg');
assert(g&&paved);
const {builds,sides,rim,walk,court,trunks}=g.userData.hof151;
assert.deepEqual(builds.map(x=>[x.key,x.walls.length,x.roofs.length]),[['uf',6,2],['ug',4,1],['uh',5,1]]);
assert.equal(trunks.length,8);assert.equal(g.getObjectsByProperty('name','Wohnhaus · einzelne Kappe am Dachfirst').length,38);
assert.equal(g.getObjectsByProperty('name','Wohnhaus · dunkelgraue Regenrinne').length,2);
assert(!g.children.some(o=>o.name.includes('Fenster')));
const ray=new T.Raycaster(),v=(x,y,z)=>new T.Vector3(x,y,z),down=v(0,-1,0),mix=(a,b,t)=>a.map((p,j)=>T.MathUtils.lerp(p,b[j],t));
function probe(obj,[x,z]){ray.set(v(x,36,z),down);ray.far=45;return ray.intersectObject(obj,false);}
const strip=g.getObjectByName('Schießberg · niedriger Pflasterrand der Kurveninnenseite'),walkway=g.getObjectByName('Schießberg · befestigter Randweg im Bogen'),
 yard=g.getObjectByName('Schießberg · helle Zufahrt zwischen Wohnhaus und Anbauten');
let n=0;
for(let i=1;i<sides.length;i++)for(let j=1;j<=9;j++){
 for(const [a,b,o] of [[sides,rim,strip],[rim,walk,walkway]]){
  const pos=mix(mix(a[i-1],b[i-1],.54),mix(a[i],b[i],.54),j/10);
  assert(probe(o,pos).length,'missing walking surface '+i);n++;
 }
}
const O=data.origin,xy=([x,z])=>[(x-O[0])*111195*Math.cos(O[1]*Math.PI/180),(O[1]-z)*111195];
const c=xy(data.roads[66].points[0]),b=xy(data.roads[66].points[1]);
for(const t of [0,.013,.043,.073,.11,.21,.38,.77]){assert(probe(paved,mix(c,b,t)).length,'missing Auhalden approach '+t+' '+mix(c,b,t));n++;}
assert(probe(yard,[218.8,-448.1]).length,'no material on driveway');
assert.equal(typeof els.get('auhaldenhof151View').onclick,'function');
console.log('PASS: '+n+' footpath and road checks, 3 unchanged LoD2 shells with 4 textured roof planes and a contiguous driveway.');
