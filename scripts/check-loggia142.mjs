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
const g=scene.getObjectByName('Ulmer Straße · Doppelhaus mit dunkler Loggia');assert(g);
const {L,D,cuts,face:fn,rear:rn,posts}=g.userData.loggia142;
assert(L>8.6&&D>.9&&D<1&&cuts.length===8);
const shell=g.getObjectByName(fn),rear=g.getObjectByName(rn),facade=shell.parent;
const ray=new T.Raycaster();
const fallback=scene.children.filter(m=>m.userData.owners);
const world=(u,y,z)=>facade.localToWorld(new T.Vector3(u,y,z));
function cast(u,y,Z=0,far=1.0){
 const a=world(u,y,Z-1),b=world(u,y,Z+1);ray.set(a,b.sub(a).normalize());ray.far=far;
}
for(const {u,y,w,l,k,z} of cuts){
 cast(u,y+l*.54,z,1.10);
 assert(!ray.intersectObject(z?rear:shell,false).length,'covered opening '+k);
 if(!z)assert(!ray.intersectObjects(fallback,false).length,'old shell interferes with '+k);
 cast(u,y+l*.54,z,1.49);
 const fill=g.getObjectsByProperty('name',k+' · zurückgesetztes Glas');
 assert(ray.intersectObjects(fill,false).length,'missing recessed window '+k);
}
for(const u of [.82,2.1,4.76,7.88]){
 cast(u,5.57,0,1.025);assert(!ray.intersectObjects([shell,...fallback],false).length,'old front wall closes the balcony');
}
assert.equal(g.getObjectsByProperty('name','Loggia · dunkles horizontales Brüstungsbrett').length,3);
assert.equal(g.getObjectsByProperty('name','Loggia · schmaler Aluminium-Querholm').length,3);
assert.equal(posts.length,8);
const road=scene.getObjectsByProperty('name','Ulmer Straße · Brückenzufahrt').concat(['Ulmer Straße · durchgehende Fahrbahn am Fachwerkgiebel','Hauptstraße · lückenlose Vierwege-Einmündung','Hauptstraße · Asphalt bis zu den Wohnhäusern','Straßen · an Geländedreiecke angepasst'].map(n=>scene.getObjectByName(n)).filter(Boolean));
for(const [x,z] of posts){
 ray.set(new T.Vector3(x,39,z),new T.Vector3(0,-1,0));ray.far=Infinity;
 assert(!ray.intersectObjects(road,false).length,'guardrail support in the roadway');
 assert(ray.intersectObject(g.getObjectByName('Leitplanke · schmaler Gelände-Grünstreifen'),false).length);
}
console.log('PASS: 8 exterior window/door recesses, true 93 cm loggia cavity, 8 posts outside asphalt');
