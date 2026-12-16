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
const g=scene.getObjectByName('Bachstraße · Garten und bepflanzte Einmündung');
assert(g);
assert.equal(g.userData.land131.screens,4);
assert.equal(g.getObjectsByProperty('name','Holzsichtschutz · gebogene Bohle').length,52);
assert.equal(g.getObjectsByProperty('name','Spielturm · gewölbte Rutschfläche').length,24);
assert(scene.getObjectByName('Bachstraße · bündige Pflasterecke'));
const tree=scene.getObjectByName('Bachstraße · vorhandener Eckbaum');
const planter=g.getObjectByName('Bachstraße · bepflanztes Eckbeet');
const base=tree.getWorldPosition(new T.Vector3()),ray=new T.Raycaster(new T.Vector3(base.x,50,base.z),new T.Vector3(0,-1,0));
const rootHit=ray.intersectObject(planter,false)[0];
assert(rootHit&&rootHit.point.y>base.y&&rootHit.point.y-base.y<.25,'tree must sit in planting bed');
const road=scene.getObjectByName('Bachstraße · Asphalt bis zur Hauptstraße');
const walk=scene.getObjectByName('Balkonhaus · durchgehender Gehweg');
const [x0,z0]=[76.22,14.4];
let checked=0;
for(let i=0;i<38;i++)for(let j=0;j<24;j++){
 ray.ray.origin.set(x0+i*.105,50,z0+j*.1075);
 const surface=ray.intersectObject(planter,false)[0];
 if(!surface)continue;
 assert(!ray.intersectObjects([road,walk],false).length,'planting should not block the sidewalk or road');
 checked++;
}
assert(checked>200);
els.get('bachGarden131View').onclick();frame(performance.now());
assert(Math.abs(lastRender.camera.position.x-70.1)<.01);
console.log('PASS: '+checked+' planted corner samples clear of traffic, 4 screens and 1 retained tree');
