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
const scene=lastRender?.scene??(frame(performance.now()),lastRender.scene);
const layer=scene.getObjectByName('60 Häuser · Dach- und Fassadendetails');
assert.equal(layer?.children.length,60,'not all 60 houses reached the actual viewer scene');
const raw=await read('viewer.js'),dir=JSON.parse(raw.match(/const houseDirectory49=(\[[^\n]+\]);/)[1]);
assert.equal(new Set(dir.map(q=>q[1])).size,60);
assert.equal((html.match(/<option value="[1-9][0-9]?">/g)||[]).length,60);
const terrainCode=raw.slice(raw.indexOf(' const {origin,bounds,'),raw.indexOf(' // The material tint')).replace('await res.json()','data');
const {h}=new Function('data','T',terrainCode+'return {h};')(data,lib);
const {makeHouseRoadClearance}=await import('./check-house-road-clearance.mjs');
const checkRoad=makeHouseRoadClearance(lib,data,h),issues=[];
const sums={vertical:0,crosswise:0,triangles:0,meshes:0};
for(let i=0;i<60;i++){
 const [n,id,x,z,H]=dir[i],group=layer.children[i];
 assert.equal(group.userData.building49,id);
 const b=new lib.Box3().setFromObject(group);
 if(b.isEmpty()||!b.min.toArray().concat(b.max.toArray()).every(Number.isFinite)||!b.containsPoint(b.getCenter(new lib.Vector3()))||Math.abs(x-(b.min.x+b.max.x)/2)>25||Math.abs(z-(b.min.z+b.max.z)/2)>25||b.max.y>h(x,z)+H+6||b.min.y<h(x,z)-5)issues.push({n,reason:'bad world bounds'});
 group.traverse(o=>{if(o.isMesh){sums.meshes++;sums.triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);}});
 const q=checkRoad(group);
 sums.vertical+=q.vertical;sums.crosswise+=q.crosswise;
 if(q.issues.length)issues.push({n,reason:'road clearance',details:q.issues});
 for(const [w,H] of [[390,844],[1280,850]]){
  Object.assign(globalThis,{innerWidth:w,innerHeight:H});
  els.get('houseDirectory49').value=String(n);
  els.get('houseDirectory49').onchange();
  frame(performance.now());
  const c=lastRender.camera;
  assert.ok(c.position.toArray().every(Number.isFinite)&&Math.abs(c.position.x-(x-14))<.02&&c.position.y>h(c.position.x,c.position.z)+2,'camera: '+n);
 }
}
console.log(JSON.stringify({houses:layer.children.length,cameraCases:120,...sums,issues},null,2));
assert.deepEqual(issues,[]);
