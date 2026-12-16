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
const pad=by('Hauptstraße · Vorplatz neben der Kirchhofzufahrt');
const p=by('Gepflasterter Vorplatz mit abgesenkter Einfahrt'),k=by('Heller Kies am Wirtschaftsgebäude');
const lawn=by('Kirchhof · nördlicher Grünsaum'),road=by('Hauptstraße Nord · westlicher Gehweg mit abgesenkter Einfahrt');
assert(pad&&p&&k&&lawn&&road);
assert.equal(by('Helle Blüten im Randbeet').count,40);
assert.equal(by('Kleine Blattgruppen am Vorplatz').count,233);
assert.equal(pad.getObjectsByProperty('name','Runder Deckel im gepflasterten Vorplatz').length,1);
const ray61=new T.Raycaster(),D=new T.Vector3(0,-1,0);
function trace(x,z,targets){ray61.set(new T.Vector3(x,130,z),D);return ray61.intersectObjects(targets,false)[0]?.point?.y;}
for(const [x,z] of [[91.67,-101.20],[90.60,-103.80],[88.28,-104.76],[88.11,-109.91],[94.78,-103.46]])assert.ok(Number.isFinite(trace(x,z,[p])),'missing pavers '+[x,z]);
for(const [x,z] of [[65.38,-105.65],[67.19,-109.08],[71.7,-110.1],[62.2,-114.1]])assert.ok(Number.isFinite(trace(x,z,[k])),'missing gravel '+[x,z]);
assert.equal(trace(80.0,-105.0,[p,k]),undefined,'no new slab through the garden');
let seam=0,probes=0;
for(let i=1;i<p.userData.mouth61.length;i++){
 const [a,b]=p.userData.mouth61[i-1],[c,d]=p.userData.mouth61[i];
 for(let j=1;j<=4;j++){
  const t=j/5,x=a+(c-a)*t,z=b+(d-b)*t;
  const y=trace(x-.031,z,[p]),Y=trace(x+.037,z,[road,...scene.children.filter(g=>g.isMesh&&g.name.includes('Straßen · an Geländedreiecke angepasst'))]);
  assert.ok(Number.isFinite(y)&&Number.isFinite(Y),'surface missing at road opening '+[x,z]);
  seam=Math.max(seam,Math.abs(y-Y));probes++;
 }
}
assert.ok(seam<.033,'grade at road apron '+seam);
for(const [w,H] of [[900,594],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});
 els.get('churchApron61View').onclick();
 frame(performance.now());assert.equal(lastRender.camera.fov,w>H?64:86);
}
console.log(JSON.stringify({paverRoadSeamProbes:probes,maxRoadStepM:seam,curbStones:by('Seitlicher Einzeiler aus Bordsteinen').count,plantedLeafMeshes:233,flowers:40}));
