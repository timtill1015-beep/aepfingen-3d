import assert from 'node:assert/strict';

export function checkEast48(T,scene,data,{report=true,strict=true}={}) {
 const name='Hintere Straße · Brückenzufahrt',terrain=scene.getObjectByName('Gelände · nahtlose Kacheln');
 const visible=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true};
 const roads=scene.getObjectsByProperty('name',name).filter(o=>o.isMesh&&visible(o));
 assert(terrain&&roads.length>0,'Missing east-road geometry');
 const source=data.roads[189];
 assert(source?.name==='Hintere Straße'&&!source.bridge,'Unexpected east-road source');
 const [lon,lat]=data.origin,m=111195,c=Math.cos(lat*Math.PI/180);
 const pts=source.points.map(([u,v])=>[(u-lon)*m*c,(lat-v)*m]);
 scene.updateMatrixWorld(true);
 const surfaces=[...terrain.children.filter(visible)],near=[];
 const outside=(b)=>b.max.x<227||b.min.x>326||b.max.z< -140||b.min.z> -104;
 scene.traverse(o=>{
  if(!o.isMesh||!visible(o)||!o.geometry?.attributes.position||roads.includes(o)||surfaces.includes(o))return;
  if(o.material?.transparent&&o.material.depthWrite===false&&/lgl-dop20/.test(o.material.map?.userData?.uri??'')){surfaces.push(o);return;}
  if(o.material?.transparent&&!o.material.depthWrite)return;
  const b=new T.Box3().setFromObject(o);
  if(!outside(b))near.push({o,b});
 });
 const ray=new T.Raycaster();
 const down=new T.Vector3(0,-1,0);
 const hit=(objects,x,z)=>{
  ray.set(new T.Vector3(x,150,z),down); ray.near=0; ray.far=Infinity;
  return ray.intersectObjects(objects,false)[0];
 };
 const issues=[]; let samples=0,minGap=Infinity,maxGap=-Infinity;
 for(let x=230;x<=323;x+=.5){
  const j=pts.findIndex((p,i)=>i>0&&p[0]>=x&&pts[i-1][0]<=x);
  assert(j>0,'Missing mapped section at x='+x);
  const a=pts[j-1],b=pts[j],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),nx=-dz/l,nz=dx/l;
  const z=a[1]+(x-a[0])/dx*dz;
  for(let k=-4;k<=4;k++){
   const s=k*.4,u=x+s*nx,v=z+s*nz; samples++;
   const road=hit(roads,u,v),ground=hit(surfaces,u,v);
   if(!road||!ground){issues.push({x:u,z:v,problem:!road?'missing road':'missing terrain'});continue;}
   const y=road.point.y,gap=y-ground.point.y;
   minGap=Math.min(minGap,gap);maxGap=Math.max(maxGap,gap);
   if(gap<.001||gap>.050)issues.push({x:u,z:v,problem:'road offset',gap});
   const candidates=near.filter(({b})=>b.min.x<=u&&b.max.x>=u&&b.min.z<=v&&b.max.z>=v&&b.max.y>y+.10);
   ray.set(new T.Vector3(u,y+3.75,v),down); ray.near=0; ray.far=3.65;
   const other=ray.intersectObjects(candidates.map(({o})=>o),false)[0];
   if(other?.point.y>y+.10&&other.point.y<y+3.75)issues.push({x:u,z:v,problem:'obstruction above road',object:other.object.name||other.object.parent?.name||other.object.id,height:other.point.y-y});
  }
 }
 const result={mode:terrain.children.some(t=>t.material?.map)?'mit Luftbild':'ohne Luftbild',samples,minGap,maxGap,issues};
 if(report)console.log('Hintere Straße Ost x230–323:',JSON.stringify({...result,issues:issues.length,examples:issues.slice(0,5)}));
 if(strict)assert.equal(issues.length,0,result.mode+': '+JSON.stringify(issues.slice(0,5)));
 return result;
}
