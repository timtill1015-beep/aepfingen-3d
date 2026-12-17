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
assert.equal(typeof els.get('schiessberg185View').onclick,'function');
const terrain=scene.getObjectByName('Gelände · nahtlose Kacheln');
const ground=terrain.children[0].material;
assert.equal(ground.userData.layer124.patchCount,12);
const sh={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <map_pars_fragment>\n#include <map_fragment>\n#include <color_fragment>'};
ground.onBeforeCompile(sh);
const tex=sh.uniforms.orthoPatch4.value;
assert.match(tex.userData.uri,/lgl-dop20-osthang.webp$/);
assert.equal(sh.uniforms.orthoActive4.value,1);
assert.ok(sh.fragmentShader.includes('smoothstep(0.0,0.023,uvPatch.x)*smoothstep(0.0,0.019,uvPatch.y)'));
const [lon,lat]=data.origin,[W,S,E,N]=data.terrain.bounds,R=111195,C=R*Math.cos(lat*Math.PI/180),
 xmin=(W-lon)*C,xmax=(E-lon)*C,zmin=(lat-N)*R,zmax=(lat-S)*R;
const q=sh.uniforms.orthoRect4.value;
assert.ok(Math.abs((xmax-xmin)*q.x+xmin-654)<.00001);
assert.ok(Math.abs((1-q.y)*(zmax-zmin)+zmin+466)<.00001);
assert.equal(q.z,1);
assert.equal(q.w,1);
const [street]=scene.getObjectByName('Dürnach · Osthangstraße und Parallelweg').children;
const ps={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <map_fragment>\n#include <tonemapping_fragment>'};
street.material.onBeforeCompile(ps);
assert.ok(ps.uniforms.hoch185===sh.uniforms.orthoPatch4);
assert.ok(ps.uniforms.hochAktiv185===sh.uniforms.orthoActive4);
assert.deepEqual(ps.uniforms.hochRect185.value.toArray(),[654,zmin,xmax,-466]);
assert.ok(ps.fragmentShader.includes('foto185(vRoad178,uv178)'));
assert.ok(terrain.children.every(m=>m.material===ground));
const cmp=els.get('detailAerial185');assert.equal(cmp.getAttribute('aria-pressed'),'true');
cmp.onclick();
assert.equal(cmp.getAttribute('aria-pressed'),'false');
assert.equal(sh.uniforms.orthoActive4.value,0);
for(let i=0;i<4;i++)assert.equal(sh.uniforms['orthoActive'+i].value,1);
assert.ok(terrain.children.every(m=>m.material===ground));
els.get('photo').onclick();
assert.equal(street.parent.visible,true);
assert.notEqual(terrain.children[0].material,ground);
els.get('photo').onclick();
assert.equal(cmp.getAttribute('aria-pressed'),'false');
assert.equal(terrain.children[0].material,ground);
cmp.onclick();
assert.equal(sh.uniforms.orthoActive4.value,1);
assert.equal(ps.uniforms.hochAktiv185.value,1);
assert.ok(sh.fragmentShader.includes('texture2D(orthoPatch4'));
console.log('PASS precise 0.190 km² clip; shared detail toggle for same ground and road shadows; four previous tiles preserved');
