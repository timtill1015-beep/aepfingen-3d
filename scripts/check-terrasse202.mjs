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
assert.equal(typeof els.get('terrace202View')?.onclick,'function');
const root202=scene.getObjectByName('Eichweg · weiße Doppelgarage mit Dachterrasse');
const {openings,roofs,pv,court,stairs,railings,scrolls,landing,deck,h}=root202.userData.dachterrasse202;
assert.equal(roofs.length,7);
assert.equal(openings.length,3);
assert.equal(pv.length,16);
assert.equal(stairs.length,15);
assert.ok(scrolls.length>=14);
assert.ok(railings.some(r=>r.a===4.91)&&railings.some(r=>r.b===3.54));
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
ray.set(new T.Vector3(610.36,41,102.84),down);const hit=ray.intersectObject(deck);
assert.ok(hit.length&&Math.abs(hit[0].point.y-landing.yDeck)<.001);
const last=stairs.at(-1),u=last.position.y+last.geometry.parameters.height*.5;
assert.ok(Math.abs(u-landing.yDeck)<.0001);
assert.ok(landing.yDeck-landing.step0>1.3);
for(const [i,t] of stairs.entries()){
 const {position:p,geometry:{parameters:g}}=t;
 assert.ok(p.y-g.height/2<h(p.x,p.z)+.004);
 if(i>0){const prev=stairs[i-1];assert.ok(p.y+g.height/2-prev.position.y-prev.geometry.parameters.height/2>.075);}
}
let count=0;
for(const {F,m,back,a,b,c,d,type} of openings)for(const j of [.17,.5,.83])for(const k of [.2,.52,.79]){
 const x=T.MathUtils.lerp(a,b,j),y=T.MathUtils.lerp(c,d,k);
 ray.set(new T.Vector3(...F.p(x,y,.75)),new T.Vector3(...F.N).negate());
 assert.equal(ray.intersectObject(m,false).length,0,type);
 const hits=ray.intersectObject(back,false);
 assert.ok(hits.length&&Math.abs(hits[0].distance-.922)<.001,type);
 count++;
}
for(const {m,frontRoof} of pv){
 const u=m.geometry.attributes.position;
 for(let j=0;j<u.count;j++){
   const x=u.getX(j),y=u.getY(j),z=u.getZ(j);
   ray.set(new T.Vector3(x,y+1,z),down);
   const p=ray.intersectObject(frontRoof);
   assert.ok(p.length&&y-p[0].point.y>0&&y-p[0].point.y<.3,JSON.stringify([x,y,z,p[0]?.point?.y]));
 }
}
// Trunks must resolve to soil, never on a garage terrace or a house roof.
for(const [x,z] of root202.userData.dachterrasse202.greenery){
 ray.set(new T.Vector3(x,53,z),down);
 assert.equal(ray.intersectObject(deck).length,0);
 assert.ok(roofs.every(({m})=>ray.intersectObject(m).length===0),'tree intersects building roof footprint');
}
let pavement=0;
for(let x=610.03;x<627;x+=.31)for(let z=101.08;z<112.4;z+=.31){
 ray.set(new T.Vector3(x,43,z),down);const p=court.map(m=>ray.intersectObject(m)).filter(q=>q.length);
 assert.ok(p.length<=1,'overlapped court and walkway at '+x+','+z);
 if(!p.length)continue;
 assert.ok(Math.abs(p[0][0].point.y-h(x,z)-.038)<.001);pavement++;
}
assert.ok(pavement>190,pavement+' surface samples');
console.log({openedRayChecks:count,stairTreads:stairs.length,metalOrnaments:scrolls.length,pvModules:pv.length,pavement});
