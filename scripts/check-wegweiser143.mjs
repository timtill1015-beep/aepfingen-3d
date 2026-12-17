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
const g=scene.getObjectByName('Ulmer Straße · Wegweiser und Verkehrsspiegel');assert(g);
const d=g.userData.knoten143;
const sign=g.getObjectByName(d.sign),mirror=g.getObjectByName(d.mirror),glass=g.getObjectByName(d.glass),plants=g.getObjectByName(d.plant);
assert.deepEqual(d.labels.map(([name,km])=>[name,km]),[['Biberach','10 km'],['Warthausen','6 km'],['Laupheim','8 km'],['Baltringen','2 km']]);
assert.equal(d.patches,60);
assert.equal(plants.geometry.getAttribute('position').count,2088);
assert.equal(sign.children.filter(o=>o.name==='verzinkter Standpfosten').length,1);
assert.equal(mirror.children.filter(o=>o.name==='verzinkter Standpfosten').length,1);
const geom=glass.geometry;geom.computeBoundingBox();const {min,max}=geom.boundingBox;
assert(max.z-min.z>.06&&max.z-min.z<.07);
const rail=scene.getObjectByName('Ulmer Straße · Doppelhaus mit dunkler Loggia').userData.loggia142;
const [ux,uz]=rail.arm,nx=-uz,nz=ux,point=data.roads[248].points[0],origin=data.origin;
const originX=(point[0]-origin[0])*111195*Math.cos(origin[1]*Math.PI/180),originZ=(origin[1]-point[1])*111195;
for(const [x,z] of [d.signPost,d.mirrorPost]){
 const s=(x-originX)*ux+(z-originZ)*uz,offset=(x-originX)*nx+(z-originZ)*nz;
 assert(s>rail.rail[0]&&s<rail.rail[1]);
 assert(offset<rail.rail[2]-.45&&offset<-d.roadWidth-1.5);
}
const vertices=plants.geometry.getAttribute('position');
for(let i=0;i<vertices.count;i++){
 const offset=(vertices.getX(i)-originX)*nx+(vertices.getZ(i)-originZ)*nz;
 assert(offset<-d.roadWidth-1.0);
}
assert.equal(typeof els.get('wegweiser143View').onclick,'function');
console.log('Pass: 4 directions, 2 independent mounts off pavement, 60 border segments, convex surface, 696 grass blades outside road, camera shortcut');
