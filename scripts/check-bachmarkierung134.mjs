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
const g=scene.getObjectByName('Bachstraße · offene Einmündung');
const local=g.getObjectByName('Bachstraße · Asphalt bis zur Hauptstraße');
const main=scene.getObjectByName('Hauptstraße · Fahrbahn am Kirchhof').material;
const sign=scene.getObjectByName('Bachstraße · Kreuzungsschild am Südrand');
assert(local&&main&&sign);
const data134=g.userData.mark134;
assert.equal(data134.length,4);assert.deepEqual(local.material.userData.mark134,main.userData.mark134);
const shader=mat=>{const s={fragmentShader:'#include <map_pars_fragment>\n#include <map_fragment>'};mat.onBeforeCompile(s);return s.fragmentShader;};
assert.match(shader(main),/repairDist125/);
for(const [mat,u] of [[main,'4.40'],[local.material,'3.65']]){
 const s=shader(mat);assert(s.includes('vMapUv*vec2('+u+',-'+u+')'));assert.equal((s.match(/d134=min\(d134,bachDash134/g)||[]).length,4);
}
const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
const targets=[];
scene.traverse(o=>{if(o.isMesh&&(o.material===main||o.material===local.material))targets.push(o);});
let tested=0;
for(const [x,z,nx,nz,W,H] of data134)for(const a of [-.9,-.6,-.3,0,.3,.6,.9])for(const b of [-.85,0,.85]){
 ray.ray.origin.set(x+a*W*nx-b*H*nz,40,z+a*W*nz+b*H*nx);
 assert(ray.intersectObjects(targets,false).length,'paint should be entirely within one of the asphalt surfaces');
 tested++;
}
ray.ray.origin.set(sign.position.x,40,sign.position.z);
assert(!ray.intersectObjects(targets,false).length,'sign should be outside the road');
const corner=scene.getObjectByName('Bachstraße · Pflasterbogen am Schild');
assert(ray.intersectObject(corner,false).length,'sign must be built into the paved corner');
assert(sign.getObjectByName('Kreuzungsschild · abgerundete Metallplatte').geometry.type==='ExtrudeGeometry');
els.get('bachPaint134View').onclick();
frame(performance.now());
assert(Math.abs(lastRender.camera.position.x-65.62)<.02);
console.log('PASS: '+tested+' paint points on asphalt; sign outside all road surfaces');
