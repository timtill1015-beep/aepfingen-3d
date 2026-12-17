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
assert.equal(typeof els.get('schiessberg184View').onclick,'function');
const g=scene.getObjectByName('Osthang · Kleinbau am Ackerrand');
const {source,P,C,ceiling,cap,floor,local,edge,lx,lz}=g.userData.klein184;
assert.ok(P.length===4&&cap-floor>2&&cap-floor<7.5&&cap>ceiling);
assert.equal(g.children.length,13);
const t=scene.getObjectByName('Dürnach · gestufte Kronen am Osthang');
const a=t.userData.hang177.placed.find(p=>p.id===167);
const dt=data.trees[167],[lo,la]=data.origin;
const x=(dt[0]-lo)*111195*Math.cos(la*Math.PI/180),z=(la-dt[1])*111195;
assert.ok(Math.hypot(a.x-x,a.z-z)<1e-8);
assert.equal(a.H,dt[2]);
assert.ok(a.buildingClearance>=1.12&&a.buildingClearance<1.6);
assert.ok(Math.hypot(a.stem[0]-x,a.stem[1]-z)>.78);
const other=new T.Box3(new T.Vector3(-lx+.005,floor-.2,-lz+.005),new T.Vector3(lx-.005,cap+.008,lz-.005));
const v=(p,i)=>{const [U,V]=local(p.getX(i),p.getZ(i));return new T.Vector3(U,p.getY(i),V);};
let triangles=0;
for(const mesh of t.children){
 if(!mesh.name.endsWith(a.batch))continue;
 const attr=mesh.geometry.attributes.position,first=(mesh.name.startsWith('wood')?a.woodStart:a.leafStart)*3,
  last=first+(mesh.name.startsWith('wood')?a.wood:a.leaves)*3;
 for(let i=first;i<last;i+=3){
  const tri=new T.Triangle(v(attr,i),v(attr,i+1),v(attr,i+2));
  assert.equal(other.intersectsTriangle(tri),false,`tree 167 crosses building envelope ${mesh.name} #${i}`);
  triangles++;
 }
}
assert.ok(triangles>=4450);
const roof=g.getObjectByName('Kleinbau · neutraler provisorischer Dachabschluss'),ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
ray.set(new T.Vector3(C[0]+.31,55,C[1]+.18),down);
const hits=ray.intersectObject(roof);
assert.equal(hits.length,1);assert.ok(Math.abs(hits[0].point.y-cap)<.0002);
const grass=scene.getObjectByName('Osthang · niedriger Bewuchs am Kleinbau').userData.bewuchs184;
assert.ok(grass.plants.length>200);
assert.ok(grass.plants.every(p=>edge(p.x,p.z).edge>=.63));
const terr=scene.getObjectByName('Gelände · nahtlose Kacheln');
assert.equal(terr.children[0].material.userData.layer124.patchCount,5);
const groundHits=P.map(([x,z])=>{
 ray.set(new T.Vector3(x,60,z),down);
 const ground=ray.intersectObject(terr,true);assert.equal(ground.length,1);return ground[0].point.y;
});
assert.ok(Math.abs(cap-Math.max(...groundHits)-2.616)<.002);
assert.ok(Math.abs(floor-Math.min(...groundHits))<.002);
const sh={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <map_pars_fragment>\n#include <map_fragment>\n#include <color_fragment>'};
terr.children[0].material.onBeforeCompile(sh);
assert.match(sh.uniforms.orthoPatch3.value.userData.uri,/lgl-dop20-ackerkante.webp$/);
console.log(`${triangles} tree/structure triangle checks, shifted root but preserved crown anchor; ${grass.plants.length} understory plants; no duplicate terrain or roof`);
