/** Run with node scripts/check-visibility233.mjs. No GPU or network required. */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const root=process.argv[2]?pathToFileURL(resolve(process.argv[2])+'/'):new URL('../',import.meta.url);
const T=await import(new URL('vendor/three.module.js',root));
const source=await fs.readFile(new URL('viewer.js',root),'utf8');
const start=source.indexOf(' function createStreetBatches231('),end=source.indexOf('\n let aerialPrevious230=',start);
assert(start>=0&&end>start,'balanced render helper unavailable');
const {factory}=await import('data:text/javascript;base64,'+Buffer.from(source.slice(start,end)+'\nexport const factory=createStreetBatches231;').toString('base64'));
const results=[];
for(const [title,params,hide] of [
 ['solid wall',{},true],
 ['portrait projection',{aspect:.55},true],
 ['eye exclusion',{distance:26},false],
 ['behind the wall but visible past its edge',{wallX:3.98},false],
 ['visible through a central gap',{gap:true},false],
 ['near clipping plane',{wallDistance:.1},false],
 ['camera translated',{cameraX:6},false],
 ['back-facing geometry',{reverse:true},false],
 ['double-sided wall seen from behind',{reverse:true,material:{side:T.DoubleSide}},true],
 ['hidden wall',{hidden:true},false],
 ['ignored layer',{otherLayer:true},false],
 ['transparent wall',{material:{transparent:true}},false],
 ['alpha-tested wall',{material:{alphaTest:.5}},false],
 ['custom shader',{custom:true},false],
 ['no depth writes',{material:{depthWrite:false}},false]
]){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,params.aspect??1.5,.23,360);
 camera.position.x=params.cameraX??0;camera.lookAt(0,0,-60);camera.updateMatrixWorld(true);
 const wallRoot=new T.Group(),targetRoot=new T.Group();
 scene.add(wallRoot,targetRoot);
 const wallMat=new T.MeshStandardMaterial(params.material??{});
 if(params.custom)wallMat.onBeforeCompile=()=>{};
 for(const x of params.gap?[-2.25,2.25]:[params.wallX??0]){
  const face=new T.Mesh(new T.PlaneGeometry(params.gap?4:8,6),wallMat);
  face.position.set(x,0,-(params.wallDistance??5));
  if(params.reverse)face.rotation.y=Math.PI;
  if(params.otherLayer)face.layers.set(1);
  face.visible=!params.hidden;wallRoot.add(face);
 }
 const opaque=new T.MeshStandardMaterial(),target=new T.InstancedMesh(new T.BoxGeometry(1,1,1),opaque,500);
 target.position.z=-(params.distance??60);targetRoot.add(target);
 const r=new T.Matrix4();for(let i=0;i<target.count;i++)target.setMatrixAt(i,r.makeTranslation(i/500-.5,0,0));
 const originals=[];
 for(const x of [.1,.4]){
  const m=new T.Mesh(new T.BoxGeometry(.4,.8,.2),opaque);
  m.position.set(x,0,target.position.z);targetRoot.add(m);originals.push(m);
 }
 scene.updateMatrixWorld(true);scene.matrixWorldAutoUpdate=false;
 const pack=factory(T,scene,[wallRoot,targetRoot],null);
 for(let pass=0;pass<2;pass++){
  pack.prepare(camera);
  try{
   assert.equal(!(targetRoot.visible&&target.visible),hide,title+' (instances)');
   const visible=[];
   targetRoot.traverseVisible(o=>{if(o.isMesh&&!o.isInstancedMesh)visible.push(o);});
   assert.equal(visible.length,hide?0:1,title+' (merged boxes)');
   if(!hide)assert.equal(visible[0].geometry.index.count,2*36);
  }finally{pack.restore();}
  assert(targetRoot.visible&&target.visible&&originals.every(m=>m.visible),title+' restore');
 }
 if(hide){
  camera.position.set(6,0,0);camera.lookAt(0,0,-60);
  pack.prepare(camera);
  try{assert(targetRoot.visible&&target.visible,title+' reappears after lateral camera move');}
  finally{pack.restore();}
 }
 results.push(title);
}
console.log('PASS:',results.length,'visibility scenarios, including repeated frames, mode restoration and a moving eye.');
