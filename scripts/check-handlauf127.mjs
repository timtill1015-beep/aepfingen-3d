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
const stairs=scene.getObjectByName('St. Blasius · Kirchhofaufgang');
const rail=stairs.getObjectByName('Kirchhofaufgang · Handlauf mit fünf Befestigungen');
assert(rail);
const posts=rail.userData.posts127;
assert.equal(posts.length,5);
rail.children.forEach(m=>m.geometry.computeBoundingBox());
assert(rail.children.some(m=>m.geometry.boundingBox.max.x-m.geometry.boundingBox.min.x>4));
const down=new T.Vector3(0,-1,0),ray=new T.Raycaster();
const cheek=stairs.children.filter(m=>m.isMesh&&m.material?.map&&!m.geometry.attributes.color);
for(const [i,[x,y,z]] of posts.entries()){
 const p=stairs.localToWorld(new T.Vector3(x,y+3,z));
 ray.set(p,down);
 const hit=ray.intersectObjects(cheek,false)[0];
 assert(hit&&Math.abs(hit.point.y-(stairs.position.y+y))<.001,'Pfostensitz '+(i+1));
 const q=stairs.localToWorld(new T.Vector3(x-.15,y+.33,z));
 const direction=new T.Vector3(1,0,0).transformDirection(stairs.matrixWorld);
 ray.set(q,direction);ray.far=.20;
 assert(ray.intersectObject(rail,true).length,'Pfosten fehlt '+(i+1));ray.far=Infinity;
}
const treads=stairs.children.filter(c=>c.name.includes('gefaste Steinstufe'));
assert(treads.length>10);
assert(treads.every(t=>t.geometry.attributes.uv&&t.geometry.attributes.color&&t.geometry.type==='ExtrudeGeometry'));
assert(rail.children.every(m=>m.geometry.attributes.normal));
els.get('stairView').onclick();
frame(performance.now());
const cameraLocal=stairs.worldToLocal(lastRender.camera.position.clone());
assert(Math.abs(cameraLocal.z-posts[0][2])>.65,'camera still aligns with handrail');
console.log('PASS: all five posts seated; '+treads.length+' beveled 3D treads; oblique view');
