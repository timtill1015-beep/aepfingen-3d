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
assert.equal(typeof view.onclick,'function');
for(const [w,h,fov] of [[1280,850,64],[390,844,86]]){
 Object.assign(globalThis,{innerWidth:w,innerHeight:h});
 view.onclick();
 frame(performance.now());
 assert.equal(lastRender.camera.fov,fov);
 assert(Math.abs(lastRender.camera.position.x-72.6)<.01);
 assert(Math.abs(lastRender.camera.position.z-9.18)<.01);
 assert.equal(els.get('flight').hidden,false);
}
els.get('whiteGable27View').onclick();
frame(performance.now());
assert(Math.abs(lastRender.camera.position.x-67.1)<.01);
for(const name of ['Hauptstraße · Wohnhaus mit terrakottafarbenem Sockel','Hauptstraße · Giebel mit seitlichem Stahlbalkon','Hauptstraße · gestufte Betonmauer mit Drahtgitter','Hauptstraße · weißer Giebel am Vorgarten','Hauptstraße · sechs Fenster zur Gartenseite']){
 const object=lastRender.scene.getObjectByName(name);
 assert(object,name);
 object.updateWorldMatrix(true,true);
 const box=new lib.Box3().setFromObject(object);
 assert(!box.isEmpty()&&box.min.toArray().concat(box.max.toArray()).every(Number.isFinite),name);
}
els.get('forecourtView').onclick();
frame(performance.now());
assert(Math.abs(lastRender.camera.position.x-94.4)<.01);
const apron=lastRender.scene.getObjectByName('St. Blasius · Vorplatz mit Bogenpflaster');
const setts=apron.getObjectByName('Einzelne Bogenpflastersteine');
assert(setts.isInstancedMesh&&setts.count>1000&&setts.count<5000);
for(let n=1;n<=3;n++){
 const tree=lastRender.scene.getObjectByName('Kirchhofvorplatz · Baum '+n);
 assert(tree&&tree.children.length>8);
}
console.log('Kirchhofvorplatz:',setts.count,'Pflastersteine und 3 Nahbäume.');
els.get('barnView').onclick();
frame(performance.now());
assert(Math.abs(lastRender.camera.position.x-78.7)<.01);
const barn29=lastRender.scene.getObjectByName('Hauptstraße · Scheune mit Solardach');
assert(barn29&&barn29.getObjectByName('84 einzelne Solarmodule').count===84);
assert(barn29.getObjectByName('Breites Scheunentor mit Querbändern').children.some(m=>m.isInstancedMesh&&m.count===28));
assert(barn29.getObjectByName('Kleines zweiflügeliges Scheunentor').children.some(m=>m.isInstancedMesh&&m.count===20));
barn29.updateWorldMatrix(true,true);
const barnBox29=new lib.Box3().setFromObject(barn29);
assert(barnBox29.min.x>45&&barnBox29.max.x<74&&barnBox29.max.y<25);
els.get('yardView').onclick();
frame(performance.now());
assert(Math.abs(lastRender.camera.position.x-81.8)<.01);
const yard30=lastRender.scene.getObjectByName('Hauptstraße · Hofzufahrt zwischen Wohnhaus und Scheune');
for(const name of ['Hof · graues Verbundpflaster','Hof · Asphaltanschluss an die Hauptstraße','Scheunengiebel · gebogene Grünzunge','Hof · gusseiserner Einlauf']){
 const mesh=yard30.getObjectByName(name);
 assert(mesh,name);const bounds=new lib.Box3().setFromObject(mesh);assert(!bounds.isEmpty()&&bounds.min.x>53&&bounds.max.x<82,name);
}
els.get('houseGableView').onclick();
frame(performance.now());
assert(Math.abs(lastRender.camera.position.x-75.1)<.01);
for(const label of ['Hofhaus · Giebel mit sechs Öffnungen','Hofhaus · Vorbau mit tiefem Fenster','Hofhaus · Seiteneingang mit Stufen']){
 const mesh=lastRender.scene.getObjectByName(label);assert(mesh,label);
 const bounds=new lib.Box3().setFromObject(mesh);assert(!bounds.isEmpty()&&bounds.min.x>58&&bounds.max.x<70,label);
}
const p31=yard30.getObjectByName('Hof · graues Verbundpflaster');
const a31=yard30.getObjectByName('Hof · Asphaltanschluss an die Hauptstraße');
const g31=yard30.getObjectByName('Scheunengiebel · gebogene Grünzunge');
function keys31(mesh){
 const p=mesh.geometry.attributes.position,k=new Set();
 for(let i=0;i<p.count;i++)k.add([p.getX(i),p.getY(i),p.getZ(i)].map(x=>x.toFixed(3)).join(','));
 return k;
}
const pKeys31=keys31(p31);
assert(yard30.getObjectByName('Hof · geschlossene Pflasterflanke').geometry.attributes.position.count>300);
for(const m of [a31,g31]){
 assert([...keys31(m)].filter(k=>pKeys31.has(k)).length>=4,m.name+' teilt zu wenig Kantenpunkte');
}
els.get('churchGroundView').onclick();
frame(performance.now());
assert(Math.abs(lastRender.camera.position.x-95.4)<.01);
const churchGround32=lastRender.scene.getObjectByName('St. Blasius · zusammenhängende Bodenflächen');
assert(churchGround32?.children.length>=8);
for(const mesh of churchGround32.children.filter(o=>o.isMesh)){
 assert(mesh.geometry.attributes.position.count>12,mesh.name);
 assert(mesh.geometry.attributes.position.array.every(Number.isFinite),mesh.name);
}
const plinth32=lastRender.scene.getObjectByName('Kirchhof · geschlossene Fassung am Vorplatz');
assert(plinth32?.geometry.attributes.position.count>500);
for(const name of ['Kirchhof · Steinrinne Hauptstraße','Kirchhof · äußerer Gehweg']){
 const bands=churchGround32.getObjectByName(name);
 assert(bands.geometry.attributes.position.count>300,name);
}
els.get('churchWestView').onclick();
frame(performance.now());
assert(Math.abs(lastRender.camera.position.x-43.77)<.01);
const west33=lastRender.scene.getObjectByName('St. Blasius · Westplatz');
assert(west33?.getObjectByName('Westplatz · Einlauf am Materialwechsel'));
const stones33=west33.getObjectByName('Westplatz · einzeln gesetzte Pflastersteine');
assert(stones33.count>3000&&stones33.count<10000);
const left33=keys31(lastRender.scene.getObjectByName('Westplatz · helles Betonpflaster'));
const right33=keys31(lastRender.scene.getObjectByName('Westplatz · asphaltierter Kirchzugang'));
assert([...right33].filter(k=>left33.has(k)).length>=12,'Der Materialwechsel muss gemeinsame Kantenpunkte haben');
console.log('Westplatz:',stones33.count,'Pflastersteine; asphaltierte und gepflasterte Fläche teilen Höhen und Kanten.');
els.get('stairTopView').onclick();
frame(performance.now());
const g34=lastRender.scene.getObjectByName('St. Blasius · zusammenhängende Bodenflächen');
const up34=g34.getObjectByName('Kirchhof · durchgehendes oberes Podest');
const link34=g34.getObjectByName('Kirchhof · Weg vom oberen Podest zur Kirche');
const low34=g34.getObjectByName('Kirchhof · ebener Anschluss am Treppenfuß');
const walk34=g34.getObjectByName('Kirchhof · Weg zwischen Kirche und oberem Podest');
lastRender.scene.updateMatrixWorld(true);
const ray34=new lib.Raycaster(new lib.Vector3(0,100,0),new lib.Vector3(0,-1,0));
const trace34=(x,z,meshes)=>{ray34.ray.origin.set(x,100,z);return ray34.intersectObjects(meshes,false)[0]?.point.y;};
const len34=Math.hypot(5.29,2.06),dx34=-5.29/len34,dz34=-2.06/len34;
const samples34=[-.42,-.19,.03,.19,.30].map(t=>trace34(81.08+t*dx34,-74.55+t*dz34,[up34]));
assert(samples34.every(Number.isFinite)&&Math.max(...samples34)-Math.min(...samples34)<.005);
for(const [x,z] of [[81.02,-74.21],[81.07,-73.50],[80.64,-72.55],[80.04,-71.75],[79.23,-70.61],[78.17,-69.85],[77.36,-69.21]]){
 assert(Number.isFinite(trace34(x,z,[link34,walk34])),`Fehlender Anschluss bei ${x},${z}`);
}
for(const t of [-1.70,-1.15,-.65,-.18,.15]){
 assert(Number.isFinite(trace34(86.37+t*dx34,-72.49+t*dz34,[low34])),'Fehlender Anschluss am Treppenfuß');
}
for(let n=1;n<=3;n++){
 const tree=lastRender.scene.getObjectByName('Kirchhofvorplatz · Baum '+n);
 const bed=lastRender.scene.getObjectByName(n===1?'Kirchhof · Erdbeet für den Solitärbaum':'Grüninsel am Kirchhofvorplatz');
 const y=trace34(tree.position.x,tree.position.z,[bed]);
 assert(Number.isFinite(y)&&Math.abs(tree.position.y-y)<.10,'Baumstamm muss im Beet stehen');
}
els.get('terrainQAView').onclick();
frame(performance.now());
assert(Math.abs(lastRender.camera.position.x-108.8)<.01);
const tiles35=lastRender.scene.getObjectByName('Gelände · nahtlose Kacheln');
assert(tiles35.children.length>56&&tiles35.children.some(x=>x.userData.grid==='DGM1'));
const photo35=els.get('photo');
assert.equal(photo35.getAttribute('aria-pressed'),'true');
assert(tiles35.children.every(o=>o.material.map?.userData.uri===data.orthophoto));
photo35.onclick();
assert(tiles35.children.every(o=>o.material.vertexColors&&!o.material.map));
assert.equal(photo35.getAttribute('aria-pressed'),'false');
photo35.onclick();
assert(tiles35.children.every(o=>o.material.map?.userData.uri===data.orthophoto));

