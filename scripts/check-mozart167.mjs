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
const {surfaces167,fields167}=g.userData.hof167;
assert.equal(typeof els.get('schiessberg167View').onclick,'function');
assert.deepEqual(scene.getObjectByName('Mozartweg · gemessene Baumstandorte am Waldrand').userData.trees102.map(t=>t.id),[396,408,411,417,435,439,440]);
const [road,track]=['Mozartweg · Fahrbahn und Dreiwegeanschluss','Mozartweg · helle Feldwege'].map(n=>scene.getObjectByName(n));
const ground=surfaces167.map(d=>g.getObjectByName(d.n)),old=g.userData.hof166.surfaces166.map(d=>g.getObjectByName(d.n));
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
const samples=(o,x,z)=>{ray.set(new T.Vector3(x,39,z),down);ray.far=45;return ray.intersectObjects(o,false);};
function inside(x,z,P){let pass=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [a,b]=P[i],[c,d]=P[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)pass=!pass;}return pass;}
let n=0,seams=0;
for(const a of Object.values(fields167.fork).filter(v=>v.rib)){
 const [P,Q]=a.rib;
 for(let j=1;j<=9;j++)for(const d of [-.08,.08]){
  const t=j/10,x=P[0]+(Q[0]-P[0])*t+a.u[0]*d,z=P[1]+(Q[1]-P[1])*t+a.u[1]*d;
  assert.equal(samples([track],x,z).length,1,`junction gap or duplicate ${x} ${z}`);seams++;
 }
}
const [P,Q]=fields167.town,norm=[.972,-.236];
for(let j=1;j<=9;j++){
 const t=j/10,x=P[0]+(Q[0]-P[0])*t,z=P[1]+(Q[1]-P[1])*t,d=.078;
 assert.equal(samples([road,track],x+d*norm[0],z+d*norm[1]).length,1,`track entrance ${x} ${z}`);
 assert.equal(samples([road,track],x-d*norm[0],z-d*norm[1]).length,1,`asphalt entrance ${x} ${z}`);
 seams+=2;
}
const nz=p=>p.slice().sort((a,b)=>a[1]-b[1]);
const [tn,ts]=nz(fields167.town),[wn,ws]=nz(fields167.fork.west.rib),
 [en,es]=nz(fields167.fork.east.rib),[fn,fSouth]=nz(fields167.far);
for(const [A,B,sign] of [[tn,wn,-1],[ts,ws,1],[en,fn,-1],[es,fSouth,1]])
 for(let j=1;j<=9;j++){
  const t=j/10,x=A[0]+(B[0]-A[0])*t,z=A[1]+(B[1]-A[1])*t,d=.095*sign;
  assert.equal(samples(ground,x,z+d).length,1,`verge does not reach track ${x} ${z}`);
  assert.equal(samples([track],x,z-d).length,1,`track ends before verge ${x} ${z}`);
  seams+=2;
 }
for(let x=587.27;x<675;x+=1.02)for(let z=-634.89;z<-567;z+=1.13){
 const model=surfaces167.filter(d=>inside(x,z,d.P)&&!d.cuts?.some(P=>inside(x,z,P)));if(!model.length) continue;
 const hits=samples(ground,x,z);
 assert.equal(model.length,1,`double polygon ${x} ${z}: ${model.map(m=>m.n)}`);
 assert.equal(new Set(hits.map(h=>h.object)).size,1,`surface missing/overlap ${x} ${z}`);
 const conflicts=samples([...old,road,track],x,z);
 assert.equal(conflicts.length,0,`clash ${x} ${z} ${model.map(m=>m.n)} ${conflicts.map(h=>h.object.name)}`);
 n++;
}
assert.ok(n>1900);
console.log(`${n} ground samples, ${seams} road seam samples, 7 nDOM tree positions`);
