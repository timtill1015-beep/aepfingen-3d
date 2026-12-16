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
const q=scene.getObjectByName('Ulmer Straße · Hofscheune mit Holztoren und Solardach');assert.ok(q);
const f=q.userData.h100;
assert.equal(f.holes.length,20);assert.equal(f.boards,44);assert.equal(f.slats,140);
assert.equal(f.lights,8);assert.ok(f.panels.length>150);assert.ok(f.roofTiles>2800);
assert.ok(q.getObjectsByProperty('name','Holztor · geschmiedetes Band').length>=14);
const V=(x,y,z)=>new T.Vector3(x,y,z),down=(ms,x,z)=>new T.Raycaster(V(x,85,z),V(0,-1,0)).intersectObjects(ms,false)[0]?.point?.y;
const old=scene.getObjectByName('Ulmer Straße · Fachwerkgiebel mit Gasthofschrift');
assert.ok(old&&!old.getObjectByName('Gasthof · erhaltene Gebäudehülle 4'),'legacy shell could cover the timber gates');
const yd=q.getObjectByName('Hofscheune · zusammenhängender Hof bis zur hinteren Scheunenecke');
for(const [x,z] of [[27.91,-330.71],[37.12,-322.38],[42.41,-313.34]])assert.ok(Number.isFinite(down([yd],x,z)),'deep yard missing '+[x,z]);
for(const {k,p,n} of f.holes){
 const at=new T.Vector3(...p),out=V(n[0],0,n[1]),ray=new T.Raycaster(at.clone().addScaledVector(out,1),out.clone().negate(),0,1.52);
 assert.equal(ray.intersectObject(q.getObjectByName('Hofscheune · weißer Hofputz mit zwei Toren und Lüftungen'),false).length,0,k+' is blocked by main wall at '+p.join(','));
 assert.ok(ray.intersectObjects(q.children,false).some(x=>x.distance>1.015),k+' missing inset joinery');
}
for(const {plane,n} of f.panels){
 const at=new T.Vector3(...plane),out=new T.Vector3(...n),ray=new T.Raycaster(at.clone().addScaledVector(out,.90),out.clone().negate(),0,1.15);
 const roof=ray.intersectObject(q.getObjectByName(f.roofName),false)[0];
 assert.ok(roof&&Math.abs(roof.distance-.90)<.004,'panel lacks roof below');
 const cover=ray.intersectObject(q.getObjectByName('Hofseitiges PV-Feld · Rahmen aller einzelnen Module'),false)[0];
 assert.ok(cover&&Math.abs(cover.distance-.755)<.004,'wrong panel placement above roof');
}
for(const [x,z] of f.frontProbes)assert.ok(Number.isFinite(down([q.getObjectByName('Hofscheune · höhenfolgender Pflasterstreifen vor den Toren')],x,z)),'missing paving in front '+[x,z]);
for(const id of ['solarscheune100View','holztore100View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 const p=id==='holztore100View'?V(22.7,15.10,-325.79):V(20.1,19.5,-326.09);
 const d=p.project(c);assert.ok(Math.abs(d.x)<.94&&Math.abs(d.y)<.94,id+' misses landmark '+d.toArray());
}
console.log(f.holes.length+' openings, '+f.boards+' boards, '+f.slats+' louvres, '+f.panels.length+' verified PV modules, '+f.roofTiles+' clay tiles and 4 cameras');