const shared35=new Map();let fixed35=0,cross35=0,maxY35=0,maxN35=0;
for(const mesh of tiles35.children){
 const geo=mesh.geometry,p=geo.attributes.position,n=geo.attributes.normal,uv=geo.attributes.uv;
 const ids=new Set(geo.index.array);
 for(const i of ids){
  const key=p.getX(i)+','+p.getZ(i),v=[p.getY(i),n.getX(i),n.getY(i),n.getZ(i),uv.getX(i),uv.getY(i)];
  const old=shared35.get(key);
  if(old){fixed35++;if(old[6]!==mesh.userData.grid)cross35++;
   maxY35=Math.max(maxY35,Math.abs(v[0]-old[0]));
   maxN35=Math.max(maxN35,...v.slice(1,4).map((a,j)=>Math.abs(a-old[j+1])));
   assert(Math.abs(v[4]-old[4])<1e-6&&Math.abs(v[5]-old[5])<1e-6,'Orthofoto-Naht');
  }else shared35.set(key,[...v,mesh.userData.grid]);
 }
}
assert(fixed35>4000&&cross35>95&&maxY35<.00005&&maxN35<.000001);
const roads35=lastRender.scene.getObjectByName('Straßen · an Geländedreiecke angepasst');
const pos35=roads35.geometry.attributes.position;
assert(pos35.count>180000&&pos35.count%3===0);
const ray35=new lib.Raycaster(new lib.Vector3(0,200,0),new lib.Vector3(0,-1,0));
let maxRoad35=0,probes35=0,near35=0;
for(let i=0;i<pos35.count-2;i+=3*71){
 const x=(pos35.getX(i)+pos35.getX(i+1)+pos35.getX(i+2))/3,y=(pos35.getY(i)+pos35.getY(i+1)+pos35.getY(i+2))/3,z=(pos35.getZ(i)+pos35.getZ(i+1)+pos35.getZ(i+2))/3;
 const nearby=tiles35.children.filter(m=>{const b=m.geometry.boundingBox;return x>=b.min.x&&x<=b.max.x&&z>=b.min.z&&z<=b.max.z;});
 ray35.ray.origin.set(x,200,z);
 const hit=ray35.intersectObjects(nearby,false)[0];assert(hit,`Straße ohne Gelände: ${x},${z}`);
 maxRoad35=Math.max(maxRoad35,Math.abs(y-hit.point.y-.035));probes35++;
 if(hit.object.userData.grid==='DGM1')near35++;
}
assert(probes35>850&&near35>20&&maxRoad35<.002,`Straßenfehler ${maxRoad35}m (${probes35} Tests, ${near35} DGM1)`);
const footings35=lastRender.scene.children.filter(m=>m.userData.foundation);
assert(footings35.length===data.buildings.length);
for(const mesh of footings35){
 const f=mesh.userData.foundation;
 mesh.geometry.computeBoundingBox();const b=mesh.geometry.boundingBox;
 assert(Math.abs(b.min.y-f.base)<.00001&&Math.abs(b.max.y-f.roof)<.00001&&Math.abs(f.ground-f.base-.15)<1e-8);
}
console.log(JSON.stringify({tiles:tiles35.children.length,shared:fixed35,crossGrid:cross35,maxHeightMm:maxY35*1000,maxNormal:maxN35,roadTriangles:pos35.count/3,roadProbes:probes35,fineProbes:near35,roadMaxErrorMm:maxRoad35*1000,footings:footings35.length}));
const bachLane36=lastRender.scene.getObjectByName('Bachstraße · Asphalt bis zur Hauptstraße');
const bachFence36=lastRender.scene.getObjectByName('Bachstraße · hofseitiger Metallzaun');
const bach36=lastRender.scene.getObjectByName('Bachstraße · Backsteingiebel und Hoftore');
assert(!lastRender.scene.getObjectByName('Vorgarten · drei Lamellenfelder'),'Alter Sperrzaun ist nicht entfernt');
assert(bach36&&bachFence36&&bachLane36);
bachFence36.updateWorldMatrix(true,true);
const fenceBox36=new lib.Box3().setFromObject(bachFence36);
assert(fenceBox36.max.z<20.25);
for(const [x,z] of [[74,22.0],[77,23.0],[81,24.5],[86,26.0],[91,28.0],[98,30.1],[107,33.5]]){
 const y=trace34(x,z,[bachLane36]);assert(Number.isFinite(y),`Lücke in der Bachstraße bei ${x},${z}`);
}
const bricks36=bach36.getObjectByName('Bachstraße · einzelne Ziegel am Giebel').count
 +bach36.getObjectByName('Bachstraße · einzelne Ziegel an der Torwand').count;
