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
const {surfaces165,built165,shrubs165,mozartFork165,entries165}=g.userData.hof165;
assert.equal(typeof els.get('schiessberg165View').onclick,'function');
assert.deepEqual(built165.map(b=>[b.key,b.R.length]),[['At',2],['As',2],['Au',1],['Av',4]]);
assert.equal(shrubs165.length,19);
assert.ok(!g.getObjectByName('Westfront · niedriger nördlicher Giebel · Außenwand 3'));
assert.ok(!g.getObjectByName('Westfront · höheres Wohnhaus · Außenwand 5'));
const road=scene.getObjectByName('Mozartweg · Fahrbahn und Dreiwegeanschluss');
const ground=surfaces165.map(d=>g.getObjectByName(d.n)),old=g.userData.hof164.surfaces164.map(d=>g.getObjectByName(d.n));
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
const samples=(o,x,z)=>{ray.set(new T.Vector3(x,39,z),down);ray.far=45;return ray.intersectObjects(o,false);};
function inside(x,z,P){let pass=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [a,b]=P[i],[c,d]=P[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)pass=!pass;}return pass;}
let n=0;
for(let x=489.37;x<553;x+=.87) for(let z=-549.91;z<-456;z+=.91){
 const model=surfaces165.filter(d=>inside(x,z,d.P)&&!d.holes.some(P=>inside(x,z,P)));
 if(!model.length) continue;
 const hits=samples(ground,x,z);
 assert.equal(model.length,1,`double polygon ${x} ${z}: ${model.map(d=>d.n)}`);
 assert.equal(new Set(hits.map(h=>h.object)).size,1,`surface missing/overlap ${x} ${z}`);
 assert.equal(samples([...old,road],x,z).length,0,`clashes with old or road ${x} ${z}`);
 n++;
}
assert.ok(n>2200);
let seams=0;
for(const a of [mozartFork165.north,mozartFork165.east,mozartFork165.south]){
 const [P,Q]=a.rib;
 for(let j=1;j<=9;j++)for(const d of [-.08,.08]){
  const t=j/10,x=P[0]+(Q[0]-P[0])*t+a.u[0]*d,z=P[1]+(Q[1]-P[1])*t+a.u[1]*d;
  assert.equal(samples([road],x,z).length,1,`road gap or duplicate ${x} ${z}`);seams++;
 }
}
for(const [x,z] of [[518.86,-476.6],[518.85,-476.95],[518.88,-476.74],[523.15,-465.8]])
 assert.ok(samples([road],x,z).length>0,`Schubertweg gap ${x} ${z}`);
for(const path of entries165)for(let i=1;i<path.length;i++){
 const [a,b]=[path[i-1],path[i]],x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,s=x<518?-1:1;
 assert.ok(samples(ground,x+s*.07,z).length===1,`apron not joined ${x} ${z}`);
 assert.ok(samples([road],x-s*.07,z).length===1,`road not joined ${x} ${z}`);
}
console.log(`${n} nonoverlapping ground + ${seams} junction seam checks, four LoD2 masses and both driveway openings`);
