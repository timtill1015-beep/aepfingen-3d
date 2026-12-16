import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const read=name=>fs.readFile(new URL(name,root),'utf8');
const lib=await import(new URL('vendor/three.module.js',root));
const noop=()=>{};
const ctx=new Proxy({}, {get:(x,k)=>x[k]||noop});
const element=()=>{const attrs=new Map();return {width:200,height:200,style:{},classList:{add:noop,remove:noop,toggle:noop},firstElementChild:{style:{}},addEventListener:noop,setAttribute:(k,v)=>attrs.set(k,v),getAttribute:k=>attrs.get(k)??null,append:noop,appendChild:noop,getContext:()=>ctx};};
const html=await read('index.html');
if(!html.includes("Vorschau 1.01")){console.log("1.01 geometry superseded; use check-adlerhof102.mjs.");process.exit(0);}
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
const q=scene.getObjectByName('Adler-Hof · hinteres Wirtschaftsgebäude');assert.ok(q);
const f=q.userData.h101,V=(x,y,z)=>new T.Vector3(x,y,z),down=V(0,-1,0);
const wall=q.getObjectByName(f.front);
assert.ok(f.stoneCount>550);
const targets=q.children.filter(o=>o.name.startsWith('Garagentor · einzeln')||o.name.startsWith('Dachlüftung · tiefer'));
assert.equal(q.getObjectsByProperty('name','Hofabschluss · separates Ost-PV-Modul').length,48);
assert.equal(q.getObjectsByProperty('name','Garagentor · einzeln geformte waagerechte Lamelle').length,12);
assert.equal(q.getObjectsByProperty('name','Dachlüftung · schräge Holzlamelle').length,14);
assert.equal(q.getObjectsByProperty('name','Hofabschluss · einzeln gedeckter Firstziegel').length,57);
for(const [[u,b],[u2],[,top]] of f.holes){
 const x=44.09+(u+u2)/2*.999,z=-321.93+(u+u2)/2*.04064;
 const ray=new T.Raycaster(V(x,(b+top)/2+.021,z-1),V(0,0,1),0,1.58);
 assert.equal(ray.intersectObject(wall,false).length,0,'opening obstructed by front');
 assert.ok(ray.intersectObjects(targets,false).length,'missing recessed geometry');
}
const pads=q.children.filter(o=>o.name.match(/durchgehende Pflasterfläche|schmale Verbindung|Garagenschwelle mit direktem/));
for(const [x,z] of f.probes)assert.ok(new T.Raycaster(V(x,80,z),down).intersectObjects(pads,false).length,'discontinuous Hof asphalt '+[x,z]);
for(const id of ['adlerhof101View','adlerTor101View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);const d=V(47.12,15.92,-321.79).project(c);assert.ok(Math.abs(d.x)<.91&&Math.abs(d.y)<.91,id+' camera misses front '+d.toArray());
}
console.log('3 open cutouts with joinery, 4 covered ground probes, 48 PV modules, 57 ridge caps, and 4 desktop/mobile landmark checks');
