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
assert.equal(typeof els.get('bergmauer205View')?.onclick,'function');
assert.equal(typeof els.get('gelb222View')?.onclick,'function');
const g=scene.getObjectByName('Äpfinger Straße · gelbes Giebelhaus mit Metallzaun');
const {apertures,roof,slats,fence,diamonds,glass,pad,chimney}=g.userData.gelb222;
assert.equal(apertures.length,8);assert.equal(roof.length,2);assert(slats.length>=65&&fence.length>=150&&diamonds.length>=90);assert(glass&&chimney&&pad.geometry.attributes.position.count>0);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
for(const {n,front,back,pos,normal} of apertures){
 const N=new T.Vector3(...normal).normalize();
 ray.set(new T.Vector3(...pos).addScaledVector(N,.68),N.clone().negate());
 assert.equal(ray.intersectObject(front,false).length,0,n);
 const hit=ray.intersectObject(back,false)[0];assert(hit&&Math.abs(hit.distance-.885)<.002,n);
}
const p=glass.geometry.attributes.position,x=(p.getX(0)+p.getX(1)+p.getX(2))/3,y=(p.getY(0)+p.getY(1)+p.getY(2))/3,z=(p.getZ(0)+p.getZ(1)+p.getZ(2))/3;
ray.set(new T.Vector3(x,85,z),down);const b=ray.intersectObjects(roof.map(o=>o.m),false)[0];assert(b&&y-b.point.y>.05&&y-b.point.y<.10,'skylight removed from roof surface');
console.log(JSON.stringify({apertures:apertures.length,shutterSlats:slats.length,wirePieces:fence.length,completeDiamonds:diamonds.length/4,status:'pass'}));
