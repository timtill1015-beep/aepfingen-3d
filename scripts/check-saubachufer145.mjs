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
const g=scene.getObjectByName('Saubach · Ufergeländer und zweite Zufahrtsbrücke');
assert(g);
const {segments,poles,brPosts,span,A,Q,deck,e,d}=g.userData.ufer145;
assert(span>6.6&&span<6.8);
assert.equal(poles.length,18);
assert.equal(segments.length,17);
assert.equal(brPosts.length,8);
const old=scene.getObjectByName('Saubach Nord · kleine Hofbrücke').getObjectsByProperty('name','Ufer nach der Hofbrücke · wieder einsetzender Betonpfosten').at(-1).position.toArray();
assert.deepEqual(poles[0],old);
for(let i=1;i<segments.length;i++)assert.deepEqual(segments[i-1][1],segments[i][0]);
const sx=(Q[0]-A[0])/span,sz=(Q[1]-A[1])/span;
const openings=poles.filter(([x,,z])=>Math.abs((x-A[0])*(-sz)+(z-A[1])*sx)<1.50);
assert(!openings.length,'Railing in the entry');
const ray=new T.Raycaster(), v=(x,y,z)=>new T.Vector3(x,y,z),down=v(0,-1,0);
const goal=g.getObjectByName(deck),under=g.getObjectByName('Zweite Hofbrücke · Betonkante und Unterseite');
const terrain=scene.getObjectsByProperty('isMesh',true).filter(m=>m.name.startsWith('Geländekachel')||m.name.includes('Saubachbett Nord'));
assert(terrain.length);
let passes=0,minClearance=100;
for(let i=0;i<15;i++)for(let j=0;j<7;j++){
 const t=(i+1)*span/16,w=(j-3)*.43,x=A[0]+t*sx-w*sz,z=A[1]+t*sz+w*sx;
 ray.set(v(x,36,z),down);ray.far=45;
 const hit=ray.intersectObject(goal);
 assert(hit.length,'Missing deck interior');
 if(i>=6&&i<=10&&j>=2&&j<=4){
  const floor=ray.intersectObjects(terrain,false);
  assert(floor.length,'Missing channel ground');minClearance=Math.min(minClearance,hit[0].point.y-floor[0].point.y-.235);
 }
 passes++;
}
const west=g.getObjectByName('Zweite Hofbrücke · Anschluss hinter dem Gehweg');
const east=g.getObjectByName('Zweite Hofbrücke · östlicher Kiesweg');
assert(west&&east,'Both abutment approaches must exist');
for(const [mesh,t] of [[west,-.16],[east,span+.16]])for(let i=-4;i<=4;i++){
 const w=i*.295,x=A[0]+t*sx-w*sz,z=A[1]+t*sz+w*sx;
 ray.set(v(x,36,z),down);ray.far=45;
 assert(ray.intersectObject(mesh,false).length,'Gap beside bridge edge');passes++;
}
const curb=g.getObjectByName('Saubach Nord · schmaler bündiger Granitrand');
for(let i=1;i<e.length;i++)for(let j=1;j<=15;j++){
 const a=lib.MathUtils.lerp(e[i-1][0],d[i-1][0],.47),b=lib.MathUtils.lerp(e[i][0],d[i][0],.47),t=j/16;
 ray.set(v(lib.MathUtils.lerp(a,b,t),36,lib.MathUtils.lerp(e[i-1][1],e[i][1],t)),down);
 assert(ray.intersectObject(curb,false).length,'Missing curb mesh');passes++;
}
assert.equal(typeof els.get('saubachufer145View').onclick,'function');
assert(minClearance>.18,'No free channel space under slab: '+minClearance);
console.log('PASS: '+passes+' deck/curb probes, >'+Math.floor(minClearance*100)+' cm modeled minimum clearance above terrain at central samples; continuous railing with open driveway.');
