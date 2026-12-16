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
const q=scene.getObjectByName('Breite Straße · Scheune mit offenem Torflügel');assert.ok(q);
const f=q.userData.holes76;assert.equal(f.length,8);
for(const {name,p,normal,type} of f){
 const at=new T.Vector3(...p),out=new T.Vector3(...normal);
 const ray=new T.Raycaster(at.clone().addScaledVector(out,1),out.clone().negate(),0,1.45);
 assert.equal(ray.intersectObject(q.getObjectByName(name),false).length,0,name+' blocks '+type);
}
const {p,normal}=q.userData.clear76,p0=new T.Vector3(...p),n=new T.Vector3(...normal);
for(const dx of [-.21,0,.21])for(const dy of [-.29,0,.31]){
 const a=p0.clone().add(new T.Vector3(dx,dy,0)).addScaledVector(n,1.2),
 ray=new T.Raycaster(a,n.clone().negate(),0,1.75);
 assert.equal(ray.intersectObjects(q.children,false).length,0,'open upper leaf closes the aperture at '+dx+' '+dy);
}
assert.equal(q.getObjectsByProperty('name','Großes Tor · aufgeschwenkter oberer Flügel').length,15);
assert.ok(q.getObjectByName('Stallteil · einzelnes Ziegelmauerwerk').count>275);
assert.ok(q.getObjectByName('Scheune · plastische Dachziegelreihen').count>850);
const pavers=q.getObjectByName('Scheune · zusammenhängender Straßenrand aus feinem Kies'),rims=q.userData.apron76.rim;
const down=(m,x,z)=>new T.Raycaster(new T.Vector3(x,85,z),new T.Vector3(0,-1,0)).intersectObject(m,false)[0]?.point?.y;
for(let i=1;i<rims.length;i++){
 const a=rims[i-1],b=rims[i];for(let j=1;j<=4;j++){const t=j/5,x=T.MathUtils.lerp(a[0],b[0],t),z=T.MathUtils.lerp(a[1],b[1],t)+.19;
 assert.ok(Number.isFinite(down(pavers,x,z)),'verge gap '+x);}
}
for(const id of ['breiteBarn76View','breiteBarnGate76View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 const f=new T.Vector3(-3.78,19.1,-173.05).project(c);
 assert.ok(Math.abs(f.x)<.85&&Math.abs(f.y)<.85,id+' misses gate');
}
console.log('8 wall cutouts, 9 air passage rays for the open upper leaf, 28 verge probes, 4 views');
