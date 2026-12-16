import assert from 'node:assert/strict';

export function checkBridgeCorridor44(T, scene, data, {strict=true,report=true,name='Bachstraße',limit=25}={}) {
 const road=scene.getObjectByName('Straßen · an Geländedreiecke angepasst');
 const approach=scene.getObjectByName('Brückenzufahrten · durchgehend');
 const detailed=scene.getObjectByName(name==='Bachstraße'?'Bachstraße · Asphalt bis zur Hauptstraße':'Hintere Straße · ebene Einmündung');
 const bridge=scene.getObjectByName('Brücke · '+name);
 const terrain=scene.getObjectByName('Gelände · nahtlose Kacheln');
 assert(road&&bridge&&terrain,name+' QA: required scene meshes missing');
 const visible=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true};
 const surfaces=[road,detailed,bridge,approach].filter(Boolean).filter(visible);
 const extra=[], photoDrapes=[];
 scene.traverse(o=>{
  if(!o.isMesh||!visible(o))return;
  if(o.name.startsWith(name+' · ')&&/^(Fahrbahn|Asphalt|Brückenzufahrt|Lückenschluss)/.test(o.name.slice(name.length+3))&&!surfaces.includes(o))extra.push(o);
  if(o.material?.transparent&&o.material?.depthWrite===false&&/lgl-dop20/.test(o.material?.map?.userData?.uri??''))photoDrapes.push(o);
 });
 surfaces.push(...extra);
 scene.updateMatrixWorld(true);
 const [lon,lat]=data.origin, m=111195, c=Math.cos(lat*Math.PI/180);
 const xy=([u,v])=>[(u-lon)*m*c,(lat-v)*m];
 const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
 const hit=(objects,x,z)=>{
  ray.ray.origin.set(x,200,z);
  return ray.intersectObjects(objects,true).find(h=>visible(h.object));
 };
 const info=data.roads.find(r=>r.bridge&&r.name===name);
 const [a,b]=info.points.map(xy);
 const sideData=info.points.map(p=>{
  const eq=q=>q[0]===p[0]&&q[1]===p[1];
  const r=data.roads.find(r=>!r.bridge&&r.name===info.name&&(eq(r.points[0])||eq(r.points.at(-1))));
  assert(r,'missing mapped approach');
  return (eq(r.points[0])?r.points:r.points.slice().reverse()).map(xy);
 });
 const midline=[a,b];
 function cross(line,d){
  for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[u,v]=line[i],l=Math.hypot(u-x,v-z);
   if(d<=l) return [x+(u-x)*d/l,z+(v-z)*d/l,-(v-z)/l,(u-x)/l];
   d-=l;
  }
  throw Error('Bachstraße QA: mapped way ends inside corridor');
 }
 const missing=[], owners={};
 let probes=0;
 function probe(label,line,d){
  const [x,z,nx,nz]=cross(line,d);
  for(let j=-4;j<=4;j++){
   const s=j*.45,u=x+nx*s,v=z+nz*s;
   const h=hit(surfaces,u,v);
   const t=hit([terrain,...photoDrapes],u,v);
   probes++;
   if(!h||!t||h.point.y<t.point.y+.001){
    missing.push({label,d:+d.toFixed(2),s:+s.toFixed(2),x:+u.toFixed(3),z:+v.toFixed(3),reason:!h?'keine sichtbare Fahrbahn':!t?'kein Gelände':'Fahrbahn auf oder unter Gelände/Luftbild-Drape'});
   }else{
    const label=h.object.name||h.object.parent?.name||'unbenannt';
    owners[label]=(owners[label]||0)+1;
   }
  }
 }
 for(const [i,line] of sideData.entries())for(let d=.125;d<=limit;d+=.25)probe(name==='Bachstraße'?(i===0?'Südost':'Nordwest'):(i===0?'West':'Ost'),line,d);
 const L=Math.hypot(b[0]-a[0],b[1]-a[1]);
 for(let d=.125;d<L;d+=.25)probe('Brücke',midline,d);
 const result={mode:terrain.children.some(tile=>tile.material?.map)?'mit Luftbild':'ohne Luftbild',probes,missing,owners};
 if(report)console.log(name+' · Fahrbahnkorridor:',JSON.stringify({...result,missing:missing.length,first:missing.at(0),last:missing.at(-1)}));
 if(strict)assert.equal(missing.length,0,result.mode+': Fahrbahnlücken '+name+': '+JSON.stringify(missing.slice(0,6)));
 return result;
}
