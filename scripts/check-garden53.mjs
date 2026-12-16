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
const garden=scene.getObjectByName('Hintere Straße · Gartenhang zwischen Garage und Westportal');
const paving=scene.getObjectByName('Garage · durchgehende Pflasterrampe bis zum Straßenrand');
const step=scene.getObjectByName('c21st · Eingangsplateau');
assert.ok(garden&&paving&&step);
scene.updateMatrixWorld(true);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
const route=[[255.0,-104.84],[256.24,-104.2],[257.03,-103.63],[258.09,-103.44],[259.05,-102.97],[259.89,-102.37]];
let n=0,r=0,delta=0;
const height=(x,z)=>{ray.set(new T.Vector3(x,70,z),down);return ray.intersectObject(paving,false)[0]?.point?.y;};
for(let i=1;i<route.length;i++)for(let j=0;j<=10;j++){
 const t=j/10,x=route[i-1][0]*(1-t)+route[i][0]*t,z=route[i-1][1]*(1-t)+route[i][1]*t,y=height(x,z);
 assert.ok(Number.isFinite(y),'missing pavement at '+[x,z]);n++;
 ray.set(new T.Vector3(x,y+3,z),down);ray.near=0;ray.far=2.95;
 const hit=ray.intersectObject(garden,true)[0];assert.ok(!hit||hit.point.y<y+.06,'garden object in approach '+[x,z]);ray.far=Infinity;
}
const stepTop=new T.Box3().setFromObject(step).max.y;
const first=scene.getObjectByName('c21st · untere Eingangsstufe');assert.ok(first);const middle=new T.Box3().setFromObject(first).max.y;assert.ok(stepTop-middle>.10&&stepTop-middle<.17);
for(let i=0;i<7;i++){
 const t=(i+1)/8,a=[259.76147,-103.09025],b=[260.214,-101.48273],
  x=T.MathUtils.lerp(a[0],b[0],t)-.025,z=T.MathUtils.lerp(a[1],b[1],t)+.0065;
 const y=height(x,z);assert.ok(Number.isFinite(y),'paving misses step at '+[x,z]);
 const rise=Math.max(stepTop-middle,middle-y);assert.ok(rise>.10&&rise<.19,'entrance step '+rise);
 delta=Math.max(delta,rise);r++;
}
assert.equal(typeof els.get('gardenCourt53View').onclick,'function');
els.get('gardenCourt53View').onclick();frame(performance.now());assert.ok(lastRender.camera.position.toArray().every(Number.isFinite));
console.log(JSON.stringify({continuousPath:n,clearOfVegetation:n,doorEdgeSamples:r,maxStepM:delta,addedMeshes:garden.children.length}));
