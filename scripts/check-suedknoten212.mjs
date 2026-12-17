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
assert.equal(typeof els.get('bergmauer205View')?.onclick,'function');
assert.equal(typeof els.get('suedknoten212View')?.onclick,'function');
const g=scene.getObjectByName('Äpfinger Berg · Einmündung L266 mit Verkehrsinsel');
const {island,asphalt,walks,kerbs,signs,paint,road,h}=g.userData.knoten212;
assert.equal(asphalt.length,2);assert(road.length>=7);assert.equal(walks.length,2);assert.equal(kerbs.length,12);assert.equal(signs.length,2);assert.equal(paint.length,7);
for(const {a,d} of kerbs)assert(Math.abs(d[1]-a[1]-.147)<.00001);
let roadChecks=0,bedChecks=0;
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),all=[...asphalt,...walks,...road,island.m];
for(const m of all){
 const pos=m.geometry.attributes.position;assert(pos.count>0,m.name);
 for(let i=0;i<pos.count;i+=3){
  const x=(pos.getX(i)+pos.getX(i+1)+pos.getX(i+2))/3,y=(pos.getY(i)+pos.getY(i+1)+pos.getY(i+2))/3,z=(pos.getZ(i)+pos.getZ(i+1)+pos.getZ(i+2))/3;
  assert(Math.abs(y-h(x,z)-(m===island.m?.168:.035))<.0025,m.name+' not terrain aligned');
  ray.set(new T.Vector3(x,y+1,z),down);
  for(const other of all)if(other!==m)assert.equal(ray.intersectObject(other,false).length,0,m.name+' overlaps '+other.name);
  if(m===island.m)bedChecks++;else roadChecks++;
 }
}
console.log(JSON.stringify({roadChecks,bedChecks,kerbSegments:kerbs.length,markings:paint.length,status:'pass'}));
