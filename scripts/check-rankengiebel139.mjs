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
const g=scene.getObjectByName('Hauptstraße Nord · Rankengiebel und Nachbarhaus');
assert(g);
const {parts,vineTris}=g.userData.haeuser139;
assert.equal(parts.length,16);
assert(vineTris>50000);
const v=g.getObjectByName('Ranken · gebündelte Stämme und Zweige');
assert.equal(v.geometry.getAttribute('position').count/3,vineTris);
const target=g.getObjectByName('Rankengiebel 7'),cap=g.getObjectByName('Rankengiebel 9');
assert(target&&cap&&v.parent.parent===target);
const fallback=scene.children.filter(m=>m.userData.owners);
const ray=new T.Raycaster();
for(const {name,u,y,H,k} of parts){
 const f=g.getObjectByName(name),Y=y+H*.5,P=(z)=>f.localToWorld(new T.Vector3(u,Y,z));
 ray.set(P(-1),P(1).sub(P(-1)).normalize());ray.far=1.06;
 assert.equal(ray.intersectObject(f.getObjectByName('Putzfläche mit echten Ausschnitten'),false).length,0,'filled aperture');
 assert.equal(ray.intersectObjects(fallback,false).length,0,'old LoD2 still covers facade '+name);
 ray.far=1.5;
 const lookup=k==='Eingang'?'Eingang · zurückgesetzte Haustür':k==='Holzklappe'?'Holzklappe · stehendes Brett':'Fenster · Glas hinter dem Rollpanzer';
 if(k!=='Holzklappe')assert(ray.intersectObjects(f.children.filter(o=>o.name===lookup),false).length,'missing fill '+k);
 else assert.equal(f.children.filter(o=>o.name===lookup).length,6);
}
const paving=g.getObjectByName('Rankengiebel · gepflasterter Vorplatz');
assert(paving?.geometry.attributes.position.count>100);
for(const [x,z] of [[104.0,-315.1],[102.8,-319.4],[100.7,-324.8]]){ray.set(new T.Vector3(x,39,z),new T.Vector3(0,-1,0));ray.far=Infinity;assert(ray.intersectObject(paving,false).length,'missing modeled paving');}
assert.equal(g.getObjectByName('Fenster · geometrische Rollladenfugen').count>250,true);
console.log('PASS: '+parts.length+' distinct openings, old facade removed, '+vineTris+' physical vine triangles, 3 paving samples');
