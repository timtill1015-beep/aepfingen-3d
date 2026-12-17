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
const g=scene.getObjectByName('Saubach · Hof östlich der zweiten Brücke');assert(g);
const {court,plot,gate,roof,tiles,gateBoards,left,right,path,tileCoords}=g.userData.hof146;
assert.equal(tiles,500);
assert.equal(g.getObjectByName(roof).count,500);
assert.equal(tileCoords.length,40);
assert.equal(g.getObjectsByProperty('name','Nebengebäude · heller Westgiebel').length,2);
assert.equal(g.getObjectsByProperty('name','Nebengebäude · einzelne Firstkappe').length,19);
assert(!g.children.some(o=>/Fenster/.test(o.name)));
assert.equal(g.getObjectByName(gate).getObjectsByProperty('name','Holzpforte · einzeln geformte Bretter').length,gateBoards);
assert(g.getObjectByName(plot));
const bridge=scene.getObjectByName('Saubach · Ufergeländer und zweite Zufahrtsbrücke'),apron=bridge.getObjectByName('Zweite Hofbrücke · östlicher Kiesweg');
const courtyard=g.getObjectByName(court),R=new T.Raycaster(),V=(x,y,z)=>new T.Vector3(x,y,z),down=V(0,-1,0);
function probe(o,x,z){
 R.set(V(x,36,z),down);R.far=45;
 const a=R.intersectObject(o,false);assert(a.length,'Missing '+o.name+' at '+[x,z]);return a[0].point.y;
}
let max=0,probes=0;
const b=bridge.userData.ufer145,ux=(b.Q[0]-b.A[0])/b.span,uz=(b.Q[1]-b.A[1])/b.span;
for(let i=1;i<=13;i++){
 const t=i/14,x=lib.MathUtils.lerp(left[0],right[0],t),z=lib.MathUtils.lerp(left[1],right[1],t);
 const y0=probe(apron,x-ux*.032,z-uz*.032),y1=probe(courtyard,x+ux*.032,z+uz*.032);
 max=Math.max(max,Math.abs(y1-y0));probes+=2;
}
assert(max<.035);
for(let z=-326;z<=-310;z+=.75){
 const x=123.05+.042*(z+320)**2;
 probe(courtyard,x,z);probes++;
}
const gateObj=g.getObjectByName(gate);
const stream=data.waterways.find(w=>w.name==='Saubach'),O=data.origin,r=111195*Math.cos(O[1]*Math.PI/180);
const P=stream.points.map(([x,z])=>[(x-O[0])*r,(O[1]-z)*111195]);
const S=gateObj.position;
const distances=P.slice(1).map(([x,z],i)=>{
 const [a,b]=P[i],dx=x-a,dz=z-b,t=lib.MathUtils.clamp(((S.x-a)*dx+(S.z-b)*dz)/(dx*dx+dz*dz),0,1);
 return Math.hypot(S.x-a-dx*t,S.z-b-dz*t);
});
assert(Math.min(...distances)>1.70,'Gate is too close to the active stream');
assert(g.getObjectByName('Lange Scheune · texturierte westliche LoD2-Dachfläche'));
assert.equal(typeof els.get('saubachhof146View').onclick,'function');
console.log('PASS: 500 individual tiles, 19 ridge caps, '+probes+' ground and driveway samples; max seam height change '+max.toFixed(3)+' m.');
