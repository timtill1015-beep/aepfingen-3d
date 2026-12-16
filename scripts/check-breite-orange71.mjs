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
scene.updateMatrixWorld(true);
const q=scene.getObjectByName('Breite Straße · Garage mit orangebraunem Holztor'),
      apron=scene.getObjectByName('Orange Garage · Pflaster vom Granitstreifen zur Torschwelle'),
      narrow=scene.getObjectByName('Nordhof · schmalere zweite Zufahrt'),
      grass=scene.getObjectByName('Nordhof · gestufter Grünrand bei der Leuchte'),
      curb=scene.getObjectByName('Bergauf · schmale Pflasterrinne Nord');
assert.ok(q&&apron&&narrow&&grass&&curb);
assert.equal(q.userData.sourceId,'DEBW_001000c21ow');
assert.equal(scene.getObjectsByProperty('name','Breite Straße · Garage mit orangebraunem Holztor').length,1);
assert.ok(!scene.getObjectsByProperty('name','DEBW_001000c21ow-Dachfirst').length);
const wall=q.getObjectByName('Garage · weißer Giebel mit Toröffnung und Lukenlaibung');
const ops=q.userData.openings71;
assert.equal(ops.length,2);
for(const {p,normal} of ops){
 const start=new T.Vector3(...p),out=new T.Vector3(...normal);
 const ray=new T.Raycaster(start.clone().addScaledVector(out,1),out.clone().negate(),0,1.31);
 assert.ok(!ray.intersectObject(wall,false).length,'Facade blocks opening');
 assert.ok(ray.intersectObjects(q.children,false).some(x=>x.distance>1.045),'Door/luke not behind opening');
}
assert.equal(q.children.filter(o=>o.name==='Holztor · einzelne orangebraune Bohle').length,31);
assert.equal(q.children.filter(o=>o.name.startsWith('Garage · rotbraune Tonziegel')).length,2);
assert.equal(q.children.filter(o=>o.name==='Garage · sichtbarer Sparrenkopf').length,8);
const D=new T.Vector3(0,-1,0),down=(m,x,z)=>new T.Raycaster(new T.Vector3(x,85,z),D).intersectObject(m,false)[0]?.point?.y;
const {x,z,y,nx,nz}=q.userData.gate71;
for(const t of [.09,.30,.70]){
 const y2=down(apron,x+nx*t,z+nz*t);
 assert.ok(Number.isFinite(y2),'missing paving at threshold');
 assert.ok(Math.abs(y-y2)<.16,'threshold height out of range '+[y,y2]);
}
let checks=0,max=0;
function seam(line,first,second){
 for(let i=1;i<line.length;i++){
  const a=line[i-1],b=line[i];
  const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),nx=-dz/L*.012,nz=dx/L*.012;
  for(let j=1;j<=9;j++){
   const t=j/10,x=a[0]+t*dx,z=a[1]+t*dz;
   let y0=down(first,x-nx,z-nz),y1=down(second,x+nx,z+nz);
   if(!(Number.isFinite(y0)&&Number.isFinite(y1))){
    y0=down(first,x+nx,z+nz);y1=down(second,x-nx,z-nz);
   }
   assert.ok(Number.isFinite(y0)&&Number.isFinite(y1),'gap '+[x,z,first.name,second.name]);
   max=Math.max(max,Math.abs(y0-y1));checks++;
  }
 }
}
seam(apron.userData.edge71,apron,grass);
seam([[54.93,-200.65],[55.49,-205.85],[56.42,-208.46]],apron,narrow);
assert.ok(max<.020,'Seam mismatch '+max);
for(const [x,z] of [[50.03,-198.96],[50.17,-197.55]])assert.ok(
 Number.isFinite(down(grass,x,z))&&!Number.isFinite(down(apron,x,z)), 'plant sticks into driveway');
for(const [width,height] of [[1280,850],[390,844]]){
 Object.assign(globalThis,{innerWidth:width,innerHeight:height});
 els.get('breiteOrangeGarage71View').onclick();frame(performance.now());
 assert.ok(els.get('flight').hidden!==true,'flight inoperative');
 assert.ok(lastRender.camera.position.x>59&&lastRender.camera.position.x<63);
}
console.log(JSON.stringify({genuineOpenings:ops.length,woodPlanks:31,sharedApronProbes:checks,largestHeightDifferenceM:max}));
