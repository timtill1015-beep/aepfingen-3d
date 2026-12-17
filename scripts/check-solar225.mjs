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
assert.equal(typeof els.get('solar225View')?.onclick,'function');
const g=scene.getObjectByName('Dürnachweg · Solarscheune mit langem Vorplatz');
const {roof,cut,vent,panel,boards,road,court,h}=g.userData.halle225;
assert.equal(panel.length,112);assert.equal(cut.length,13);assert(vent.length>=40&&boards>400&&road.length>=7&&court.length===3);
assert.equal(panel.filter(p=>p.F===0).length,56);assert.equal(panel.filter(p=>p.F===1).length,56);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),slope=roof.find(o=>o.i===38).m;
for(const {n,front,back,pos,normal,dp} of cut){
 const N=new T.Vector3(...normal).normalize();
 ray.set(new T.Vector3(...pos).addScaledVector(N,.68),N.clone().negate());
 assert.equal(ray.intersectObject(front,false).length,0,n);
 const hit=ray.intersectObject(back,false)[0];assert(hit&&Math.abs(hit.distance-(.68+dp))<.002,n);
}
for(const {pane,frame} of panel){
 const p=pane.geometry.attributes.position,x=(p.getX(0)+p.getX(1)+p.getX(2))/3,y=(p.getY(0)+p.getY(1)+p.getY(2))/3,z=(p.getZ(0)+p.getZ(1)+p.getZ(2))/3;
 ray.set(new T.Vector3(x,85,z),down);
 const a=ray.intersectObject(slope,false)[0],b=ray.intersectObject(frame,false)[0];
 assert(a&&b&&Math.abs(y-a.point.y-.073)<.003&&Math.abs(y-b.point.y-.018)<.003,'module does not follow roof');
}
const old=scene.getObjectByName('L266 · Backsteinhof mit Fachwerkgiebel').userData.hof223.road;
const all=[...old,...road],at=(x,z,G=all)=>{ray.set(new T.Vector3(x,110,z),down);return ray.intersectObjects(G,false);};
for(const [x,z] of [[885.97,228.18],[886.03,228.20],[891.82,228.86],[892.9,222.0],[895,229.20],[920,231.95]])assert.equal(at(x,z).length,1,`gap or duplicate at ${x} ${z}`);
let t=0;
for(const m of [...road,...court]){
 const p=m.geometry.attributes.position;
 for(let i=0;i<p.count;i+=21){
  const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,y=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3;
  assert(Math.abs(y-h(x,z)-.036)<.003,'terrain-conforming surface error');
  assert.equal(at(x,z,[...all,...court]).length,1,'hardscape overlaps');t++;
 }
}
console.log(JSON.stringify({modules:panel.length,apertures:cut.length,ventLouvers:vent.length,wallBoards:boards,groundTests:t,status:'pass'}));
