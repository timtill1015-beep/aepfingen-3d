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
const g=scene.getObjectByName('Hauptstraße Nord · Gehweg und Laterne am Rankengiebel');assert(g);
const {south,north,innerSouth,innerNorth,northFeet,w,wi,patches,cover}=g.userData.verge140;
const G=patches.map(name=>g.getObjectByName(name));
const old=scene.getObjectByName('Rankengiebel · gepflasterter Vorplatz');
const town=scene.getObjectByName('Einmündung Breite Straße · texturierte Fahrbahn');
const long=scene.getObjectByName('Hauptstraße · Asphalt bis zu den Wohnhäusern');
assert(old&&town&&long&&G.every(Boolean));
const ray=new T.Raycaster();
const cast=(x,z,meshes)=>{ray.set(new T.Vector3(x,39,z),new T.Vector3(0,-1,0));return ray.intersectObjects(meshes,false);};
let probes=0;
function seam(line,mesh1,mesh2,epsilon=.042){
 for(let i=1;i<line.length;i++){
  const [a,b]=[line[i-1],line[i]],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),nx=-dz/L*epsilon,nz=dx/L*epsilon;
  if(L<.2)continue;
  for(let j=2;j<10;j++){
   const k=j/11,x=T.MathUtils.lerp(a[0],b[0],k),z=T.MathUtils.lerp(a[1],b[1],k);
   const p=cast(x-nx,z-nz,[...mesh1,mesh2]),q=cast(x+nx,z+nz,[...mesh1,mesh2]);
   assert(p.length&&q.length,'uncovered seam at '+[x,z]);
   assert(p[0].object!==q[0].object,'overlapping paving at '+[x,z]);
   assert(Math.abs(p[0].point.y-q[0].point.y)<.045,'step at seam '+[x,z]);
   probes+=2;
  }
 }
}
const road=[town,long];
seam(south,road,G[0]);seam(north,road,G[2]);seam(w,road,G[4]);
seam(innerSouth,[G[0]],G[1]);seam(innerNorth,[G[2]],G[3]);seam(wi,[G[4]],G[5]);
seam([south.at(-1),innerSouth.at(-1)],[old],G[0]);
seam([innerSouth.at(-1),[106.15,-312.32]],[old],G[1]);
seam([north[0],innerNorth[0]],[old],G[2]);
seam([innerNorth[0],northFeet[0]],[old],G[3]);
const plate=g.getObjectByName(cover);
assert(cast(103.57,-310.25,[plate]).length&&!cast(103.57,-310.25,road).length,'no actual cut-out in road for manhole');
const lamp=g.getObjectByName('Hauptstraße Nord · Glockenleuchte am Gartenzaun').position;
assert(cast(lamp.x,lamp.z,[G[3]]).length&&!cast(lamp.x,lamp.z,road).length,'lamp must stand on path, not asphalt');
assert.equal(g.getObjectByName('Gartenzaun · einzelne dunkle Holzlatten').count,80);
const mat=long.material,shader={vertexShader:'#include <common>\n#include <begin_vertex>',fragmentShader:'#include <common>\n#include <map_fragment>'};
mat.onBeforeCompile(shader);assert.match(shader.fragmentShader,/patch140/);
const yard=g.getObjectByName('Nachbarhaus · befestigter Zwischenraum bis zum Gartenbeet');
const bushes=g.getObjectByName('Gartenzaun · gestaffelte Hecke aus Blattgruppen');
assert(yard&&bushes.count===660);
for(const [x,z] of [[94.9,-334.2],[92.4,-337.3],[92.0,-338.51]])assert(cast(x,z,[yard]).length&&!cast(x,z,[...road,G[3]]).length,'forecourt overlap or missing bed access');
console.log('PASS: '+probes+' road, paving and apron seam probes; real manhole hole and lamp seated');
