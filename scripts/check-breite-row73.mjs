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
scene.updateMatrixWorld(true);
const q=scene.getObjectByName('Breite Straße · weißes Haus und blaue Häuserfront');assert.ok(q);
const ref=q.userData.openings73;
assert.equal(ref.length,11);
const houseDoor=ref.find(x=>x.kind==='ornateDoor'),rawWindow=ref.find(x=>x.kind==='raw'),
      darkGate=ref.find(x=>x.kind==='blueGate'),blueEntry=ref.find(x=>x.kind==='blueDoor');
assert.ok(rawWindow.p[0]<houseDoor.p[0], 'wide patched window belongs west of the timber entrance');
assert.ok(darkGate.p[0]<blueEntry.p[0], 'dark garage belongs on the far western end');

for(const {name,p,normal,kind} of ref){
 const at=new T.Vector3(...p),out=new T.Vector3(...normal);
 const ray=new T.Raycaster(at.clone().addScaledVector(out,1),out.clone().negate(),0,1.4);
 const mesh=q.getObjectByName(name);assert.ok(mesh);
 assert.ok(!ray.intersectObject(mesh,false).length,'wall covers intended opening '+kind+' '+name);
 assert.ok(ray.intersectObjects(q.children,false).some(i=>i.distance>1.045),'recess has no glass '+kind);
}
assert.equal(q.getObjectsByProperty('name','Holzvordach · gedrechselter Pfosten').length,2);
assert.equal(q.getObjectsByProperty('name','Holzvordach · eingedrehter Steg').length,50);
assert.equal(q.getObjectsByProperty('name','Holztür · vertiefte Kassette').length,15);
assert.equal(q.children.filter(m=>m.name.startsWith('Holzvordach · dunkle Ziegel')).length,3);
const down=(m,x,z)=>new T.Raycaster(new T.Vector3(x,85,z),new T.Vector3(0,-1,0)).intersectObject(m,false)[0]?.point?.y;
const walkway=q.getObjectByName('Häuserzeile · durchgehender Pflasterstreifen'),
      lower=q.getObjectByName('Straßenaufgang · erste niedrige Stufe'),
      upper=q.getObjectByName('Straßenaufgang · zweite niedrige Stufe'),
      road=scene.getObjectByName('Einmündung Breite Straße · texturierte Fahrbahn');
assert.ok(walkway&&lower&&upper&&road);
const x=(q.userData.stairs73[0][0]+q.userData.stairs73[0][1])/2;
const foot=-182.30593073-(x-28.99538103)*11.92937478/37.58071537;
const levels=[down(road,x,foot-.031),down(lower,x,foot+.34),down(upper,x,foot+.60),down(walkway,x,foot+.82)];
assert.ok(levels.every(Number.isFinite),'missing tread '+levels);
for(let i=1;i<levels.length;i++)assert.ok(levels[i]-levels[i-1]>.038&&levels[i]-levels[i-1]<.19,'bad step '+levels);
for(const z of [foot-.14,foot+.32,foot+.60])assert.ok(!Number.isFinite(down(walkway,x,z)),'walkway blocks stair notch');
let seams=0,max=0;
for(let i=0;i<36;i++){
 const xx=30.37+i*.448;if(Math.abs(xx-x)<.692)continue;
 const zz=-182.30593073-(xx-28.99538103)*11.92937478/37.58071537;
 assert.ok(Number.isFinite(down(road,xx,zz-.025)),'road missing '+xx);
 assert.ok(Number.isFinite(down(walkway,xx,zz+.255)),'walkway missing '+xx);
 assert.ok(!Number.isFinite(down(walkway,xx,zz-.03)),'walkway overlaps road '+xx);
 seams++;
}
for(const [width,height] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:width,innerHeight:height});
 for(const id of ['breiteRow73View','breiteTimberPorch73View']){
  els.get(id).onclick();frame(performance.now());
  assert.ok(els.get('flight').hidden!==true,'flight inoperative');
  assert.ok(lastRender.camera.position.x>43&&lastRender.camera.position.x<49);
 }
}
console.log(JSON.stringify({genuineOpenings:ref.length,stairRisersM:levels.slice(1).map((v,i)=>+(v-levels[i]).toFixed(3)),roadAccessProbes:seams}));
