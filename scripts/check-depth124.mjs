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
assert.equal(rendererOpts.logarithmicDepthBuffer,true);
const {camera}=lastRender;
assert.equal(camera.near,.23);
assert.equal(camera.far,6000);
const tiles=scene.getObjectByName('Gelände · nahtlose Kacheln').children;
assert.ok(tiles.length>10);
const img=tiles[0].material;
assert.ok(tiles.every(m=>m.material===img));
assert.equal(img.userData.layer124.kind,'single-ground-surface');
assert.equal(img.depthWrite,true);
assert.equal(img.transparent,false);
scene.traverse(o=>assert.ok(!/lgl-dop20.*(?:kirch|south|north)/i.test(o.material?.map?.userData?.uri??''),'Detail imagery must not be a second mesh'));
const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <map_pars_fragment>\n#include <map_fragment>'};
img.onBeforeCompile(shader);
assert.equal(img.userData.layer124.patchCount,5);
for(let i=0;i<img.userData.layer124.patchCount;i++){
 const {x,y,z,w}=shader.uniforms['orthoRect'+i].value;
 assert.ok(x<z&&y<w&&x>=0&&y>=0&&z<=1&&w<=1);
 assert.equal(shader.uniforms['orthoActive'+i].value,1);
 assert.notEqual(shader.uniforms['orthoPatch'+i].value,img.map);
 assert.ok(shader.fragmentShader.includes('texture2D(orthoPatch'+i));
}
const road=scene.getObjectByName('Straßen · an Geländedreiecke angepasst').parent;
const photo=els.get('photo');
assert.equal(road.visible,false);
photo.onclick();
assert.equal(road.visible,true);
assert.equal(photo.getAttribute('aria-pressed'),'false');
assert.ok(tiles.every(m=>m.material!==img));
photo.onclick();
assert.equal(road.visible,false);
assert.ok(tiles.every(m=>m.material===img));
const depth=d=>Math.log2(1+d)/Math.log2(1+camera.far)*(2**24-1);
assert.ok(depth(1000.003)-depth(1000)>5);
console.log('PASS: logarithmic depth; 5 orthophoto patches on a single terrain surface; both photo modes');
