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
const V=lib.Vector3;
frame(performance.now());
const group=lastRender.scene.getObjectByName('c21st · Westdach mit Gaube, Kamin und Solarfeldern');
assert.ok(group&&group.children.length===8);
const roof=data.city.find(b=>b[0]==='DEBW_001000c21st')[3][13][1][0];
const poly=Array.from({length:roof.length/3},(_,i)=>new V(...roof.slice(i*3,i*3+3)));
const R=poly[3],E=poly[4],U=poly[2].clone().sub(R).normalize(),D=new V(E.x-R.x,0,E.z-R.z).addScaledVector(U,-E.clone().sub(R).dot(U)).normalize();
const slope=(R.y-E.y)/E.clone().sub(R).dot(D);
const inPolygon=(x,z)=>{let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.z>z)!==(b.z>z)&&x<(b.x-a.x)*(z-a.z)/(b.z-a.z)+a.x)inside=!inside;}return inside;};
let outside=0,min=Infinity,max=-Infinity,vertices=0;
for(const mesh of group.children){
 const a=mesh.geometry.attributes.position;
 assert.ok(a.count&&a.array.every(Number.isFinite));
 if(!mesh.name.startsWith('Solarmodule'))continue;
 for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i),v=new V(x-R.x,0,z-R.z).dot(D),rise=a.getY(i)-(R.y-v*slope);vertices++;if(!inPolygon(x,z))outside++;min=Math.min(min,rise);max=Math.max(max,rise);}
}
assert.ok(vertices>1200);
assert.equal(outside,0,'PV corners outside the official west roof');
assert.ok(min>=.008&&max<=.097,'panels must neither float nor intersect');
for(const [w,H] of [[1200,760],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});
 els.get('solarRoof51View').onclick();
 frame(performance.now());
 assert.equal(els.get('flight').hidden,false);
 assert.equal(lastRender.camera.fov,w<H?71:51);
}
console.log(JSON.stringify({roofMeshes:group.children.length,pvTestedVertices:vertices,outside,minimumRoofGapMetres:min,maximumRoofGapMetres:max,cameraModes:2}));
