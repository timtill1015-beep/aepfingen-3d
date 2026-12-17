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
assert.equal(typeof els.get('berg203View')?.onclick,'function');
const root203=scene.getObjectByName('Äpfinger Berg · weißes Hanghaus und Terrassengarage');
const {openings,roofs,court,fence,deck,skylight,tree,h}=root203.userData.bergterrasse203;
assert.equal(roofs.length,2);
assert.equal(openings.length,6);
assert.equal(fence.length,2);
assert.ok(skylight);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
ray.set(new T.Vector3(552.7,45,124.47),down);
assert.ok(ray.intersectObject(deck).some(p=>Math.abs(p.point.y-36.19)<.001));
ray.set(new T.Vector3(tree[0],53,tree[1]),down);
assert.ok(roofs.every(({m})=>ray.intersectObject(m).length===0),'tree intersects building roof footprint');
let count=0;
for(const {F,wall,back,poly,depth,type} of openings)for(const j of [.17,.5,.83])for(const k of [.2,.52,.79]){
 const [a,c]=poly[0],[b]=poly[1],d=poly[2][1],x=T.MathUtils.lerp(a,b,j),y=T.MathUtils.lerp(c,d,k);
 ray.set(new T.Vector3(...F.p(x,y,.75)),new T.Vector3(...F.N).negate());
 assert.equal(ray.intersectObject(wall,false).length,0,type);
 const hits=ray.intersectObject(back,false);
 assert.ok(hits.length&&Math.abs(hits[0].distance-.75-depth)<.001,type);
 count++;
}
let pavement=0;
for(let x=548.03;x<567;x+=.29)for(let z=125.08;z<140.2;z+=.29){
 ray.set(new T.Vector3(x,53,z),down);const p=court.map(m=>ray.intersectObject(m)).filter(q=>q.length);
 assert.ok(p.length<=1,'overlapped court and walkway at '+x+','+z);
 if(!p.length)continue;
 assert.ok(Math.abs(p[0][0].point.y-h(x,z)-.046)<.001);pavement++;
}
assert.ok(pavement>380,pavement+' surface samples');
console.log({openedRayChecks:count,roofSurfaces:roofs.length,fenceRuns:fence.length,pavement});
