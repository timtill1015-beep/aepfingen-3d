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
const road=scene.getObjectByName('Hauptstraße · Fahrbahn am Kirchhof');
assert.ok(road);
const repairs=road.material.userData.repairs125;
assert.equal(repairs.length,3);
const shader={fragmentShader:'#include <map_pars_fragment>\n#include <map_fragment>'};
road.material.onBeforeCompile(shader);
assert.match(shader.fragmentShader,/vMapUv\*vec2\(4\.4,-4\.4\)/);
assert.match(shader.fragmentShader,/smoothstep\(\.014,\.10,footprint125\)/);
assert.equal((shader.fragmentShader.match(/repairDist125=min/g)||[]).length,19);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
let checked=0;
for(let i=1;i<repairs[0].length;i++){
 const a=repairs[0][i-1],b=repairs[0][i];
 for(let k=0;k<8;k++){
  const t=(k+.5)/8,x=T.MathUtils.lerp(a[0],b[0],t),z=T.MathUtils.lerp(a[1],b[1],t);
  ray.set(new T.Vector3(x,40,z),down);
  const hits=ray.intersectObjects(road.parent.children,true).filter(hit=>hit.object.parent?.name!=='Runder Straßenablauf · Mittellinie');
  assert.ok(hits[0]?.object===road,'at '+x+','+z+' another surface obscures asphalt: '+(hits[0]?.object.name||hits[0]?.object.parent.name));
  const uv=hits[0].uv;
  assert.ok(Math.abs(uv.x*4.4-x)<1e-5 && Math.abs(uv.y*-4.4-z)<1e-5);
  checked++;
 }
}
console.log('PASS: '+checked+' road probes; all three repair lines use the asphalt material');
