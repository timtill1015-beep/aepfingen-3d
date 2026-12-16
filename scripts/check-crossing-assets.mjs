import assert from 'node:assert/strict';

// Expected asset names and native x/z envelopes come from the release's source references.
// Assures actual scene geometry is present and located correctly; not a claim of survey accuracy.
export function checkCrossingAssets45(T, scene, assets, {report=true}={}) {
 assert(Array.isArray(assets)&&assets.length,'Specify release-specific crossing assets');
 scene.updateMatrixWorld(true);
 const results=[];
 for(const {name,bounds,minMeshes=1,minFaces=12,minHeight=0,contains=[]} of assets){
  const obj=scene.getObjectByName(name);
  assert(obj,'missing crossing asset: '+name);
  const local=new T.Box3().setFromObject(obj);
  assert(!local.isEmpty()&&local.min.toArray().concat(local.max.toArray()).every(Number.isFinite),name+': non-finite or empty bounds');
  let meshes=0,faces=0;
  obj.traverse(o=>{
   if(!o.isMesh||!o.geometry?.attributes.position)return;
   for(let p=o;p;p=p.parent)if(!p.visible)return;
   const mats=Array.isArray(o.material)?o.material:[o.material];
   if(mats.every(m=>!m?.visible||(m.transparent&&m.opacity===0)))return;
   meshes++;
   faces+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);
  });
  assert(meshes>=minMeshes&&faces>=minFaces,name+': insufficient visible model geometry');
  assert(local.max.y-local.min.y>=minHeight,name+': insufficient vertical geometry');
  if(bounds){
   const [x0,z0,x1,z1]=bounds;
   assert(local.min.x>=x0&&local.max.x<=x1&&local.min.z>=z0&&local.max.z<=z1,
    name+': bounds outside envelope: '+JSON.stringify([local.min.toArray(),local.max.toArray()]));
  }
  for(const label of contains)assert(obj.getObjectByName(label),name+': missing component '+label);
  results.push({name,meshes,faces,min:local.min.toArray(),max:local.max.toArray()});
 }
 if(report)console.log('Geprüfte Brückenumfeld-Modelle:',JSON.stringify(results));
 return results;
}
