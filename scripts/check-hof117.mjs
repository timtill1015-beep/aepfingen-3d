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
frame(performance.now());
const {scene}=lastRender,T=lib;scene.updateMatrixWorld(true);
const q=scene.getObjectByName('Hauptstraße · Giebel, alter Hof und Gewächshaus');assert.ok(q);
const f=q.userData.h113,V=(...a)=>new T.Vector3(...a),ray=new T.Raycaster();
assert.equal(f.openings.length,13);assert.equal(f.panes,36);assert.equal(f.leaves,4815);
const fallback=scene.children.filter(o=>o.userData.owners);
for(const {name,p,n} of f.openings){
 const a=V(...p),dir=V(n[0],0,n[1]);ray.set(a.clone().addScaledVector(dir,.11),dir.clone().negate());ray.far=.45;
 assert.equal(ray.intersectObject(q.getObjectByName(name),false).length,0,name+' filled old wall');
 assert.equal(ray.intersectObjects(fallback,false).length,0,'fallback wall intersects opening '+name);
}
assert.equal(q.getObjectsByProperty('name','Gewächshaus · einzelne durchsichtige Scheibe').filter(o=>o.material.transparent&&o.material.opacity<.4).length,36);
for(const dim of [[1280,850],[390,844]])for(const button of ['hauptAltHof113View','hauptGlas113View']){
 [globalThis.innerWidth,globalThis.innerHeight]=dim;els.get(button).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 const p=(button==='hauptAltHof113View'?V(-64.5,12.0,-428.6):V(f.glasshouse[0],10.3,f.glasshouse[1])).project(c);assert.ok(Math.abs(p.x)<.8&&Math.abs(p.y)<.8&&p.z>0&&p.z<1,button);
}
console.log(f.openings.length,'cutouts,',f.panes,'transparent panes,',f.leaves,'leaves');
const n=q.userData.h117;assert.ok(n.tiles>700);
assert.equal(q.getObjectsByProperty('name','Scheune · Bohle am herausgeschwenkten oberen Torflügel').length,17);
const barn=f.openings.find(e=>e.kind==='Scheunentor');assert.ok(barn);
assert.ok(((n.gateTip[0]-barn.p[0])*barn.n[0]+(n.gateTip[2]-barn.p[2])*barn.n[1])>.70,'upper gate leaf does not swing out');
const pavement=q.getObjectByName('Hof 117 · durchgehender rauer Hofbelag bis zum Kleinpflaster');
for(const [x,z] of n.joins){ray.far=100;ray.set(V(x,60,z),V(0,-1,0));assert.ok(ray.intersectObject(pavement,false).length,'road edge missed '+x+','+z);}
for(const dim of [[1280,850],[390,844]])for(const button of ['hauptTor117View','hauptHof117View']){
 [globalThis.innerWidth,globalThis.innerHeight]=dim;els.get(button).onclick();frame(performance.now());
 const c=lastRender.camera;c.updateMatrixWorld(true);
 const p=V(-70.5,11.02,-434).project(c);assert.ok(Math.abs(p.x)<.72&&Math.abs(p.y)<.79&&p.z>0&&p.z<1,button);
}
console.log(n.tiles,'new clay tiles,',n.joins.length,'checked sett joins, gate opens outward');
