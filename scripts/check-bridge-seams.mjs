import assert from 'node:assert/strict';

// Follow the actual approach cross-section so that oblique bridge alignments
// are checked near both edges, not just at the centerline.
export function checkBridgeSeams43(T, scene, data, {report=true,approaches=null}={}) {
 const roads=scene.getObjectByName('Straßen · an Geländedreiecke angepasst');
 assert(roads,'missing terrain-draped road mesh');
 const water=[],city=[];
 scene.traverse(o=>{if(o.isMesh&&Array.isArray(o.userData.owners))city.push(o);if(o.isMesh&&o.material?.transparent&&Math.abs(o.material.opacity-.87)<1e-6&&o.geometry?.attributes.color)water.push(o);});
 assert(water.length,'missing water mesh');
 const [lon,lat]=data.origin, m=111195, c=Math.cos(lat*Math.PI/180);
 const xy=([u,v])=>[(u-lon)*m*c,(lat-v)*m];
 const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
 const hit=(objects,x,z)=>{
  ray.ray.origin.set(x,200,z);
  return ray.intersectObjects(objects,true)[0]?.point.y;
 };
 scene.updateMatrixWorld(true);
 let n=0, step=0;
 const clearance={};
 for(const name of ['Bachstraße','Hintere Straße']){
  const bridge=scene.getObjectByName('Brücke · '+name);
  assert(bridge,name+': missing separate bridge geometry');
  const src=data.roads.find(r=>r.bridge&&r.name===name);
  assert(src&&src.points.length===2,name+': expected a two-point bridge source');
  const line=src.points.map(xy);
  for(let i=0;i<2;i++){
   const p=src.points[i], same=q=>q[0]===p[0]&&q[1]===p[1];
   const road=data.roads.find(r=>!r.bridge&&r.name===name&&(same(r.points[0])||same(r.points.at(-1))));
   assert(road,name+': missing approach');
   const [x,z]=line[i], [u,v]=xy(same(road.points[0])?road.points[1]:road.points.at(-2));
   const l=Math.hypot(u-x,v-z), dx=(u-x)/l,dz=(v-z)/l;
   assert(dx*(line[1-i][0]-x)+dz*(line[1-i][1]-z)<0,name+': approach points inward');
   for(let j=-9;j<=9;j++){
    const s=road.width*.5*j/9.25, a=x-dz*s,b=z+dx*s, e=.005;
    const r=hit(approaches??[roads],a+dx*e,b+dz*e),h=hit([bridge],a-dx*e,b-dz*e);
    assert(Number.isFinite(r)&&Number.isFinite(h),name+' seam '+i+' transverse sample '+j+' has a gap');
    const delta=Math.abs(h-r);
    assert(delta<.025,name+' seam '+i+' transverse sample '+j+' step '+(100*delta).toFixed(2)+' cm');
    step=Math.max(step,delta); n++;
   }
  }
  let waterHits=0, min=Infinity;
  for(let j=25;j<=75;j++){
   const t=j/100,x=line[0][0]*(1-t)+line[1][0]*t,z=line[0][1]*(1-t)+line[1][1]*t;
   const deck=hit([bridge],x,z),olderSolid=hit(city,x,z);
   assert(Number.isFinite(deck),name+': missing center deck');
   assert(olderSolid===undefined||olderSolid<=deck+.005,name+': overlapping LoD2 face blocks the carriageway');
   const w=hit(water,x,z);
   if(w===undefined)continue;
   const h=hit([bridge],x,z);
   assert(Number.isFinite(h),name+': missing deck above modeled water');
   min=Math.min(min,h-w);waterHits++;
  }
  assert(waterHits>0,name+': no modeled-water intersection on center span');
  assert(min>.05,name+': deck-to-modeled-water gap must exceed 5 cm, got '+(min*100).toFixed(1)+' cm');
  clearance[name]={waterHits,min};
 }
 if(report)console.log('Brückenanschlüsse:',n,'Querproben; max. Höhenabweichung über 1 cm Messabstand:',(step*100).toFixed(2),'cm; Modellwasser-Abstand:',JSON.stringify(clearance));
 return {n,step,clearance};
}
