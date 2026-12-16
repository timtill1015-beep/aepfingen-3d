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
const g=scene.getObjectByName('Hintere Straße · Gartenaufgang mit Metallgeländer');
const skirt=g?.getObjectByName('Seitlicher Abschluss unter der unteren Rampe');
assert.ok(skirt);
const pos=skirt.geometry.attributes.position;
assert.ok(pos.count>100);
let vertical=0;
for(let i=0;i<pos.count;i+=6){
 assert.ok(pos.getY(i+2)>pos.getY(i+1));
 assert.ok(pos.getY(i+5)>pos.getY(i));
 vertical++;
}
const shed=scene.getObjectByName('Hintere Straße · Holzschuppen und Kieshof');
const grass=shed.getObjectByName('Gartenboden unter dem Giebel'),cover=shed.getObjectByName('Durchgehender Kieshof bis zum Schuppen');
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
for(const [x,z] of [[292.371,-110.937],[292.580,-110.226],[287.79,-100.11],[288.045,-101.36],[287.96,-99.62]]){
 ray.set(new T.Vector3(x,130,z),down);
 assert.ok(ray.intersectObjects([cover,grass,g.getObjectByName('Unteres Podest schließt an den Kiesvorplatz an')],false).length,'gap '+[x,z]);
}
assert.equal(shed.getObjectsByProperty('name','Gusseiserner Hofdeckel').length,1);
assert.equal(scene.getObjectsByProperty('name','Runder Deckel im Kiesvorplatz').length,0);
assert.ok(cover.material.map.userData.uri.endsWith('gravel_58-Diffuse.webp'));
assert.ok(scene.getObjectByName('Kirchhofgrund · Kieszufahrt').material.map.userData.uri.endsWith('gravel_58-Diffuse.webp'));
assert.ok(shed.getObjectByName('Torbrett').material.map.userData.uri.endsWith('wood_58-Diffuse.webp'));
const roof=scene.getObjectByName('c21so · tiefe Dachüberstände über dem Garten');
assert.equal(roof.children.length,6);
assert.equal(roof.userData.roof17.projection,.43);
assert.equal(roof.userData.roof18.projection,.46);
for(const o of roof.children){
 assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));
 assert.ok(o.geometry.boundingSphere.radius>0);
}
const box=new T.Box3().setFromObject(roof);
assert.ok(box.min.x<286.2&&box.max.x>297.74&&box.min.z<-99.5);
console.log(JSON.stringify({profilePanels:vertical,closedGroundRays:5,groundMaterial:'gravel',doorMaterial:'wood grain'}));
