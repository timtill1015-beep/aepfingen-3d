// Feed the isolated finished house scene used by check-house-work.mjs.
// This is a conservative near-road review, not a surveyed vehicle envelope.
export function makeHouseRoadClearance(T,data,h) {
 const [lon,lat]=data.origin, m=111195, c=Math.cos(lat*Math.PI/180);
 const xy=([u,v])=>[(u-lon)*m*c,(lat-v)*m];
 const segments=data.roads.flatMap((r,i)=>{
  if(r.bridge||/path|cycleway|footway|steps|pedestrian/.test(r.kind))return [];
  const pc=(r.points??[]).map(xy),half=Math.min(1.6,(r.width??2)*.34);
  return pc.slice(1).map(([X,Z],k)=>{
   const [x,z]=pc[k],l=Math.hypot(X-x,Z-z);
   return {x,z,X,Z,l,half,id:i,label:r.name??r.kind??'Straße'};
  }).filter(s=>s.l>.01);
 });
 const ray=new T.Raycaster(),o=new T.Vector3(),v=new T.Vector3(),down=new T.Vector3(0,-1,0);
 return scene=>{
  scene.updateMatrixWorld(true);
  const a=new T.Box3().setFromObject(scene);
  let vertical=0,crosswise=0;
  const found=[];
  const record=(r,x,z,y,p,below)=>{
   if(!p||found.length>=8)return;
   found.push({road:r.label,roadIndex:r.id,x:+x.toFixed(2),z:+z.toFixed(2),clearance:+(p.point.y-y).toFixed(2),test:below?'Fahrbahnquerschnitt':'Vertikalprobe',object:p.object.name||p.object.parent?.name||'Mesh'});
  };
  if(a.isEmpty())return {vertical,crosswise,issues:found};
  for(const r of segments){
   const {x,z,X,Z,l,half}=r;
   if(Math.min(x,X)-half>a.max.x||Math.max(x,X)+half<a.min.x||Math.min(z,Z)-half>a.max.z||Math.max(z,Z)+half<a.min.z)continue;
   const ux=(X-x)/l,uz=(Z-z)/l,nx=-uz,nz=ux;
   const projection=(u,w)=>(u-x)*ux+(w-z)*uz;
   const vv=[projection(a.min.x,a.min.z),projection(a.max.x,a.min.z),projection(a.min.x,a.max.z),projection(a.max.x,a.max.z)];
   const start=Math.max(0,Math.min(...vv)-.25),end=Math.min(l,Math.max(...vv)+.25);
   if(end<start)continue;
   for(let j=0,n=Math.max(1,Math.ceil((end-start)/.4));j<=n;j++){
    const d=start+(end-start)*j/n,u=x+ux*d,w=z+uz*d;
    for(let k=-4;k<=4;k++){
     const px=u+nx*half*k/4,pz=w+nz*half*k/4;
     if(px<a.min.x||px>a.max.x||pz<a.min.z||pz>a.max.z)continue;
     const y=h(px,pz)+.035;
     if(a.min.y>y+3.75||a.max.y<y+.10)continue;
     ray.set(o.set(px,y+3.75,pz),down);ray.near=0;ray.far=3.65;vertical++;
     record(r,px,pz,y,ray.intersectObject(scene,true)[0],false);
    }
    const y=h(u,w)+.035;
    // Crosswise shots from both directions also see thin vertical wall faces.
    for(const dy of [.4,1.3,2.4]) {
     if(y+dy<a.min.y||y+dy>a.max.y)continue;
     for(const side of [-1,1]){
      ray.set(o.set(u+side*nx*half,y+dy,w+side*nz*half),v.set(-side*nx,0,-side*nz));ray.near=0;ray.far=2*half;crosswise++;
      record(r,u,w,y,ray.intersectObject(scene,true)[0],true);
     }
    }
   }
  }
  return {vertical,crosswise,issues:found};
 };
}
