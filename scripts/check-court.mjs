import assert from 'node:assert/strict';

// Plan-derived operational scope, not a cadastral claim. Override with a
// reviewed contour if the site is extended. Coordinates are model metres.
export const COURT_REGION_42=[[31.5,-47],[31.7,-68.5],[35.8,-73.5],[34.4,-83.3],[33,-89.3],
 [43,-90.1],[54.5,-90.1],[63,-94.5],[64,-101],[77,-100.5],[89,-99.1],[94.7,-100.04],
 [91.1,-89.7],[87.15,-75.5],[84.25,-62.8],[81.9,-51.3],[77,-47.0]];

const inside=(x,z,ring)=>{
 let on=false;
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const [a,b]=ring[i],[c,d]=ring[j];
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)on=!on;
 }
 return on;
};
const ring2=flat=>Array.from({length:flat.length/3},(_,i)=>[flat[i*3],flat[i*3+2]]);

export function checkCourt42(T,scene,data,{region=COURT_REGION_42,step=.5,requireFinish=true,report=true}={}){
 assert(step>0&&step<=1);
 assert(Array.isArray(data?.city),'Court check needs LoD2 footprints from village.json');
 scene.updateMatrixWorld(true);
 const loX=Math.floor(Math.min(...region.map(p=>p[0]))/step)*step;
 const loZ=Math.floor(Math.min(...region.map(p=>p[1]))/step)*step;
 const nx=Math.ceil((Math.max(...region.map(p=>p[0]))-loX)/step);
 const nz=Math.ceil((Math.max(...region.map(p=>p[1]))-loZ)/step);
 const size=nx*nz;
 const bounds=[[loX,loZ],[loX+nx*step,loZ+nz*step]];
 const roofs=[];
 for(const [,,name,faces] of data.city){
  for(const [kind,rings] of faces){
   if(kind!==2||!rings?.length)continue;
   const ring=ring2(rings[0]);
   const xx=ring.map(p=>p[0]),zz=ring.map(p=>p[1]);
   if(Math.min(...xx)>bounds[1][0]||Math.max(...xx)<loX||Math.min(...zz)>bounds[1][1]||Math.max(...zz)<loZ)continue;
   roofs.push([ring,...rings.slice(1).map(ring2)]);
  }
 }
 const use=new Uint8Array(size), cls=new Uint16Array(size), heights=new Float64Array(size).fill(-Infinity);
 let excluded=0;
 for(let iz=0;iz<nz;iz++)for(let ix=0;ix<nx;ix++){
  const x=loX+(ix+.5)*step,z=loZ+(iz+.5)*step;
  if(!inside(x,z,region))continue;
  if(roofs.some(([r,...holes])=>inside(x,z,r)&&!holes.some(h=>inside(x,z,h)))){excluded++;continue}
  use[iz*nx+ix]=1;
 }
 const meshes=[],names=['hole','base terrain'];
 scene.traverse(m=>{
  if(!m.isMesh||m.isInstancedMesh||!m.geometry?.attributes.position)return;
  const lineage=[];
  for(let p=m;p;p=p.parent){if(!p.visible)return;lineage.push(p.name??'')}
  if(m.material?.visible===false)return;
  const base=lineage.includes('Gelände · nahtlose Kacheln');
  const materialBoundary=/^(Kirchhof · (?!an der Zufahrt abgesenkter Bord|geschlossene Wegflanke|Einfassung des oberen Podests|geschlossene Fassung am Vorplatz)|Westplatz · (?:helles Betonpflaster|asphaltierter Kirchzugang|Randstreifen der Kirchenwiese|Pflanzbeet|kleine Pflanzinsel|bündige Steinzeile)|Hauptstraße · Fahrbahn am Kirchhof|St\. Blasius · begrünte obere Terrasse|Pflasterbett mit Niveauübergängen|Grüninsel am Kirchhofvorplatz)/u;
  const explicit=m.userData.courtSurface===true||lineage.includes('Kirchhof · parzellierte Bodenflächen')||materialBoundary.test(m.name)||lineage.includes('St. Blasius · Kirchhofaufgang');
  if(!base&&!explicit)return;
  const id=base?1:names.push(m.name||lineage.find(Boolean))-1;
  meshes.push([m,id]);
 });
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
 for(const [m,id] of meshes){
  const g=m.geometry,pos=g.attributes.position,idx=g.index;
  for(let i=0,k=idx?.count??pos.count;i+2<k;i+=3){
   a.fromBufferAttribute(pos,idx?idx.getX(i):i).applyMatrix4(m.matrixWorld);
   b.fromBufferAttribute(pos,idx?idx.getX(i+1):i+1).applyMatrix4(m.matrixWorld);
   c.fromBufferAttribute(pos,idx?idx.getX(i+2):i+2).applyMatrix4(m.matrixWorld);
   const maxX=Math.min(nx-1,Math.floor((Math.max(a.x,b.x,c.x)-loX)/step-.5+1e-8));
   const minX=Math.max(0,Math.ceil((Math.min(a.x,b.x,c.x)-loX)/step-.5-1e-8));
   const maxZ=Math.min(nz-1,Math.floor((Math.max(a.z,b.z,c.z)-loZ)/step-.5+1e-8));
   const minZ=Math.max(0,Math.ceil((Math.min(a.z,b.z,c.z)-loZ)/step-.5-1e-8));
   if(minX>maxX||minZ>maxZ)continue;
   const ux=b.x-a.x,uz=b.z-a.z,vx=c.x-a.x,vz=c.z-a.z;
   const det=ux*vz-uz*vx;
   if(Math.abs(det)<1e-9)continue;
   // For single-sided materials respect the actual face visible from above.
   if(!Array.isArray(m.material)&&((m.material?.side===T.FrontSide&&det>0)||(m.material?.side===T.BackSide&&det<0)))continue;
   for(let iz=minZ;iz<=maxZ;iz++)for(let ix=minX;ix<=maxX;ix++){
    const j=iz*nx+ix;
    if(!use[j])continue;
    const dx=loX+(ix+.5)*step-a.x,dz=loZ+(iz+.5)*step-a.z;
    const u=(dx*vz-dz*vx)/det,v=(ux*dz-uz*dx)/det;
    if(u< -1e-7||v< -1e-7||u+v>1+1e-7)continue;
    const y=a.y+u*(b.y-a.y)+v*(c.y-a.y);
    if(y>heights[j]+1e-5||(Math.abs(y-heights[j])<=1e-5&&cls[j]===1&&id>1)){heights[j]=y;cls[j]=id}
   }
  }
 }
 const counts={},holes=[],base=[],samples=[];
 for(let iz=0;iz<nz;iz++)for(let ix=0;ix<nx;ix++){
  const j=iz*nx+ix;
  if(!use[j])continue;
  const which=names[cls[j]],point=[loX+(ix+.5)*step,loZ+(iz+.5)*step];
  counts[which]=(counts[which]??0)+1;
  samples.push({x:point[0],z:point[1],height:Number.isFinite(heights[j])?heights[j]:null,surface:which});
  if(cls[j]===0)holes.push(point);
  if(cls[j]===1)base.push(point);
 }
 if(report)console.log('Kirchhof-Flächenraster:',step+' m, '+samples.length+' Außenpunkte, '+excluded+' auf Gebäudegrundrissen, '+holes.length+' Löcher, '+base.length+' nur Grundgelände');
 if(requireFinish){
  assert(holes.length===0,'Kirchhof: kein Boden bei '+JSON.stringify(holes.slice(0,8)));
  assert(base.length===0,'Kirchhof: nur Standardgelände bei '+JSON.stringify(base.slice(0,8)));
 }
 return {step,samples,holes,base,counts,excluded};
}
