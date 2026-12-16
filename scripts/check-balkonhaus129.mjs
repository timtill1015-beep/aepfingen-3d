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
const g=scene.getObjectByName('Hauptstraße · weißes Balkonhaus hinter der Hecke');
assert(g);
assert.deepEqual(g.userData.h129.faces,[14,23]);
const fallback=scene.children.filter(m=>m.userData.owners);
const ray=new T.Raycaster();
for(const [name,x,y,w,H] of g.userData.h129.openings){
 const face=g.getObjectByName(name),v=(a,b,c)=>face.localToWorld(new T.Vector3(a,b,c));
 const p=v(x,y+H*.60,.26),inward=v(x,y+H*.60,-1).sub(p).normalize();
 ray.set(p,inward);ray.far=.45;
 assert.equal(ray.intersectObject(face.getObjectByName('Balkonhaus · Putzwand mit echter Öffnung')).length,0,name+' wall must contain opening');
 assert.equal(ray.intersectObjects(fallback,false).length,0,name+' old wall still fills opening');
 const glass=face.children.filter(m=>/verglaste Tür|zurückgesetztes Fenster/.test(m.name));
 ray.set(v(x+w*.16,y+H*.64,.21),inward);ray.far=.50;
 assert(ray.intersectObjects(glass,false).length,name+' glazing visible through aperture');
}
assert.equal(g.getObjectsByProperty('name','Geländer · einzelner heller Stab').length,30);
assert.equal(g.getObjectsByProperty('name','Vordach · dunkler Träger').length,2);
assert(g.getObjectByName('Balkon · rechte Vordachfläche')&&g.getObjectByName('Traufe · Fallrohr'));
els.get('balconyHouse129View').onclick();
frame(performance.now());
assert(Math.abs(lastRender.camera.position.x-86.7)<.02);
console.log('PASS: 2 physical wall openings, 30 front balusters, canopy and viewer preset');