assert(bricks36>6000&&bricks36<25000);
console.log('Bachstraße:',bricks36,'einzelne Fassadenziegel, sieben geprüfte Punkte der Asphaltfläche.');
console.log('PASS: echte Three.js-Geometrie aufgebaut; Street-View-Sprungpunkt, Desktop-/Portrait-Sichtwinkel und Flugmodus geprüft. Kein GPU-Rendering.');

const {checkRoutes}=await import('./check-routes.mjs');
checkRoutes(lib,lastRender.scene);
const checks38=[
 ['Bachstraße · weißes Haus · Straßenseite',84,94,29,32],
 ['Bachstraße · Zinkfallrohr',96,98,35,38],
 ['Bachstraße · heller Saum an der Grünzunge',74,86,26,30],
 ['Hof · schmale Wiesenkante',62,77,-18,-16],
];
for(const [name,x0,x1,z0,z1] of checks38){
 const obj=lastRender.scene.getObjectByName(name);assert(obj,name);
 obj.updateWorldMatrix(true,true);const b=new lib.Box3().setFromObject(obj);
 assert(!b.isEmpty()&&b.min.x>=x0&&b.max.x<=x1&&b.min.z>=z0&&b.max.z<=z1,name+' außerhalb des erwarteten Bereichs');
}
assert.equal(lastRender.scene.getObjectByName('Scheune · 26 Rinnenhalter').count,26);
console.log('0.38: Fassaden- und Raumgrenzen, Rinnenhalter und Materialkanten geprüft.');
els.get('northView').onclick();
frame(performance.now());
const ne39=lastRender.scene.getObjectByName('Hintere Straße · ebene Einmündung');
const nr39=lastRender.scene.getObjectByName('Hauptstraße Nord · Fahrbahn');
assert(ne39&&nr39);
let count39=0;
for(let j=1;j<30;j++){
 const t=j/30,x=110.2+2.5*t,z=-111.1-7.4*t;
 for(const d of [-.03,0,.03]){
  const h=trace34(x+d,z,[ne39,nr39]);assert(Number.isFinite(h),`Hole: ${x+d},${z}`);
  const marks=lastRender.scene.getObjectsByProperty('isMesh',true).filter(m=>m.name.startsWith('Hintere Straße · Gehweg '));
  assert(!Number.isFinite(trace34(x+d,z,marks)),`Raised sidewalk across mouth: ${x+d},${z}`);
  count39++;
 }
 const a=trace34(x,z,[ne39]),b=trace34(x,z,[nr39]);
 if(Number.isFinite(a)&&Number.isFinite(b))assert(Math.abs(a-b)<.00001);
}
console.log('Hintere Straße: '+count39+' mouth probes passed.');
const nf=lastRender.scene.getObjectByName('Hintere Straße · geländefolgender Lattenzaun');
const slats=nf.getObjectByName('Hintere Straße · 50 Holzlatten');
const plinth=nf.getObjectByName('Hintere Straße · dunkler Zaunsockel');
assert.equal(slats.count,50);
assert(plinth.geometry.attributes.position.count>=200);
const mm=new lib.Matrix4(),q=new lib.Vector3();
for(let i=0;i<slats.count;i++){
 slats.getMatrixAt(i,mm);q.setFromMatrixPosition(mm);
 const p=plinth.geometry.attributes.position;
 const j=Math.round((q.x-.4)/12.4*(p.count/4-1))*4;
 assert(Math.abs(q.y-.44-p.getY(j+1))<.055,'vertical slat must meet plinth');
}
console.log('PASS 50 slats graded to plinth');
const dorm39=lastRender.scene.getObjectByName('Südliche Dachgaube');
assert(dorm39&&dorm39.children.filter(o=>o.geometry?.type==='ExtrudeGeometry').length===2);
const gaubeStart=new lib.Vector3(0,.18,.09);dorm39.localToWorld(gaubeStart);
const surroundingRoof=trace34(gaubeStart.x,gaubeStart.z,lastRender.scene.children.filter(m=>m.isMesh&&m.userData.owners));
assert(Number.isFinite(surroundingRoof)&&gaubeStart.y>surroundingRoof+.07,'Dachgaubenfenster steckt in der LoD2-Dachfläche');
const tower40=lastRender.scene.getObjectByName('St. Blasius · eindeutiger Turmkörper');
assert(tower40);
const box40=new lib.Box3().setFromObject(tower40);
assert(Math.abs(box40.max.y-36.35)<.00001);
let duplicate40=0;
for(const mesh of lastRender.scene.children.filter(m=>m.isMesh&&m.userData.owners)){
 const p=mesh.geometry.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),y=p.getY(i);
  if(x>=49.6&&x<=54.8&&z>=-75.5&&z<=-67.45&&y>31)duplicate40++;
 }
}
assert.equal(duplicate40,0,'old LoD2 tower triangles still present');
const porch40=lastRender.scene.getObjectByName('St. Blasius · Eingangs-Vorbau');
assert(porch40?.getObjectByName('Vorbau · Schwelle am Doppeltor'));
const front40=porch40.getObjectByName('Vorbau · Wand 3');
const wall40=front40.getObjectByName('Vorbau · Putz mit echten Öffnungen');
porch40.updateWorldMatrix(true,true);
const pr40=new lib.Raycaster();
const from40=(x,y,target)=>{
 const p=front40.localToWorld(new lib.Vector3(x,y,1)),
  d=front40.localToWorld(new lib.Vector3(x,y,0)).sub(p).normalize();
 pr40.set(p,d);return pr40.intersectObjects(target,false);
};
assert.equal(from40(1.05,1,[wall40]).length,0,'door is a true opening');
assert.equal(from40(2.70,1.35,[wall40]).length,0,'windows are true openings');
assert(from40(2.3,1,[wall40])[0]?.distance<1.01,'adjacent plaster remains');
const fill40=from40(.72,1.3,front40.children)[0];
assert(fill40?.distance>1.10&&fill40?.distance<1.25,'door must be visibly recessed');
console.log('PASS: porch slots and doorway are cut through plaster, door inset is 14–19 cm.');
const nave40=new lib.Raycaster(new lib.Vector3(53,19.3,-61),new lib.Vector3(0,0,-1));
const infill40=nave40.intersectObjects(lastRender.scene.children.filter(m=>m.isMesh&&m.userData.owners),false)[0];
assert(infill40&&infill40.point.z>=-68&&infill40.point.z<=-67.45,'no gap between nave wall and porch');
els.get('churchPortalView').onclick();
frame(performance.now());
assert(Math.abs(lastRender.camera.position.x-45.4)<.01&&els.get('flight').hidden===false);
const {checkWestplatz}=await import('./check-westplatz.mjs');
checkWestplatz(lib,lastRender.scene);
const northLane41=lastRender.scene.getObjectByName('Hauptstraße · Fahrbahn am Kirchhof');
const northWalk41=lastRender.scene.getObjectByName('Kirchhof · äußerer Gehweg');
const northDrain41=lastRender.scene.getObjectByName('Kirchhof · Steinrinne Hauptstraße');
const northDrive41=lastRender.scene.getObjectByName('Kirchhof · nördliche Zufahrt');
const northSeam41=lastRender.scene.getObjectByName('Kirchhof · bündige Fuge zur nördlichen Zufahrt');
const northMeshes41=[northLane41,northWalk41,northDrain41,northDrive41,northSeam41];
assert(northMeshes41.every(Boolean));
let rampSamples41=0;
for(const z of [-92,-93,-94,-95,-96]){
 let prev=null;
 for(let i=0;i<78;i++){
  const x=89.1+i*.083;
  const y=trace34(x,z,northMeshes41);
  assert(Number.isFinite(y),`Zufahrtslücke bei ${x.toFixed(2)},${z}`);
  if(prev!==null)assert(Math.abs(y-prev)<.11,`Sprung in der Zufahrt bei ${x.toFixed(2)},${z}`);
  prev=y;rampSamples41++;
 }
}
console.log('Kirchhofzufahrt:',rampSamples41,'Querschnittspunkte geprüft.');
const crown41=lastRender.scene.getObjectByName('St. Blasius · Turmkrone');
assert(crown41);
const roof41=crown41.children.filter(x=>x.name==='Kreuzdach · Dachfelder');
assert.equal(roof41.length,4);
const box41=new lib.Box3().setFromObject(crown41);
assert(box41.max.y>40&&box41.max.y<41);
assert.equal(roof41.reduce((a,b)=>a+b.geometry.attributes.position.count,0),24);
const portalAsphalt41=lastRender.scene.getObjectByName('Westplatz · asphaltierter Kirchzugang');
const portalGrass41=lastRender.scene.getObjectByName('Westplatz · Randstreifen der Kirchenwiese');
const portalSill41=lastRender.scene.getObjectByName('Vorbau · Schwelle am Doppeltor');
assert(portalAsphalt41&&portalGrass41&&portalSill41);
lastRender.scene.updateMatrixWorld(true);
const portalPath41=[[50.3,-59.6],[52.1,-60.65],[53.65,-61.1],[54.62,-61.85],[54.77,-62.91],[54.80,-63.98]];
let portalPins41=0;
for(const d of [-.50,0,.50]){
 let prev=null;
 for(let i=1;i<portalPath41.length;i++){
  const [a,b]=portalPath41[i-1],[u,v]=portalPath41[i],n=Math.ceil(Math.hypot(u-a,v-b)/.14);
  for(let k=0;k<=n;k++){
   const x=a+(u-a)*k/n+d,z=b+(v-b)*k/n,asphalt=trace34(x,z,[portalAsphalt41]),
    turf=trace34(x,z,[portalGrass41]),sill=trace34(x,z,[portalSill41]);
   const y=Number.isFinite(sill)?Math.max(sill,asphalt):asphalt;
   assert(Number.isFinite(asphalt),'approach has an asphalt gap');
   assert(!Number.isFinite(turf)||turf<y-.002,'grass overlaps the paved door approach');
   assert(prev===null||Math.abs(y-prev)<.04,'threshold approach jumps');
   prev=y;portalPins41++;
  }
 }
}
const thresholdPoint41=portalSill41.getWorldPosition(new lib.Vector3());
const pavementHeight41=trace34(thresholdPoint41.x,thresholdPoint41.z,[portalAsphalt41]);
const thresholdHeight41=trace34(thresholdPoint41.x,thresholdPoint41.z,[portalSill41]);
assert(Math.abs(thresholdHeight41-pavementHeight41)<.015,'threshold is not attached to paving');
console.log('PASS portal: '+portalPins41+' approach probes, threshold mismatch '+((thresholdHeight41-pavementHeight41)*1000).toFixed(1)+' mm.');
const clock41=lastRender.scene.getObjectByName('St. Blasius · quadratisches Zifferblatt Süd');
assert(clock41&&Math.abs(clock41.position.y-36.69)<.00001);
const s41=lastRender.scene.getObjectByName('Turmwand · Süd – paarige Schallöffnungen');
s41.updateWorldMatrix(true,true);
const t41=s41.getObjectByName('Turmputz mit Öffnungen');
for(const [x,y,seen] of [[-.40,34.10,false],[.4,34.10,false],[0,34.10,true],[1.56,33.80,true],[.10,27.28,false]]){
 const q=s41.localToWorld(new lib.Vector3(x,y,1)),v=s41.localToWorld(new lib.Vector3(x,y,0)).sub(q).normalize();
 assert.equal(new lib.Raycaster(q,v).intersectObject(t41,false).length>0,seen,`tower opening at ${x} ${y}`);
}
console.log('PASS: clock height, two paired bell apertures with stone pier and visible slit.');
const {checkCourt42}=await import('./check-court.mjs');
const completeCourt42=checkCourt42(lib,lastRender.scene,data);
assert(completeCourt42.samples.length>7500);
const parcels42=lastRender.scene.getObjectByName('Kirchhof · parzellierte Bodenflächen');
assert.equal(parcels42.children.length,5,'court finish should be separated by material');
assert.equal(completeCourt42.samples.find(s=>s.x===64.25&&s.z===-52.75)?.surface,'St. Blasius · begrünte obere Terrasse');
try{
 parcels42.visible=false;
 assert.throws(()=>checkCourt42(lib,lastRender.scene,data,{report:false}),/nur Standardgelände/);
}finally{parcels42.visible=true;}
console.log('PASS: checker fails again when the modeled ground finish is removed.');
els.get('photo').onclick();
try{
 const noPhoto42=checkCourt42(lib,lastRender.scene,data,{report:false});
 assert.equal(noPhoto42.samples.length,completeCourt42.samples.length);
 assert.deepEqual(noPhoto42.counts,completeCourt42.counts,'no orthophoto dependency in explicit courtyard surfaces');
}finally{els.get('photo').onclick();}
console.log('PASS: identical courtyard finish coverage with orthophoto on and off.');
const cap42=lastRender.scene.getObjectByName('Kirchhof · schmale Beeteinfassung am Lampenweg');
assert(cap42&&cap42.material.color.getHex()===0x9f9e96);
lastRender.scene.updateMatrixWorld(true);
const ray42=new lib.Raycaster(new lib.Vector3(0,100,0),new lib.Vector3(0,-1,0));
const ground42=lastRender.scene.getObjectByName('Gelände · nahtlose Kacheln');
function has42(x,z,objs,recursive=false){ray42.ray.origin.set(x,100,z);return ray42.intersectObjects(objs,recursive).length>0;}
for(const [x,z] of [[80.30,-62.50],[78.86,-64.28]]){ assert(!has42(x,z,[cap42]));assert(has42(x,z,[ground42],true)); }
const garden42=[[57.5,-60.7],[61.4,-62.6],[68.5,-64.7],[75.4,-66.3],[79.5,-65.1],[81.2,-61.1]];
let hits=0;
for(let i=1;i<garden42.length;i++){
 const [x0,z0]=garden42[i-1],[x1,z1]=garden42[i], dx=x1-x0,dz=z1-z0,d=Math.hypot(dx,dz),nx=-dz/d,nz=dx/d;
 for(const f of [.15,.3,.5,.7,.85]){
  for(const [w,ok] of [[-.03,false],[.03,true],[.09,true],[.15,true],[.21,false]]){
   assert.equal(has42(x0+dx*f+nx*w,z0+dz*f+nz*w,[cap42]),ok,`segment ${i} f ${f} width ${w}`);
   hits++;
  }
 }
}
console.log('Kerb 42:',hits,'width samples; both historical ray points hit terrain, not kerb.');
const {checkBridgeSeams43}=await import('./check-bridge-seams.mjs');
const approach44=lastRender.scene.getObjectByName('Brückenzufahrten · durchgehend');
assert(approach44.visible&&approach44.children.length===5,'four approaches and one reused asphalt transition');
const {checkBridgeCorridor44}=await import('./check-bridge-corridor.mjs');
for(let q=0;q<2;q++){
 checkBridgeSeams43(lib,lastRender.scene,data,{approaches:approach44.children,report:q===0});
 checkBridgeCorridor44(lib,lastRender.scene,data);
 checkBridgeCorridor44(lib,lastRender.scene,data,{name:'Hintere Straße'});
 els.get('photo').onclick();
}
for(const id of ['bachBridgeView','northBridgeView']){
 els.get(id).onclick();frame(performance.now());
 assert.equal(els.get('flight').hidden,false);
 assert(lastRender.camera.position.toArray().every(Number.isFinite));
}

