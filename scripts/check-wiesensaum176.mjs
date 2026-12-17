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
const channel=scene.getObjectByName('Dürnach · Waldsaum mit Wasserkante'),{at172,h,length,half172,stations,waveY172,rush,line173,nodes173,project172,refinedCells,boxCells,top,ditch174,guard174,station175}=channel.userData.duernach172;
assert.equal(typeof els.get('schiessberg176View').onclick,'function');
const grass=scene.getObjectByName('Dürnach · dreidimensionaler Wiesensaum');
const {place,meadowMask176,triangles}=grass.userData.meadow176;
assert.ok(place.length>1200&&place.length<4000);
assert.equal(triangles,place.length*15);
assert.ok(triangles<60000&&grass.geometry.boundingSphere.radius<72);
const terrain=scene.getObjectByName('Gelände · nahtlose Kacheln');
function checkShader(mat,photo){
 const properties={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <map_pars_fragment>\n#include <map_fragment>\n#include <color_fragment>'};
 mat.onBeforeCompile(properties);
 assert.ok(properties.vertexShader.includes('meadowWorld176=position'));
 assert.ok(properties.fragmentShader.includes('close176*reach176*lateral176*bank176'));
 assert.equal(properties.fragmentShader.includes('uvPatch'),photo);
 assert.match(properties.uniforms.meadowTex176.value.userData.uri,/grass_path_2-Diffuse/);
 assert.equal(mat.userData.meadow176.singleGround,true);
}
checkShader(terrain.children[0].material,true);
els.get('photo').onclick();
assert.equal(els.get('photo').getAttribute('aria-pressed'),'false');
checkShader(terrain.children[0].material,false);
els.get('photo').onclick();
const pos=grass.geometry.getAttribute('position'),ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
let checked=0;
for(let i=0;i<place.length;i++){
 const {x,y,z,s,d}=place[i];
 assert.ok(s>3&&s<station175-3);
 assert.ok(Math.abs(d)>=half172(s)+.8);
 assert.ok(y>=waveY172(s)+.09&&guard174(x,z)>0);
 assert.ok(meadowMask176(x,z)>0);
 if(i%11)continue;
 ray.set(new T.Vector3(x,39,z),down);ray.far=45;
 const hit=ray.intersectObject(terrain,true);
 assert.equal(hit.length,1);
 assert.ok(Math.abs(hit[0].point.y-y)<.002);
 for(let j=0;j<5;j++){
  const k=i*45+j*9;
  for(const i0 of [k,k+1]){
   const y0=pos.getY(i0),y1=h(pos.getX(i0),pos.getZ(i0));
   assert.ok(Math.abs(y0-y1)<.06);
  }
  assert.ok(pos.getY(k+8)>pos.getY(k)+.02);
 }
 checked++;
}
const [lo,la]=data.origin,track=data.roads[155].points.slice(3,6).map(([x,z])=>[(x-lo)*111195*Math.cos(la*Math.PI/180),(la-z)*111195]);
for(let i=1;i<track.length;i++)for(let j=0;j<=12;j++){
 const t=j/12,p=track[i-1].map((v,k)=>(1-t)*v+t*track[i][k]);
 assert.equal(meadowMask176(...p),0);
}
els.get('water').onclick();
assert.equal(grass.visible,true);
console.log(`${place.length} clumps, ${triangles} grass triangles, ${checked} terrain/root checks, both ground shaders; water/track excluded`);
