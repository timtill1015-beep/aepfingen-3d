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
const q=scene.getObjectByName('An der Schnellstraße · Werkhalle mit Außentreppe');assert.ok(q);
const f=q.userData.hall84;assert.equal(f.refs.length,16);
assert.equal(q.getObjectsByProperty('name','Hallentor · Sichtfenster').length,12);
const steps=q.getObjectsByProperty('name','Außentreppe · einzelne Gitterstufe');assert.equal(steps.length,14);
assert.ok(Math.abs(steps.at(-1).position.y+.022-f.deck)<1e-8);
const stepsRise=steps.map(s=>s.position.y);
for(let i=1;i<stepsRise.length;i++)assert.ok(stepsRise[i]-stepsRise[i-1]>.10&&stepsRise[i]-stepsRise[i-1]<.24);
const V=(x,y,z)=>new T.Vector3(x,y,z);
for(const {name,p,normal,k} of f.refs){
 const at=new T.Vector3(...p),out=V(normal[0],0,normal[1]);
 const ray=new T.Raycaster(at.clone().addScaledVector(out,1),out.clone().negate(),0,1.35);
 assert.equal(ray.intersectObject(q.getObjectByName(name),false).length,0,name+' blocks '+k);
 assert.ok(ray.intersectObjects(q.children,false).some(x=>x.distance>1.015),'opening lacks joinery: '+k);
}
const yard=q.getObjectByName('Werkhalle · befestigter Hof bis zur Straße'),road=scene.getObjectByName('Straßen · an Geländedreiecke angepasst');
const down=(m,x,z)=>new T.Raycaster(V(x,85,z),V(0,-1,0)).intersectObject(m,false)[0]?.point?.y;
const [x0,z0]=f.yardPoints[0],[x1,z1]=f.yardPoints.at(-1),d=Math.hypot(x1-x0,z1-z0),dx=(z1-z0)/d*.07,dz=(x0-x1)/d*.07;
for(const [x,z] of f.yardPoints.slice(1,-1)){
 const sides=[[x+dx,z+dz],[x-dx,z-dz]];
 const local=scene.getObjectByName('Berblingerstraße · durchgehende texturierte Fahrbahn');
 const next=scene.getObjectByName('Berblingerstraße · anschließende Fahrbahnen');
 const a=down(yard,...sides[0])??down(yard,...sides[1]),b=down(road,...sides[0])??down(road,...sides[1])??(local?(down(local,...sides[0])??down(local,...sides[1])):undefined)??(next?(down(next,...sides[0])??down(next,...sides[1])):undefined);
 assert.ok(Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<.035,'open driveway transition '+[x,z,a,b]);
}
const [lx,ly,lz]=f.stepLand,land=down(yard,lx,lz);
assert.ok(Math.abs(land-ly)<.10,'stair has no paved landing '+[lx,lz,land,ly]);
for(const id of ['schnellHall84View','schnellStairs84View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 const d=(id==='schnellStairs84View'?steps[6].position.clone():V(-203.16,20.63,-269.44)).project(c);
 assert.ok(Math.abs(d.x)<.92&&Math.abs(d.y)<.92,id+' misses landmark '+d.toArray());
}
console.log('16 wall cutouts, 12 gate panes, 14 treads, 15 apron/road seam checks, paved landing, 4 views');
