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
const {route171:R,verges171,vergeGrassCount}=scene.getObjectByName('Waldpfad · Laub und schmale Böschung').userData.waldpfad170;
const sceneGround=scene.getObjectByName('Am Schießberg · Winkelgiebel und zweite Hofzufahrt');
assert.equal(verges171.length,8);
assert.ok(vergeGrassCount>820);
const shoulders=verges171.map(v=>sceneGround.getObjectByName(v.n));
const road=scene.getObjectByName('Waldpfad · Anschluss an den Waldwirtschaftsweg'),
 regular=scene.getObjectByName('Straßen · an Geländedreiecke angepasst');
assert.equal(typeof els.get('schiessberg171View').onclick,'function');
assert.equal(R.line.length,7);
assert.ok(R.length>331&&R.length<339);
const ray=new T.Raycaster(),down=new lib.Vector3(0,-1,0);
const samples=(o,x,z)=>{ray.set(new lib.Vector3(x,39,z),down);ray.far=45;return ray.intersectObjects(o,false);};
let probes=0,seams=0;
for(let i=1;i<R.line.length;i++){
 const a=R.line[i-1],b=R.line[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),xN=-dz/l,zN=dx/l;
 for(let s=.28;s<l-.24;s+=.93)for(const d of [-1.22,-.72,.05,.79,1.22]){
  const X=a[0]+s*dx/l+d*xN,Z=a[1]+s*dz/l+d*zN;
  assert.equal(samples([road],X,Z).length,1,`new track gap or overlap ${i}:${s} ${d}`);
  assert.equal(samples([regular],X,Z).length,0,`regular mesh duplicated route ${i}:${s} ${d}`);
  assert.equal(samples(shoulders,X,Z).length,0,'verge overlaps traveled way');
  probes++;
 }
}
const [P,Q]=R.rib,toward=R.line[4].map((x,i)=>x-R.line[3][i]),len=Math.hypot(...toward);
for(let j=1;j<=9;j++)for(const d of [-.067,.067]){
 const t=j/10,x=P[0]+(Q[0]-P[0])*t+toward[0]/len*d,z=P[1]+(Q[1]-P[1])*t+toward[1]/len*d;
 assert.equal(samples([road,regular],x,z).length,1,`shared 167/166 rib ${x} ${z}`);seams++;
}
const checkTransition=(x,z)=>{const a=samples([road,regular],x,z);assert.equal(a.length,1,`opening at end ${x} ${z}`);seams++;};
const [lon,lat]=data.origin,C=111195*Math.cos(lat*Math.PI/180),xy=([l,a])=>[(l-lon)*C,(lat-a)*111195];
for(const [P,A,B] of [[R.north,xy(data.roads[167].points[0]),R.line[1]],[R.south,R.line.at(-2),xy(data.roads[166].points[4])]]){
 for(const [j,T] of [A,B].entries()){
  const dx=T[0]-P[0],dz=T[1]-P[1],len=Math.hypot(dx,dz);
  for(const d of [-.8,-.4,0,.4,.8])checkTransition(P[0]+dx/len*.105-dz/len*d,P[1]+dz/len*.105+dx/len*d);
 }
}
const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <map_fragment>\n#include <tonemapping_fragment>'};
road.material.onBeforeCompile(shader);
assert.ok(!road.material.transparent&&road.material.depthWrite);
assert.ok(shader.fragmentShader.includes('smoothstep(1.95,12.0,cap171)'));
assert.equal(shader.uniforms.aerialEdgeOn171.value,1);
els.get('photo').onclick();
assert.equal(shader.uniforms.aerialEdgeOn171.value,0);
els.get('photo').onclick();
const woods=scene.getObjectByName('Mozartweg · strukturierter Waldrand').userData.wald169;
for(const i of [303,334,378,556]){
 const b=woods.details.find(t=>t.id===i);assert.ok(b);
 assert.ok(b.pathClearance>=.81999);
}
console.log(`${R.length.toFixed(1)} m modeled corridor; ${probes} surface / ${seams} joint checks; both ends blend only with aerial on`);
