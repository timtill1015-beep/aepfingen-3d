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
const g=scene.getObjectByName('Am Schießberg · Winkelgiebel und zweite Hofzufahrt');
const road=scene.getObjectByName('Ulmer Straße · durchgehende Fahrbahn am Schießberg');assert(g&&road);
const {details,south,edge,walking,poses}=g.userData.hof152;
assert.deepEqual(details.map(d=>[d.key,d.floors.length,d.roofs.length]),[['ui',24,3],['uk',10,2]]);
assert.equal(g.getObjectsByProperty('name','Winkelgiebel · einzelne Firstkappe').length,27);
assert.equal(poses.length,8);
const old=scene.getObjectByName('Am Schießberg · Hof an der Auhaldenstraße').userData.hof151;
for(const [a,b] of [[south,old.sides],[edge,old.rim],[walking,old.walk]])assert.deepEqual(a[0],b.at(-1));
const ray=new T.Raycaster(),v=(x,y,z)=>new T.Vector3(x,y,z),down=v(0,-1,0),mix=(a,b,t)=>a.map((p,j)=>T.MathUtils.lerp(p,b[j],t));
function probe(obj,[x,z]){ray.set(v(x,38,z),down);ray.far=45;return ray.intersectObject(obj,false);}
const trench=g.getObjectByName('Schießberg Ost · bündige Pflasterrinne entlang der Straße'),walk=g.getObjectByName('Schießberg Ost · Randweg bis zur Hofzufahrt');
let n=0;
for(let i=1;i<south.length;i++)for(let j=1;j<=16;j++)for(const [a,b,o] of [[south,edge,trench],[edge,walking,walk]]){
 const p=mix(mix(a[i-1],b[i-1],.53),mix(a[i],b[i],.53),j/17);
 assert(probe(o,p).length);n++;
}
const O=data.origin,xy=([x,z])=>[(x-O[0])*111195*Math.cos(O[1]*Math.PI/180),(O[1]-z)*111195],a=data.roads[85].points.map(xy);
for(let i=1;i<a.length;i++)for(const t of [.042,.16,.29,.45,.68,.83,.97]){
 assert(probe(road,mix(a[i-1],a[i],t)).length,'missing lane at '+i+' '+t);n++;
}
assert(probe(g.getObjectByName('Winkelgiebel · durchgehende Pflasterzufahrt'),[225.2,-439.7]).length);
assert(probe(g.getObjectByName('Östliches Hofhaus · Kieszufahrt auf dem Hang'),[251.94,-454.3]).length);
assert.equal(g.userData.hof152.lines.length,2);
for(const [i,{p,q,r}] of g.userData.hof152.lines.entries()){
 const sign=i===0?-1:1,gravel=g.getObjectByName('Stichweg · bündiger Splittstreifen '+sign);
 for(let j=1;j<p.length;j++)for(const t of [.22,.52,.78]){
  const pos=mix(mix(p[j-1],q[j-1],.43),mix(p[j],q[j],.43),t);
  assert(probe(gravel,pos).length);assert(!probe(road,pos).length,'shoulder double surface');n++;
 }
}
assert.equal(typeof els.get('schiessberg152View').onclick,'function');
console.log('PASS: '+n+' footpath and drive-lane probes, two surfaced forecourts and five official roof planes.');
