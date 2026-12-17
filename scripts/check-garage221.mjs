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
assert.equal(typeof els.get('garage221View')?.onclick,'function');
const g=scene.getObjectByName('Äpfinger Straße · Garagenhaus in der Kurve');
const {windows,gate,roof,aerial,apron,chimney}=g.userData.kurve221;
assert.equal(windows.length,9);assert.equal(gate.length,23);assert.equal(roof.length,2);assert.equal(aerial.length,22);assert(apron.geometry.attributes.position.count>0&&chimney);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
for(const {n,front,back,position,normal,depth} of windows){
 const N=new T.Vector3(...normal).normalize();
 ray.set(new T.Vector3(...position).addScaledVector(N,.68),N.clone().negate());
 assert.equal(ray.intersectObject(front,false).length,0,n);
 const hit=ray.intersectObject(back,false)[0];assert(hit&&Math.abs(hit.distance-(.68+depth))<.002,n);
}
const old=scene.getObjectByName('Äpfinger Straße · beigefarbener Straßengiebel').userData.giebel217.road;
const g2=scene.getObjectByName('Einmündung Grotteweg · Pflasterbogen und Entwässerung').userData.knoten219;
let probes=0;const p=apron.geometry.attributes.position;
for(let i=0;i<p.count;i+=3){
 const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3;
 ray.set(new T.Vector3(x,85,z),down);
 assert.equal(ray.intersectObjects([...old,...g2.road,...g2.walk],false).length,0,'forecourt overlaps public paving');
 probes++;
}
console.log(JSON.stringify({openings:windows.length,gateBoards:gate.length,aerialParts:aerial.length,apronTests:probes,status:'pass'}));
