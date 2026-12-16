import assert from 'node:assert/strict';
import path from "node:path";
import fs from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const read=name=>fs.readFile(new URL(name,root),'utf8');
const lib=await import(new URL('vendor/three.module.js',root));
const noop=()=>{};
const ctx=new Proxy({}, {get:(x,k)=>x[k]||noop});
const element=()=>({width:200,height:200,style:{},classList:{add:noop,remove:noop,toggle:noop},firstElementChild:{style:{}},addEventListener:noop,getAttribute:()=>null,setAttribute:noop,append:noop,appendChild:noop,getContext:()=>ctx});
const html=await read('index.html');
const els=new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(([,id])=>[id,element()]));
let lastRender;
let frame;
globalThis.fakeThree={...lib,
 WebGLRenderer:class {
  shadowMap={};capabilities={getMaxAnisotropy:()=>1};domElement=element();
  setPixelRatio(){}setSize(){}setAnimationLoop(fn){frame=fn}render(scene,camera){lastRender={scene,camera}}
 },
 TextureLoader:class {load(uri,onLoad){const tex=new lib.Texture();tex.userData.uri=uri;if(onLoad&&(/^(church|stair)/.test(process.argv[3]||'')||process.argv.includes('--photo-on'))&&(/orthophoto|lgl-dop20/.test(uri)))queueMicrotask(()=>onLoad(tex));return tex}}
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
const output=process.argv[2]||'render30';
const bridgeView={
 houses46:{label:'Hintere-Strasse-Haeuser',center:[185,-115],heightNHN:526.1,views:[[0,15,12]]},
 bridgeBach:{label:'Bachstrasse-Bruecke',center:[121.827,41.893],heightNHN:526.29,views:[[9.5,8,11.8],[-1,16,-7]]},
 bridgeHintere:{label:'Hintere-Strasse-Bruecke',center:[172.563,-108.632],heightNHN:526.04,views:[[0,8,-14],[4,16,6]]}
}[process.argv[3]];
await fs.mkdir(output,{recursive:true});
els.get(bridgeView?'terrainQAView':process.argv[3]||'houseGableView').onclick();
if(process.argv.includes('--photo-off'))els.get('photo').onclick?.();
frame(performance.now());
const {scene,camera}=lastRender;
scene.updateMatrixWorld(true);
const cameras=[{name:'Strassenhoehe',position:camera.position.toArray(),quaternion:camera.quaternion.toArray(),fov:camera.fov}];
const west=process.argv[3]==='churchWestView';
const church=process.argv[3]==='churchGroundView';
const stair=process.argv[3]==='stairTopView';
const terrainQA=process.argv[3]==='terrainQAView';
const north=process.argv[3]==='northView';
const portal=process.argv[3]==='churchPortalView';
camera.position.set(...(portal?[26,25,-49]:north?[103,23.5,-100]:terrainQA?[114,34.8,53]:stair?[92.78,24.3,-66.35]:west?[28.0,41.0,-29.0]:church?[112.0,56.5,-47.0]:[84.0,27.5,-17.8]));
camera.lookAt(new lib.Vector3(...(portal?[54,26,-70]:north?[123,12.7,-115.7]:terrainQA?[87,12,24]:stair?[84.35,12.0,-78.87]:west?[46,13.9,-58.1]:church?[69,15,-74]:[64.4,13.8,-8.4])));
cameras.push({name:portal?'Portal-und-Turm':north?'Hintere-Strasse-von-oben':terrainQA?'Bachstrasse-von-oben':stair?'Treppenanschluss-und-Beete':west?'Westplatz-von-oben':church?'Kirchhof-von-oben':'Hofanschluss-von-oben',position:camera.position.toArray(),quaternion:camera.quaternion.toArray(),fov:52});
if(portal){
 camera.position.set(68,86.5,-76.5);
 camera.lookAt(new lib.Vector3(63,14.4,-74.7));
 cameras.push({name:'Kirchhof-Gesamtuebersicht',position:camera.position.toArray(),quaternion:camera.quaternion.toArray(),fov:39});
 camera.position.set(34.5,35.8,-52.7);
 camera.lookAt(new lib.Vector3(52.4,34.2,-72.6));
 cameras.push({name:'Turmkrone-und-Uhren',position:camera.position.toArray(),quaternion:camera.quaternion.toArray(),fov:34});
}
if(stair){
 camera.position.set(44.6,15.9,-43.1);
 camera.lookAt(new lib.Vector3(49.0,16.3,-69.1));
 cameras.push({name:'Westplatz-Schulstrasse',position:camera.position.toArray(),quaternion:camera.quaternion.toArray(),fov:61});
}
if(portal&&process.argv.includes('--court-focus')){
 cameras.splice(0,cameras.length,...cameras.filter(c=>c.name==='Kirchhof-Gesamtuebersicht'));
 camera.position.set(89.5,23.2,-48.9);
 camera.lookAt(new lib.Vector3(66.0,13.7,-61.1));
 cameras.push({name:'Suedwiese-und-Einfassung',position:camera.position.toArray(),quaternion:camera.quaternion.toArray(),fov:61});
}
if(bridgeView){
 const [x,z]=bridgeView.center;
 const base=data.terrain.heights.reduce((n,value)=>Math.min(n,value),Infinity);
 const level=bridgeView.heightNHN-base;
 cameras.length=0;
 for(const [i,[dx,dy,dz]] of bridgeView.views.entries()){
  camera.position.set(x+dx,level+dy,z+dz);
  camera.lookAt(x,level-.18,z);
  cameras.push({name:bridgeView.label+(i?'-Gegenblick':''),position:camera.position.toArray(),quaternion:camera.quaternion.toArray(),fov:i?44:49});
 }
}
const bachStreet=bridgeView?.label==='Bachstrasse-Bruecke'&&process.argv.includes('--bach-street');
if(bachStreet){
 const terrain=scene.getObjectByName('Gelände · nahtlose Kacheln');
 const ground=(x,z)=>new lib.Raycaster(new lib.Vector3(x,120,z),new lib.Vector3(0,-1,0)).intersectObject(terrain,true)[0].point.y;
 for(const [name,x,z,lx,lz] of [
  ['Bachstrasse-Strassenhoehe-West',106,33.2,130.3,46.6],
  ['Bachstrasse-Strassenhoehe-Ost',132,47.8,109.0,35.4],
  ['Bachstrasse-Strassenhoehe-Sued',131.4,86,121.8,41.9]
 ]){
  camera.position.set(x,ground(x,z)+1.85,z);
  camera.lookAt(lx,ground(lx,lz)+1.25,lz);
  cameras.push({name,position:camera.position.toArray(),quaternion:camera.quaternion.toArray(),fov:64});
 }
}
if(bridgeView&&process.argv.includes('--street45')){
 const terrain=scene.getObjectByName('Gelände · nahtlose Kacheln');
 const ground=(x,z)=>new lib.Raycaster(new lib.Vector3(x,120,z),new lib.Vector3(0,-1,0)).intersectObject(terrain,true)[0].point.y;
 const bachView=bridgeView.label==='Bachstrasse-Bruecke';
 const poses=bachView?[
  ['Bachstrasse-von-der-Zufahrt',105.0,33.2,2.1,125.0,42.4,2.6,64],
  ['Bachstrasse-vom-Ostufer',148.5,35.2,10.5,122.4,42.8,2.9,48]
 ]:[['Hintere-Strasse-von-der-Zufahrt',151.7,-108.3,3.8,173.1,-108.8,1.8,61]];
 cameras.length=0;
 for(const [name,x,z,dy,tx,tz,ty,fov] of poses){
  camera.position.set(x,ground(x,z)+dy,z);
  camera.lookAt(tx,ground(tx,tz)+ty,tz);
  cameras.push({name,position:camera.position.toArray(),quaternion:camera.quaternion.toArray(),fov});
 }
}
if(process.argv[3]==='houses46'){
 cameras.length=0;
 const atlas=[
  ['01-Westufer-Giebel',134,-124,36,14],
  ['02-Haus-Suedufer',139,-98,21,-9],
  ['03-Ziegeldach-Ostzufahrt',186,-139,27,10],
  ['04-Haus-mit-Verkleidung',217,-121,21,13],
  ['05-Nordufer-mit-PV',215,-138,31,9],
  ['06-Giebelbau-Sued',215,-72,27,-11],
  ['07-Oestlicher-Anbau',241,-94,22,-8],
  ['08-Dachentwaesserung',246,-123,26,10]
 ];
 if(process.argv.includes('--contact46')){
  for(const [name,x,z,y,dz] of atlas){
   if(process.argv.includes('--contact-fix46')&&!name.startsWith('04')&&!name.startsWith('07'))continue;
   if(name.startsWith('04'))camera.position.set(213,23.5,-100);
   else if(name.startsWith('07'))camera.position.set(257,34,-82);
   else camera.position.set(x-3,y,z+dz);
   camera.lookAt(x,name.startsWith('07')?19:16.5,z);
   cameras.push({name,position:camera.position.toArray(),quaternion:camera.quaternion.toArray(),fov:64});
  }
 }else{
  for(const [name,x,y,z,tx,ty,tz,fov] of [
   ['Hintere-Strasse-von-der-Bruecke',163,13.2,-109,207,14.4,-110,55],
   ['Hintere-Strasse-von-Osten',253,27,-105,200,15,-117,60],
   ['Hintere-Strasse-Westblock',170,23,-91,137,15,-115,60]
  ]){
   camera.position.set(x,y,z);camera.lookAt(tx,ty,tz);
   cameras.push({name,position:camera.position.toArray(),quaternion:camera.quaternion.toArray(),fov});
  }
 }
}
if(process.argv[3]==='houses46'&&process.argv.includes('--street47')){
 cameras.length=0;
 for(const [name,x,y,z,tx,ty,tz,fov] of [
  ['Hintere-Strasse-Fachwerk',220.8,15.2,-112.2,239.8,17.1,-102.3,52],
  ['Hintere-Strasse-Pflaster-und-Vorgaerten',201,14.4,-108.9,225.3,14.8,-106.5,65],
  ['Hintere-Strasse-Vordach-am-Saubach',203,19.1,-116.7,184.8,14.1,-136,50]
 ]){
  camera.position.set(x,y,z);camera.lookAt(tx,ty,tz);cameras.push({name,position:camera.position.toArray(),quaternion:camera.quaternion.toArray(),fov});
 }
}
if(process.argv[3]==='houses46' && process.argv.includes('--street48')){
 cameras.length=0;
 for(const [name,x,y,z,tx,ty,tz,fov] of [
  ['Ostzufahrt-Haeuser-und-Vorplaetze',235,26,-114,258,19.5,-115,51],
  ['Ostzufahrt-Holzfassade',277.4,22.8,-120.8,279.2,21.1,-114.4,56],
  ['Ostzufahrt-von-Osten',307,45,-104,274,20,-119,55]
 ]){
  camera.position.set(x,y,z);camera.lookAt(tx,ty,tz);cameras.push({name,position:camera.position.toArray(),quaternion:camera.quaternion.toArray(),fov});
 }
}
const renderX=process.argv.includes('--street48')?245:bridgeView?.center[0]??63;
const renderZ=bridgeView?.center[1]??(portal?-65:north?-115:terrainQA?18:-23);
const minX=bridgeView?renderX-(process.argv[3]==='houses46'?109:52):portal?-10:north?60:-67;
const maxX=bridgeView?renderX+(process.argv[3]==='houses46'?110:52):portal?147:north?170:193;
const minZ=renderZ-(bridgeView?(process.argv[3]==='houses46'?86:52):portal?69:north?52:125);
const maxZ=renderZ+(bachStreet?115:bridgeView?(process.argv[3]==='houses46'?86:52):portal?57:north?45:125);
const paints=new Map(),tmp=new lib.Vector3(),a=new lib.Vector3(),b=new lib.Vector3(),c=new lib.Vector3();
const im=new lib.Matrix4(),wm=new lib.Matrix4(),ic=new lib.Color(),neutral=new lib.Color(1,1,1);
scene.traverse(o=>{
 if(!o.isMesh||!o.geometry?.attributes.position||Array.isArray(o.material))return;
 for(let p=o;p;p=p.parent)if(!p.visible)return;
 const geo=o.geometry,mat=o.material,p=geo.attributes.position,uv=geo.attributes.uv,col=geo.attributes.color,ix=geo.index;
 if(!paints.has(mat))paints.set(mat,[]);
 const dst=paints.get(mat);
 const n=o.isInstancedMesh?o.count:1,k=ix?ix.count:p.count;
 geo.computeBoundingBox();
 for(let j=0;j<n;j++){
  wm.copy(o.matrixWorld);
  ic.copy(neutral);
  if(o.isInstancedMesh){o.getMatrixAt(j,im);wm.multiply(im);if(o.instanceColor)o.getColorAt(j,ic);}
  tmp.copy(geo.boundingBox.getCenter(new lib.Vector3())).applyMatrix4(wm);
  const rad=geo.boundingBox.getSize(new lib.Vector3()).length()*.5*Math.max(...new lib.Vector3().setFromMatrixScale(wm).toArray());
  if(Math.abs(tmp.x-renderX)>(bridgeView?52:130)+rad||(tmp.z+rad<minZ||tmp.z-rad>maxZ))continue;
  const inverted=wm.determinant()<0;
  for(let i=0;i<k;i+=3){
   const ia=ix?ix.getX(i):i,ib=ix?ix.getX(i+1):i+1,icx=ix?ix.getX(i+2):i+2;
   a.fromBufferAttribute(p,ia).applyMatrix4(wm); b.fromBufferAttribute(p,ib).applyMatrix4(wm); c.fromBufferAttribute(p,icx).applyMatrix4(wm);
   if([a,b,c].every(v=>v.x<minX)||[a,b,c].every(v=>v.x>maxX)||[a,b,c].every(v=>v.z<minZ)||[a,b,c].every(v=>v.z>maxZ))continue;
   for(const [idx,v] of inverted?[[ia,a],[icx,c],[ib,b]]:[[ia,a],[ib,b],[icx,c]]){
    dst.push(v.x,-v.z,v.y,uv?uv.getX(idx):0,uv?uv.getY(idx):0,
     ic.r*(col?col.getX(idx):1),ic.g*(col?col.getY(idx):1),ic.b*(col?col.getZ(idx):1));
   }
  }
 }
});
const materials=[];
for(const [mat,data] of paints){
 if(!data.length)continue;
 const f=new Float32Array(data),name='mesh-'+materials.length+'.bin';
 await fs.writeFile(path.join(output,name),Buffer.from(f.buffer));
 materials.push({name,colour:(mat.color||neutral).toArray(),map:mat.map?.userData?.uri||null,
  normal:mat.normalMap?.userData?.uri||null, strength:mat.normalScale?.x??1,roughness:mat.roughness??.8,metalness:mat.metalness??0});
}
await fs.writeFile(path.join(output,'scene.json'),JSON.stringify({materials,cameras,root:path.resolve('.')}));
console.log(materials.length,'materials,',materials.reduce((sum,m)=>sum+(paints.get([...paints.keys()].find(a=>a.map?.userData?.uri===m.map))?.length||0),0),'exported');
