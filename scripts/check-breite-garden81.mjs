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
const q=scene.getObjectByName('Breite Straße · Gewächshaus und Blumengarten');assert.ok(q);
const f=q.userData.hof81;
assert.equal(q.getObjectsByProperty('name','Gewächshaus · einzelne Dachscheibe').length,5);
assert.equal(q.getObjectsByProperty('name','Gewächshaus · leicht geöffnetes Dachfenster').length,1);
assert.equal(q.getObjectsByProperty('name','Gewächshaus · Aluminiumfirst').length,1);
assert.equal(q.getObjectsByProperty('name','Geräteschuppen · exakt auf LoD2-Kontur').length,6);
assert.equal(q.getObjectsByProperty('name','Geräteschuppen · einzelne dunkle senkrechte Bretter').length,74);
assert.equal(q.getObjectsByProperty('name','Gartenzaun · einzeln geformte verzinkte Drähte').length,3);
assert.equal(f.flowers,900);assert.ok(f.wireCount>370);
assert.equal(f.westWindows.length,7);assert.ok(f.plantPoints.every(([x,z,b])=>z>b+0.71),'flower stem in front of the fence');
for(const [u,y,w,H] of f.westWindows){
 const view=new T.Vector3(-76.52-u*.00224,y+H*.5,-169.14+u*.999997);
 const ray=new T.Raycaster(view,new T.Vector3(.999997,0,-.00224),0,1.42);
 assert.equal(ray.intersectObject(q.getObjectByName('Westgiebel am Garten · Putzwand mit sieben Aussparungen')).length,0,'opaque west gable over an opening');
 assert.ok(ray.intersectObjects(q.children,false).some(x=>x.distance>1.034),'missing visible window in west gable');
}

const grass=q.getObjectByName('Hinterer Garten · Rasen bis zum Gewächshaus'),
 old=scene.getObjectByName('Garten · durchgehender Rasen neben dem Carport'),
 path=q.getObjectByName('Gartenweg · Fortsetzung über das hintere Beet');
const down=(m,x,z)=>new T.Raycaster(new T.Vector3(x,85,z),new T.Vector3(0,-1,0)).intersectObject(m,false)[0]?.point?.y;
for(let i=1;i<=16;i++){
 const a=f.lawnSeam[0],b=f.lawnSeam[1],t=i/17,x=T.MathUtils.lerp(a[0],b[0],t),z=T.MathUtils.lerp(a[1],b[1],t);
 const y0=down(old,x,z-.04),y1=down(grass,x,z+.04);
 assert.ok(Number.isFinite(y0)&&Number.isFinite(y1),'gap in lawn seam at '+x);
 assert.ok(Math.abs(y0-y1)<.021,'discontinuity in lawn seam at '+x);
}
for(const [x,z] of [[-82.89,-161.25],[-82.86,-159.34],[-83.27,-158.23],[-84.35,-157.99]])assert.ok(Number.isFinite(down(path,x,z)),'walk is unconnected at '+x);
for(const id of ['breiteGlassGarden81View','breiteGreenhouse81View'])for(const [w,H] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get(id).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 const d=new T.Vector3(...f.g).add(new T.Vector3(0,1.35,0)).project(c);
 assert.ok(Math.abs(d.x)<.92&&Math.abs(d.y)<.92,id+' misses greenhouse '+d.toArray());
}
console.log('separate greenhouse panels (incl. 1 vent), 74 shed boards, 7 clear west-gable openings, 900 florets, 20 seam/path probes, 4 views');
