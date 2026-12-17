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
const g=scene.getObjectByName('Hauptstraße Nord · weißes Haus mit Flachdachgarage');
assert(g);
const {slots,blocks}=g.userData.haus136;
assert.equal(slots.length,10);assert(blocks>120);
const roof=g.getObjectByName('Wohnhaus · anthrazitfarbenes Walmdach');
assert(roof.geometry.getAttribute('position').count>35);
const ray=new T.Raycaster();
const fallback=scene.children.filter(m=>m.userData.owners);
for(const {wall,u,y,w,l,type} of slots){
 const f=g.getObjectByName(wall),Y=y+l*.5,U=u+(type==='Eingang'?.26:0),P=(z)=>f.localToWorld(new T.Vector3(U,Y,z));
 ray.set(P(-1),P(1).sub(P(-1)).normalize());ray.far=1.09;
 assert.equal(ray.intersectObject(f.getObjectByName('Putz mit ausgestanzten Laibungen'),false).length,0);
 assert.equal(ray.intersectObjects(fallback,false).length,0,'old LoD2 face covers the recess');
 ray.far=Infinity;
 const fill=type==='Tor'?'Garage · anthrazitfarbenes Sektionaltor':type==='Eingang'?'Eingang · Tür im Rücksprung':'Fenster · Glas hinter der Laibung';
 assert(ray.intersectObjects(f.children.filter(o=>o.name===fill),false).length,'missing recessed '+type);
}
const p=scene.getObjectByName('Garage · Pflasterzufahrt mit bündigem Gehweganschluss');
const walk=scene.getObjectByName('Hauptstraße Nord · Gehweg zum Turm');
assert(p&&walk);
let probes=0;
for(let i=1;i<30;i++){
 const z=-168.08-(176.53-168.08)*i/30;
 const x=z>=-175.80?130.525+(133.80-130.525)*(z+166.60)/(-175.80+166.60):133.8+(137.225-133.8)*(z+175.8)/(-186.50+175.80);
 const hit=(dx,list)=>{ray.set(new T.Vector3(x+dx,35,z),new T.Vector3(0,-1,0));return ray.intersectObjects(list,false);};
 const a=hit(-.036,[walk,p]),b=hit(.036,[walk,p]);
 assert(a.length&&b.length,'driveway seam uncovered near '+z);
 assert(a[0].object===walk&&b[0].object===p,'pavers overlap walk near '+z);
 assert(Math.abs(a[0].point.y-b[0].point.y)<.045);
 probes+=2;
}
const gate=g.getObjectByName('Garagenwand 1');
const masonry=g.children.filter(o=>/Gartenmauer/.test(o.name));
for(let i=0;i<15;i++){
 const u=6.22-1.61+i*3.22/14;
 const a=gate.localToWorld(new T.Vector3(u,.42,.18));
 const b=gate.localToWorld(new T.Vector3(u,.42,-1));
 ray.set(a,b.sub(a).normalize());ray.far=3.0;
 assert.equal(ray.intersectObjects(masonry,false).length,0,'wall blocks vehicle access');
}
console.log('PASS: '+slots.length+' modelled apertures, '+blocks+' wall blocks, '+probes+' seam checks');
