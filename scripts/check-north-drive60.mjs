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
let frame;
globalThis.fakeThree={...lib,
 WebGLRenderer:class {
  shadowMap={};capabilities={getMaxAnisotropy:()=>1};domElement=element();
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
const view=els.get('street26View');
frame(performance.now());
const scene=lastRender.scene, T=lib;
const r=scene.getObjectByName('Hintere Straße · Gartenaufgang mit Metallgeländer');
assert.ok(r);
scene.updateMatrixWorld(true);
const by=n=>scene.getObjectByName(n);
const road=by('Hauptstraße · Fahrbahn am Kirchhof'),walk=by('Kirchhof · äußerer Gehweg'),drain=by('Kirchhof · Steinrinne Hauptstraße'),drive=by('Kirchhof · nördliche Zufahrt'),lawn=by('Kirchhof · nördlicher Grünsaum');
const setts=by('Einfahrt Kirchhof · granitene Pflasterrinne in fünf Reihen'),wall=by('Nördliche Zufahrt · dreiteilige Betonmauer');
assert(road&&walk&&drain&&drive&&lawn&&setts&&wall);
assert.equal(by('Kirchhof · bündige Fuge zur nördlichen Zufahrt'),undefined);
assert.equal(wall.children.length,3);assert.ok(setts.count>310);
const ray60=new T.Raycaster(),D=new T.Vector3(0,-1,0);
function trace(x,z,targets){ray60.set(new T.Vector3(x,130,z),D);return ray60.intersectObjects(targets,false)[0]?.point?.y;}
let tested=0,seam=0;
for(let i=1;i<drive.userData.sharedEdge60.length;i++){
 const [a,b]=drive.userData.sharedEdge60[i-1],[c,d]=drive.userData.sharedEdge60[i];
 for(let j=1;j<=4;j++){
  const t=j/5,x=a+(c-a)*t,z=b+(d-b)*t;
  const left=trace(x-.011,z,[drive]),right=trace(x+.011,z,[walk]);
  assert.ok(Number.isFinite(left)&&Number.isFinite(right),'uncovered boundary at '+[x,z]);
  seam=Math.max(seam,Math.abs(left-right));tested++;
 }
}
assert.ok(seam<.025,'drive is not flush: '+seam);
for(const [x,z] of [[76.4,-102.3],[79.9,-100.9],[82,-100],[88.3,-99.1],[92.8,-98.6],[92.69,-98.72]])assert.ok(Number.isFinite(trace(x,z,[lawn])),'uncovered green island '+[x,z]);
let laneSamples=0;
for(const z of [-92,-93,-94,-95,-96]){
 let prev=null;
 for(let i=0;i<78;i++){
  const x=89.1+i*.083,y=trace(x,z,[road,walk,drain,drive]);
  assert.ok(Number.isFinite(y),'gap '+[x,z]);
  if(prev!==null)assert.ok(Math.abs(y-prev)<.11,'road height break at '+[x,z]);
  prev=y;laneSamples++;
 }
}
els.get('churchDrive60View').onclick();
frame(performance.now());
assert.equal(lastRender.camera.fov,66);
console.log(JSON.stringify({sharedSeamSamples:tested,maxSeamMetres:seam,transverseLaneSamples:laneSamples,settInstances:setts.count,wallSections:wall.children.length}));
