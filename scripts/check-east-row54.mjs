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
const row=scene.getObjectByName('Hintere Straße · Häuserzeile oberhalb des Holzgiebelhauses');
assert.ok(row);
const find=n=>scene.getObjectByName(n);
for(const [id,n] of [['c21si',8],['c21su',6]]){
 const window=find(id+' · Verglasung');
 assert.ok(window?.isInstancedMesh&&window.count>=n);
 const building=data.city.find(b=>b[0].endsWith(id));assert.ok(building);
 assert.ok(find(id+' · Schräger Ortgang mit Überstand')?.isMesh);
}
for(const id of ['c21si','c21su','c21sh','c21sv'])assert.ok(find(id+' · Tor zurückgesetzt')?.isInstancedMesh);
assert.equal(find('c21si · Balkonplatte').count,2);
assert.ok(find('c21sv · Waagerechter Lamellensichtschutz').count>=12);
const pavement=find('Pflaster entlang der östlichen Garagentore');
const roads=scene.getObjectsByProperty('name','Hintere Straße · Brückenzufahrt').filter(o=>o.isMesh);
assert.ok(pavement&&roads.length);
scene.updateMatrixWorld(true);
const ray=new T.Raycaster(),D=new T.Vector3(0,-1,0);
const hit=(objects,x,z)=>{ray.set(new T.Vector3(x,130,z),D);return ray.intersectObjects(objects,false)[0]?.point?.y;};
const [lng,lat]=data.origin,M=111195,C=Math.cos(lat*Math.PI/180),
 [[a,b],[d,e]]=data.roads[189].points.slice(4,6).map(([x,z])=>[(x-lng)*M*C,(lat-z)*M]);
const slope=(e-b)/(d-a),dist=(data.roads[189].width*.5)*Math.hypot(slope,1);
let n=0,maxDelta=0;
for(let x=296;x<=319;x+=.5){
 const z=b+(x-a)*slope+dist,y=hit(roads,x,z-.065),p=hit([pavement],x,z+.065);
 assert.ok(Number.isFinite(y)&&Number.isFinite(p),'missing side of join at '+[x,z]);
 maxDelta=Math.max(maxDelta,Math.abs(y-p));n++;
}
assert.ok(maxDelta<.075);
for(const m of row.children){
 const B=new T.Box3().setFromObject(m);assert.ok(!B.isEmpty()&&B.min.toArray().concat(B.max.toArray()).every(Number.isFinite),m.name);
}
const button=els.get('eastRow54View');assert.equal(typeof button.onclick,'function');
for(const [w,H] of [[1200,760],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});button.onclick();frame(performance.now());assert.equal(lastRender.camera.fov,w<H?83:62);
}
console.log(JSON.stringify({livingBuildings:2,garageDoorGroups:4,sideBalconies:2,joinedEdgeSamples:n,maxEdgeStepMetres:maxDelta}));
