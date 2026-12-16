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
const g=scene.getObjectByName('Breite Straße · weißes Eckhaus');
assert.ok(g);
scene.updateMatrixWorld(true);
const openings=g.userData.openings66;
assert.equal(openings.length,16);
assert.ok(g.getObjectByName('Französischer Balkon · Handlauf'));
assert.equal(g.children.filter(o=>o.name==='Tor · horizontales Sichtfenster').length,2);
for(const entry of openings){
 const {face,kind,point,normal}=entry;
 const at=new T.Vector3(...point),out=new T.Vector3(...normal);
 const front=at.clone().addScaledVector(out,1);
 const ray=new T.Raycaster(front,out.clone().negate(),0,1.4);
 const intersections=ray.intersectObjects(g.children,false);
 const wall=g.getObjectByName(face+' · Putz mit echten Öffnungen');
 assert.ok(wall);
 assert.ok(!ray.intersectObject(wall,false).length,face+' '+kind+' at '+entry.u+' filled by original wall');
 assert.ok(intersections.some(i=>i.distance>1.05),face+' '+kind+' missing material behind opening');
}
const apron=g.getObjectByName('Straßenhaus · zusammenhängender Pflastervorplatz');
assert.ok(apron?.geometry.attributes.position.count>50);
for(const [width,height] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:width,innerHeight:height});
 els.get('breiteCorner66View').onclick();
 frame(performance.now());
 assert.ok(els.get('flight').hidden!==true);
 const cam=lastRender.camera;
 assert.ok(cam.position.x>130 && cam.position.z< -205);
}
console.log('16 ausgesparte Öffnungen mit Material dahinter, Balkon und Landefläche; Flugansicht auf Desktop und Mobil auswählbar');
