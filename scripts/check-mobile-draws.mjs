import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

// CPU-side fast-mode scene audit only, not a WebGL/FPS benchmark.
// Opt into the same renderer branch as WebGL and count inside render:
// visibility and geometry batches are restored at the end of each callback.
// Advance a synthetic clock between teleports so the idle redraw gate is open.
const root=process.argv[2]?pathToFileURL(resolve(process.argv[2])+'/'):new URL('../',import.meta.url);
const read=name=>fs.readFile(new URL(name,root),'utf8');
const lib=await import(new URL('vendor/three.module.js',root));
const noop=()=>{};
const ctx=new Proxy({}, {get:(x,k)=>x[k]||noop});
const element=()=>{const attrs=new Map();return {width:200,height:200,style:{},classList:{add:noop,remove:noop,toggle:noop},firstElementChild:{style:{}},addEventListener:noop,setAttribute:(k,v)=>attrs.set(k,v),getAttribute:k=>attrs.get(k)??null,append:noop,appendChild:noop,getContext:()=>ctx};};
const els=new Map([...(await read('index.html')).matchAll(/\bid="([^"]+)"/g)].map(([,id])=>[id,element()]));
let lastRender,frame,dpr,lastStats,simTime=50000;const onResize=[];
globalThis.fakeThree={...lib,
 WebGLRenderer:class {
  isWebGLRenderer=true;shadowMap={};capabilities={getMaxAnisotropy:()=>1};domElement=element();
  setPixelRatio(d){dpr=d;} setSize(){}setAnimationLoop(fn){frame=fn}render(scene,camera){lastRender={scene,camera};if(frame)lastStats=audit(scene,camera);}
 },
 TextureLoader:class {load(uri,cb){const tex=new lib.Texture();tex.userData.uri=uri;if(cb&&/orthophoto|lgl-dop20/.test(uri))queueMicrotask(()=>cb(tex));return tex}}
};
globalThis.orbitStub=class {constructor(camera){this.camera=camera;this.target=new lib.Vector3()}update(){if(this.enabled!==false)this.camera.lookAt(this.target)}getAzimuthalAngle(){return 0}};
globalThis.document={body:element(),getElementById:id=>els.get(id),createElement:element};
globalThis.window=globalThis;globalThis.requestAnimationFrame=cb=>queueMicrotask(()=>cb(performance.now()));
Object.assign(globalThis,{innerWidth:390,innerHeight:844,devicePixelRatio:3,matchMedia:q=>({matches:q==='(pointer:coarse)'}),addEventListener:(name,f)=>{if(name==='resize')onResize.push(f);}});
const data=JSON.parse(await read('data/village.json'));
globalThis.fetch=async()=>({ok:true,json:async()=>data});
const js=(await read('viewer.js'))
 .replace("import * as T from 'three';","const T=globalThis.fakeThree;")
 .replace("import {OrbitControls} from 'three/addons/controls/OrbitControls.js';","const OrbitControls=globalThis.orbitStub;");
await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
assert.equal(typeof frame,'function',els.get('status')?.textContent);
assert(dpr<=1.45,'coarse-pointer DPR exceeded 1.45');
function audit(scene,camera){
 if(scene.matrixWorldAutoUpdate!==false)scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
 const frustum=new lib.Frustum().setFromProjectionMatrix(new lib.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 let calls=0,triangles=0,transparent=0;
 scene.traverseVisible(o=>{
  if(!o.isMesh||!o.layers.test(camera.layers)||(o.frustumCulled&&!frustum.intersectsObject(o)))return;
  const g=o.geometry,capacity=g.index?.count??g.attributes.position?.count??0, instances=o.isInstancedMesh?o.count:1;
  if(instances<=0)return;
  for(const [m,first,count] of Array.isArray(o.material)?g.groups.map(x=>[o.material[x.materialIndex],x.start,x.count]):[[o.material,0,capacity]]){
    if(!m?.visible)continue;
    const elements=Math.max(0,Math.min(capacity,first+count,g.drawRange.start+g.drawRange.count)-Math.max(first,g.drawRange.start));
    if(!elements)continue;
    const n=m.transparent&&m.side===lib.DoubleSide&&!m.forceSinglePass?2:1;
    calls+=n; triangles+=Math.floor(elements/3)*instances*n; if(m.transparent)transparent+=n;
  }
 });
 return {calls,triangles,transparent};
}
const limits=new Map(), failures=[];
if(process.argv[3]){
 for(const line of (await fs.readFile(process.argv[3],'utf8')).trim().split(/\n/)){
   const [key,calls,triangles]=line.trim().split(/\s+/);
   limits.set(key,[Number(calls),Number(triangles)]);
 }
}
const extraCalls=Number(process.env.AEPFINGEN_QA_EXTRA_CALLS??8);
const extraTriangles=Number(process.env.AEPFINGEN_QA_EXTRA_TRIANGLES??16000);
assert(Number.isSafeInteger(extraCalls)&&extraCalls>=0&&Number.isSafeInteger(extraTriangles)&&extraTriangles>=0);
for(const [width,height] of [[390,844],[844,390]]){
 Object.assign(globalThis,{innerWidth:width,innerHeight:height});
 assert(onResize.length>0);for(const resize of onResize)resize();
 for(const [id,el] of els){
  if(!id.endsWith('View')||typeof el.onclick!=='function')continue;
  el.onclick();lastStats=null;frame(simTime+=2000);await Promise.resolve();
  assert(Math.abs(lastRender.camera.aspect-width/height)<1e-8,'resize did not update camera aspect');
  assert(lastStats,id+" did not draw");const stats=lastStats,key=width+'x'+height+'/'+id;
  console.log(key,...Object.values(stats));
  assert(stats.calls>0);
  if(limits.has(key)){
    const [calls,triangles]=limits.get(key);
    if(stats.calls>calls+extraCalls||stats.triangles>triangles+extraTriangles)
      failures.push(key+': delta '+(stats.calls-calls)+' calls, '+(stats.triangles-triangles)+' triangles');
    limits.delete(key);
  }
 }
}
assert(!limits.size,'Missing baseline views: '+[...limits.keys()].join(', '));
assert(!failures.length,'Exceeded mobile regression budgets:\n'+failures.join('\n'));
