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
const by=n=>scene.getObjectByName(n);
const house=by('Hauptstraße · Gaubenhaus und Terrasse am Vorplatz'),wing=by('Hauptstraße · verglaster Nachbarflügel am Vorplatz'),
  gab=by('Terrasse · Gabionen mit hellen Zwischenpfeilern'),can=by('Terrasse · Glasvordach auf Metallstützen'),facade=by('Hauptstraße gegenüber · südlicher Eckbereich');
assert(house&&wing&&gab&&can&&facade);
const dormers=house.getObjectsByProperty('name','Schleppgaube · Holz und versetztes Glas');
assert.equal(dormers.length,8);
assert.equal(can.getObjectsByProperty('name','Vordach · einzelne Glasfelder').length,6);
assert.equal(gab.getObjectsByProperty('name','Gabione · sichtbare Steinoberseite').length,4);
const wire=gab.getObjectByName('Drahtgitter vor der Steinfüllung');assert.ok(wire.count>230&&wire.count<1000);
for(const o of dormers)for(const m of o.children)assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
let hits=0;
for(const d of dormers){
 const glass=d.getObjectByName('Gaube · zurückgesetzte Verglasung');
 const c=new T.Box3().setFromBufferAttribute(glass.geometry.attributes.position).getCenter(new T.Vector3());
 const eye=c.clone().add(new T.Vector3(-.14,.11,1.66));
 const ray=new T.Raycaster(eye,c.clone().sub(eye).normalize());
 const hit=ray.intersectObjects(d.children.filter(o=>!o.name.includes('Fensterteilung')),false)[0];
 assert.equal(hit?.object,glass,'aperture behind dormer frame');
 hits++;
}
for(const [w,H] of [[900,594],[390,844]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:H});els.get('apronHouse62View').onclick();
 frame(performance.now());assert.equal(lastRender.camera.fov,w>H?69:88);
}
assert.ok(by('Gepflasterter Vorplatz mit abgesenkter Einfahrt'));
console.log(JSON.stringify({dormerRays:hits,terraceGlassFields:6,gabionSpans:4,gabionWireBars:wire.count}));
