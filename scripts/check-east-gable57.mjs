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
const r=scene.getObjectByName('Hintere Straße · Gartenaufgang mit Metallgeländer');
assert.ok(r);
scene.updateMatrixWorld(true);
const g=scene.getObjectByName('c21so · Giebel hinter der Gartentreppe');
const shed=scene.getObjectByName('Hintere Straße · Holzschuppen und Kieshof');
assert(g&&shed);
const byName=(group,token)=>{const a=[];group.traverse(o=>{if(o.name.includes(token))a.push(o)});return a;};
const panes=byName(g,'zurückgesetzte Verglasung'),walls=byName(g,'ausgeschnittenen Öffnungen');
assert.equal(panes.length,5);assert.equal(walls.length,2);
assert.equal(byName(g,'Bogenöffnung').length,1);
assert.equal(byName(shed,'Torbrett').length,18);
assert.equal(byName(shed,'Holzschalung').length,1);
const tree=shed.getObjectByName('Einzeln gestufte Äste des Nadelbaums');
assert.equal(tree.count,247);
let shots=0;
for(const [w,H] of [[1200,760],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});
 els.get('eastGardenStair56View').onclick();
 frame(performance.now());
 const cam=lastRender.camera;
 assert.equal(cam.fov,w>H?60:86);
 for(const p of panes){
  const pos=p.geometry.attributes.position,center=new T.Box3().setFromBufferAttribute(pos).getCenter(new T.Vector3());
  const ray=new T.Raycaster(cam.position,center.clone().sub(cam.position).normalize()),hit=ray.intersectObjects([...walls,p],false)[0];
  assert.equal(hit?.object,p,'window center must not be hidden behind its wall');
  shots++;
 }
}
let coverage=0;
for(const [x,z] of [[285.8,-110.9],[287.1,-110.8],[287.4,-108.9],[288.6,-106.5],[290.2,-106.5]]){
 const ray=new T.Raycaster(new T.Vector3(x,130,z),new T.Vector3(0,-1,0));
 const p=ray.intersectObject(shed.getObjectByName('Durchgehender Kieshof bis zum Schuppen'),false)[0]?.point?.y;
 assert.ok(Number.isFinite(p),'missing gravel at '+[x,z]); coverage++;
}
console.log(JSON.stringify({clearGlazingRays:shots,gravelCoverage:coverage,layeredConifer:tree.count,doorBoards:18}));