const {checkCrossingAssets45}=await import('./check-crossing-assets.mjs');
checkCrossingAssets45(lib,lastRender.scene,[
 {name:'Bachstraße · weißes Haus mit Rollläden',bounds:[112,32,124,39],minHeight:4,minMeshes:6,contains:['Einzelne Lamellen der Rollläden']},
 {name:'Bachstraße · Giebelhaus mit Holzloggia',bounds:[115,47,134,61],minHeight:3,minMeshes:5},
 {name:'Bachstraße · Vorfläche, Sichtschutz und Hecke',bounds:[113,32,134,51.2],minHeight:1,minMeshes:3},
 {name:'Hintere Straße · westliche Brückenzufahrt',bounds:[149,-124,170,-103],minHeight:3,minMeshes:5},
 {name:'Saubach · bewachsene Ufer an den Ortsbrücken',bounds:[99,-137,177,65],minMeshes:4,contains:['Ufergräser','Niedrige Uferbüsche']}
]);
const houses46=[
 ['Hintere Straße · langes Giebelhaus am Westufer',[115,-137,153,-112]],
 ['Hintere Straße · Haus am westlichen Südufer',[130,-105,147,-92]],
 ['Hintere Straße · Ziegeldach an der Ostzufahrt',[175,-149,196,-130]],
 ['Hintere Straße · Haus mit grauer Fassadenverkleidung',[209,-130,225,-112]],
 ['Hintere Straße · Nebengebäude am Nordufer',[205,-145,226,-131]],
 ['Hintere Straße · Giebelbau DEBW_001000c21pp',[207,-81,223,-62]],
 ['Hintere Straße · Dach und Sockel am östlichen Anbau (sp)',[234,-98,248,-89]],
 ['Hintere Straße · Gebäude c21sz · Dach und Entwässerung',[239,-130,252,-117]]
];
checkCrossingAssets45(lib,lastRender.scene,houses46.map(([name,bounds])=>({name,bounds,minMeshes:1,minFaces:name.includes('(sp)')?14:20,minHeight:.7})));
els.get('eastHouses46View').onclick();
frame(performance.now());
assert(Math.abs(lastRender.camera.position.x-240.3)<.01&&Math.abs(lastRender.camera.position.z+108.4)<.01);

checkCrossingAssets45(lib,lastRender.scene,[
 {name:'Hintere Straße · weiß-rotes Fachwerkgiebelhaus',bounds:[235,-104,245,-95],minMeshes:6,minHeight:7},
 {name:'Hintere Straße · Weißer Giebel mit Eingangsüberdachung',bounds:[174,-149,200,-128],minMeshes:5,minHeight:4},
 {name:'Hintere Straße · langer Westgiebel mit Kalkputz',bounds:[115,-127,145,-113],minMeshes:2,minHeight:5},
 {name:'Hintere Straße · nördlicher Pflaster-Wasserlauf',bounds:[194,-114,223,-111],minMeshes:2,minFaces:100},
 {name:'Hintere Straße · östlicher Graskeil und Stützmauer',bounds:[194,-108,226,-97],minMeshes:3,minFaces:100},
 {name:'Hintere Straße · Vorgarten mit Säulenkonifere',bounds:[225,-103,235,-96],minMeshes:3,minHeight:4}
]);

const {checkEast48}=await import('./check-east48.mjs');
for(let i=0;i<2;i++){
 checkEast48(lib,lastRender.scene,data);
 els.get('photo').onclick();
}
