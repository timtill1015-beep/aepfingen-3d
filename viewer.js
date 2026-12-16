import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
const streetImages={"setts_61-Diffuse":"./data/street/setts_61-Diffuse.webp","setts_61-nor_gl":"./data/street/setts_61-nor_gl.webp","wood_58-Diffuse":"./data/street/wood_58-Diffuse.webp","wood_58-nor_gl":"./data/street/wood_58-nor_gl.webp","gravel_58-Diffuse":"./data/street/gravel_58-Diffuse.webp","gravel_58-nor_gl":"./data/street/gravel_58-nor_gl.webp","asphalt_04-Diffuse":"./data/street/asphalt_04-Diffuse.webp","asphalt_04-nor_gl":"./data/street/asphalt_04-nor_gl.webp","asphalt_02-Diffuse":"./data/street/asphalt_02-Diffuse.webp","asphalt_02-nor_gl":"./data/street/asphalt_02-nor_gl.webp","concrete_pavers-Diffuse":"./data/street/concrete_pavers-Diffuse.webp","concrete_pavers-nor_gl":"./data/street/concrete_pavers-nor_gl.webp","grass_path_2-Diffuse":"./data/street/grass_path_2-Diffuse.webp","grass_path_2-nor_gl":"./data/street/grass_path_2-nor_gl.webp","plastered_wall-Diffuse":"./data/street/plastered_wall-Diffuse.webp","plastered_wall-nor_gl":"./data/street/plastered_wall-nor_gl.webp","rock_wall_02-Diffuse":"./data/street/rock_wall_02-Diffuse.webp","rock_wall_02-nor_gl":"./data/street/rock_wall_02-nor_gl.webp","roof_tiles_14-Diffuse":"./data/street/roof_tiles_14-Diffuse.webp","roof_tiles_14-nor_gl":"./data/street/roof_tiles_14-nor_gl.webp"};
const roofSamples={"DEBW_001000c21ql":0xb27860,"DEBW_001000c21qo":0x82736a,"DEBW_001000c21so":0x78554a,"DEBW_001000c21si":0x845d49,"DEBW_001000c21st":0x976651,"DEBW_001000c21sy":0x554f4b,"DEBW_001000c21nQ":11372149,"DEBW_001000c21nS":10192518,"DEBW_001000c21nR":10059126,"DEBW_001000c21nT":11573396,"DEBW_001000c21nN":9005926,"DEBW_001000c21nY":10258300,"DEBW_001000c21nU":7300461,"DEBW_001000c21o1":10384492,"DEBW_001000c21o2":10322561,"DEBW_001000c21o4":11766657,"DEBW_001000c21o7":5918807,"DEBW_001000c21ob":9076866,"DEBW_001000c21oa":9142657,"DEBW_001000c21nZ":8289147,"DEBW_001000c21nX":9341064,"DEBW_001000c21o0":9731452,"DEBW_001000c21o8":6576986,"DEBW_001000c21qb":10460835,"DEBW_001000c21qC":7823200,"DEBW_001000c21qA":10519649,"DEBW_001000c21qQ":10117705,"DEBW_001000c21qT":10967892,"DEBW_001000c21rj":11109464,"DEBW_001000c21qs":11250348,"DEBW_001000c21qr":9998227,"DEBW_001000c21qy":11372156,"DEBW_001000i6yAN":9868694,"DEBW_001000i6yAL":11768974,"DEBW_001000ic3ka":9989991,"DEBW_001000ic3kw":12687510,"DEBW_001000ic3l0":10391183,"DEBW_001000rZDd3":9537157,"DEBW_001000rZDd2":13289925,"DEBW_001000rZDdj":12829374};
const photoDetail='./data/street/lgl-dop20-kirchumfeld.webp';
const photoNorth='./data/street/lgl-dop20-hintere-strasse.webp';
const photoSouth='./data/street/lgl-dop20-hauptstrasse-sued.webp';
const $=id=>document.getElementById(id);
const touch=matchMedia('(pointer:coarse)').matches;const churchPhoto='./data/st-blasius-sued.jpg';
function openPanel(visible){$('panel').hidden=!visible;$('options').setAttribute('aria-expanded',String(visible));}
$('options').onclick=()=>openPanel($('panel').hidden);
try {
  const renderer=new T.WebGLRenderer({antialias:true});
  $('map').append(renderer.domElement);
  renderer.setPixelRatio(Math.min(devicePixelRatio,touch?1.45:1.75));
  await run(renderer);
} catch(err){$('status').textContent='Modell nicht verfügbar: '+err.message;openPanel(true);console.error(err);}
async function run(renderer){
 const res=await fetch('./data/village.json');if(!res.ok)throw Error('Geodaten fehlen (HTTP '+res.status+')');
 const {origin,bounds,terrain,terrainDetail,buildings,roads,sources,city=[],trees=[],orthophoto,waterways=[],tracks=[]}=await res.json();
 const R=111195,co=Math.cos(origin[1]*Math.PI/180),xy=([lon,lat])=>[(lon-origin[0])*R*co,(origin[1]-lat)*R];
 const valid=terrain&&terrain.cols>1&&terrain.rows>1&&terrain.heights?.length===terrain.cols*terrain.rows&&terrain.heights.every(Number.isFinite);
 const tbox=valid?terrain.bounds:bounds;const [left,top]=xy([tbox[0],tbox[3]]),[right,bottom]=xy([tbox[2],tbox[1]]);
 const base=valid?terrain.heights.reduce((s,n)=>Math.min(s,n),Infinity):0;
 function coarseH(x,z){if(!valid)return 0;const {cols,rows,heights}=terrain;const u=T.MathUtils.clamp((x-left)/(right-left),0,1)*(cols-1),v=T.MathUtils.clamp((z-top)/(bottom-top),0,1)*(rows-1),i=Math.min(cols-2,Math.floor(u)),j=Math.min(rows-2,Math.floor(v)),a=u-i,b=v-j,k=j*cols+i;return (heights[k]*(1-a)+heights[k+1]*a)*(1-b)+(heights[k+cols]*(1-a)+heights[k+cols+1]*a)*b-base;}
 const gx=(right-left)/(valid?terrain.cols-1:1),gz=(bottom-top)/(valid?terrain.rows-1:1);
 const td=valid&&terrainDetail&&terrainDetail.heights?.length===terrainDetail.cols*terrainDetail.rows?terrainDetail:null;
 const localCell=(i,j)=>td&&i>=td.i0&&i<td.i1&&j>=td.j0&&j<td.j1;
 const triH=(a,b,A,B,C,D)=>a+b<=1?A*(1-a-b)+B*b+D*a:B*(1-a)+C*(a+b-1)+D*(1-b);
 const coarseTri=(x,z)=>{
  const u=T.MathUtils.clamp((x-left)/gx,0,(right-left)/gx-1e-8),v=T.MathUtils.clamp((z-top)/gz,0,(bottom-top)/gz-1e-8),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;
  const X=left+i*gx,Z=top+j*gz;return triH(a,b,coarseH(X,Z),coarseH(X,Z+gz),coarseH(X+gx,Z+gz),coarseH(X+gx,Z));
 };
 // Four nested coarse cells around the garage, with identical heights on the perimeter.
 const gi=Math.floor((249-left)/gx),gj=Math.floor((-97-top)/gz),gf=8;
 const gx0=left+gi*gx,gz0=top+gj*gz,gx1=gx0+2*gx,gz1=gz0+2*gz;
 const garageCell52=(i,j)=>valid&&i>=gi&&i<gi+2&&j>=gj&&j<gj+2;
 const garageGrade52=(x,z,y)=>{
  if(x<=gx0||x>=gx1||z<=gz0||z>=gz1)return y;
  const w=T.MathUtils.smoothstep(x,245.9,248.38)*(1-T.MathUtils.smoothstep(x,255.86,gx1-.02))*
    T.MathUtils.smoothstep(z,gz0+.025,-97.0)*(1-T.MathUtils.smoothstep(z,-94.5,-89.5));
  return T.MathUtils.lerp(y,14.24+(x-251.8)*.026,w);
 };
 const garageVertex52=(i,j)=>{const x=gx0+gx*i/gf,z=gz0+gz*j/gf;return garageGrade52(x,z,coarseTri(x,z));};
 const garageHeight52=(x,z)=>{
  const u=(x-gx0)/gx*gf,v=(z-gz0)/gz*gf,i=Math.min(2*gf-1,Math.floor(u)),j=Math.min(2*gf-1,Math.floor(v));
  return triH(u-i,v-j,garageVertex52(i,j),garageVertex52(i,j+1),garageVertex52(i+1,j+1),garageVertex52(i+1,j));
 };
 const fineVertex=(i,j)=>{
   const dist=Math.min(i,j,td.cols-1-i,td.rows-1-j),weight=T.MathUtils.smoothstep(dist,0,td.f);
   const x=left+gx*(td.i0+i/td.f),z=top+gz*(td.j0+j/td.f);
   return garageGrade52(x,z,T.MathUtils.lerp(coarseTri(x,z),td.heights[j*td.cols+i]-base,weight));
 };
 const terrainHeight=(x,z)=>{
  if(valid&&x>=gx0&&x<=gx1&&z>=gz0&&z<=gz1)return garageHeight52(x,z);
  if(!td)return coarseTri(x,z);
  const fu=((x-left)/gx-td.i0)*td.f,fv=((z-top)/gz-td.j0)*td.f;
  const i=Math.floor(fu),j=Math.floor(fv);
  if(i<0||j<0||i>=td.cols-1||j>=td.rows-1)return coarseTri(x,z);
  return triH(fu-i,fv-j,fineVertex(i,j),fineVertex(i,j+1),fineVertex(i+1,j+1),fineVertex(i+1,j));
 };
 const h=(x,z)=>terrainHeight(x,z);
 // The material tint and UV scale remain per mesh; equal images share one GPU texture.
 const streetTextureCache47=new Map(),streetTextureLoader47=new T.TextureLoader();
 const scene=new T.Scene();scene.background=new T.Color(0xb2c9db);scene.fog=new T.FogExp2(0xbdccd6,.00025);
 new T.TextureLoader().load('./data/street/sky-polyhaven.webp',sky=>{
  sky.colorSpace=T.SRGBColorSpace;sky.mapping=T.EquirectangularReflectionMapping;
  scene.background=sky;scene.backgroundRotation.y=.85;
  scene.environment=sky;scene.environmentRotation.y=.85;scene.environmentIntensity=.22;
 },undefined,()=>console.warn('Himmelstextur fehlt'));
 scene.add(new T.HemisphereLight(0xdbeafe,0x88816d,2.1));const sun=new T.DirectionalLight(0xffecd4,2.75);
 sun.target.position.set(62,15,-67);sun.position.set(-27,104,-6);scene.add(sun,sun.target);let shadowSector=0;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 sun.castShadow=true;sun.shadow.mapSize.set(touch?1024:2048,touch?1024:2048);sun.shadow.camera.left=-53;sun.shadow.camera.right=53;sun.shadow.camera.top=52;sun.shadow.camera.bottom=-50;sun.shadow.camera.near=10;sun.shadow.camera.far=235;
 sun.shadow.bias=-.00015;sun.shadow.normalBias=.12;sun.shadow.camera.updateProjectionMatrix();renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 const camera=new T.PerspectiveCamera(54,1,.25,16000);const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.maxPolarAngle=Math.PI*.515;controls.maxDistance=6500;
 const midX=(left+right)*.5,midZ=(top+bottom)*.5,span=Math.max(right-left,bottom-top);
 function reset(){stopFlight();camera.fov=54;camera.updateProjectionMatrix();const y=h(0,0);controls.target.set(0,y,0);camera.position.set(span*.30,y+span*.43,span*.36);controls.update();}

 function lookAtLocation(x,z,reverse=false){
  stopFlight();camera.fov=54;camera.updateProjectionMatrix();const y=h(x,z);controls.target.set(x,y+3,z);camera.position.set(x+(reverse?-105:108),y+79,z+100);controls.update();
 }
 function closestSegment(items,cx,cz){
  let best=null,dd=Infinity;
  for(const item of items){const line=item.points.map(xy);for(let i=1;i<line.length;i++){
    const [sx,sz]=line[i-1],[tx,tz]=line[i],dx=tx-sx,dz=tz-sz,len=Math.hypot(dx,dz);if(len<2)continue;
    const t=T.MathUtils.clamp(((cx-sx)*dx+(cz-sz)*dz)/(len*len),.05,.95);
    const x=sx+dx*t,z=sz+dz*t;if(x<left+3||x>right-3||z<top+3||z>bottom-3)continue;
    const d=(x-cx)**2+(z-cz)**2;if(d<dd){dd=d;best={x,z,dx:dx/len,dz:dz/len,name:item.name};}
  }}return best;
 }
 $('reset').onclick=()=>{reset();openPanel(false);};
 $('walk').onclick=()=>{
  stopFlight();camera.fov=54;camera.updateProjectionMatrix();const named=roads.filter(r=>r.name&&!/path|cycleway|footway|track/.test(r.kind));
  const nearest=closestSegment(named.length?named:roads,0,0);
  if(nearest){const {x,z,dx,dz,name}=nearest,y=h(x,z)+1.85;camera.position.set(x,y,z);controls.target.set(x+dx*16,h(x+dx*16,z+dz*16)+1.85,z+dz*16);controls.update();$('detail').textContent=name||'Straßenhöhe';}
  else {const y=h(0,0)+1.85;camera.position.set(0,y,0);controls.target.set(0,y,-18);controls.update();}
  openPanel(false);if(touch)startFlight();
 };
 function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();}addEventListener('resize',resize);resize();
 // Port of Chatty's terrain chunks to both native elevation grids. Copy from
 // a shared position/normal/UV grid, including the coarse-to-fine boundary.
 const terrainTiles35=new T.Group();terrainTiles35.name='Gelände · nahtlose Kacheln';scene.add(terrainTiles35);
 const groundMat=new T.MeshStandardMaterial({vertexColors:true,roughness:1});
 const gridW35=valid?terrain.cols-1:1,gridD35=valid?terrain.rows-1:1;
 const normal35=(x,z)=>new T.Vector3(terrainHeight(x-.60,z)-terrainHeight(x+.60,z),1.2,terrainHeight(x,z-.60)-terrainHeight(x,z+.60)).normalize();
 const datum35=(i,j)=>valid?terrain.heights[j*(gridW35+1)+i]-base:0;
 const coarseNormals35=Array.from({length:(gridW35+1)*(gridD35+1)},(_,k)=>normal35(left+(k%(gridW35+1))*gx,top+Math.floor(k/(gridW35+1))*gz));
 const getN35=(i,j)=>coarseNormals35[j*(gridW35+1)+i];
 const colour35=(x,z,out)=>{
  const q=Math.sin(x*.012+Math.cos(z*.009))*Math.sin(z*.012)+.5*Math.sin((x+z)*.03);
  return out.setHSL(.23+q*.018,.245,.44+q*.035);
 };
 function makeTerrainTiles35({width,depth,step,type,point,inactive=()=>false}){
  const pos=new Float32Array((width+1)*(depth+1)*3),norm=new Float32Array(pos.length),col=new Float32Array(pos.length),uv=new Float32Array((width+1)*(depth+1)*2),tone=new T.Color();
  for(let j=0;j<=depth;j++)for(let i=0;i<=width;i++){
   const k=j*(width+1)+i,{x,y,z,n}=point(i,j);
   // The DOP uses one world-space UV projection; toggling images doesn't
   // change the mesh or open up seams.
   pos.set([x,y,z],k*3);norm.set(n.toArray(),k*3);
   col.set(colour35(x,z,tone).toArray(),k*3);
   uv.set([(x-left)/(right-left),1-(z-top)/(bottom-top)],k*2);
  }
  for(let j0=0;j0<depth;j0+=step)for(let i0=0;i0<width;i0+=step){
   const w=Math.min(step,width-i0),d=Math.min(step,depth-j0),ix=[];
   for(let j=0;j<d;j++)for(let i=0;i<w;i++){
    if(inactive(i0+i,j0+j))continue;
    const a=j*(w+1)+i,b=a+w+1;ix.push(a,b,a+1,b,b+1,a+1);
   }
   if(!ix.length)continue;
   const p=[],n=[],c=[],u=[];
   for(let j=0;j<=d;j++)for(let i=0;i<=w;i++){
    const k=(j0+j)*(width+1)+i0+i;
    p.push(...pos.subarray(k*3,k*3+3));n.push(...norm.subarray(k*3,k*3+3));
    c.push(...col.subarray(k*3,k*3+3));u.push(...uv.subarray(k*2,k*2+2));
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));
   g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
   g.setAttribute('color',new T.Float32BufferAttribute(c,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
   g.setIndex(ix);g.computeBoundingBox();g.computeBoundingSphere();
   const tile=new T.Mesh(g,groundMat);tile.name='Gelände '+type+' '+i0+':'+j0;tile.userData.grid=type;
   terrainTiles35.add(tile);
  }
 }
 makeTerrainTiles35({width:gridW35,depth:gridD35,step:32,type:'Ort',inactive:(i,j)=>localCell(i,j)||garageCell52(i,j),
   point:(i,j)=>({x:left+i*gx,y:datum35(i,j),z:top+j*gz,n:getN35(i,j)})});
 if(td){
  const w=td.cols-1,d=td.rows-1;
  function fineNormal35(i,j,x,z){
   if(i!==0&&i!==w&&j!==0&&j!==d)return normal35(x,z);
   // Interpolate the coarse edge's vertex normals at the intermediate fine
   // vertices to avoid a lit line where the resolution changes.
   if(j===0||j===d){
    const row=j===0?td.j0:td.j1,v=td.i0+i/td.f,k=Math.min(td.i1-1,Math.floor(v));
    return getN35(k,row).clone().lerp(getN35(k+1,row),v-k);
   }
   const col=i===0?td.i0:td.i1,v=td.j0+j/td.f,k=Math.min(td.j1-1,Math.floor(v));
   return getN35(col,k).clone().lerp(getN35(col,k+1),v-k);
  }
  makeTerrainTiles35({width:w,depth:d,step:48,type:'DGM1',point:(i,j)=>{
   const x=left+gx*(td.i0+i/td.f),z=top+gz*(td.j0+j/td.f);
   return {x,z,y:fineVertex(i,j),n:fineNormal35(i,j,x,z)};
  }});
 }
 if(valid)makeTerrainTiles35({width:2*gf,depth:2*gf,step:2*gf,type:'Garagenvorplatz',point:(i,j)=>{
  const x=gx0+gx*i/gf,z=gz0+gz*j/gf;
  return {x,z,y:garageVertex52(i,j),n:normal35(x,z)};
 }});
 // Clip overlays against the same coarse and fine terrain triangles.
 function terrainCover(points,offset,uvFun){
  const outer=points.map(([x,z])=>new T.Vector2(x,z)),indices=T.ShapeUtils.triangulateShape(outer,[]);
  const pos=[],uv=[],cross=(a,b,p)=>(b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x);
  const clip=(poly,a,b)=>{
   const out=[];
   for(let i=0;i<poly.length;i++){
    const p=poly[i],q=poly[(i+1)%poly.length],e=cross(a,b,p),f=cross(a,b,q);
    if(e<=0)out.push(p);
    if((e<0&&f>0)||(e>0&&f<0))out.push(p.clone().lerp(q,e/(e-f)));
   }return out;
  };
  for(const ix of indices){
   const face=ix.map(i=>outer[i]),xs=face.map(p=>p.x),zs=face.map(p=>p.y);
   for(let j=Math.max(0,Math.floor((Math.min(...zs)-top)/gz));j<=Math.min(Math.round((bottom-top)/gz)-1,Math.floor((Math.max(...zs)-top)/gz));j++){
    for(let i=Math.max(0,Math.floor((Math.min(...xs)-left)/gx));i<=Math.min(Math.round((right-left)/gx)-1,Math.floor((Math.max(...xs)-left)/gx));i++){
     const count=localCell(i,j)?td.f:garageCell52(i,j)?gf:1,dx=gx/count,dz=gz/count;
     for(let jj=0;jj<count;jj++)for(let ii=0;ii<count;ii++){
     const x=left+i*gx+ii*dx,z=top+j*gz+jj*dz;
     if(x+dx<Math.min(...xs)||x>Math.max(...xs)||z+dz<Math.min(...zs)||z>Math.max(...zs))continue;
     const A=new T.Vector2(x,z),B=new T.Vector2(x,z+dz),C=new T.Vector2(x+dx,z+dz),D=new T.Vector2(x+dx,z);
     for(const tri of [[A,B,D],[B,C,D]]){
      const p=clip(clip(clip(face,tri[0],tri[1]),tri[1],tri[2]),tri[2],tri[0]);
      for(let k=1;k+1<p.length;k++){
       let a=p[0],b=p[k],c=p[k+1];const orientation=cross(a,b,c);
       if(Math.abs(orientation)<1e-9)continue;
       if(orientation>0)[b,c]=[c,b];
       for(const v of [a,b,c]){pos.push(v.x,terrainHeight(v.x,v.y)+offset,v.y);uv.push(...uvFun(v.x,v.y));}
      }
     }
     }
    }
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;
 }
 const roadGroup=new T.Group(), aerialBridges=new T.Group(), hydro=new T.Group(), railGroup=new T.Group();
 scene.add(roadGroup,hydro,railGroup,aerialBridges);
 const asphalt=new T.Color(0x74746b),gravel=new T.Color(0xab9f84),waterColor=new T.Color(0x426b70),railColor=new T.Color(0x524f4a);
 const edge=(x,z)=>[T.MathUtils.clamp(x,left,right),T.MathUtils.clamp(z,top,bottom)];
 function surface(items, group, type, opacity=1) {
  const pos=[],rgb=[];
  for(const item of items){
   const line=(item.points??[]).map(xy),ww=type==='rail'?2.9:item.width??2, w=ww*.5;
   if(line.length<2)continue;
   const color=type==='water'?waterColor:type==='rail'?railColor:/track|path|footway/.test(item.kind)?gravel:asphalt;
   const joinedWater=type==='water'&&item.name==='Saubach';
   const tangents=joinedWater?line.map(([x,z],i)=>{
    const a=line[Math.max(0,i-1)],b=line[Math.min(i+1,line.length-1)];
    const L=Math.hypot(x-a[0],z-a[1]),R=Math.hypot(b[0]-x,b[1]-z);
    const n0=L>1e-6?[-(z-a[1])/L,(x-a[0])/L]:null;
    const n1=R>1e-6?[-(b[1]-z)/R,(b[0]-x)/R]:null;
    if(!n0||!n1){const n=n0||n1||[0,1];return n.map(v=>v*w);}
    const mx=(n0[0]+n1[0])*.5,mz=(n0[1]+n1[1])*.5;
    const scale=w/Math.max(.55,mx*n1[0]+mz*n1[1]);return [mx*scale,mz*scale];
   }):null;
   let before=0;const lenall=line.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p[0]-line[i][0],p[1]-line[i][1]),0);
   const begin=h(...line[0]),end=h(...line.at(-1)), isBridge=item.bridge;
   for(let i=1;i<line.length;i++){
    const [x0,z0]=line[i-1],[x1,z1]=line[i],dx=x1-x0,dz=z1-z0,len=Math.hypot(dx,dz);if(len<.01)continue;
    const nx=-dz/len*w,nz=dx/len*w;const chunks=Math.ceil(len/(joinedWater?1.15:type==='water'?3:5));
    const offset=type==='water'?.15:type==='rail'?.24:.17;
    for(let n=0;n<chunks;n++){
     const ring=[n,n+1].flatMap(k=>{const t=k/chunks,x=x0+dx*t,z=z0+dz*t;const ox=joinedWater?T.MathUtils.lerp(tangents[i-1][0],tangents[i][0],t):nx,oz=joinedWater?T.MathUtils.lerp(tangents[i-1][1],tangents[i][1],t):nz;const y=joinedWater?h(x,z)+offset:0;return [[x+ox,z+oz,before+len*t,y],[x-ox,z-oz,before+len*t,y]];});
     if(ring.every(([x,z])=>x<left||x>right||z<top||z>bottom))continue;
     for(const j of [0,2,1,1,2,3]){
      const [x,z]=edge(...ring[j]), t=ring[j][2]/lenall;
      const yy=joinedWater?ring[j][3]:!isBridge?h(x,z)+offset:Math.max(h(x,z)+.22,begin*(1-t)+end*t+.25+Math.sin(Math.PI*t)*.22);
      const shade=joinedWater?.89+.10*Math.sin(x*1.41+z*.44)+.05*Math.cos(x*3.1-z*.67):1;
      pos.push(x,yy,z);rgb.push(color.r*shade,color.g*shade,color.b*shade);
     }
    }before+=len;
   }
  }
  if(pos.length){const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geom.computeVertexNormals();group.add(new T.Mesh(geom,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.92,transparent:opacity<1,opacity,depthWrite:opacity===1})));}
 }
 // Shared cross-sections at every bend; drape both halves onto the same
 // coarse/DGM1 triangles as the street-detail overlays. Bridges are separate.
 const roadLift35=.035;
 let breiteRims67=null,berblingerRim95=null,berblingerSouth96=null,berblingerRims97=null,berblingerDrain97=null;
 const breiteWestPavement82=[
  [-101.091,-179.455],[-104.51,-181.43],[-106.91,-183.945],[-108.79,-186.186],[-109.36,-188.455],[-108.68,-190.714],[-106.041,-193.415],[-103.02,-196.042],
  [-95.05,-203.133],[-99.052,-207.602],[-111.842,-196.09],[-118.16,-191.053],[-121.11,-190.479],[-122.323,-190.641],[-124.394,-189.392],[-125.40,-186.45],
  [-132.95,-179.63],[-129.48,-174.73],[-125.08,-178.083],[-121.461,-180.634],[-119.582,-181.204],[-117.707,-181.574],[-115.13,-180.461],[-111.34,-177.753],[-107.62,-175.874],[-101.673,-174.73]
 ];

 function berblingerFrame85(){
  const main=roads[82].points.map(xy),arm=roads[80].points.map(xy),P=arm.at(-1),i=main.findIndex(p=>Math.hypot(p[0]-P[0],p[1]-P[1])<.01);
  if(i<1||i>=main.length-1)return null;
  const plus=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k],minus=(a,b)=>plus(a,b,-1);
  const unit=(a,k=1)=>{const L=Math.hypot(...a);return a.map(v=>v*k/L);},left=a=>[-a[1],a[0]],cross=(a,b)=>a[0]*b[1]-a[1]*b[0],mix=(a,b,t)=>plus(a,minus(b,a),t);
  const A=unit(minus(main[i-1],P)),B=unit(minus(main[i+1],P)),C=unit(minus(arm.at(-2),P));
  function slice(line,index,toward,dist){
   const n=(a,b)=>left(unit(minus(b,a))),j=index+toward;
   function rib(k){
    const a=n(line[Math.max(k-1,0)],line[k||1]),b=n(line[Math.min(k,line.length-2)],line[Math.min(k+1,line.length-1)]);
    const u=unit(plus(a,b)),l1=k?Math.hypot(...minus(line[k],line[k-1])):Infinity,l2=k+1<line.length?Math.hypot(...minus(line[k],line[k+1])):Infinity;
    const s=Math.min(4.625,2.5/Math.max(.54,u[0]*b[0]+u[1]*b[1]),Math.max(2.5,Math.min(l1,l2)*.73));
    return [plus(line[k],u,s),plus(line[k],u,-s)];
   }
   const x=rib(index),y=rib(j),t=dist/Math.hypot(...minus(line[j],line[index]));
   return [mix(x[0],y[0],t),mix(x[1],y[1],t)];
  }
  const mainN=slice(main,i,-1,15.2),mainS=slice(main,i,1,16),side=slice(arm,arm.length-1,-1,12.95);
  const mainWest=p=>Math.min(p[0][0],p[1][0])===p[0][0]?p[0]:p[1],mainEast=p=>p[0]===mainWest(p)?p[1]:p[0];
  const [sideN,sideS]=[...side].sort((a,b)=>a[1]-b[1]);
  function fillet(U,W,finish1,finish2,tan1,tan2){
   const local1=plus(P,left(U),cross(U,W)>0?2.5:-2.5),local2=plus(P,left(W),cross(W,U)>0?2.5:-2.5);
   const p=plus(local1,U,cross(minus(local2,local1),W)/cross(U,W));
   const a=plus(p,U,tan1),b=plus(p,W,tan2);
   const path=[finish1];for(let j=0;j<=16;j++){const t=j/16;path.push(mix(mix(a,p,t),mix(p,b,t),t));}path.push(finish2);return path;
  }
  const north=fillet(A,C,mainEast(mainN),sideN,3.8,4.35),south=fillet(B,C,mainEast(mainS),sideS,4.1,4.85);
  const poly=[mainWest(mainN),mainWest(mainS),...south,...[...north].reverse()];
  return {P,poly,north,south,A,B,C,mix,plus,mainN,mainS,side};
 }
 const berblinger85=berblingerFrame85();

 const joinedBridgeNames43=new Set(['Bachstraße','Hintere Straße']);
 const roadEnds43=new Map(),modeledBridges43=new Set();
 const endKey43=([x,z])=>x.toFixed(5)+','+z.toFixed(5);
 const bridgeApproaches44=new T.Group();
 bridgeApproaches44.name='Brückenzufahrten · durchgehend';scene.add(bridgeApproaches44);
 const bridgeKey44=new Set(roads.filter(r=>r.bridge&&joinedBridgeNames43.has(r.name)).flatMap(r=>[endKey43(xy(r.points[0])),endKey43(xy(r.points.at(-1)))]));
 // The NW Bachstraße transition cuts the old wide hand-modelled surface
 // once, then tapers into the exact modeled road section.
 const bachCut44=[[111.84842,32.32000],[108.83897,37.65343]];
 const bachWest44=endKey43(xy([9.8571477,48.1542656]));
 function drapedRoads35(items){
  const regular={pos:[],rgb:[]},near=new Map(),local64=[],breiteQuads67=[],approach85=[];
  // The two OSM records are one physical road. Process them as one
  // centerline so the turn at the intermediate node gets one shared miter.
  const ordered=[roads[77],...items.filter(item=>item!==roads[77]&&item!==roads[222])];
  const boundsWest82=poly=>[Math.min(...poly.map(p=>p[0])),Math.max(...poly.map(p=>p[0])),Math.min(...poly.map(p=>p[1])),Math.max(...poly.map(p=>p[1]))];
  const hitWest82=(a,b)=>a[1]>b[0]&&a[0]<b[1]&&a[3]>b[2]&&a[2]<b[3];
  const trisWest82=T.ShapeUtils.triangulateShape(breiteWestPavement82.map(v=>new T.Vector2(...v)),[]).map(t=>t.map(i=>breiteWestPavement82[i]));
  const boxWest82=boundsWest82(breiteWestPavement82),partsWest82=trisWest82.map(t=>[boundsWest82(t),t]);

  // Clip a junction arm against the paved mainline before draping. The
  // rejected half-space pieces partition the visible area without overdraw.
  function outside67(subject,convex){
   const area=convex.reduce((v,p,i)=>{const q=convex[(i+1)%convex.length];return v+p[0]*q[1]-p[1]*q[0];},0),sign=Math.sign(area);
   const result=[];
   for(let i=0;i<convex.length&&subject.length>=3;i++){
    const a=convex[i],b=convex[(i+1)%convex.length];
    const value=p=>sign*((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]));
    const hold=[],spill=[];
    for(let j=0;j<subject.length;j++){
     const p=subject[j],q=subject[(j+1)%subject.length],v=value(p),w=value(q);
     if(v>=0)hold.push(p);else spill.push(p);
     if((v<0&&w>0)||(v>0&&w<0)){const t=v/(v-w),r=[p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])];hold.push(r);spill.push(r);}
    }
    if(spill.length>=3)result.push(spill);
    subject=hold;
   }
   return result;
  }
  for(const item of ordered){
   const coords=item===roads[77]?[...item.points,...roads[222].points.slice(1)]:item.points;
   const points=(coords??[]).map(xy),line=[];
   for(const p of points)if(!line.length||Math.hypot(p[0]-line.at(-1)[0],p[1]-line.at(-1)[1])>.008)line.push(p);
   if(line.length<2)continue;
   const w=(item.width??2)*.5,tone=/track|path|footway/.test(item.kind)?gravel:asphalt;
   const normal=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);return [-dz/l,dx/l];};
   const crossSections=line.map(([x,z],i)=>{
    const a=normal(line[Math.max(i-1,0)],line[i||1]);
    const b=normal(line[Math.min(i,line.length-2)],line[Math.min(i+1,line.length-1)]);
    const mx=a[0]+b[0],mz=a[1]+b[1],l=Math.hypot(mx,mz);
    const ux=l>.0001?mx/l:b[0],uz=l>.0001?mz/l:b[1];
    const inLength=i?Math.hypot(x-line[i-1][0],z-line[i-1][1]):Infinity;
    const outLength=i+1<line.length?Math.hypot(x-line[i+1][0],z-line[i+1][1]):Infinity;
    const scale=Math.min(1.85*w,w/Math.max(.54,ux*b[0]+uz*b[1]),Math.max(w,Math.min(inLength,outLength)*.73));
    return [[x+ux*scale,z+uz*scale],[x-ux*scale,z-uz*scale]];
   });
   if(item===roads[80]){
    berblingerRim95=crossSections.slice(3,9).map(r=>r[0]);berblingerSouth96=crossSections.slice(2,9).map(r=>r[1]);
    berblingerRims97=[0,1].map(side=>crossSections.slice(0,5).map(r=>r[side]));
    const [Q,P]=[crossSections[2][1],crossSections[3][1]],L=Math.hypot(Q[0]-P[0],Q[1]-P[1]),u=(Q[0]-P[0])/L,v=(Q[1]-P[1])/L,nx=v,nz=-u;
    const x=-40.71,t=(x-P[0])/(Q[0]-P[0]),z=P[1]+t*(Q[1]-P[1]),X=x+nx*.203,Z=z+nz*.203,W=.584,H=.369,at=(a,b)=>[X+u*a+nx*b,Z+v*a+nz*b];
    berblingerDrain97={x:X,z:Z,u,v,nx,nz,W,H,poly:[at(-W/2,-H/2),at(W/2,-H/2),at(W/2,H/2),at(-W/2,H/2)]};
   }
   if(item===roads[77]){
    const middle=crossSections.slice(2,7).map(pair=>[...pair].sort((a,b)=>a[1]-b[1]));
    const fullSouth=crossSections.slice(2,8).map(pair=>[...pair].sort((a,b)=>a[1]-b[1])[1]).reverse();
    breiteRims67={north:middle.map(pair=>pair[0]).reverse(),fullSouth,south:middle.map(pair=>pair[1]).reverse()};
   }
   if(joinedBridgeNames43.has(item.name))for(const i of [0,line.length-1]){
    const k=endKey43(line[i]);
    if(!roadEnds43.has(k))roadEnds43.set(k,[]);
    roadEnds43.get(k).push({name:item.name,rib:crossSections[i]});
   }
   const west=endKey43(line[0])===bachWest44&&item.name==='Bachstraße';
   const approach=joinedBridgeNames43.has(item.name)&&[line[0],line.at(-1)].some(p=>bridgeKey44.has(endKey43(p)));
   const bucket=approach?{pos:[],rgb:[]}:regular;
   if(approach)near.set(item,bucket);
   const {pos,rgb}=bucket;
   for(let i=1;i<crossSections.length;i++){
    let before=west&&i===1?bachCut44:crossSections[i-1],after=crossSections[i];
    const is85=berblinger85&&(item===roads[80]||item===roads[82]);
    if(is85){
     const isNode=p=>Math.hypot(p[0]-berblinger85.P[0],p[1]-berblinger85.P[1])<.01;
     if(isNode(line[i]))after=item===roads[80]?berblinger85.side:berblinger85.mainN;
     if(isNode(line[i-1])&&item===roads[82])before=berblinger85.mainS;
    }
    const [a,b]=before,[c,d]=after;
    const breiteMouth64=item===roads[77]&&i===1;
    const junctionArm67=(item===roads[78]||item===roads[223]||item===roads[244])&&i===line.length-1;
    const textured64=item===roads[77]||junctionArm67||(item===roads[6]&&i>=5&&i<=8);
    if(item===roads[77]&&i>=2)breiteQuads67.push([a,c,d,b]);
    let footprint64=breiteMouth64?[[c,[128.38,-211.27],[128.77,-211.57],[128.95363008,-211.75],
      [129.23261083,-208.45290457],[128.84658878,-205.15],[128.63,-205.42],[128.24,-205.78],d]]:[[a,c,b],[b,c,d]];
    if(junctionArm67){
     const bounds=ps=>[Math.min(...ps.map(p=>p[0])),Math.max(...ps.map(p=>p[0])),Math.min(...ps.map(p=>p[1])),Math.max(...ps.map(p=>p[1]))];
     const box=bounds([a,b,c,d]),touches=q=>{const x=bounds(q);return x[1]>box[0]&&x[0]<box[1]&&x[3]>box[2]&&x[2]<box[3];};
     for(const q of breiteQuads67.filter(touches))footprint64=footprint64.flatMap(subject=>outside67(subject,q));
    }
    const currentBounds82=boundsWest82([a,b,c,d]);
    if(hitWest82(currentBounds82,boxWest82)){
     for(const [wb,part] of partsWest82)if(hitWest82(currentBounds82,wb))
      footprint64=footprint64.flatMap(subject=>outside67(subject,part));
    }
    if(item===roads[80]&&berblingerDrain97){
     const drainBounds=boundsWest82(berblingerDrain97.poly);
     if(hitWest82(currentBounds82,drainBounds))footprint64=footprint64.flatMap(part=>outside67(part,berblingerDrain97.poly));
    }
    for(const tri of footprint64){
     const g=terrainCover(tri,roadLift35,()=>[0,0]),p=g.attributes.position.array;
     if(is85){for(const v of p)approach85.push(v);}
     else if(textured64){for(const v of p)local64.push(v);}
     else for(let q=0;q<p.length;q+=3){pos.push(p[q],p[q+1],p[q+2]);rgb.push(tone.r,tone.g,tone.b);}
     g.dispose();
    }
   }
  }
  for(const tri of trisWest82){
   const g=terrainCover(tri,roadLift35,()=>[0,0]);
   for(const v of g.attributes.position.array)local64.push(v);
   g.dispose();
  }
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.96});
  function add({pos,rgb},name,group){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();geo.computeBoundingSphere();
   const mesh=new T.Mesh(geo,mat);mesh.name=name;mesh.receiveShadow=true;group.add(mesh);
  }
  add(regular,'Straßen · an Geländedreiecke angepasst',roadGroup);
  for(const [item,bucket] of near)add(bucket,item.name+' · Brückenzufahrt',bridgeApproaches44);
  if(local64.length){
   const geo=new T.BufferGeometry(),uv=[];
   for(let i=0;i<local64.length;i+=3)uv.push(local64[i]/4.2,-local64[i+2]/4.2);
   geo.setAttribute('position',new T.Float32BufferAttribute(local64,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();geo.computeBoundingSphere();
   const localRoad=new T.Mesh(geo,streetMaterial('asphalt_04',4.2,.52,0xc0bdb3));
   localRoad.name='Einmündung Breite Straße · texturierte Fahrbahn';localRoad.receiveShadow=true;scene.add(localRoad);
  }

  if(approach85.length){
   const geo=new T.BufferGeometry(),uv=[];
   for(let i=0;i<approach85.length;i+=3)uv.push(approach85[i]*.60,approach85[i+2]*.60);
   geo.setAttribute('position',new T.Float32BufferAttribute(approach85,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
   const localRoad=new T.Mesh(geo,streetMaterial('asphalt_02',3.3,.33,0xb4ac9f));
   localRoad.name='Berblingerstraße · anschließende Fahrbahnen';localRoad.receiveShadow=true;scene.add(localRoad);
  }

 }
 drapedRoads35(roads.filter(r=>!r.bridge));

 // Two checked crossings share the exact approach edges. Each strip is
 // clipped to the terrain grid before it is lifted, so the shared edge also
 // agrees in height along the full width, not just at its two corners.
 function joinedBridge43(item){
  if(!joinedBridgeNames43.has(item.name)||item.points.length!==2)return false;
  const [a,b]=item.points.map(xy),dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);
  if(L<.01)return false;
  const ux=dx/L,uz=dz/L,nx=-uz,nz=ux,w=item.width*.5;
  const ribs=[a,b].map(p=>{
   const rib=roadEnds43.get(endKey43(p))?.find(e=>e.name===item.name)?.rib;
   return rib?.slice().sort((v,q)=>(q[0]-v[0])*nx+(q[1]-v[1])*nz);
  });
  if(ribs.some(r=>!r))return false;
  const ramp=Math.min(2.4,L*.23),count=Math.ceil(L/.45);
  function rib(t){
   const x=a[0]+dx*t,z=a[1]+dz*t;
   const nominal=[[x+nx*w,z+nz*w],[x-nx*w,z-nz*w]];
   const side=t<.5?0:1,p=side?b:a;
   const k=1-T.MathUtils.smoothstep(Math.min(t,1-t)*L,0,ramp);
   return nominal.map((v,j)=>[v[0]+k*(ribs[side][j][0]-p[0]-(j?-1:1)*nx*w),
                             v[1]+k*(ribs[side][j][1]-p[1]-(j?-1:1)*nz*w)]);
  }
  function inwardDistance(p,r){
   const [q,v]=r,ex=v[0]-q[0],ez=v[1]-q[1];
   return Math.abs(ex*(p[1]-q[1])-ez*(p[0]-q[0]))/Math.hypot(ex,ez);
  }
  const pos=[],rgb=[],begin=h(...a),end=h(...b);
  for(let i=0;i<count;i++){
   const [p,q]=rib(i/count),[r,s]=rib((i+1)/count);
   for(const tri of [[p,r,q],[q,r,s]]){
    const g=terrainCover(tri,roadLift35,()=>[0,0]),v=g.attributes.position.array;
    for(let j=0;j<v.length;j+=3){
     const x=v[j],z=v[j+2],baseY=v[j+1],t=T.MathUtils.clamp(((x-a[0])*ux+(z-a[1])*uz)/L,0,1);
     const blend=T.MathUtils.smoothstep(Math.min(...ribs.map(r=>inwardDistance([x,z],r))),0,ramp);
     const lifted=Math.max(baseY,T.MathUtils.lerp(begin,end,t)+.25,baseY+.185);
     pos.push(x,T.MathUtils.lerp(baseY,lifted,blend),z);
     rgb.push(asphalt.r,asphalt.g,asphalt.b);
    }
    g.dispose();
   }
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geom.computeVertexNormals();
  const mesh=new T.Mesh(geom,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.96}));
  mesh.name='Brücke · '+item.name;mesh.receiveShadow=true;mesh.userData.sharedRibs=ribs;
  aerialBridges.add(mesh);modeledBridges43.add(item.name);
  return true;
 }
 surface(roads.filter(r=>r.bridge&&!joinedBridge43(r)),aerialBridges,'road');
 surface(waterways,hydro,'water',.87);surface(tracks,railGroup,'rail');
// Street View August 2023 / DOP20, reconstructed visual dimensions, not surveyed.
function bachBridgeDetail44({T,scene,h,roadY=(x,z)=>h(x,z)+.15}){
 const group=new T.Group();group.name='Bachstraße · Geländer und Geranienkästen';scene.add(group);
 const pieces={sill:[],steel:[],box:[],leaf:[],flower:[]}, V=(x,y,z)=>new T.Vector3(x,y,z);
 const specs={
  sill:[new T.BoxGeometry(1,1,1),{color:0x858078,roughness:.95}],
  steel:[new T.CylinderGeometry(1,1,1,8),{color:0xb4b9b8,roughness:.39,metalness:.55}],
  box:[new T.BoxGeometry(1,1,1),{color:0x40342e,roughness:.85}],
  leaf:[new T.IcosahedronGeometry(1,0),{color:0x718758,roughness:1}],
  flower:[new T.IcosahedronGeometry(1,0),{color:0xc03949,roughness:1}]
 };
 const dummy=new T.Object3D(),up=V(0,1,0),rand=(k)=>{const a=Math.sin(k*91.743+34.211)*43758.5453;return a-Math.floor(a);};
 for(const [side,[a,b]] of Object.entries({north:[[120.47,38.65],[126.33,41.69]],south:[[115.92,42.66],[122.18,45.92]]})){
  const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),nx=-dz/l,nz=dx/l,angle=-Math.atan2(dz,dx);
  const midX=(a[0]+b[0])/2,midZ=(a[1]+b[1])/2;
  const [ys,ye]=[a,b].map(([x,z])=>roadY(x+nx*(side==='north'?.25:-.25),z+nz*(side==='north'?.25:-.25))+.055);
  const point=(t,off=0,raise=0)=>V(a[0]+dx*t+nx*off,ys+(ye-ys)*t+raise,a[1]+dz*t+nz*off);
  function beam(kind,t1,t2,height,w,d,off=0){
   const o=point((t1+t2)*.5,off,height);dummy.position.copy(o);dummy.rotation.set(0,angle,0);dummy.scale.set((t2-t1)*l,w,d);dummy.updateMatrix();pieces[kind].push({m:dummy.matrix.clone()});
  }
  function tube(p,q,r){
   const v=q.clone().sub(p);dummy.position.copy(p).addScaledVector(v,.5);dummy.quaternion.setFromUnitVectors(up,v.clone().normalize());dummy.scale.set(r,v.length(),r);dummy.updateMatrix();pieces.steel.push({m:dummy.matrix.clone()});
  }
  const spans=Math.ceil(l/1.26);
  for(let i=0;i<spans;i++)beam('sill',i/spans,(i+1)/spans,-.025,.16,.22);
  for(let i=0;i<=spans;i++)tube(point(i/spans,.0,.04),point(i/spans,.0,.91),.023);
  for(const [height,r] of [[.92,.028],[.59,.019],[.27,.019]])tube(point(0,0,height),point(1,0,height),r);
  const offset=side==='north'?-.10:.10;
  for(const t of [.4,.59]){
   beam('box',t-.057,t+.057,.73,.19,.23,offset);
   for(let j=0;j<20;j++){
    const seed=j+Math.floor(t*100)+(side==='north'?0:90);
    const tt=t+(rand(seed)-.5)*.11,off=offset+(rand(seed+201)-.5)*.23;
    const c=point(tt,off,.83+rand(seed+700)*.11);
    for(const kind of j%2===0?['leaf','flower']:['leaf']){
     dummy.position.copy(c);if(kind==='flower')dummy.position.y+=.05;
     dummy.rotation.set(0,rand(seed+322)*6,0);
     const k=kind==='flower'?.046:.086;dummy.scale.set(k*1.12,k,k);dummy.updateMatrix();
     pieces[kind].push({m:dummy.matrix.clone(),colour:kind==='flower'?new T.Color().setHSL(.94+rand(seed+271)*.07,.6,.40+rand(seed+260)*.19):null});
    }
   }
  }
 }
 for(const [key,items] of Object.entries(pieces)){
  const [g,opt]=specs[key];
  const mat=new T.MeshStandardMaterial(key==='flower'?{...opt,color:0xffffff}:opt);
  const mesh=new T.InstancedMesh(g,mat,items.length);mesh.name='Bachstraße · '+key;mesh.receiveShadow=key==='sill';
  items.forEach(({m,colour},i)=>{mesh.setMatrixAt(i,m);if(colour)mesh.setColorAt(i,colour);});
  mesh.computeBoundingSphere();group.add(mesh);
 }
 return group;
}

 // Lane and transverse rail positions come from different reference layers.
 // Rebuild the narrow walkable margins between them, rather than floating
 // rails outside the draped OSM carriageway.
 function bridgeMargins44(name, lines){
  const deck=aerialBridges.getObjectByName('Brücke · '+name);
  if(!deck)return ()=>undefined;
  const walk=new T.MeshStandardMaterial({color:name==='Bachstraße'?0x777269:0xa8a496,side:T.DoubleSide,roughness:.96});
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
  const top=(x,z)=>{ray.ray.origin.set(x,100,z);return ray.intersectObject(deck,false)[0]?.point.y;};
  const item=roads.find(r=>r.bridge&&r.name===name),[a,b]=item.points.map(xy);
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,nx=-dz,nz=dx;
  const center=(x,z)=>T.MathUtils.clamp((x-a[0])*dx+(z-a[1])*dz,0,L);
  const cuts=[],marginVerts=[];
  for(const [p,q] of lines){
   const mx=(p[0]+q[0])*.5,mz=(p[1]+q[1])*.5,d=(mx-a[0])*nx+(mz-a[1])*nz;
   const side=Math.sign(d)||1,positions=[];
   const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.38);
   const inner=(x,z)=>{const u=center(x,z);return [a[0]+dx*u+nx*side*2.35,a[1]+dz*u+nz*side*2.35]};
   const y=(x,z)=>{const [u,v]=inner(x,z),t=center(x,z);return top(u,v)??top(a[0]+dx*t,a[1]+dz*t)??h(x,z)+.04;};
   for(let j=0;j<=n;j++){
    const t=j/n,x=T.MathUtils.lerp(p[0],q[0],t),z=T.MathUtils.lerp(p[1],q[1],t);
    const [u,v]=inner(x,z),Y=y(x,z),root=Math.max(Y, h(x,z)+.045);
    const delta=Math.min(.025,root-Y);
    const taper=T.MathUtils.smoothstep(Math.min(t,1-t),0,.19);
    const edgeX=x+nx*side*.17,edgeZ=z+nz*side*.17;
    cuts.push({x,z,y:Y+delta});
    const row=[[u,Y-.005,v],[edgeX,Y+delta+.043*taper,edgeZ],[edgeX,Y-.105*taper,edgeZ]];
    if(j){
     const prev=positions.at(-1),geo=marginVerts;
     geo.push(...prev[0],...row[0],...prev[1],...prev[1],...row[0],...row[1],
              ...prev[1],...row[1],...prev[2],...prev[2],...row[1],...row[2]);
    }
    positions.push(row);
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(marginVerts,3));
  geo.computeVertexNormals();const mesh=new T.Mesh(geo,walk);mesh.name=name+' · Brückenrand und Seitenblende';
  mesh.receiveShadow=true;scene.add(mesh);
  return (x,z)=>{
   const nearest=cuts.reduce((p,q)=>!p||Math.hypot(q.x-x,q.z-z)<Math.hypot(p.x-x,p.z-z)?q:p,null);
   return top(x,z)??(nearest&&Math.hypot(nearest.x-x,nearest.z-z)<1?nearest.y:h(x,z)+.035);
  };
 }
 const bachEdges44=[[[120.47,38.65],[126.33,41.69]],[[115.92,42.66],[122.18,45.92]]];
 const northEdges44=[[[166.65,-112.54],[176.62,-112.42]],[[169.97,-106.15],[179,-106.10]]];
 const bachHeight44=bridgeMargins44('Bachstraße',bachEdges44);
 const northHeight44=bridgeMargins44('Hintere Straße',northEdges44);
 bachBridgeDetail44({T,scene,h,roadY:bachHeight44});
 function northBridgeDetail44(){
  const g=new T.Group();g.name='Hintere Straße · verzinkte Saubachgeländer';scene.add(g);
  const metal=[],stone=[],paint=[];
  for(const [[x,z],[u,v]] of northEdges44){
   const L=Math.hypot(u-x,v-z), angle=-Math.atan2(v-z,u-x);
   const ya=northHeight44(x,z),yb=northHeight44(u,v);
   const at=t=>[T.MathUtils.lerp(x,u,t),T.MathUtils.lerp(ya,yb,t),T.MathUtils.lerp(z,v,t)];
   const box=(out,t,H,sx,sy,sz,pitch=0)=>{const [X,Y,Z]=at(t);out.push([X,Y+H,Z,sx,sy,sz,angle,pitch]);};
   const n=Math.ceil(L/.29),p=Math.ceil(L/1.72),pitch=Math.atan2(yb-ya,L),long=Math.hypot(L,yb-ya);
   box(stone,.5,.005,long,.18,.23,pitch);
   box(metal,.5,.98,long,.055,.061,pitch);
   box(metal,.5,.192,long,.036,.038,pitch);
   for(let i=0;i<=p;i++)box(metal,i/p,.55,.072,.91,.072);
   for(let i=1;i<n;i++)box(metal,i/n,.58,.022,.78,.023);
  }
  const scenery=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0)),deck=aerialBridges.getObjectByName('Brücke · Hintere Straße');
  for(let x=162.5;x<=186;x+=1.75){
   const z=-107.07;scenery.ray.origin.set(x,100,z);
   const candidates=[deck,...bridgeApproaches44.children.filter(m=>m.name.startsWith('Hintere Straße'))].filter(Boolean);
   const y=scenery.intersectObjects(candidates,false)[0]?.point.y;
   if(Number.isFinite(y))paint.push([x,y+.012,z,.70,.003,.095,0]);
  }
  const geom=new T.BoxGeometry(1,1,1),obj=new T.Object3D();
  for(const [data,material] of [[metal,{color:0xb1baba,metalness:.48,roughness:.43}],[stone,{color:0xc2bdb0,roughness:.96}],[paint,{color:0xe9e5db,roughness:.86}]]){
   if(!data.length)continue;
   const mesh=new T.InstancedMesh(geom,new T.MeshStandardMaterial(material),data.length);
   for(const [i,[x,y,z,sx,sy,sz,r,pitch=0]] of data.entries()){obj.position.set(x,y,z);obj.scale.set(sx,sy,sz);obj.rotation.set(0,r,pitch,"YZX");obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);}
   mesh.receiveShadow=true;mesh.computeBoundingSphere();g.add(mesh);
  }
 }
 northBridgeDetail44();
 $('water').hidden=!waterways.length;$('water').onclick=()=>{hydro.visible=!hydro.visible;$('water').setAttribute('aria-pressed',String(hydro.visible));};
 const photoButton=$('photo');
 let nearPhotos=[];
 if(orthophoto)for(const [url,box] of [[photoDetail,[9.85495,48.15473,9.85727,48.15565]],[photoNorth,[9.85625,48.15529,9.85800,48.15625]],[photoSouth,[9.8555,48.1539,9.8572,48.15474]]]){
   new T.TextureLoader().load(url,tex=>{
    tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    const [xa,zb]=xy([box[0],box[3]]),[xb,za]=xy([box[2],box[1]]);
    const g=terrainCover([[xa,zb],[xb,zb],[xb,za],[xa,za]],.032,(x,z)=>[(x-xa)/(xb-xa),1-(z-zb)/(za-zb)]);
    const m=new T.MeshStandardMaterial({map:tex,transparent:true,roughness:1,depthWrite:false,color:0xdfdfdf});
    const nearPhoto=new T.Mesh(g,m);nearPhoto.receiveShadow=true;nearPhoto.renderOrder=url===photoNorth?2:1;nearPhoto.visible=photoButton.getAttribute('aria-pressed')==='true';scene.add(nearPhoto);nearPhotos.push(nearPhoto);
   },undefined,()=>console.warn('Nah-Luftbild nicht geladen'));
 }
 if(orthophoto){
  new T.TextureLoader().load(orthophoto,tex=>{
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
   const imageMaterial=new T.MeshBasicMaterial({map:tex,toneMapped:false});
   let photoOn35=false;
   const apply=(enabled)=>{photoOn35=enabled;for(const tile of terrainTiles35.children)tile.material=enabled?imageMaterial:groundMat;for(const n of nearPhotos)n.visible=enabled;roadGroup.visible=!enabled;railGroup.visible=!enabled;photoButton.setAttribute('aria-pressed',String(enabled));photoButton.textContent=enabled?'▣ Luftbild an':'▧ Luftbild aus';};
   photoButton.disabled=false;photoButton.onclick=()=>apply(!photoOn35);apply(true);
  },undefined,()=>{photoButton.textContent='Luftbild nicht geladen';});
 }else{photoButton.hidden=true;}
 const walls=new T.MeshStandardMaterial({color:0xe9d9bc}),roofs=[0x865647,0x995f50,0x7d746a,0xa7735c,0x6d7068].map(color=>new T.MeshStandardMaterial({color}));const meshes=[];let estimated=0;
 for(const b of buildings){const pts=(b.points??[]).map(xy);if(pts.length<3)continue;
 if(b===buildings[1]&&b.points?.length===4&&b.points[0][0]===9.8529191)continue;
 const shape=new T.Shape(pts.map(([x,z])=>new T.Vector2(x,-z)));const known=Number.isFinite(b.height)&&b.height>0;if(!known)estimated++;
 const depth=known?b.height:({garage:3,garages:3,shed:3.3,church:12,industrial:8,barn:7}[b.kind]||6.5);
 const y=pts.reduce((a,[x,z])=>Math.min(a,h(x,z)),Infinity);
 const foundation35=.15,g=new T.ExtrudeGeometry(shape,{depth:depth+foundation35,bevelEnabled:false});g.rotateX(-Math.PI/2);
 g.translate(0,y-foundation35,0);
 const m=new T.Mesh(g,[roofs[Math.abs(Math.round(pts[0][0]*113+pts[0][1]*171))%roofs.length],walls]);m.userData.foundation={ground:y,base:y-foundation35,roof:y+depth};m.userData.label=(b.name??'Gebäude')+' · '+(known?depth+' m laut Datensatz':depth+' m geschätzt');scene.add(m);meshes.push(m);}

 // Build one shared mesh per material class for the LoD2 wall and roof faces.
 // The original plane of each polygon is preserved when triangulating.
 const loci={}, cityBatches=Array.from({length:6},()=>({positions:[],colors:[],owners:[]}));
 const roofPalette=[0x944c34,0xae694f,0x8e5142,0x695a55,0x665956,0x946751,0xa35d49].map(x=>new T.Color(x));
 const wallPalette=[0xe9ddd0,0xcac1b2,0xe5ccab,0xc6b7a4,0xe3dbc8].map(x=>new T.Color(x));
 const churchRoofColor=new T.Color(0x875646),churchWallColor=new T.Color(0xf0ede1);
 const labels=[];let roofFaces=0;
 function addSurface(flatRings, bucket, col, owner){
   const verts=flatRings.map(flat=>Array.from({length:flat.length/3},(_,i)=>new T.Vector3(...flat.slice(3*i,3*i+3))));
   const polygon=verts[0], normal=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3();
   for(let i=1;i<polygon.length-1;i++){a.subVectors(polygon[i],polygon[0]);b.subVectors(polygon[i+1],polygon[0]);normal.add(a.cross(b));}
   if(normal.lengthSq()<1e-10)return 0;
   const abs=[Math.abs(normal.x),Math.abs(normal.y),Math.abs(normal.z)],axis=abs.indexOf(Math.max(...abs));
   const flat=verts.map(r=>r.map(v=>axis===0?new T.Vector2(v.y,v.z):axis===1?new T.Vector2(v.x,v.z):new T.Vector2(v.x,v.y)));
   const tris=T.ShapeUtils.triangulateShape(flat[0],flat.slice(1));const V=verts.flat();
   for(const tri of tris){
    const pa=V[tri[0]],pb=V[tri[1]],pc=V[tri[2]];a.subVectors(pb,pa);b.subVectors(pc,pa);
    const reverse=a.cross(b).dot(normal)<0;
    for(const v of (reverse?[pa,pc,pb]:[pa,pb,pc])){bucket.positions.push(v.x,v.y,v.z);bucket.colors.push(col.r,col.g,col.b);}
    bucket.owners.push(owner);
   }return tris.length;
 }
 // These two LoD2 solids represent the same bridge decks, not adjacent
 // buildings. Leaving their roof faces visible blocks the rebuilt carriageway.
 const lodBridge43={'DEBW_B010000BSbt':'Bachstraße','DEBW_B010000BQBf':'Hintere Straße'};
 for(const [id,height,name,parts] of city){
  if(modeledBridges43.has(lodBridge43[id])||id==='DEBW_001000c21pp'||id==='DEBW_001000c21pg'||id==='DEBW_001000rZDcX')continue;
  let hash=0;for(let i=0;i<id.length;i++)hash=(Math.imul(31,hash)+id.charCodeAt(i))>>>0;
  let sx=0,sz=0,sc=0;
  const owner=labels.push((name||'Gebäude')+' · LGL LoD2'+(height>0?' · '+height.toLocaleString('de-DE',{maximumFractionDigits:1})+' m':''))-1;
  const sampled=roofSamples[id]!==undefined,localRoof=sampled?new T.Color(roofSamples[id]):null;
  for(const [face,[kind,rawRings]] of parts.entries()){
   if(id==='DEBW_001000c21sp'&&[8,9].includes(face))continue;
   if(id==='DEBW_001000c21so'&&[10,11].includes(face))continue;
   if(id==='DEBW_001000c21qo'&&face===3)continue;
   if(id==='DEBW_001000c21pY'&&[0,8].includes(face))continue;
   if(id==='DEBW_001000pJAZX'&&[1,3,4].includes(face))continue;
   if(id==='DEBW_001000c21q6'&&[2,9,13,14,15].includes(face)){if(kind===2)roofFaces++;continue;}
   if(id==='DEBW_001000c21o9'&&[0,6,7].includes(face)){if(kind===2)roofFaces++;continue;}
   if(id==='DEBW_001000c21RX'&&[8,9].includes(face)){roofFaces++;continue;}
   if(id==='DEBW_001000c21q8'&&[3,4,7,8].includes(face)){if(kind===2)roofFaces++;continue;}
   if(id==='DEBW_001000c21q9'&&face===2)continue;
   if(id==='DEBW_001000c21qg'&&[0,3,5,6,10,13,27,28].includes(face)){if(kind===2)roofFaces++;continue;}
   if(id==='DEBW_001000c21qe'&&[0,1,2,4,6,7,8].includes(face)){if(kind===2)roofFaces++;continue;}
   if(id==='DEBW_001000c21qd'&&[8,11,17,32].includes(face)){if(kind===2)roofFaces++;continue;}
   if(id==='DEBW_001000c21qi'){if(kind===2)roofFaces++;continue;}
   if(id==='DEBW_001000c21qh'&&[4,7,10,12,13].includes(face)){if(kind===2)roofFaces++;continue;}
   if(id==='DEBW_001000c21qk'){if(kind===2)roofFaces++;continue;}
   if(id==='DEBW_001000ic3k3'){if(kind===2)roofFaces++;continue;}
   if(id==='DEBW_001000hbeZr'){if(kind===2)roofFaces++;continue;}
   if(id==='DEBW_001000c21zG'&&[0,1,2,3,7,8,9].includes(face)){if(kind===2)roofFaces++;continue;}
   if(id==='DEBW_001000ic3kb'||id==='DEBW_001000pJB0j'){if(kind===2)roofFaces++;continue;}
   if(id==='DEBW_001000c21vw'&&[6,7,8].includes(face))continue;
   if(id==='DEBW_001000hbeZx'&&[6,7,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24].includes(face)){if(kind===2)roofFaces++;continue;}
   if(id==='DEBW_001000hbeZw'&&face===6)continue;
   if(id==='DEBW_001000ic3lg'&&[3,5].includes(face))continue;
   if(id==='DEBW_001000c21zF'&&[0,3,5,6,7].includes(face)){if(kind===2)roofFaces++;continue;}
   if(id==='DEBW_001000c21S9'&&[3,6].includes(face))continue;
   if((id==='DEBW_001000c21vk'&&parts.length===10)||(['DEBW_001000c21vl','DEBW_001000c21vt'].includes(id)&&parts.length===5)){if(kind===2)roofFaces++;continue;}
   if((id==='DEBW_001000rZDcO'&&parts.length===9)||(id==='DEBW_001000rZDdx'&&parts.length===5)){if(kind===2)roofFaces++;continue;}
   if(id==='DEBW_001000rZDdy'&&parts.length===7&&face===4)continue;
   if((id==='DEBW_001000c21vu'&&parts.length===18)||(id==='DEBW_001000c21vv'&&parts.length===10)){if(kind===2)roofFaces++;continue;}
   if(id==='DEBW_001000c21vo'&&parts.length===62){if(kind===2)roofFaces++;continue;}
   if(id==='DEBW_001000c21vx'&&[0,1,2,6].includes(face)){if(kind===2)roofFaces++;continue;}
   if(id==='DEBW_001000pJB07'){if(kind===2)roofFaces++;continue;}

   if(id==='DEBW_001000c21qh'&&[5,6].includes(face))continue;
   if(id==='DEBW_001000c21ow'){if(kind===2)roofFaces++;continue;}
   if(id==='DEBW_001000c21ox'&&[0,1,3,10,13].includes(face)){if(face===13)roofFaces++;continue;}
   if(id==='DEBW_001000c21oq'&&[0,9,16,18].includes(face)){if(kind===2)roofFaces++;continue;}
   if(id==='DEBW_001000c21op'&&[1,17].includes(face)){if(kind===2)roofFaces++;continue;}
   if(id==='DEBW_001000c21pZ'&&[0,8].includes(face)){if(face===8)roofFaces++;continue;}
   if(id==='DEBW_001000c21pO'&&[1,2,3,13].includes(face)){if(face===13)roofFaces++;continue;}
   if(id==='DEBW_001000c21pj'&&[0,1,4].includes(face))continue;
   if((id==='DEBW_001000c21o3'&&[15,16].includes(face))||(id==='DEBW_001000c21nZ'&&face===3))continue;
   const churchTower=name==='St. Blasius';
   if(churchTower&&[19,20,21,22,47].includes(face))continue; // Porch only; reconstructed below.
   // LoD2 west tower is the narrow shell (walls 24–30, roofs 48–51).
   // Retain only the nave's low return closing the south-west roof junction.
   if(churchTower&&[25,27,28,29,48,49,50,51].includes(face))continue;
   const rings=churchTower&&[24,26,30].includes(face)?rawRings.map(r=>r.map((v,i)=>i%3===1?Math.min(v,21.97+(25.2-21.97)*T.MathUtils.clamp((-r[i+1]-67.5)/2.71,0,1)):v)):rawRings;
   if(id==='DEBW_001000ijNus'||(id==='DEBW_001000c21qC'&&[0,2,4].includes(face))||(id==='DEBW_001000c21qF'&&[0,2,3].includes(face))||(id==='DEBW_001000c21qB'&&[0,1,2,3,4,5,7,8,9,10,12].includes(face))||(id==='DEBW_001000c21qA'&&[0,2,3,4,6,9].includes(face))||(id==='DEBW_001000c21qQ'&&face===9)||(id==='DEBW_001000c21rj'&&[4,5,8].includes(face))||(id==='DEBW_001000c21qT'&&[13,17,27,30].includes(face))||(id==='DEBW_001000c21qs'&&[15,16].includes(face))||(id==='DEBW_001000c21qr'&&(face===0||face===4))||(name==='St. Blasius'&&[3,11,32,36].includes(face))||(id==='DEBW_001000c21ql'&&[0,2,4].includes(face)))continue;
   if((id==='DEBW_001000c21si'&&[3,5,6].includes(face))||(id==='DEBW_001000c21su'&&[0,1,3].includes(face))||(id==='DEBW_001000c21sh'&&face===2)||(id==='DEBW_001000c21sv'&&face===3))continue;
   const roof=kind===2,batch=cityBatches[name==='St. Blasius'?(roof?3:2):sampled?(roof?5:4):Number(roof)];
   // The former LoD2 porch ran all the way up to the nave facade's
   // lower edge. Its lower replacement hip exposes this missing strip.
   if(churchTower&&face===10)addSurface([[51.34,13.63,-67.5,57.4,13.63,-67.97,57.4,19.57,-67.97,51.34,19.57,-67.5]],batch,churchWallColor,owner);
   if(addSurface(rings,batch,name==='St. Blasius'?(roof?churchRoofColor:churchWallColor):(roof?(id==='DEBW_001000c21S9'?new T.Color(0x989d9a):localRoof||roofPalette[hash%roofPalette.length]):(id==='DEBW_001000c21qT'?new T.Color(0xe4e1d6):wallPalette[hash%wallPalette.length])),owner)&&roof)roofFaces++;
   if(name)for(let i=0;i<rings[0].length;i+=3){sx+=rings[0][i];sz+=rings[0][i+2];sc++;}
  }
  if(name&&sc)loci[name]=[sx/sc,sz/sc];
 }
 for(const batch of cityBatches){
  if(!batch.positions.length)continue;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(batch.positions,3));g.setAttribute('color',new T.Float32BufferAttribute(batch.colors,3));g.computeVertexNormals();g.computeBoundingSphere();
  let material;
  if([2,3,4,5].some(i=>cityBatches[i]===batch)){
   const isRoof=batch===cityBatches[3]||batch===cityBatches[5],local=batch===cityBatches[4]||batch===cityBatches[5];
   const meters=isRoof?2.45:3.3;
   material=isRoof?streetMaterial('roof_tiles_14',meters,.68,0xe6cbb9):streetMaterial('plastered_wall',meters,.28,0xe8e5de);const uv=[];
   if(local){material.vertexColors=true;material.color.setHex(0xf4eee8);if(isRoof){material.color.setHex(0xf7ece1);material.normalScale.set(.45,.45);}}
   const p=g.attributes.position,n=g.attributes.normal;
   for(let i=0;i<p.count;i++){const side=Math.abs(n.getX(i))>Math.abs(n.getZ(i)),span=side?p.getX(i):p.getZ(i);uv.push((side?p.getZ(i):p.getX(i))/meters,(isRoof?span*Math.abs(n.getY(i))-p.getY(i)*(side?n.getX(i):n.getZ(i))*Math.sign(n.getY(i)):p.getY(i))/meters);}
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  } else material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.92});
  const m=new T.Mesh(g,material);if([2,3,4,5].some(i=>cityBatches[i]===batch))m.castShadow=m.receiveShadow=true;m.userData.owners=batch.owners;scene.add(m);meshes.push(m);
 }
 if(trees.length){
  const simplifiedTrees=trees.filter(([lon,lat])=>{const [x,z]=xy([lon,lat]);return !(Math.hypot(x-309.7638,z+137.348)<.70||loci['St. Blasius']&&[[43.8,-77.3],[62.8,-85.1],[79.9,-100.9],[92.8,-93.7],[92.69,-98.72],[93.4,-52.7]].some(([u,v])=>Math.hypot(u-x,v-z)<.7)||loci['St. Blasius']&&[[76.5,-27.86,2.1],[75.54,-21.04,1.8],[86.95,-77.7,.95],[89.73,-83.3,1.0],[90.18,-87.12,.85],[34.5,67.0,1.3],[39.86,60.65,2.1],[12.95,50.50,2.4]].some(([u,v,r])=>Math.hypot(u-x,v-z)<r));});
  const bark=new T.InstancedMesh(new T.CylinderGeometry(.13,.21,1,6),new T.MeshStandardMaterial({color:0x735640}),simplifiedTrees.length);
  const canopy=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:0xffffff,roughness:.94}),simplifiedTrees.length*2);
  const ta=new T.Object3D(),colors=[0x3d602d,0x52773a,0x5d7c3d,0x466731,0x35582e,0x618444].map(c=>new T.Color(c));
  for(let i=0;i<simplifiedTrees.length;i++){
   const [lon,lat,H]=simplifiedTrees[i],p=xy([lon,lat]),Y=h(...p),x=p[0],z=p[1],R=T.MathUtils.clamp(H*.215,1.25,4.4);
   ta.position.set(x,Y+H*.23,z);ta.scale.set(.65+H*.03,H*.47,.65+H*.03);ta.rotation.set(0,i*1.7,0);ta.updateMatrix();bark.setMatrixAt(i,ta.matrix);
   for(let j=0;j<2;j++){ta.position.set(x+(j-.5)*R*.48,Y+H*(.72+j*.075),z+Math.cos(i)*R*j*.4);ta.scale.set(R*(1-j*.26),H*(.3-j*.04),R*(.91-j*.11));ta.rotation.y=i*2.39+j;ta.updateMatrix();canopy.setMatrixAt(i*2+j,ta.matrix);canopy.setColorAt(i*2+j,colors[(i+j)%colors.length]);}
  }
  scene.add(bark,canopy);
 }
 const fmt=x=>x.toLocaleString('de-DE');
 $('status').textContent=fmt(city.length+buildings.length)+' Gebäude · '+fmt(trees.length)+' Baumkronen';
 $('quality').textContent=(valid?'Gelände aus '+(terrain.product||'Höhendaten')+'; Höhenmaßstab 1:1. Kirchumfeld und Südhöfe: DGM1 im 1-m-Raster, auf etwa 8 m im weiteren Ortsmodell. ':'Keine Höhendaten geladen. ')+fmt(roofFaces)+' amtliche LoD2-Dachflächen. Dachfarben und Fassaden sind stilisiert. '+fmt(terrainTiles35.children.length)+' Geländekacheln mit gemeinsamen Rändern; Straßen folgen den Geländedreiecken.  '+fmt(trees.length)+' geschätzte Baumkronen aus nDOM1 außerhalb der Gebäudeflächen; kein Baumkataster. '+estimated+' OSM-Ergänzungen mit geschätzter Höhe. Luftbild aus LGL DOP20; Wasserbreiten ohne OSM-Angabe und Brückendecks sind Näherungen. Schulstraße: Wegeverlauf nach Luftbild, Bordstein- und Gartenkantenprofile angenähert; Leuchte und Aushangkasten und ausgewählte Fassadendetails nach Kirchenfoto von 2008. Fünf Nahbäume nach nDOM1, kleinteilige Bepflanzung angenähert. Stützmauer, Geländer und Aufgang am Kirchhof nach frei nutzbaren Straßenaufnahmen und DOP20, Abmessungen geschätzt. Der Anschluss Schulstraße–Hauptstraße ist nach DOP20 und Straßenaufnahmen modelliert; keine Vermessung der Bordsteinhöhen. Nah-Luftbild für das Kirchumfeld, Nachbardachfarben aus DOP20 abgeleitet; deren Fassaden sind weiterhin angenähert. Materialien: Poly Haven (CC0), keine Vor-Ort-Materialvermessung.';
 $('height-credit').textContent=valid?'LGL · DGM1 / LoD2 / nDOM1 / DOP20 · dl-de/by-2-0':'Gelände vorerst flach';
 const churchGroup=new T.Group();churchGroup.name='St. Blasius: Fotoreferenz Südseite';scene.add(churchGroup);
 if(loci['St. Blasius']){
  const plaster=new T.MeshStandardMaterial({color:0xe6e1d3,roughness:.92}), frameMat=new T.MeshStandardMaterial({color:0xa7a08c,roughness:.94});
  const dark=new T.MeshStandardMaterial({color:0x303531,roughness:.88}), pane=new T.MeshStandardMaterial({color:0x515954,roughness:.36,metalness:.1});
  const clockFace=new T.MeshStandardMaterial({color:0x2d3530,roughness:.72}), gilt=new T.MeshStandardMaterial({color:0xc2a767,roughness:.61});
  const doorMat=new T.MeshStandardMaterial({color:0x4d4438,roughness:.9});
  const box=(x,y,z,wx,hy,dz,mat=plaster,rotation=0)=>{const a=new T.Mesh(new T.BoxGeometry(wx,hy,dz),mat);a.position.set(x,y,z);a.rotation.y=rotation;churchGroup.add(a);return a;};
  // Kauk0r's south-west photograph (2008): dark square clock plates with
  // gold numerals at gable bases. Fine dimensions and clock time are modelled.
  function dial(x,y,z,rot,side){
   const g=new T.Group();g.name='St. Blasius · quadratisches Zifferblatt '+side;
   g.rotation.y=rot;g.position.set(x,y,z);churchGroup.add(g);
   const detail=(w,h,d,x,y,z,mat,roll=0)=>{
    const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);
    m.position.set(x,y,z);m.rotation.z=roll;g.add(m);return m;
   };
   const border=1.89,half=border/2-.022;
   detail(border,border,.072,0,0,.03,clockFace);
   for(const v of [-1,1]){
    detail(border,.034,.014,0,v*half,.071,gilt);
    detail(.034,border,.014,v*half,0,.071,gilt);
   }
   for(const r of [.628,.863]){
    const rim=new T.Mesh(new T.RingGeometry(r-.012,r+.011,56),gilt);
    rim.position.z=.071;g.add(rim);
   }
   // Roman-hour marks are drawn from small solid strokes, not from photo text.
   const hours=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'];
   for(let i=0;i<12;i++){
    const a=i*Math.PI/6,dx=Math.sin(a),dy=Math.cos(a),r=.745;
    const label=new T.Group();label.position.set(dx*r,dy*r,.075);
    label.rotation.z=-a;g.add(label);
    const text=hours[i],dw=.042,seg=(x1,y1,x2,y2)=>{
     const h=Math.hypot(x2-x1,y2-y1);
     const m=new T.Mesh(new T.BoxGeometry(.012,h,.009),gilt);
     m.position.set((x1+x2)/2,(y1+y2)/2,0);
     m.rotation.z=Math.atan2(-(x2-x1),y2-y1);
     label.add(m);
    };
    [...text].forEach((ch,j)=>{
     const b=(j-(text.length-1)/2)*dw,t=.078;
     if(ch==='I')seg(b,-t/2,b,t/2);
     if(ch==='V'){seg(b-.015,t/2,b,-t/2);seg(b+.015,t/2,b,-t/2);}
     if(ch==='X'){seg(b-.015,t/2,b+.015,-t/2);seg(b+.015,t/2,b-.015,-t/2);}
    });
   }
   for(const [a,length,w] of [[1.13,.53,.056],[-2.62,.73,.041]]){
    detail(w,length,.023,Math.sin(a)*(length*.5-.045),Math.cos(a)*(length*.5-.045),.092,gilt,-a);
    const tip=new T.Mesh(new T.ConeGeometry(w*.75,.13,4),gilt);
    tip.position.set(Math.sin(a)*(length-.044),Math.cos(a)*(length-.044),.092);tip.rotation.z=-a;g.add(tip);
   }
   const pin=new T.Mesh(new T.SphereGeometry(.067,10,7),gilt);
   pin.scale.z=.35;pin.position.z=.107;g.add(pin);
   bakeStaticDetails(g);
  }
  // Existing plan and body height are retained. The photographed openings
  // are negative space in the plaster, with short stone returns and dark backs.
  const west=-Math.PI/2;
  const xl=49.95,xr=54.76,zc=-72.68,zt=-75.41,zb=-69.97,xc=(xl+xr)/2, low=36.35,ridge=39.15;
  const towerBody=new T.Group();towerBody.name='St. Blasius · eindeutiger Turmkörper';churchGroup.add(towerBody);
  const towerStone=new T.MeshStandardMaterial({color:0xb8ae96,roughness:.89});
  const towerPutz59=streetMaterial('plastered_wall',2.45,.37,0xe5dfcf);
  const bellBlack=new T.MeshStandardMaterial({color:0x252822,roughness:.94});
  const towerTimber=new T.MeshStandardMaterial({color:0x453c32,roughness:.94});
  const shellDepth=.24;
  function bellArc(path,x,y,w,h,curve){
   path.moveTo(x-w/2,y);path.lineTo(x+w/2,y);path.lineTo(x+w/2,y+h-curve);
   path.quadraticCurveTo(x,y+h+curve,x-w/2,y+h-curve);
   path.closePath();
  }
  const slotsWest=[[-.39,29.89,.15,.71,.04],[.46,30.23,.16,.76,.04],[-.12,26.67,.17,.80,.04],[-.19,20.72,.17,.86,.04],[.08,16.75,.12,.65,.03]];
  const slotsSouth=[[.20,30.78,.30,.96,.08],[.1,26.93,.137,.74,.032],[.23,23.60,.16,.72,.035],[.33,20.12,.17,.80,.04]];
  const westBell=[[-.40,33.30,.52,1.53,.22],[.40,33.30,.52,1.53,.22]];
  const southBell=[[-.40,33.39,.53,1.49,.22],[.40,33.39,.53,1.49,.22]];
  function towerWall(x,z,rot,w,openings,bells,name){
   const g=new T.Group();g.name='Turmwand · '+name;g.position.set(x,0,z);g.rotation.y=rot;towerBody.add(g);
   const wall=new T.Shape();wall.moveTo(-w/2,13.63);wall.lineTo(w/2,13.63);wall.lineTo(w/2,low);wall.lineTo(-w/2,low);wall.closePath();
   for(const p of [...openings,...bells]){
    const hole=new T.Path();bellArc(hole,...p);wall.holes.push(hole);
   }
   // The adjoining front walls already meet at the perimeter. Remove the
   // extrusion plates on those edges (which would sit exactly on their faces);
   // retain all recessed reveal surfaces around the photographed openings.
   const solid=new T.ExtrudeGeometry(wall,{depth:shellDepth,bevelEnabled:false,curveSegments:12});
   const pp=solid.getAttribute('position'),nn=solid.getAttribute('normal'),uu=solid.getAttribute('uv');
   const pos=[],nrm=[],uv=[];
   for(let j=0;j<pp.count;j+=3){
    const same=(axis,k)=>[0,1,2].every(i=>Math.abs((axis==='x'?pp.getX(j+i):pp.getY(j+i))-k)<1e-5);
    if(same('x',w/2)||same('x',-w/2)||same('y',low)||same('y',13.63))continue;
    for(let i=j;i<j+3;i++){
     pos.push(pp.getX(i),pp.getY(i),pp.getZ(i));nrm.push(nn.getX(i),nn.getY(i),nn.getZ(i));uv.push(uu.getX(i)/2.45,uu.getY(i)/2.45);
    }
   }
   solid.dispose();
   const shell=new T.BufferGeometry();
   shell.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   shell.setAttribute('normal',new T.Float32BufferAttribute(nrm,3));
   shell.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   const wallMesh=new T.Mesh(shell,towerPutz59);
   wallMesh.name='Turmputz mit Öffnungen';wallMesh.position.z=-shellDepth;wallMesh.castShadow=true;wallMesh.receiveShadow=true;g.add(wallMesh);
   for(const [ox,oy,ow,oh,oc] of openings){
    const backing=new T.Shape();bellArc(backing,ox,oy,ow,oh,oc);
    const m=new T.Mesh(new T.ShapeGeometry(backing,9),bellBlack);
    m.position.z=-shellDepth-.007;m.name='Tiefe Lichtöffnung';g.add(m);
   }
   for(const [ox,oy,ow,oh,oc] of bells){
    const backing=new T.Shape();bellArc(backing,ox,oy,ow,oh,oc);
    const m=new T.Mesh(new T.ShapeGeometry(backing,12),bellBlack);
    m.position.z=-shellDepth-.007;g.add(m);
    const surround=new T.Shape();bellArc(surround,ox,oy-.052,ow+.16,oh+.145,oc+.035);
    const inset=new T.Path();bellArc(inset,ox,oy,ow,oh,oc);surround.holes.push(inset);
    const lip=new T.Mesh(new T.ExtrudeGeometry(surround,{depth:.054,bevelEnabled:false,curveSegments:12}),towerStone);
    lip.name='Steinerne Einfassung der Schallöffnung';lip.castShadow=true;g.add(lip);
    const shelf=new T.Mesh(new T.BoxGeometry(ow+.18,.089,.147),towerStone);
    shelf.position.set(ox,oy-.043,.035);shelf.castShadow=true;g.add(shelf);
    for(let i=0;i<6;i++){
     const louver=new T.Mesh(new T.BoxGeometry(ow-.035,.039,.090),towerTimber);
     louver.position.set(ox,oy+.15+i*.182,-.159);
     louver.rotation.x=-.30;g.add(louver);
    }
   }
   return g;
  }
  towerWall(xl,(zb+zt)/2,west,zb-zt,slotsWest,westBell,'West – paarige Schallöffnungen');
  const towerSouth=towerWall(xc,zb,0,xr-xl,slotsSouth,southBell,'Süd – paarige Schallöffnungen');
  towerWall(xr,(zb+zt)/2,Math.PI/2,zb-zt,[],[],'Ost');
  towerWall(xc,zt,Math.PI,xr-xl,[],[],'Nord');
  const southPanel=new T.Shape(),pY=26.10,topY=29.20,pW=3.82,span=pW/7;
  southPanel.moveTo(-pW/2,pY);southPanel.lineTo(pW/2,pY);southPanel.lineTo(pW/2,topY-.19);
  for(let i=0;i<7;i++){
   const k=pW/2-i*span;
   southPanel.quadraticCurveTo(k-span*.50,topY+.19,k-span,topY-.19);
  }
  southPanel.closePath();
  const panelSlit=new T.Path();bellArc(panelSlit,...slotsSouth[1]);southPanel.holes.push(panelSlit);
  const panelMesh=new T.Mesh(new T.ExtrudeGeometry(southPanel,{depth:.135,bevelEnabled:false,curveSegments:8}),plaster);
  panelMesh.name='Südlicher Blendbogenfries mit sieben Bögen';panelMesh.castShadow=true;panelMesh.receiveShadow=true;towerSouth.add(panelMesh);
  dial(xl-.037,36.69,zc,west,'West');
  dial(xc,36.69,zb+.037,0,'Süd');
  // Kauk0r's south-west view shows sloping masonry gables, not steps.
  // The footprint stays fitted to the tower body; the ridge and stone details
  // are estimated. North/east retain simple gable planes without photo claims.
  const crown41=new T.Group();crown41.name='St. Blasius · Turmkrone';churchGroup.add(crown41);
  const slate41=streetMaterial('roof_tiles_14',1.72,.47,0x423a33);slate41.side=T.DoubleSide;
  const gable41=towerPutz59.clone();gable41.side=T.DoubleSide;
  const coping41=new T.MeshStandardMaterial({color:0x9c9486,roughness:.88});
  const cap41=new T.MeshStandardMaterial({color:0x46423a,roughness:.81});
  const peak41=ridge+.60;
  const midpoint41=[xc,peak41,zc];
  const sections41=[
   {a:[xl,low,zb],m:[xc,peak41,zb],b:[xr,low,zb],out:[0,0,1],pinnacles:[0,.24,.50,.74,1]},
   {a:[xl,low,zt],m:[xl,peak41,zc],b:[xl,low,zb],out:[-1,0,0],pinnacles:[0,.26,.50,.77,1]},
   {a:[xr,low,zt],m:[xc,peak41,zt],b:[xl,low,zt],out:[0,0,-1],pinnacles:[]},
   {a:[xr,low,zb],m:[xr,peak41,zc],b:[xr,low,zt],out:[1,0,0],pinnacles:[]}
  ];
  const vec41=p=>new T.Vector3(...p);
  const mesh41=(label,pts,mat)=>{
   const g=new T.BufferGeometry(),uv=[];
   for(const [x,y,z] of pts)uv.push(mat===slate41?x/1.72:(Math.abs(pts[1][0]-pts[0][0])>.01?x:z)/1.72,mat===slate41?-z/1.72:y/1.72);
   g.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
   const m=new T.Mesh(g,mat);m.name=label;m.castShadow=true;m.receiveShadow=true;crown41.add(m);
  };
  const beam41=(a,b,w,depth,mat)=>{
   const d=b.clone().sub(a);
   const m=new T.Mesh(new T.BoxGeometry(w,d.length(),depth),mat);
   m.position.copy(a).lerp(b,.5);
   m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
   m.castShadow=true;m.receiveShadow=true;crown41.add(m);
  };
  const used41=[];
  for(const {a,m,b,out,pinnacles} of sections41){
   mesh41('Geneigter Giebel', [a,b,m],gable41);
   // One watertight roof: eight triangles from the gables to the crossing
   // centre. No full-size intersecting planes behind the roof valleys.
   mesh41('Kreuzdach · Dachfelder',[a,m,midpoint41,m,b,midpoint41],slate41);
   if(!pinnacles.length)continue;
   const outward=vec41(out),A=vec41(a),M=vec41(m),B=vec41(b);
   for(const [s,t] of [[A,M],[M,B]])beam41(s.clone().addScaledVector(outward,.055),t.clone().addScaledVector(outward,.055),.105,.25,coping41);
   for(const t of pinnacles){
    const p=t<=.5?A.clone().lerp(M,t*2):M.clone().lerp(B,(t-.5)*2);
    if(used41.some(q=>q.distanceTo(p)<.12))continue;
    used41.push(p.clone());
    p.addScaledVector(outward,.10);
    const top=t===.5?.57:t===0||t===1?.36:.29;
    const h=t===.5?1.67:t===0||t===1?.88:1.04;
    const stone=new T.Mesh(new T.BoxGeometry(.185,h,.183),gable41);
    stone.position.set(p.x,p.y+top-h*.5,p.z);stone.castShadow=true;stone.receiveShadow=true;crown41.add(stone);
    const cap=new T.Mesh(new T.BoxGeometry(.224,.10,.219),cap41);
    cap.position.set(p.x,p.y+top+.023,p.z);cap.castShadow=true;crown41.add(cap);
   }
  }
  // Kauk0r's 2008 south view: annex with a chamfer, dark hipped tile roof,
  // paired doors under a transom and two groups of three narrow windows.
  // Plan uses the original LGL wall vertices; fine dimensions are reconstructed.
  {
   const porch=new T.Group();porch.name='St. Blasius · Eingangs-Vorbau';churchGroup.add(porch);
   const pWall=streetMaterial('plastered_wall',2.2,.24,0xdedbcf);
   const pTile=streetMaterial('roof_tiles_14',1.72,.55,0x806454);
   const pBase=new T.MeshStandardMaterial({color:0x9b9789,roughness:.96,side:T.DoubleSide});
   const pTrim=new T.MeshStandardMaterial({color:0x797064,roughness:.91});
   const pOak=new T.MeshStandardMaterial({color:0x4c382a,roughness:.91});
   const pJoint=new T.MeshStandardMaterial({color:0x332a23,roughness:.96});
   const pGlass=new T.MeshStandardMaterial({color:0x363f38,roughness:.36,metalness:.1});
   const pMetal=new T.MeshStandardMaterial({color:0x4e514a,roughness:.70,metalness:.32});
   const pl=[[51.32,-67.50],[51.43,-66.01],[53.66,-64.13],[57.72,-64.46],[57.40,-67.97]];
   const level=14.72,eave=17.79,ridgeY=19.56,top=eave-level;
   const bx=(parent,w,ht,d,x,y,z,mat)=>{
    const mesh=new T.Mesh(new T.BoxGeometry(w,ht,d),mat);
    mesh.position.set(x,y,z);parent.add(mesh);return mesh;
   };
   const prism=(parent,sh,thick,mat,label)=>{
    const geo=new T.ExtrudeGeometry(sh,{steps:1,depth:thick,bevelEnabled:false});
    geo.translate(0,0,-thick);const pos=geo.attributes.position,uv=[];
    for(let i=0;i<pos.count;i++)uv.push(pos.getX(i)/2.2,pos.getY(i)/2.2);
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    const mesh=new T.Mesh(geo,mat);mesh.name=label;parent.add(mesh);return mesh;
   };
   const rect=(x0,y0,x1,y1)=>{const a=new T.Path();a.moveTo(x0,y0);a.lineTo(x1,y0);a.lineTo(x1,y1);a.lineTo(x0,y1);a.closePath();return a;};
   for(let i=0;i<4;i++){
    const [x0,z0]=pl[i],[x1,z1]=pl[i+1],w=Math.hypot(x1-x0,z1-z0);
    const g=new T.Group();g.name='Vorbau · Wand '+(i+1);g.position.set(x0,level,z0);
    g.rotation.y=-Math.atan2(z1-z0,x1-x0);porch.add(g);
    const door=i===2?[.32,1.91]:null;
    const windows=i===1?[.82,1.17,1.52]:i===2?[2.70,3.04,3.38]:[];
    const outline=new T.Shape();outline.moveTo(-.008,-.46);
    if(door){
     const [a,b]=door;outline.lineTo(a,-.46);outline.lineTo(a,top-.16);
     outline.lineTo(b,top-.16);outline.lineTo(b,-.46);
    }
    outline.lineTo(w+.008,-.46);outline.lineTo(w+.008,top);outline.lineTo(-.008,top);outline.closePath();
    for(const wx of windows)outline.holes.push(rect(wx-.10,.76,wx+.10,2.03));
    prism(g,outline,.265,pWall,'Vorbau · Putz mit echten Öffnungen');
    for(const [a,b] of door?[[0,door[0]],[door[1],w]]:[[0,w]]){
     bx(g,b-a,.35,.056,(a+b)*.5,-.105,.007,pBase);
    }
    for(const wx of windows){
     bx(g,.177,1.24,.037,wx,1.395,-.158,pGlass);
     bx(g,.032,1.229,.045,wx-.071,1.395,-.128,pTrim);
     bx(g,.032,1.229,.045,wx+.071,1.395,-.128,pTrim);
     bx(g,.183,.041,.045,wx,1.10,-.128,pTrim);
     bx(g,.252,.047,.236,wx,.738,-.019,pBase);
    }
    if(door){
     const [a,b]=door,c=(a+b)*.5,leafY=2.26,upper=top-.16;
     bx(g,b-a-.058,leafY,.087,c,leafY*.5,-.19,pOak);
     bx(g,.045,leafY+.01,.034,c,leafY*.5,-.128,pJoint);
     for(const edge of [a+.03,b-.03])bx(g,.055,upper,.11,edge,upper*.5,-.102,pJoint);
     for(let j=1;j<12;j++){if(j===6)continue;
      bx(g,.011,leafY-.11,.015,a+(b-a)*j/12,leafY*.5,-.142,pJoint);
     }
     bx(g,b-a-.10,upper-leafY-.06,.054,c,(upper+leafY)*.5+.014,-.163,pGlass);
     for(let j=1;j<=4;j++)bx(g,.042,upper-leafY-.057,.057,a+(b-a)*j/5,(upper+leafY)*.5+.018,-.120,pJoint);
     bx(g,b-a-.031,.060,.094,c,leafY+.027,-.116,pJoint);
     for(const d of [-1,1])bx(g,.031,.18,.069,c+d*.064,1.033,-.092,pMetal);
     const step=bx(g,b-a+.11,.099,.445,c,-.045,.052,pBase);step.name='Vorbau · Schwelle am Doppeltor';
    }
   }
   const point=(x,y,z)=>new T.Vector3(x,y,z);
   const over=[[51.10,-67.50],[51.16,-65.91],[53.59,-63.84],[58.04,-64.17],[57.68,-67.99]].map(([x,z])=>point(x,eave+.025,z));
   const hi=[point(53.65,ridgeY,-67.68),point(56.48,ridgeY,-67.92)];
   function panel(vertices,mat,label){
    const pos=[],uv=[];
    for(let i=1;i<vertices.length-1;i++)for(const p of [vertices[0],vertices[i],vertices[i+1]]){
     pos.push(p.x,p.y,p.z);uv.push(p.x/1.72,(-p.z+p.y*.46)/1.72);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,mat);mesh.name=label;porch.add(mesh);
   }
   // The broad roof front has a short ridge at the nave, not a pointed pyramid.
   panel([over[0],over[1],hi[0]],pTile,'Vorbau · westliche Dachwalmfläche');
   panel([over[1],over[2],hi[0]],pTile,'Vorbau · Ziegel über der Schräge');
   panel([over[2],over[3],hi[1],hi[0]],pTile,'Vorbau · südliche Ziegelfläche');
   panel([over[3],over[4],hi[1]],pTile,'Vorbau · östliche Dachwalmfläche');
   panel([over[0],hi[0],hi[1],over[4]],pTile,'Vorbau · Anschluss an den Kirchenbau');
   function span(a,b,r,mat,label){
    const diff=b.clone().sub(a);
    const mesh=new T.Mesh(new T.CylinderGeometry(r,r,diff.length(),10),mat);
    mesh.name=label;mesh.position.copy(a).lerp(b,.5);
    mesh.quaternion.setFromUnitVectors(point(0,1,0),diff.normalize());porch.add(mesh);
   }
   for(let i=0;i<4;i++){
    const a=over[i],b=over[i+1],ad=a.clone().add(point(0,-.091,0)),bd=b.clone().add(point(0,-.091,0));
    panel([a,ad,bd,b],pTile,'Vorbau · Dachkante');
    span(ad,bd,.048,pMetal,'Vorbau · Regenrinne');
   }
   for(const q of [[51.24,-65.93,51.47,-66.07],[57.95,-64.29,57.73,-64.50]]){
    const [x,z,u,v]=q,ya=h(u,v)+.11;
    const pipe=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([
     point(x,eave-.095,z),point(x,eave-.31,z),point(u,eave-.53,v),point(u,ya,v)
    ],false,'centripetal'),18,.035,9,false),pMetal);pipe.name='Vorbau · Fallrohr';porch.add(pipe);
   }
  }
  const zinc=new T.MeshStandardMaterial({color:0x4d4640,roughness:.8,metalness:.27});
  const drain=[[55.1,21.82,-67.43],[62.3,22.17,-68.03],[72.16,22.20,-68.77]];
  for(let i=1;i<drain.length;i++){
   const a=new T.Vector3(...drain[i-1]),b=new T.Vector3(...drain[i]);
   const gutter=new T.Mesh(new T.CylinderGeometry(.076,.076,a.distanceTo(b),8),zinc);
   gutter.position.copy(a).lerp(b,.5);gutter.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize());churchGroup.add(gutter);
  }
  for(const [x,z] of [[57.38,-67.61],[72.0,-68.68]]){
   const pipe=new T.Mesh(new T.CylinderGeometry(.046,.054,8.48,9),zinc);
   pipe.position.set(x,17.92,z);churchGroup.add(pipe);
  }
  churchGroup.traverse(o=>{if(o.isMesh){o.castShadow=!o.material.transparent;o.receiveShadow=true;}});
 }
 // Street study: align paths to DOP20, model visible furnishings from the south photo.
 // The aerial break-lines, profiles and dimensions are visual estimates, not a survey.
 const streetGroup=new T.Group();streetGroup.name='Schulstraße · St. Blasius';scene.add(streetGroup);
 function streetMaterial(key,repeatMeters,normalStrength,color=0xffffff){
  const load=(kind,isColor)=>{
   const url=streetImages[key+'-'+kind],cacheKey=kind+'|'+url;
   if(streetTextureCache47.has(cacheKey))return streetTextureCache47.get(cacheKey);
   const tex=streetTextureLoader47.load(url,undefined,undefined,()=>console.warn('Material fehlt:',key,kind));
   tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
   if(isColor)tex.colorSpace=T.SRGBColorSpace;
   streetTextureCache47.set(cacheKey,tex);
   return tex;
  };
  const mat=new T.MeshStandardMaterial({map:load('Diffuse',true),normalMap:load('nor_gl',false),normalScale:new T.Vector2(normalStrength,normalStrength),roughness:.94,color,side:T.DoubleSide});
  mat.userData.meters=repeatMeters;return mat;
 }
// North-side facade at Bachstraße approach. Street View, August 2023;
// unmeasured window dimensions and color are visual approximations.
// North gable of DOP candidate DEBW_001000c21sq, reconstructed from Aug 2023 panorama.
// Frame pattern, joinery and dimensions are approximate; LoD2 gable and roof retained.
function houseFachwerk47({T,scene,city}){
 if(!city.some(b=>b[0]==='DEBW_001000c21sq'))return;
 const group=new T.Group();group.name='Hintere Straße · weiß-rotes Fachwerkgiebelhaus';scene.add(group);
 const palette={wall:0xf2eee3,beam:0x833e37,brace:0x633a32,screen:0x9d4942,sill:0xb1a699,glass:0x45535b,window:0xe9e6d9,reveal:0x6a6560,base:0xc2b7a5};
 const bins=new Map(),obj=new T.Object3D(),q=new T.Quaternion(),flat=new T.Quaternion(),Z=new T.Vector3(0,0,1);
 function face(a,b,n,build){
  const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),az=-Math.atan2(dz,dx),Y=12.92;
  flat.setFromAxisAngle(new T.Vector3(0,1,0),az);
  const F=(k,x,y,w,H,D,p=.06,r=0)=>{
   if(!bins.has(k))bins.set(k,[]);
   obj.position.set(a[0]+x*dx/L+n[0]*p,Y+y,a[1]+x*dz/L+n[1]*p);
   obj.quaternion.copy(flat).multiply(q.setFromAxisAngle(Z,r));obj.scale.set(w,H,D);obj.updateMatrix();
   bins.get(k).push(obj.matrix.clone());
  };
  const beam=(k,x0,y0,x1,y1,w=.14,p=.087)=>{
   F(k,(x0+x1)/2,(y0+y1)/2,Math.hypot(x1-x0,y1-y0)+.022,w,.112,p,Math.atan2(y1-y0,x1-x0));
  };
  const window=(x,y,w,H,p=.12)=>{
   F('reveal',x,y,w+.12,H+.11,.068,p);
   F('glass',x,y,w-.09,H-.09,.019,p+.054);
   for(const s of [-1,1]){
    F('window',x+s*(w/2-.022),y,.045,H,.046,p+.065);
    F('window',x,y+s*(H/2-.026),w,.052,.045,p+.065);
   }
   F('window',x,y,.04,H-.1,.042,p+.065);
   F('sill',x,y-H/2-.05,w+.15,.077,.124,p+.080);
  };
  build({F,beam,window,L});
 }
 face([236.51,-102.47],[243.58,-102.00],[.066,-.998],({F,beam,window,L})=>{
  const peak=3.56,E=5.20,H=9.71;
  F('wall',L/2,2.61,L,5.22,.056,.031);
  F('base',L/2,.27,L,.54,.082,.043);
  // Upper rectangular panel and gable triangle use the actual LGL rise.
  for(const y of [2.77,4.27,5.18,6.80,8.00]) {
   const half=y<=E?L/2:(1-(y-E)/(H-E))*L/2;
   beam('beam',peak-half+.025,y,peak+half-.025,y,.17);
  }
  beam('beam',.07,E,peak,9.60,.15);beam('beam',peak,9.60,L-.07,E,.15);
  for(const [x,a,b] of [[.08,2.80,E],[1.49,2.80,6.98],[2.65,4.27,8.49],[3.56,2.80,9.61],[4.42,4.27,8.52],[5.60,2.80,6.98],[L-.08,2.80,E]])beam('beam',x,a,x,b,.14);
  for(const [x0,y0,x1,y1] of [[.14,2.84,1.48,4.20],[5.6,4.19,L-.17,2.84],[1.53,5.25,2.62,6.74],[4.45,6.68,5.55,5.25],[2.68,8.06,3.54,8.94],[4.35,8.06,3.58,8.94]])beam('brace',x0,y0,x1,y1,.135,.091);
  for(const x of [1.50,5.47])window(x,1.60,.83,1.08);
  for(const x of [2.55,4.49])window(x,3.66,.84,1.08);
  window(3.55,7.44,.68,1.00);
  // Projecting shallow timber balcony, including return screen and brackets.
  F('sill',3.53,2.79,4.95,.15,.98,.46);
  for(let i=0;i<5;i++){
   const y=2.94+i*.176;
   F('screen',3.53,y,4.93,.132,.068,.95);
   for(const x of [1.07,5.99])F('screen',x,y,.066,.132,.87,.49);
  }
  F('beam',3.53,3.77,5.05,.096,.105,.95);
  for(const x of [1.07,3.52,5.99]){
   F('brace',x,3.27,.086,.99,.092,.95);
   F('brace',x,2.65,.14,.18,.77,.45);
  }
 });
 face([236.51,-102.47],[236.23,-96.47],[-.999,-.046],({F,beam,window,L})=>{
  F('wall',L/2,2.59,L,5.18,.06,.034);
  F('base',L/2,.27,L,.54,.082,.040);
  for(const y of [2.78,4.24,5.10])beam('beam',0,y,L,y,.15);
  for(const x of [.08,2.00,4.00,5.92])beam('beam',x,2.83,x,5.10);
  beam('brace',.12,2.83,1.96,4.19);beam('brace',4.04,4.19,5.89,2.83);
  for(const [x,y] of [[1.50,1.65],[3.98,1.65],[3.00,3.61]])window(x,y,.76,.98);
 });
 const roofAbove=new T.BufferGeometry();
 roofAbove.setAttribute('position',new T.Float32BufferAttribute([236.515,18.16,-102.557,243.586,18.22,-102.087,240.076,22.63,-102.317],3));
 roofAbove.computeVertexNormals();const infill=new T.Mesh(roofAbove,new T.MeshStandardMaterial({color:palette.wall,side:T.DoubleSide,roughness:.92}));infill.name='Fachwerk · heller Giebelputz';group.add(infill);
 const geometry=new T.BoxGeometry();
 for(const [name,transforms] of bins){
  const o=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({color:palette[name],roughness:name==='glass'?.31:.91}),transforms.length);
  o.name='Fachwerk · '+name;o.receiveShadow=true;
  transforms.forEach((v,i)=>o.setMatrixAt(i,v));o.computeBoundingSphere();group.add(o);
 }
 return group;
}

function houseP9Facade47({T,scene,city,h,streetMaterial}){
 const row=city.find(b=>b[0]==='DEBW_001000c21p9');if(!row)return;
 const g=new T.Group();g.name='Hintere Straße · Weißer Giebel mit Eingangsüberdachung';scene.add(g);
 const texture=(key,m,n,c)=>streetMaterial(key,m,n,c);
 const stucco=texture('plastered_wall',2.4,.28,0xdbd6c6),roof=texture('roof_tiles_14',1.8,.46,0x966759);
 const materials={
  frame:new T.MeshStandardMaterial({color:0x9b9589,roughness:.78}),
  reveal:new T.MeshStandardMaterial({color:0x81796a,roughness:.91}),
  glass:new T.MeshStandardMaterial({color:0x41494b,roughness:.33,metalness:.18}),
  sill:new T.MeshStandardMaterial({color:0xbdb4a0,roughness:.86}),
  trim:new T.MeshStandardMaterial({color:0x715147,roughness:.91})
 };
 const buckets=new Map(), dummy=new T.Object3D();
 // The street looks onto the southeast gable and adjoining south eave.
 // Positions within these faces are estimated from the August 2023 panorama.
 function face(index){
  const A=row[3][index][1][0],x=A[0],z=A[2],dx=A[3]-x,dz=A[5]-z,L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L;
  let nx=-uz,nz=ux;if(nz<0){nx=-nx;nz=-nz;}
  return {L,at:(u,y,d)=>[x+ux*u+nx*d,y,z+uz*u+nz*d],r:-Math.atan2(uz,ux)};
 }
 const flank=face(6),gable=face(2);
 function tile(F,points,material,d){
  const pos=[],uv=[],geo=new T.BufferGeometry();
  for(let i=1;i<points.length-1;i++)for(const [x,y,z] of [points[0],points[i],points[i+1]]){pos.push(...F.at(x,y,z??d));uv.push(x/2.4,y/2.4);}
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,material);mesh.receiveShadow=true;g.add(mesh);
 }
 function box(F,u,y,d,w,hh,t,key){
  const b=buckets.get(key)||[];dummy.position.set(...F.at(u,y,d));dummy.scale.set(w,hh,t);dummy.rotation.set(0,F.r,0);dummy.updateMatrix();b.push(dummy.matrix.clone());buckets.set(key,b);
 }
 const top=15.45,base=9.70;
 // Divide the finish around the two visible window openings; glass remains
 // behind the frame and projecting stone sill instead of on a decal plane.
 const wins=[flank.L*.23,flank.L*.34],Y=14.05,W=.58,H=1.02;
 const rect=(a,b,c,d)=>tile(flank,[[a,c],[b,c],[b,d],[a,d]],stucco,.058);
 rect(.01,flank.L-.01,base,Y-H/2);rect(.01,flank.L-.01,Y+H/2,top-.012);
 let lead=.01;
 for(const u of wins){
  rect(lead,u-W/2,Y-H/2,Y+H/2);lead=u+W/2;
  box(flank,u,Y,.029,W,H,.022,'reveal');
  box(flank,u,Y,.048,W-.096,H-.1,.017,'glass');
  for(const s of [-1,1]){
   box(flank,u+s*(W/2-.022),Y,.075,.045,H,.08,'frame');
   box(flank,u,Y+s*(H/2-.023),.075,W-.06,.045,.08,'frame');
  }
  box(flank,u,Y-H/2-.034,.115,W+.12,.057,.26,'sill');
 }
 rect(lead,flank.L-.01,Y-H/2,Y+H/2);
 // Restrained plaster continuation only on the visible end.
 tile(gable,[[.012,base],[gable.L-.012,base],[gable.L-.012,16.26],[.012,15.80]],stucco,.034);
 const u=flank.L*.12,p=flank.at(u,0,1.3),ground=Math.max(9.70,h(p[0],p[2])),lo=ground+2.10,hi=lo+.51;
 tile(flank,[[u-.80,hi,.065],[u+.80,hi,.065],[u+.80,lo,1.22],[u-.80,lo,1.22]],roof,.065);
 box(flank,u,lo-.047,1.21,1.64,.12,.08,'trim');
 for(const side of [-1,1])box(flank,u+side*.69,(ground+lo)/2,1.11,.07,lo-ground,.07,'frame');
 const cube=new T.BoxGeometry();for(const [key,arr] of buckets){const m=new T.InstancedMesh(cube,materials[key],arr.length);arr.forEach((v,i)=>m.setMatrixAt(i,v));m.computeBoundingSphere();m.receiveShadow=true;g.add(m);}
 return g;
}

function houseOfFacade47({T,scene,city,h,streetMaterial}){
 const row=city.find(b=>b[0]==='DEBW_001000c21oF');if(!row)return;
 const f=row[3][2][1][0],x=f[0],z=f[2],dx=f[3]-x,dz=f[5]-z,L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L;
 const nx=uz,nz=-ux, eave=f[1],foot=f[7];
 const g=new T.Group();g.name='Hintere Straße · langer Westgiebel mit Kalkputz';scene.add(g);
 const P=(u,y,v)=>[x+ux*u+nx*v,y,z+uz*u+nz*v];
 const pale=streetMaterial('plastered_wall',3.3,.24,0xe3dfd1),stone=streetMaterial('rock_wall_02',2.4,.15,0xaaa18d);
 const base={p:[],uv:[],col:[]},wall={p:[],uv:[],col:[]};
 function quad(o,u,w,ya,yb,ta,tb,d,m,shade){
  for(const [s,y] of [[u,ya],[w,yb],[u,ta],[u,ta],[w,yb],[w,tb]]){o.p.push(...P(s,y,d));o.uv.push(s/m,y/m);o.col.push(shade,shade,shade);}
 }
 const floor=u=>{const [a,_,b]=P(u,0,.03);return Math.max(foot-.13,h(a,b)-.07);};
 const skirt=u=>floor(u)+.42;
 for(let i=0;i<36;i++){
  const u=.085+(L-.17)*i/36,w=.085+(L-.17)*(i+1)/36;
  quad(wall,u,w,skirt(u)-.022,skirt(w)-.022,eave-.027,eave-.027,.028,3.3,.986+.014*Math.sin(i*.65));
  quad(base,u,w,floor(u),floor(w),skirt(u),skirt(w),.052,2.4,.976+.022*Math.sin(i*.8));
 }
 for(const [name,o,mat] of [['Langer straßenseitiger Kalkputz',wall,pale],['Geländeangepasster Sockel',base,stone]]){
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(o.p,3));q.setAttribute('uv',new T.Float32BufferAttribute(o.uv,2));q.setAttribute('color',new T.Float32BufferAttribute(o.col,3));q.computeVertexNormals();mat.vertexColors=true;mat.side=T.DoubleSide;const mesh=new T.Mesh(q,mat);mesh.name=name;mesh.receiveShadow=true;g.add(mesh);
 }
 return g;
}

function cobble47({T,scene,h,xy,roads,terrainCover,streetMaterial}){
 const road=roads[189];
 if(road?.name!=='Hintere Straße'||road.bridge)return;
 const [a,b]=road.points.map(xy);
 const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
 const ux=(b[0]-a[0])/len,uz=(b[1]-a[1])/len;
 if(ux<.9)return;
 const s0=(195-a[0])/ux,s1=(222-a[0])/ux;
 const edge=(s)=>3.42+.08*Math.sin((s-s0)*.35);
 const width=(s)=>.57*Math.min(1,.32+Math.min(s-s0,s1-s)*.76);
 const roadPoint=(s,n)=>[a[0]+ux*s+uz*n,a[1]+uz*s-ux*n];
 const at=(s,t)=>roadPoint(s,edge(s)+width(s)*t);
 const root=new T.Group();
 root.name='Hintere Straße · nördlicher Pflaster-Wasserlauf';
 scene.add(root);
 const bed=streetMaterial('concrete_pavers',.78,.65,0xa9a399);
 // Thin, continuous drain bed follows the same terrain triangles as the road.
 const polygon=[];
 for(let i=0;i<=18;i++)polygon.push(at(s0+(s1-s0)*i/18,-.5));
 for(let i=18;i>=0;i--)polygon.push(at(s0+(s1-s0)*i/18,.5));
 const cover=new T.Mesh(terrainCover(polygon,.040,(x,z)=>[x/.78,z/.78]),bed);
 cover.receiveShadow=true;
 cover.name='Pflasterrinne · durchgehendes Bett';
 root.add(cover);
 const stamps=[];
 for(let j=0;j<3;j++){
  const t=(j-1)/3;
  for(let s=s0+.11+(j%2)*.10;s<s1-.11;s+=.202){
   const [x,z]=at(s,t),p=new T.Object3D();
   p.position.set(x,h(x,z)+.046,z);
   p.rotation.y=-Math.atan2(uz,ux);
   p.scale.set(.184,.018,width(s)*.31);
   p.updateMatrix();
   const tone=.95+.05*Math.sin(s*81.4+j*9.2);
   stamps.push([p.matrix,new T.Color(0xc9c0ab).multiplyScalar(tone)]);
  }
 }
 const stones=new T.InstancedMesh(new T.BoxGeometry(1,1,1),
  new T.MeshStandardMaterial({roughness:.98}),stamps.length);
 stones.name='Pflasterrinne · drei versetzte Steinreihen';
 stamps.forEach(([m,t],i)=>{stones.setMatrixAt(i,m);stones.setColorAt(i,t);});
 stones.receiveShadow=true;
 root.add(stones);
 return root;
}

// Street View August 2023 / DOP: the south-side grassy approach and short, dark
// retaining face. Edge heights and exact endpoints are visually estimated.
function northEastVerge47({T,scene,h,xy,roads,terrainCover,streetMaterial}){
 const road=roads[189];
 if(!road||road.name!=='Hintere Straße')return;
 const [a,b]=road.points.slice(0,2).map(xy),g=new T.Group();
 g.name='Hintere Straße · östlicher Graskeil und Stützmauer';scene.add(g);
 const axis=x=>a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
 // Road is five metres wide. The nearest point here sits over 3 m from
 // its center; stones and supporting ground never enter the carriageway.
 const path=[[194.9,3.56,6.20],[199,3.24,8.48],[203,3.19,9.33],[207,3.21,9.48],
 [212,3.35,9.48],[217,3.52,9.56],[222,3.88,9.37],[225,4.14,8.55]];
 const verge=streetMaterial('grass_path_2',2.45,.36,0x829267);
 const contour=[...path.map(([x,d])=>[x,axis(x)+d]),...path.slice().reverse().map(([x,,d])=>[x,axis(x)+d+.07])];
 const grass=new T.Mesh(terrainCover(contour,.048,(x,z)=>[x*.407,-z*.407]),verge);
 grass.name='Hintere Straße · geneigter Grassaum';grass.receiveShadow=true;g.add(grass);
 const stone=streetMaterial('rock_wall_02',1.45,.62,0x827a6b);
 const cap=new T.MeshStandardMaterial({color:0x797367,roughness:.96,side:T.DoubleSide});
 const wall=[],top=[],uv=[],topUV=[],col=[];
 const tri=(arr,tex,verts,u0,u1)=>{for(const [x,y,z,u] of verts){arr.push(x,y,z);tex.push((u?u1:u0)*.69,y*.69);}};
 const runs=path.slice(1,-1);
 let u=0;
 for(let j=1;j<runs.length;j++){
  const [x0,,d0]=runs[j-1],[x1,,d1]=runs[j],l=x1-x0,n=Math.ceil(l/.45);
  function at(i){
   const f=i/n,x=x0+l*f,z=axis(x)+d0+(d1-d0)*f;
   const lower=h(x,z-.13)-.035,upperGround=h(x,z+.52),
    taper=.45+.55*T.MathUtils.smoothstep(Math.min(x-runs[0][0],runs.at(-1)[0]-x),0,1.9);
   const upper=Math.max(lower+.27,Math.min(lower+.78,upperGround+.15))*taper+lower*(1-taper);
   return [[x,lower,z],[x,upper,z+.10],[x,upper-.028,z+.35]];
  }
  for(let i=0;i<n;i++){
   const [a,b,c]=at(i),[d,e,f]=at(i+1),v=u+l/n;
   const shade=.96+.035*Math.sin((u+1)*1.9);
   tri(wall,uv,[[...a,0],[...d,1],[...b,0],[...d,1],[...e,1],[...b,0]],u,v);
   tri(top,topUV,[[...b,0],[...e,1],[...c,0],[...e,1],[...f,1],[...c,0]],u,v);
   for(let k=0;k<6;k++)col.push(shade,shade,shade);
   u=v;
  }
 }
 for(const [name,arr,tex,mat] of [['Niedrige dunkle Stützwand',wall,uv,stone],['Schmale Mauerabdeckung',top,topUV,cap]]){
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(arr,3));
  geom.setAttribute('uv',new T.Float32BufferAttribute(tex,2));if(mat===stone){geom.setAttribute('color',new T.Float32BufferAttribute(col,3));mat.vertexColors=true;}
  geom.computeVertexNormals();const mesh=new T.Mesh(geom,mat);mesh.name=name;mesh.receiveShadow=true;g.add(mesh);
 }
 return g;
}

function northPlanting47({T,scene,h}){
 const g=new T.Group();g.name='Hintere Straße · Vorgarten mit Säulenkonifere';scene.add(g);
 const obj=new T.Object3D();
 function batch(label,geo,rows){
  const m=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:.96}),rows.length);m.name=label;
  rows.forEach(([x,y,z,sx,sy,sz,r,c],i)=>{obj.position.set(x,y,z);obj.scale.set(sx,sy,sz);obj.rotation.set(0,r,0);obj.updateMatrix();m.setMatrixAt(i,obj.matrix);m.setColorAt(i,new T.Color(c));});m.computeBoundingSphere();g.add(m);
 }
 const x=230.1,z=-98.1,y=h(x,z);
 batch('Schmaler Stamm',new T.CylinderGeometry(.065,.105,1,7),[[x,y+.57,z,1,1.14,1,0,0x514333]]);
 const crown=[];
 for(let i=0;i<11;i++){
  const t=i/10,R=.65-.47*t;
  crown.push([x+.065*Math.sin(i),y+.77+i*.49,z+.065*Math.cos(i),R,1.07,R*.79,i*.67,[0x263e2e,0x304933,0x3c5235][i%3]]);
  for(let j=0;j<4;j++){const a=j*Math.PI/2+i*.57;crown.push([x+R*.61*Math.cos(a),y+.74+i*.49,z+R*.57*Math.sin(a),R*.60,.63,R*.52,a,[0x345036,0x425738,0x31472f][(i+j)%3]]);}
 }
 batch('Gestaffelte Nadelkrone',new T.IcosahedronGeometry(1,1),crown);
 const bushes=[],flower=[];
 for(const [a,b,R] of [[226.8,-99.2,.53],[227.9,-99.1,.64],[233.2,-98.6,.48]]){
  const Y=h(a,b);
  for(let i=0;i<6;i++){const A=i*2.4,r=i?R*.52:0; bushes.push([a+Math.cos(A)*r,Y+.27+(i%3)*.10,b+Math.sin(A)*r,R*.58,.35,R*.63,A,[0x4d693b,0x617244,0x6b794a][i%3]]);}
  for(let i=0;i<12;i++){const A=i*2.399,r=R*.73*Math.sqrt(i/12),d=.053+.024*(i%3)/2;flower.push([a+Math.cos(A)*r,Y+.57+.11*(1-r/R),b+Math.sin(A)*r,d,d*.73,d,A,[0xe4dec3,0xf1eddb,0xd3dab1][i%3]]);}
 }
 batch('Blühende Vorgartensträucher',new T.IcosahedronGeometry(1,1),bushes);
 batch('Helle Blütenstände',new T.IcosahedronGeometry(1,0),flower);
 return g;
}

function northRoadGrain47({T,scene,streetMaterial}){
 const names=['Hintere Straße · Brückenzufahrt','Brücke · Hintere Straße','Hintere Straße · Asphalt-Bankette'];
 // CC0 asphalt material, mapped to the existing road surface in world metres.
 // The same coordinates on both meshes keep the mapping continuous at the joint.
 const repeat=3.65;
 const asphalt=streetMaterial('asphalt_04',repeat,.38,0xe5e7db);
 asphalt.name='Hintere Straße · Asphaltkorn';
 asphalt.vertexColors=true;
 asphalt.roughness=.96;
 const shade=(x,z)=>.965+.014*Math.sin(.63*x+.49*z)+.011*Math.sin(.43*x-1.11*z+.7);
 const refined=[];
 scene.updateMatrixWorld(true);
 const targets=[];
 scene.traverse(o=>{if(o.isMesh&&names.includes(o.name))targets.push(o);});
 for(const mesh of targets){
  const name=mesh.name;
  const g=mesh.geometry,p=g.attributes.position;
  if(!p)continue;
  const uv=new Float32Array(p.count*2),rgb=new Float32Array(p.count*3),v=new T.Vector3();
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld);
   uv[2*i]=(.96891242*v.x+.24740396*v.z)/repeat;
   uv[2*i+1]=(.24740396*v.x-.96891242*v.z)/repeat;
   const shadeValue=shade(v.x,v.z);
   rgb.set([shadeValue,shadeValue,shadeValue],i*3);
  }
  g.setAttribute('uv',new T.BufferAttribute(uv,2));
  g.setAttribute('color',new T.BufferAttribute(rgb,3));
  mesh.material=asphalt;
  mesh.userData.roadMaterial='CC0 asphalt_04 · diffuse + normal · 3,65 m Weltmaß';
  refined.push(name);
 }
 return refined;
}

 // Join the existing carriageway to the surveyed-image near-side strips.
 // Both thin shoulders are flush to the terrain; neither crosses the lane.
 function northShoulders47(){
  const road=roads[189], [a,b]=road.points.map(xy);
  if(road.name!=='Hintere Straße')return;
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;
  const at=(s,n)=>[a[0]+ux*s+uz*n,a[1]+uz*s-ux*n];
  for(const dir of [-1,1]){
   const x0=dir>0?195:194.9,x1=dir>0?222:225,begin=(x0-a[0])/ux,end=(x1-a[0])/ux;
   const width=u=>{const t=u-begin,span=end-begin;
    const fade=T.MathUtils.smoothstep(Math.min(t,span-t),0,1.5);
    return 2.49+(dir===1?.71+.075*Math.sin(t*.35):.755+.20*t/span)*fade;
   };
   const n=28,pts=[];
   for(let j=0;j<=n;j++)pts.push(at(T.MathUtils.lerp(begin,end,j/n),dir*2.489));
   for(let j=n;j>=0;j--){const u=T.MathUtils.lerp(begin,end,j/n);pts.push(at(u,dir*width(u)));}
   // Rotate to keep nonzero area at tapered ends.
   const g=terrainCover(pts,roadLift35+.0006,(x,z)=>[x/3.65,-z/3.65]);
   const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color:0x74746b,side:T.DoubleSide}));
   mesh.name='Hintere Straße · Asphalt-Bankette';mesh.receiveShadow=true;scene.add(mesh);
  }
 }
 northShoulders47();
 houseFachwerk47({T,scene,city,h,xy,roads,terrainCover,streetMaterial});
 houseP9Facade47({T,scene,city,h,xy,roads,terrainCover,streetMaterial});
 houseOfFacade47({T,scene,city,h,xy,roads,terrainCover,streetMaterial});
 cobble47({T,scene,city,h,xy,roads,terrainCover,streetMaterial});
 northEastVerge47({T,scene,city,h,xy,roads,terrainCover,streetMaterial});
 northPlanting47({T,scene,city,h,xy,roads,terrainCover,streetMaterial});
 northRoadGrain47({T,scene,city,h,xy,roads,terrainCover,streetMaterial});
function porchSt50({T,root,mx,e,depth,half,foot}){
 const aluminum=new T.MeshStandardMaterial({color:0x9ca5a6,metalness:.50,roughness:.48,side:T.DoubleSide});
 const soffit=new T.MeshStandardMaterial({color:0xb1a293,roughness:.88});
 const P=(x,y,z)=>new T.Vector3(x,y,z);
 const positions=[];
 const tri=(a,b,c)=>positions.push(...a.toArray(),...b.toArray(),...c.toArray());
 // Open half-round channel with subtly pitched front edge towards post.
 function gutter(a,b,r=.075){
  const u=b.clone().sub(a);u.y=0;u.normalize();
  const rings=[a,b].map(p=>Array.from({length:11},(_,i)=>{
   const q=Math.PI*i/10;
   return p.clone().addScaledVector(P(-u.z,0,u.x),Math.cos(q)*r).addScaledVector(P(0,1,0),-Math.sin(q)*r);
  }));
  for(let i=0;i<10;i++){
   const [c,d]=rings;
   tri(c[i],d[i],c[i+1]);tri(c[i+1],d[i],d[i+1]);
  }
 }
 const left=mx-half,right=mx+half,front=depth+.059;
 const A=P(left-.054,e-.019,.14),B=P(left-.054,e-.031,front);
 const C=P(right+.054,e-.047,front),D=P(right+.054,e-.025,.14);
 gutter(A,B);gutter(B,C);gutter(C,D);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.computeVertexNormals();
 const gm=new T.Mesh(g,aluminum);gm.name='c21st · offene Aluminiumrinnen (rekonstruiert)';gm.castShadow=true;root.add(gm);
 const R=P(mx+.897,e-.23,1.421);
 const pipePoints=[P(mx+.897,e-.113,front),P(mx+.897,e-.14,front-.04),R,
  P(R.x,foot+.19,R.z),P(R.x,foot+.11,R.z+.048),P(R.x,foot+.11,R.z+.069)];
 const merged=[];
 for(let i=1;i<pipePoints.length;i++){
  const a=pipePoints[i-1],b=pipePoints[i],v=b.clone().sub(a);
  const c=new T.CylinderGeometry(.032,.032,v.length()+.017,10).toNonIndexed();
  const q=new T.Quaternion().setFromUnitVectors(P(0,1,0),v.normalize());
  c.applyQuaternion(q);c.translate(...a.clone().lerp(b,.5).toArray());
  merged.push(...c.attributes.position.array);c.dispose();
 }
 const pg=new T.BufferGeometry();
 pg.setAttribute('position',new T.Float32BufferAttribute(merged,3));pg.computeVertexNormals();
 const pm=new T.Mesh(pg,aluminum);pm.name='c21st · seitliches Aluminiumfallrohr (rekonstruiert)';pm.castShadow=true;root.add(pm);
 const s=new T.Mesh(new T.BoxGeometry(1.94,.035,1.37),soffit);
 s.position.set(mx,e-.112,.81);s.name='c21st · geschlossene Untersicht';s.receiveShadow=true;root.add(s);
}

// c21st. LoD2 west roof #13; two visible groups of roof PV and centered
// gabled dormer corroborated by the 2023 panorama and aligned orthophoto.
// Module count and small dimensions are modeled approximations.
// North-facing garage rZDcX, reconstructed from LoD2, DOP20 and the 2023 panorama.
// Terrain grading is local and is shared by the ground, pavement and entrances.
// Photo reference (Aug 2023): clipped greenery and a pale masonry garden border
// between the detached garage apron and the west entrance; dark screen behind.
// Street survey notes from the August 2023 panorama. Architectures follow
// official facade rings; glazing, shutters, rails and thicknesses are reconstructed.
// The garden flight is reconstructed from the visible stair in the
// August 2023 panorama. Elevations beside its ends follow the scene terrain.
function northChurch59({T,scene,city,h,streetMaterial}){
 const root=new T.Group();root.name='St. Blasius · Sakristei und nördliches Wirtschaftsgebäude';scene.add(root);
 const plaster=streetMaterial('plastered_wall',2.45,.30,0xf2eee3);
 const barnPutz=streetMaterial('plastered_wall',2.1,.38,0xeae6d8);
 const foot=streetMaterial('rock_wall_02',1.42,.34,0xa9a397);
 const barnFoot=streetMaterial('plastered_wall',1.24,.42,0x848078);
 const sill=streetMaterial('plastered_wall',1.35,.33,0xbfb8a9);
 const wood=streetMaterial('wood_58',1.18,.34,0x83684f);
 const frame=new T.MeshStandardMaterial({color:0xbcb8a9,roughness:.79,side:T.DoubleSide});
 const glass=new T.MeshStandardMaterial({color:0x55666a,roughness:.32,metalness:.22,side:T.DoubleSide});
 const iron=new T.MeshStandardMaterial({color:0x464945,roughness:.62,metalness:.32,side:T.DoubleSide});
 const cup=new T.MeshStandardMaterial({color:0xb5b0a5,roughness:.54,metalness:.36,side:T.DoubleSide});
 const V=(a,b,c)=>new T.Vector3(a,b,c);
 function face(id,k,inside){
  const ring=city.find(o=>o[0]===id)?.[3]?.[k]?.[1]?.[0];if(!ring)return;
  const ps=Array.from({length:ring.length/3},(_,i)=>ring.slice(i*3,i*3+3));
  const A=ps[0],B=ps[1],L=Math.hypot(B[0]-A[0],B[2]-A[2]),ux=(B[0]-A[0])/L,uz=(B[2]-A[2])/L;
  let nx=uz,nz=-ux;
  if((inside[0]-A[0])*nx+(inside[1]-A[2])*nz>0){nx=-nx;nz=-nz;}
  const at=(u,y,v)=>V(A[0]+u*ux+v*nx,y,A[2]+u*uz+v*nz);
  const local=(x,z)=>(x-A[0])*ux+(z-A[2])*uz;
  const ground=(u,v)=>{const p=at(u,0,v);return h(p.x,p.z);};
  return {at,local,ground,L,ux,uz,nx,nz,out:ps.map(([x,y,z])=>[local(x,z),y]),a:A[1],b:B[1],k,id};
 }
 function add(name,geo,mat){
  const o=new T.Mesh(geo,mat);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 function coat(f,name,outer,holes,depth,mat){
  const tri=T.ShapeUtils.triangulateShape(outer.map(p=>new T.Vector2(...p)),holes.map(p=>p.map(t=>new T.Vector2(...t))));
  const all=[outer,...holes].flat(),pos=[],uv=[];
  for(const [a,b,c] of tri)for(const i of [a,b,c]){
   const [u,y]=all[i];pos.push(...f.at(u,y,depth).toArray());uv.push(u/2.1,y/2.1);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  return add(name,geo,mat);
 }
 function edge(name,f,out,inside,a,b,material){
  const pos=[],uv=[];
  for(let i=0;i<out.length;i++){
   const j=(i+1)%out.length,q=[[out[i],a],[out[j],a],[inside[j],b],[inside[i],b]];
   for(const k of [0,1,2,0,2,3]){
    const [[u,y],d]=q[k];pos.push(...f.at(u,y,d).toArray());uv.push(u/1.1,(y+d)/1.1);
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();add(name,g,material);
 }
 function box(f,name,u,y,v,w,ht,d,mat){
  const g=new T.BoxGeometry(w,ht,d);const uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w*.88+u*.36,uv.getY(i)*ht*.88+y*.36);
  const o=add(name,g,mat);o.position.copy(f.at(u,y,v));o.rotation.y=-Math.atan2(f.uz,f.ux);return o;
 }
 function pipe(f,name,u,a,b,c,d,mat){
  const A=f.at(u,a,b),B=f.at(u,c,d),delta=B.clone().sub(A);
  const o=add(name,new T.CylinderGeometry(.040,.042,delta.length(),9),mat);
  o.position.copy(A).addScaledVector(delta,.5);o.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());return o;
 }
 function skin(f,name,mat){
  const L=f.L,N=Math.ceil(L/.25),pos=[],uv=[];
  for(let i=0;i<N;i++){
   const x=L*i/N,X=L*(i+1)/N;
   const yl=f.ground(x,.034),yr=f.ground(X,.034);
   const segments=[[x,Math.min(f.out[2][1]-.018,yl-.04)],[X,Math.min(f.out[2][1]-.018,yr-.04)],[X,yr+.133],[x,yl+.133]];
   for(const q of [0,1,2,0,2,3]){
    const [u,y]=segments[q];pos.push(...f.at(u,y,.042).toArray());uv.push(u/1.48,y/1.16);
   }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();return add(name,geo,mat);
 }
 const rectangular=(u,y,w,H)=>[[u-w/2,y-H/2],[u+w/2,y-H/2],[u+w/2,y+H/2],[u-w/2,y+H/2]];
 function ellipse(u,y,w,H){return Array.from({length:32},(_,i)=>{const a=i*Math.PI/16;return[u+w*.5*Math.cos(a),y+H*.5*Math.sin(a)];});}
 const outlineOf=([u,y,w,H,kind])=>kind==='oval'?ellipse(u,y,w,H):rectangular(u,y,w,H);
 function opening(f,o,name){
  const [u,y,w,H,kind]=o,inset=kind==='oval'?.075:.072;
  const outer=outlineOf(o),inner=outlineOf([u,y,w-inset*2,H-inset*2,kind]),dest=-.172;
  edge(name+' · Laibung',f,outer,inner,.012,dest,sill);
  coat(f,name+(kind==='door'?' · Holzblatt':' · Verglasung'),inner,[],dest-.017,kind==='door'?wood:kind==='slot'?iron:glass);
  if(kind==='oval'){
   box(f,name+' · Hochsprosse',u,y,dest+.017,.035,H-.18,.032,iron);
   box(f,name+' · Quersprosse',u,y,dest+.017,w-.18,.037,.032,iron);
  }else if(kind==='door'){
   for(let q=1;q<=5;q++)box(f,name+' · Brettfuge',u-w/2+w*q/6,y,dest+.017,.014,H-.17,.020,iron);
   box(f,name+' · Türgriff',u+w*.26,y-.018,dest+.042,.092,.032,.068,iron);
   box(f,name+' · Schwelle',u,y-H/2+.011,.029,w+.14,.105,.35,sill);
  }else if(kind!=='slot'){
   const [,, , , ,N=1,M=1]=o;
   for(const q of [-1,1]){
    box(f,name+' · Rahmen',u+q*(w/2-.080),y,dest+.02,.040,H-.13,.035,frame);
    box(f,name+' · Rahmen',u,y+q*(H/2-.080),dest+.02,w-.13,.042,.044,frame);
   }
   for(let q=1;q<N;q++)box(f,name+' · Steg',u-w/2+w*q/N,y,dest+.021,.050,H-.12,.040,frame);
   for(let q=1;q<M;q++)box(f,name+' · Riegel',u,y-H/2+H*q/M,dest+.021,w-.12,.041,.045,frame);
   box(f,name+' · Fensterbank',u,y-H/2-.006,.034,w+.14,.077,.29,sill);
  }
 }
 const annex='DEBW_001000c21o3',inside=[71.2,-83.3];
 const east=face(annex,15,inside),north=face(annex,16,inside);
 for(const [f,o,label] of [[east,[3.57,16.33,1.22,1.14,'rect',3,2],'Sakristei · Ostfenster'],[north,[2.65,16.55,.73,1.02,'oval'],'Sakristei · Ovalfenster']]){
  if(!f)continue;
  coat(f,label+' · ausgeschnittene Putzfläche',f.out,[outlineOf(o)],0,plaster);
  opening(f,o,label);skin(f,label+' · Sockel zur Grasnarbe',foot);
 }
 const b=face('DEBW_001000c21nZ',3,[54.4,-93.3]);
 if(b){
  const led=Math.max(13.13,b.ground(4.4,.15)+.15),low=Math.max(13.13,b.ground(5.75,.15)+.44);
  const os=[[4.36,led+.94,.91,1.88,'door'],
   ...[5.54,5.99,6.45].map(u=>[u,low+.42,.35,.84,'rect']),
   [4.33,16.82,.33,.13,'slot'],[5.98,16.84,.34,.13,'slot']];
  coat(b,'Wirtschaftsgebäude · Putz mit sechs Öffnungen',b.out,os.map(outlineOf),.013,barnPutz);
  for(const [i,o] of os.entries())opening(b,o,i===0?'Wirtschaftsgebäude · Lamellentür':i<4?'Wirtschaftsgebäude · schmales Fenster':'Wirtschaftsgebäude · Lüftungsschlitz');
  skin(b,'Wirtschaftsgebäude · Sockel am Übergang zum Kies',barnFoot);
  const p=.25,ground=b.ground(p,.17)+.11;
  pipe(b,'Wirtschaftsgebäude · Fallrohr am Versatz',p,ground,.115,b.a-.23,.115,cup);
  pipe(b,'Wirtschaftsgebäude · oberer Rohrbogen',p,b.a-.23,.115,b.a-.133,.255,cup);
 }
 const c=face('DEBW_001000c21nX',6,[54.4,-109]);
 if(c)skin(c,'Nördlicher Flügel · niedriger Putzsockel',barnFoot);
 return root;
}

function breiteGarage65({T,scene,city,h,terrainCover,streetMaterial}){
 const row=city.find(b=>b[0]==='DEBW_001000c21pj');if(!row)return;
 const root=new T.Group();root.name='Breite Straße · Doppelgarage mit Glasbausteinen';scene.add(root);
 const chalk=streetMaterial('plastered_wall',2.24,.47,0xf5f2e7);
 const brick=streetMaterial('plastered_wall',1.21,.45,0xa96b52);
 const grout=streetMaterial('plastered_wall',1.20,.34,0xb7a694);
 const wood=streetMaterial('wood_58',.98,.42,0x896052);
 const doorDark=new T.MeshStandardMaterial({color:0x49382d,roughness:.89,side:T.DoubleSide});
 const iron=new T.MeshStandardMaterial({color:0x44484a,metalness:.48,roughness:.54,side:T.DoubleSide});
 const zinc=new T.MeshStandardMaterial({color:0x7d817f,metalness:.42,roughness:.47,side:T.DoubleSide});
 const blockGlass=new T.MeshPhysicalMaterial({color:0x9aa9a5,metalness:.18,roughness:.36,clearcoat:.6,clearcoatRoughness:.29,side:T.DoubleSide});
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 function get(k,inside){
  const raw=row[3][k][1][0],ps=[];
  for(let i=0;i<raw.length;i+=3)ps.push(raw.slice(i,i+3));
  const A=ps[0],B=ps[1],L=Math.hypot(B[0]-A[0],B[2]-A[2]),ux=(B[0]-A[0])/L,uz=(B[2]-A[2])/L;
  let nx=uz,nz=-ux;if(nx*(inside[0]-A[0])+nz*(inside[1]-A[2])>0){nx=-nx;nz=-nz;}
  const at=(u,y,v)=>V(A[0]+u*ux+v*nx,y,A[2]+u*uz+v*nz);
  return {at,ux,uz,nx,nz,L,ps,A,B,u:(x,z)=>(x-A[0])*ux+(z-A[2])*uz};
 }
 const front=get(1,[110.61,-223]),east=get(0,[110.61,-223]);
 const rect=(x,y,w,H)=>[[x-w/2,y],[x+w/2,y],[x+w/2,y+H],[x-w/2,y+H]];
 function tri(f,name,out,holes,depth,mat){
  const tris=T.ShapeUtils.triangulateShape(out.map(p=>new T.Vector2(...p)),holes.map(p=>p.map(q=>new T.Vector2(...q)))),all=[out,...holes].flat();
  const pos=[],uv=[];
  for(const [a,b,c] of tris)for(const i of [a,b,c]){
   const [u,y]=all[i];pos.push(...f.at(u,y,depth).toArray());uv.push(u/2.24,y/2.24);
  }
  geom(name,pos,uv,mat);
 }
 function geom(name,pos,uv,mat){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,mat);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 function quad(f,name,p,mat){
  const pos=[],uv=[];for(const i of [0,1,2,0,2,3]){
   const [x,y,z]=p[i];pos.push(...f.at(x,y,z).toArray());uv.push(x/1.26,(y+z*.44)/1.26);
  }
  geom(name,pos,uv,mat);
 }
 function depth(f,name,r,from,to,mat){
  for(let i=0;i<4;i++){const [x,y]=r[i],[X,Y]=r[(i+1)%4];quad(f,name,[[x,y,from],[X,Y,from],[X,Y,to],[x,y,to]],mat);}
 }
 function box(f,name,x,y,z,w,H,d,mat){
  const g=new T.BoxGeometry(w,H,d),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w*.78+x*.41,uv.getY(i)*H*.78+y*.39);
  const o=new T.Mesh(g,mat);o.name=name;o.position.copy(f.at(x,y,z));o.rotation.y=-Math.atan2(f.uz,f.ux);o.receiveShadow=true;root.add(o);return o;
 }
 const doors=[[2.24,2.31,1.98],[5.41,1.89,1.93]].map(([x,w,H])=>{const P=front.at(x,0,.24);return[x,Math.max(10.65,h(P.x,P.z)+.094),w,H];});
 const slots=[[2.63,11.86,.89,.83],[6.79,11.87,1.00,.84]];
 const outline=f=>f.ps.map(([x,y,z])=>[f.u(x,z),y]);
 // Integrate the upper triangle into the same chalk facade along the true
 // corners of the measured gable. No thicker duplicate plate behind openings.
 const peak=row[3][4][1][0].slice(6,9),fr=outline(front);
 tri(front,'Weißer Giebel mit zwei ausgeschnittenen Toren',[fr[0],[front.u(peak[0],peak[2]),peak[1]],...fr.slice(1)],doors.map(q=>rect(...q)),0,chalk);
 tri(east,'Weiße Traufwand mit zwei ausgeschnittenen Glasfeldern',outline(east),slots.map(q=>rect(...q)),0,chalk);
 for(const [j,[x,y,w,H]] of doors.entries()){
  depth(front,'Tor · tiefe Laibung',rect(x,y,w,H),.005,-.218,chalk);
  box(front,'Tor · dunkler Falz',x,y+H*.5,-.232,w-.024,H-.026,.055,doorDark);
  const N=j===0?19:15;
  for(let i=0;i<N;i++){
   const d=(w-.075)/N,u=x-w*.5+.039+(i+.5)*d;
   box(front,'Tor · senkrechtes Holzbrett',u,y+H*.5,-.186,d-.009-(i===Math.floor(N/2)?.014:0),H-.061,.036,wood);
  }
  box(front,'Tor · Stoß der beiden Torflügel',x,y+H*.5,-.153,.024,H-.085,.026,doorDark);
  box(front,'Tor · Eisengriff',x+.090,y+.78,-.131,.080,.028,.045,iron);
  box(front,'Tor · Sockelschwelle',x,y-.026,-.036,w+.055,.087,.309,grout);
 }
 const boxes=[],temp=new T.Object3D();
 for(const [x,y,w,H] of slots){
  depth(east,'Glasbausteinfeld · Laibung',rect(x,y,w,H),.005,-.155,chalk);
  box(east,'Glasbausteinfeld · Fugenbett',x,y+H/2,-.188,w-.026,H-.026,.028,grout);
  for(let Y=0;Y<5;Y++)for(let X=0;X<5;X++){
   const dx=(w-.043)/5,dy=(H-.042)/5;
   boxes.push([x-w*.5+.022+(X+.5)*dx,y+.022+(Y+.5)*dy,-.139,dx-.013,dy-.012,.067,
    new T.Color(0xffffff).multiplyScalar(.82+.18*Math.sin(X*8.01+Y*2.71)**2)]);
  }
 }
 const glass=new T.InstancedMesh(new T.BoxGeometry(1,1,1),blockGlass,boxes.length);
 for(const [i,[x,y,z,w,H,d,col]] of boxes.entries()){
  temp.position.copy(east.at(x,y,z));temp.rotation.set(0,-Math.atan2(east.uz,east.ux),0);temp.scale.set(w,H,d);temp.updateMatrix();glass.setMatrixAt(i,temp.matrix);glass.setColorAt(i,col);
 }
 glass.name='Zwei Raster aus einzelnen Glasbausteinen';glass.computeBoundingSphere();glass.receiveShadow=true;root.add(glass);
 const strips=[[front,0,1.085],[front,3.407,4.462],[front,6.357,front.L],[east,0,east.L]];
 const bricks=[];
 for(const [f,min,max] of strips){
  const height=.188;
  const bottom=x=>{const p=f.at(x,0,.043);return Math.max(10.55,h(p.x,p.z)+.017);};
  const N=Math.ceil((max-min)/.32);
  for(let i=0;i<N;i++){
   const a=T.MathUtils.lerp(min,max,i/N),b=T.MathUtils.lerp(min,max,(i+1)/N),Y=bottom(a),Z=bottom(b);
   quad(f,'Sockel · durchgehende Ziegelfuge',[[a,Y,.021],[b,Z,.021],[b,Z+height,.021],[a,Y+height,.021]],grout);
  }
  for(let y=0;y<3;y++)for(let x=min-.12*(y%2);x<max;x+=.231){
   const a=Math.max(min,x),b=Math.min(max,x+.220);if(b-a<.025)continue;
   bricks.push([f,(a+b)*.5,bottom((a+b)*.5)+.028+y*.060,b-a,new T.Color(0xb8755b).multiplyScalar(.72+.24*Math.sin(x*11+y*3)**2)]);
  }
 }
 const masonry=new T.InstancedMesh(new T.BoxGeometry(1,1,1),brick,bricks.length);
 for(const [i,[f,x,y,w,c]] of bricks.entries()){
  temp.position.copy(f.at(x,y,.031));temp.rotation.set(0,-Math.atan2(f.uz,f.ux),0);temp.scale.set(w,.049,.043);temp.updateMatrix();masonry.setMatrixAt(i,temp.matrix);masonry.setColorAt(i,c);
 }
 masonry.name='Drei Reihen sichtbare Sockelziegel';masonry.computeBoundingSphere();masonry.receiveShadow=true;root.add(masonry);
 function pipe(f,name,u,y,v,U,Y,V0,rad){
  const A=f.at(u,y,v),B=f.at(U,Y,V0),d=B.clone().sub(A),o=new T.Mesh(new T.CylinderGeometry(rad,rad,d.length(),10),zinc);
  o.name=name;o.position.copy(A).lerp(B,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.receiveShadow=true;root.add(o);
 }
 pipe(east,'Lange Zinktraufe',-.19,13.58,.207,east.L+.18,13.56,.207,.064);
 const q=east.at(.25,0,.071),floor=h(q.x,q.z)+.117;
 pipe(east,'Zinkfallrohr · oberer Versatz',.17,13.54,.21,.25,13.35,.105,.043);
 pipe(east,'Zinkfallrohr am Nordende',.25,13.35,.105,.25,floor,.105,.043);
 // Actual paved apron in front of both wooden doors, with terrain-height
 // interpolation to the shared edge of the Breite Straße road mesh.
 const edgeOfRoad=x=>-207.53654059+(x-97.53306750)*(-3.71586155/22.89813149);
 const rr=x=>[x,edgeOfRoad(x)+.001];
 const outline65=[rr(108.25),rr(111.95),rr(115.69),[115.69,-211.68],[115.69,-213.86],[115.50,-217.70],[115.38,-219.13],
   [112.02,-218.06],[108.72,-216.99],[108.08,-214.80],[107.86,-212.34]];
 function paving65(name,poly,mat,grade){
  const g=terrainCover(poly,.073,(x,z)=>[(x*.962-z*.273)/1.13,(-z*.962-x*.273)/1.13]),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i);p.setY(i,grade(x,z));
  }
  g.computeVertexNormals();g.computeBoundingSphere();
  const o=new T.Mesh(g,mat);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 let guard65=doors.map(([x,y,w])=>({x,y,w}));
 function apronGrade65(x,z){
  const lift=T.MathUtils.lerp(.035,.071,T.MathUtils.smoothstep(edgeOfRoad(x)-z,0,.81));
  let y=h(x,z)+lift;
  for(const gate of guard65){
   const u=front.u(x,z),dx=x-front.A[0],dz=z-front.A[2],d=dx*front.nx+dz*front.nz;
   const mix=(1-T.MathUtils.smoothstep(Math.abs(u-gate.x),gate.w*.48,gate.w*.62))*(1-T.MathUtils.smoothstep(d,.08,1.35));
   y=T.MathUtils.lerp(y,gate.y-.022,mix);
  }
  return y;
 }
 const ap=paving65('Pflastervorplatz bis an beide Torschwellen',outline65,streetMaterial('setts_61',1.13,.53,0xab9f8b),apronGrade65);
 ap.userData.garageRoadSeam65=[rr(108.25),rr(115.69)];
 const band=[[108.27,edgeOfRoad(108.27)-.017],[115.68,edgeOfRoad(115.68)-.017],[115.67,edgeOfRoad(115.67)-.35],[108.21,edgeOfRoad(108.21)-.30]];
 paving65('Heller Pflaster-Einzeiler an der Einfahrt',band,streetMaterial('setts_61',1.13,.53,0xd3c6b4),(x,z)=>apronGrade65(x,z)+.004);
 const rim65=[rr(115.69),rr(116.72),rr(117.81),rr(118.87),[119.86,-211.150], [119.21,-211.150],[115.70,-211.130]];
 paving65('Bündiger Anschluss an die Pflasterrinne',rim65,streetMaterial('setts_61',1.13,.53,0xd2c6b5),(x,z)=>
   h(x,z)+.035+.035*T.MathUtils.smoothstep(edgeOfRoad(x)-z,0,.55));

 return root;
}

function breiteCornerHouse66({T,scene,city,h,terrainCover,streetMaterial}){
 const row=city.find(b=>b[0]==='DEBW_001000c21pO');if(!row)return;
 const root=new T.Group();root.name='Breite Straße · weißes Eckhaus';scene.add(root);
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 function get(k,inside){
  const raw=row[3][k][1][0],ps=[];
  for(let i=0;i<raw.length;i+=3)ps.push(raw.slice(i,i+3));
  const A=ps[0],B=ps[1],L=Math.hypot(B[0]-A[0],B[2]-A[2]),ux=(B[0]-A[0])/L,uz=(B[2]-A[2])/L;
  let nx=uz,nz=-ux;if(nx*(inside[0]-A[0])+nz*(inside[1]-A[2])>0){nx=-nx;nz=-nz;}
  const at=(u,y,v)=>V(A[0]+u*ux+v*nx,y,A[2]+u*uz+v*nz);
  return {at,ux,uz,nx,nz,L,ps,A,B,u:(x,z)=>(x-A[0])*ux+(z-A[2])*uz};
 }
 const front=get(1,[110.61,-223]),east=get(0,[110.61,-223]);
 const rect=(x,y,w,H)=>[[x-w/2,y],[x+w/2,y],[x+w/2,y+H],[x-w/2,y+H]];
 function tri(f,name,out,holes,depth,mat){
  const tris=T.ShapeUtils.triangulateShape(out.map(p=>new T.Vector2(...p)),holes.map(p=>p.map(q=>new T.Vector2(...q)))),all=[out,...holes].flat();
  const pos=[],uv=[];
  for(const [a,b,c] of tris)for(const i of [a,b,c]){
   const [u,y]=all[i];pos.push(...f.at(u,y,depth).toArray());uv.push(u/2.24,y/2.24);
  }
  geom(name,pos,uv,mat);
 }
 function geom(name,pos,uv,mat){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,mat);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 function quad(f,name,p,mat){
  const pos=[],uv=[];for(const i of [0,1,2,0,2,3]){
   const [x,y,z]=p[i];pos.push(...f.at(x,y,z).toArray());uv.push(x/1.26,(y+z*.44)/1.26);
  }
  geom(name,pos,uv,mat);
 }
 function depth(f,name,r,from,to,mat){
  for(let i=0;i<4;i++){const [x,y]=r[i],[X,Y]=r[(i+1)%4];quad(f,name,[[x,y,from],[X,Y,from],[X,Y,to],[x,y,to]],mat);}
 }
 function box(f,name,x,y,z,w,H,d,mat){
  const g=new T.BoxGeometry(w,H,d),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w*.78+x*.41,uv.getY(i)*H*.78+y*.39);
  const o=new T.Mesh(g,mat);o.name=name;o.position.copy(f.at(x,y,z));o.rotation.y=-Math.atan2(f.uz,f.ux);o.receiveShadow=true;root.add(o);return o;
 }
 const n=get(1,[112,-196.5]),ne=get(2,[112,-196.5]),se=get(3,[112,-196.5]);
 const white=streetMaterial('plastered_wall',2.24,.43,0xf6f2e7);
 const cream=streetMaterial('plastered_wall',2.24,.43,0xe5ddc8);
 const pebble=streetMaterial('plastered_wall',1.25,.39,0xa9a08c);
 const tile=streetMaterial('plastered_wall',.82,.35,0xa1634d);
 const mat=(color,roughness=.72,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
 const frame=mat(0xe4e1d3), dark=mat(0x44483e), shutter=mat(0xc8c6b8), sill=mat(0xb3a38b);
 const glass=new T.MeshPhysicalMaterial({color:0x738a90,roughness:.21,metalness:.22,clearcoat:.65});
 const rail=mat(0x8a8880,.49,.5),body=mat(0xd2d0c4),handle=mat(0x666762,.4,.48);
 const floor=(f,u)=>{const p=f.at(u,0,.24);return Math.max(10.075,h(p.x,p.z)+.058);};
 const N=[[14.56,13.62,1.05,1.16,'roll'],[10.70,13.64,.77,1.04,'double'],
  [7.28,13.72,.92,.89,'single'],[4.72,13.72,.67,.85,'single'],
  [12.82,11.06,.49,.76,'single'],[11.32,floor(n,11.32),.92,1.99,'entry'],
  [8.40,floor(n,8.40),2.02,2.38,'gate'],[3.01,floor(n,3.01),1.85,2.65,'grid']];
 // East-facing measured gable is split at the ridge into two almost collinear planes.
 // All openings are kept in the correct half to preserve the measured outer edges.
 const E1=[[3.08,16.37,.49,1.13,'single'],[1.02,13.45,1.54,1.25,'roll'],
  [3.69,12.58,1.04,2.01,'juliet'],[1.67,10.82,1.12,1.34,'single']];
 const E2=[[1.23,16.45,.55,1.17,'single'],[3.31,13.38,1.33,1.26,'double'],
  [3.43,10.91,1.07,1.26,'double'],[1.38,10.89,2.34,1.34,'picture']];
 const ds=[];
 for(const [f,a,facade,label] of [[n,N,cream,'Nordtraufe'],[ne,E1,white,'Ostgiebel Nord'],[se,E2,white,'Ostgiebel Süd']]){
  const outline=f.ps.slice(0,4).map(([x,y,z])=>[f.u(x,z),y]);
  tri(f,label+' · Putz mit echten Öffnungen',outline,a.map(q=>rect(...q)),0,facade);
  for(const [u,y,w,H,kind] of a){
   const dep=kind==='gate'||kind==='grid'?-.235:-.151;
   depth(f,label+' · Laibung',rect(u,y,w,H),.003,dep,facade);
   ds.push({face:label,kind,u,y,w,H,point:f.at(u,y+H*.5,0).toArray(),normal:[f.nx,0,f.nz]});
   box(f,kind+' · dunkler Anschluss',u,y+H*.5,dep-.032,w-.016,H-.016,.045,dark);
   const vert=(x,d=dep+.014,W=.050)=>box(f,kind+' · Rahmen',x,y+H*.5,d,W,H-.018,.060,frame);
   const hor=(Y,W=w-.021,d=dep+.014,H0=.051)=>box(f,kind+' · Rahmen',u,Y,d,W,H0,.060,frame);
   vert(u-w*.5+.048);vert(u+w*.5-.048);hor(y+.038);hor(y+H-.038);
   const door=['entry','gate','grid','juliet'].includes(kind);
   if(kind==='roll'){
    box(f,'Rollladen · Fläche',u,y+H*.49,dep+.013,w-.117,H-.112,.028,shutter);
    for(let i=1;i<=16;i++)box(f,'Rollladen · Lamelle',u,y+.051+i*(H-.11)/17,dep+.030,w-.124,.010,.014,i%4===0?sill:frame);
   }else if(kind==='gate'||kind==='entry'){
    const isGate=kind==='gate';
    if(isGate)vert(u,dep+.022,.027);
    for (const sign of isGate?[-1,1]:[0]){
     const x=u+sign*w*.221,pw=isGate?w*.427:w-.13;
     box(f,kind+' · lackierter Türflügel',x,y+H*.5,dep+.017,pw,H-.11,.037,body);
     if(isGate){
      box(f,'Tor · Rahmen Sichtfenster',x,y+H*.755,dep+.045,pw*.77,H*.22,.032,frame);
      box(f,'Tor · horizontales Sichtfenster',x,y+H*.755,dep+.067,pw*.70,H*.167,.016,dark);
     } else box(f,'Eingangstür · schmaler Einsatz',x-w*.19,y+H*.65,dep+.043,.095,H*.44,.027,glass);
    }
    box(f,'Tür · Griff',u+(isGate?-.065:w*.30),y+.98,dep+.085,.074,.025,.048,handle);
   }else{
    box(f,kind+' · vertieftes Glas',u,y+H*.5,dep-.010,w-.111,H-.105,.026,glass);
    const cols={double:2,picture:4,juliet:1,grid:3,single:1}[kind]||1;
    const rows={double:2,picture:2,juliet:1,grid:4,single:1}[kind]||1;
    for(let i=1;i<cols;i++)vert(u+w*(i/cols-.5),dep+.023,.039);
    for(let i=1;i<rows;i++)hor(y+H*i/rows,w-.09,dep+.024,.036);
    if(kind==='juliet'){
     box(f,'Französischer Balkon · Handlauf',u,y+.93,.133,w+.10,.035,.038,rail);
     box(f,'Französischer Balkon · Fußgurt',u,y+.095,.133,w+.10,.031,.031,rail);
     for(let i=0;i<8;i++)box(f,'Französischer Balkon · senkrechte Strebe',u-w*.48+i*w*.96/7,y+.508,.133,.018,.814,.023,rail);
    }
   }
   box(f,door?'Eingang · Schwelle':'Fensterbank · mit Überstand',u,y-.027,door?-.022:.042,w+.117,.069,door?.251:.238,sill);
  }
 }
 // The documented three-course plinth stops at the actual door bays.
 const br=[];
 for(const [lo,hi] of [[.02,2.05],[3.96,7.36],[9.43,10.835],[11.81,16.49]]){
  const y0=u=>floor(n,u)-.045;
  quad(n,'Straßenwand · Sockelfuge',[[lo,y0(lo),.006],[hi,y0(hi),.006],[hi,y0(hi)+.196,.006],[lo,y0(lo)+.196,.006]],pebble);
  for(let i=0;i<3;i++)for(let u=lo-(i%2)*.11;u<hi;u+=.225){
   const l=Math.max(lo,u),r=Math.min(hi,u+.215);if(r-l>.026)br.push([(l+r)*.5,r-l,y0((l+r)*.5)+.028+i*.065]);
  }
 }
 const inst=new T.InstancedMesh(new T.BoxGeometry(1,1,1),tile,br.length),o=new T.Object3D();
 br.forEach(([u,w,y],i)=>{o.position.copy(n.at(u,y,.021));o.rotation.y=-Math.atan2(n.uz,n.ux);o.scale.set(w,.053,.041);o.updateMatrix();inst.setMatrixAt(i,o.matrix);inst.setColorAt(i,new T.Color().setScalar(.76+.23*Math.sin(i*13.171)**2));});
 inst.name='Straßenwand · einzelne Ziegel am Sockel';inst.computeBoundingSphere();inst.receiveShadow=true;root.add(inst);
 const pipe=(name,a,b,r,m)=>{const d=b.clone().sub(a),mesh=new T.Mesh(new T.CylinderGeometry(r,r,d.length(),10),m);mesh.name=name;mesh.position.copy(a).lerp(b,.5);mesh.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());root.add(mesh);};
 const rl=row[3][13][1][0],rp=[],ru=[];
 for(const i of [0,2,1,0,3,2]){
  const [x,y,z]=rl.slice(i*3,i*3+3);rp.push(x,y,z);
  ru.push((x-105)/1.70,((z+202)*.69+(y-15)*.725)/1.70);
 }
 const roofMat=streetMaterial('roof_tiles_14',1.70,.57,0xa48270).clone();
 roofMat.side=T.DoubleSide;
 geom('Norddach · Tonziegel auf amtlicher Dachfläche',rp,ru,roofMat).castShadow=true;
 const ridge=[V(...rl.slice(0,3)),V(...rl.slice(9,12))];
 pipe('First · durchgehende Ziegelkappe',ridge[0].clone().add(V(0,.026,0)),ridge[1].clone().add(V(0,.026,0)),.064,mat(0x76513f,.87));
 pipe('Lange Regenrinne',n.at(-.15,15.23,.212),n.at(n.L+.20,15.12,.212),.072,frame);
 const u=16.09;
 pipe('Regenwasser · Bogen',n.at(u,15.12,.212),n.at(u,14.87,.096),.042,frame);
 pipe('Regenwasser · wandnahes Fallrohr',n.at(u,14.87,.096),n.at(u,floor(n,u)+.021,.096),.042,frame);
 // Tiled landing stays on the building side of the road and ties to the paver edge
 // already modelled at the junction, without covering the street or the curb.
 const forecourt=[[105.5,-202.05],[108.1,-204.0],[112.7,-204.95],[116.5,-205.46],
  [120.3,-205.56],[123.0,-205.44],[125.1,-204.62],[126.04,-202.52],[125.99,-198.18],[125.35,-194.12],[124.9,-191.89],[121.39,-191.61],[121.78,-201.47]];
 const pg=terrainCover(forecourt,.041,(x,z)=>[x/1.53,z/1.53]),p=new T.Mesh(pg,streetMaterial('setts_61',1.53,.47,0xc0b29f));
 p.name='Straßenhaus · zusammenhängender Pflastervorplatz';p.receiveShadow=true;root.add(p);
 root.userData.openings66=ds;
}

function breiteRoadside67({T,scene,h,terrainCover,streetMaterial,rims}){
 if(!rims)return;
 const group=new T.Group();group.name='Breite Straße · Rinnen und Einfahrtsanschlüsse';scene.add(group);
 const lerp=T.MathUtils.lerp;
 function edge(side,x){
  const chain=rims[side],i=Math.max(1,chain.findIndex(p=>p[0]>=x)),[a,b]=[chain[i-1],chain[i]];
  return lerp(a[1],b[1],(x-a[0])/(b[0]-a[0]));
 }
 const point=(side,x,offset=0)=>[x,edge(side,x)+offset];
 function ground(name,ring,material,lift=.035,profile){
  const geo=terrainCover(ring,lift,(x,z)=>[x/1.26,-z/1.26]);
  if(profile){const pos=geo.attributes.position;for(let i=0;i<pos.count;i++)pos.setY(i,h(pos.getX(i),pos.getZ(i))+profile(pos.getX(i),pos.getZ(i)));geo.computeVertexNormals();}
  const mesh=new T.Mesh(geo,material);mesh.name=name;mesh.receiveShadow=true;group.add(mesh);return mesh;
 }
 const pale=streetMaterial('setts_61',1.26,.5,0xc1b8a8),gray=streetMaterial('setts_61',1.26,.42,0xaaa79c),turf=streetMaterial('grass_path_2',1.26,.36,0x9ca973);
 // Cobble edge visible uphill, not a raised sidewalk; common inner edge
 // and height with the fitted road, stops outside the separate driveway.
 function strip(name,side,stations,material,raise){
  const inner=stations.map(([x])=>point(side,x)),outer=stations.map(([x,w])=>point(side,x,w)).reverse();
  return ground(name,[...inner,...outer],material,.035,(x,z)=>.035+raise*T.MathUtils.clamp(Math.abs(z-edge(side,x))/.24,0,1));
 }
 strip('Bergauf · schmale Pflasterrinne Nord','north',[[44.8,-.012],[47.0,-.22],[58.3,-.24],[65.18367842,-.24],[71.5,-.22],[79.7,-.20],[86.6,-.19],[89,-.013]],pale,.008);
 strip('Bergauf · schmaler Randstein Süd','south',[[46.5,.018],[49.1,.16],[59.7,.17],[66.5760964,.21],[75,.20],[86.2,.15],[89.6,.02]],gray,.013);
 strip('Doppelgarage · Grasstreifen vor der Zufahrt','north',[[97.53306750,-.04],[100.1,-.60],[102.8,-.81],[105.2,-.77],[107.68,-.19],[107.82,-.017]],turf,.012);
 const verge=[[105.5,-202.05],[108.1,-204.0],[112.7,-204.95],[116.5,-205.46]];
 ground('Eckhaus · geschlossener Anschlusssaum zum Asphalt',
   [point('south',105.5),point('south',108.1),point('south',112.7),point('south',116.5),...verge.slice().reverse()],gray,.035,(x,z)=>
    .035+.006*T.MathUtils.clamp(Math.abs(z-edge('south',x))/.12,0,1));
 // Roadside lamp and iron cover from the August 2023 street-view reference.
 // Their exact offsets and hardware dimensions are approximations.
 const poleMat=new T.MeshStandardMaterial({color:0x9e9c8a,metalness:.40,roughness:.52});
 const headMat=new T.MeshStandardMaterial({color:0x68675e,metalness:.31,roughness:.55});
 const diffuser=new T.MeshStandardMaterial({color:0xd9cfaf,roughness:.71});
 function pipe(name,a,b,r0,r1,mat){
  const v=b.clone().sub(a),m=new T.Mesh(new T.CylinderGeometry(r1,r0,v.length(),10),mat);
  m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
  m.name=name;group.add(m);return m;
 }
 const x=52.3,z=edge('north',x)-.87,y=h(x,z),P=(a,b,c)=>new T.Vector3(x+a,y+b,z+c);
 pipe('Leuchte · Mastfuß',P(0,.01,0),P(0,.67,0),.095,.072,poleMat);
 pipe('Leuchte · verjüngter Stahlmast',P(0,.66,0),P(0,5.22,0),.071,.043,poleMat);
 pipe('Leuchte · kurzer Arm',P(0,5.19,0),P(-.035,5.27,.85),.043,.036,poleMat);
 for(const [name,Y,w,H,D,material] of [['Leuchte · Kopf',5.273,.30,.087,.60,headMat],['Leuchte · Diffusor',5.231,.23,.016,.41,diffuser]]){
  const m=new T.Mesh(new T.BoxGeometry(w,H,D),material);m.position.copy(P(-.035,Y,1.02));
  m.rotation.y=-.065;m.name=name;group.add(m);
 }
 const px=69.05,pz=edge('north',px)+1.29,py=h(px,pz)+.037;
 const lid=new T.Mesh(new T.CylinderGeometry(.293,.307,.021,30),new T.MeshStandardMaterial({color:0x8c5c3e,metalness:.25,roughness:.8}));
 const lip=new T.Mesh(new T.RingGeometry(.285,.330,30),headMat);
 const axis=new T.Vector3((h(px-.16,pz)-h(px+.16,pz))/.32,1,(h(px,pz-.16)-h(px,pz+.16))/.32).normalize();
 const support=new T.Group();support.position.set(px,py,pz);support.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis);group.add(support);
 lid.name='Gusseisendeckel · bündige Rundplatte';lip.name='Gusseisendeckel · Auflagering';lip.rotation.x=-Math.PI*.5;lip.position.y=.007;support.add(lid,lip);
 const studs=new T.InstancedMesh(new T.BoxGeometry(.020,.010,.030),headMat,113),o=new T.Object3D();
 let i=0;
 for(let v=-6;v<=6;v++)for(let u=-6;u<=6;u++)if(u*u+v*v<=36){o.position.set(u*.043,.012,v*.043);o.updateMatrix();studs.setMatrixAt(i++,o.matrix);}
 studs.count=i;studs.computeBoundingSphere();studs.name='Gusseisendeckel · erhabenes Raster';support.add(studs);
}

function breiteCourts68({T,scene,h,terrainCover,streetMaterial,rims}){
 if(!rims)return;
 const root=new T.Group();root.name='Breite Straße · Höfe, Mauer und Gärten';scene.add(root);
 const mix=T.MathUtils.lerp,step=T.MathUtils.smoothstep;
 function interp(line,x){
  let i=line.findIndex(p=>p[0]>=x);
  i=i<0?line.length-1:Math.max(1,i);
  const a=line[i-1],b=line[i];
  return mix(a[1],b[1],(x-a[0])/(b[0]-a[0]));
 }
 const edge=(side,x)=>interp(rims[side],x);
 const gutterN=[[44.8,-.012],[47,-.22],[58.3,-.24],[65.18367842,-.24],[71.5,-.22],[79.7,-.20],[86.6,-.19],[89,-.013]];
 const gutterS=[[46.5,.018],[49.1,.16],[59.7,.17],[66.5760964,.21],[75,.20],[86.2,.15],[89.6,.02]];
 const at=(s,x,d=0)=>[x,edge(s,x)+interp(s==='north'?gutterN:gutterS,x)+d];
 const side=(s,xs)=>xs.map(x=>at(s,x));
 const cement=streetMaterial('plastered_wall',1.18,.55,0xa9a89a);
 const edgeStone=streetMaterial('rock_wall_02',.91,.54,0x928e7d);
 const hedgeSoil=streetMaterial('gravel_58',1.20,.50,0x655b46);
 const grass=streetMaterial('grass_path_2',1.98,.61,0x9dae6f);
 const paved=streetMaterial('concrete_pavers',1.26,.49,0xad9280);
 const gray=streetMaterial('setts_61',1.2,.53,0xa09188);
 const ribsN=[65.18367842,71.5,79.7],ribsS=[59.7,66.5760964,75];
 function points(lo,hi,internal){return [lo,...internal.filter(x=>x>lo&&x<hi),hi];}
 function surface(name,poly,mat,grade){
  const u=mat.userData.meters??1,geo=terrainCover(poly,.032,(x,z)=>[x/u,-z/u]),p=geo.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i);p.setY(i,h(x,z)+grade(x,z));
  }
  geo.computeVertexNormals();geo.computeBoundingSphere();
  const o=new T.Mesh(geo,mat);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 const gN=x=>.035+.008*T.MathUtils.clamp(Math.abs(interp(gutterN,x))/.24,0,1);
 const gS=x=>.035+.013*T.MathUtils.clamp(interp(gutterS,x)/.24,0,1);
 const northernApron=(x,z)=>mix(gN(x),.070,step(at('north',x)[1]-z,0,.96));
 const southernApron=(x,z)=>mix(gS(x),.060,step(z-at('south',x)[1],0,.84));
 const northMain=[
  ...side('north',points(71.8,81.1,ribsN)),[83.45,-205.1],[83.38,-210.58],[82.1,-213.72],
  [75.30,-212.88],[73.30,-212.38],[71.65,-209.6],[70.99,-204.42]
 ];
 const narrowDrive=[
  ...side('north',points(55.45,62.65,[58.3,...ribsN])),[62.22,-201.55],[61.45,-204.02],
  [60.91,-208.24],[59.35,-209.55],[56.42,-208.46],[55.49,-205.85],[54.93,-200.65]
 ];
 surface('Nordhof · breiter Einfahrtsplatz',northMain,paved,northernApron);
 surface('Nordhof · schmalere zweite Zufahrt',narrowDrive,gray,northernApron);
 // DOP garden boundaries abut the drive edge rather than a blanket overlay.
 const greenBand=[
  ...side('north',points(62.65,71.8,ribsN)),[70.99,-204.42],[71.65,-209.6],
  [73.30,-212.38],[69.21,-212.10],[64.2,-210.94],[59.35,-209.55],[60.91,-208.24],
  [61.45,-204.02],[62.22,-201.55]
 ];
 surface('Nordhof · Rasen zwischen beiden Zufahrten',greenBand,grass,(x,z)=>mix(northernApron(x,z),.066,step(at('north',x)[1]-z,.38,1.10)));
 const garageGrassEdge=[[51.8,at('north',51.8)[1]],[51.30,-197.55],[50.75,-200.04],[50.26,-203.30],[49.965,-206.05]];
 const garageCourt71=[
  ...side('north',points(51.8,55.45,[58.3,...ribsN])),[54.93,-200.65],[55.49,-205.85],[56.42,-208.46],
  [55.06,-211.4],[53.0,-214.2],[49.41,-213.2],[48.67,-211.95],[49.965,-206.05],...garageGrassEdge.slice(1,-1).reverse()
 ];
 const westGreen=[
  ...side('north',points(39.15,51.8,[44.8,47,58.3])),...garageGrassEdge.slice(1),
  [48.16,-203.65],[47.68,-199.54],[45.48,-198.07],[41.95,-196.47],[39.35,-195.15]
 ];
 surface('Nordhof · gestufter Grünrand bei der Leuchte',westGreen,grass,northernApron);
 const apron71=surface('Orange Garage · Pflaster vom Granitstreifen zur Torschwelle',garageCourt71,gray,northernApron);
 apron71.userData.edge71=garageGrassEdge;
 // South house access wraps the hedge and a separate raised garden. The
 // nearest facade and shed footprints are not moved or erased.
 const southPaveLo=63.05,southPaveHi=77.72;
 const southPave=[
  ...side('south',points(southPaveLo,southPaveHi,ribsS)),[77.64,-193.58],[75.97,-193.04],[70.21,-192.29],
  [69.15,-191.17],[68.05,-190.04],[66.26,-189.81],[64.55,-189.33],[63.21,-190.53]
 ];
 surface('Südhof · Pflaster bis zur niedrigen Garage',southPave,gray,southernApron);
 const clippedBed=[
  ...side('south',points(55.92,southPaveLo,ribsS)),[63.21,-190.53],[64.55,-189.33],[62.97,-189.07],[60.23,-188.89],
  [57.29,-188.28],[56.28,-189.01]
 ];
 // Front hedge at the near house: root bed only, shared plane with the paving.
 surface('Südhof · Beet unter der geschnittenen Hecke',clippedBed,hedgeSoil,southernApron);
 // Raised lawn at the visible concrete fore-edge. Stations in local meters
 // are fitted to the photograph; the wall and the fill are separate meshes.
 const wallXY=[[46.55,at('south',46.55,.48)[1]],[47.54,at('south',47.54,.48)[1]],[49.75,at('south',49.75,.43)[1]],[50.61,at('south',50.61,.48)[1]]];
 const behind=wallXY.map(([x,z])=>[x,z+.19]);
 const lawn=[...behind,[50.40,-187.26],[50.13,-185.75],[49.95,-184.35],[47.75,-184.57],[46.13,-185.22],[45.45,-186.58]];
 function wallTop(x,z){return h(x,interp(wallXY,x))+.69+.033*step(x,47.5,54.1);}
 surface('Südhof · angehobene Gartenfläche hinter der Betonmauer',lawn,grass,(x,z)=>{
  const d=z-interp(behind,x);
  return mix(wallTop(x,z)-h(x,z)-.028,.07,step(d,.14,3.8));
 });
 const mortarPoints=[],uv=[];
 function wallTri(a,b,c,dist){for(const [x,y,z] of [a,b,c]){mortarPoints.push(x,y,z);uv.push((x+(z+188)*.29)/1.18,(y+dist)/1.18);}}
 function quad(a,b,c,d,dist=0){wallTri(a,b,c,dist);wallTri(a,c,d,dist);}
 function wallFace(A,B){
  const floor=([x,z])=>[x,h(x,z)-.055,z],top=([x,z])=>[x,wallTop(x,z),z];
  quad(floor(A),floor(B),top(B),top(A));
 }
 const fine=[];
 for(let i=1;i<wallXY.length;i++){
  const a=wallXY[i-1],b=wallXY[i],n=Math.ceil((b[0]-a[0])/.36);
  for(let k=0;k<n;k++){const t=k/n;fine.push([mix(a[0],b[0],t),mix(a[1],b[1],t)]);}
 }
 fine.push(wallXY.at(-1));
 for(let i=1;i<fine.length;i++){
  const a=fine[i-1],b=fine[i],d=[a[0],a[1]+.19],c=[b[0],b[1]+.19];
  wallFace(a,b);wallFace(c,d);
  quad(...[a,b,c,d].map(([x,z])=>[x,wallTop(x,z),z]),.2);
 }
 wallFace(fine[0],[fine[0][0],fine[0][1]+.19]);wallFace(fine.at(-1),[fine.at(-1)[0],fine.at(-1)[1]+.19]);
 const wallGeo=new T.BufferGeometry();wallGeo.setAttribute('position',new T.Float32BufferAttribute(mortarPoints,3));
 wallGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));wallGeo.computeVertexNormals();
 const wall=new T.Mesh(wallGeo,cement);wall.name='Südhof · massive Betonstützmauer mit geschlossenen Enden';wall.castShadow=true;wall.receiveShadow=true;root.add(wall);
 const front69=[
  ...side('south',points(50.61,55.92,ribsS)),[56.28,-189.01],[57.29,-188.28],[60.23,-188.89],[62.97,-189.07],
  [63.11,-188.83],[57.30,-187.17],[54.80,-186.48],[51.24,-185.46],[50.43,-186.71],[50.40,-187.26],[50.61,interp(behind,50.61)],[50.61,interp(wallXY,50.61)]
 ];
 surface('Glasvordach · gepflasterte Hofzufahrt bis zum Tor',front69,gray,southernApron);
 const wedge=[...side('south',points(46.55,50.61,ribsS)),...wallXY.slice().reverse()];
 surface('Südhof · schmaler Ablaufstreifen vor der Gartenmauer',wedge,gray,southernApron);
 // Vegetation uses instanced leaf/needle groups, never billboard images.
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 const nodes={hedge:[],needles:[],leaf:[],flower:[],grass:[]};
 let seed=441968;
 const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296;};
 function part(type,x,y,z,sx,sy,sz,color,rx=0,ry=0,rz=0){nodes[type].push([x,y,z,sx,sy,sz,color,rx,ry,rz]);}
 const palette={
  hedge:[0x233d24,0x315228,0x486136,0x597341,0x657a43],
  needles:[0x314727,0x465f2d,0x697b40,0x859451,0x526544],
  leaf:[0x394737,0x8c4c58,0x455b36,0x587044,0x727d46],
  grass:[0x81904f,0x687b41,0xa4a273,0x64734b]
 };
 const pick=name=>palette[name][Math.floor(rnd()*palette[name].length)];
 const hz=x=>at('south',x,.535+.029*Math.sin(x*2))[1];
 const ht=x=>.76+.06*Math.sin(x*.88)+.027*Math.sin(x*12.7);
 const hedgeOutline=[[-.34,.04],[-.33,.63],[-.245,.91],[-.095,1],[.13,.99],[.285,.88],[.337,.62],[.35,.04]];
 const hp=[],hc=[],hi=[],steps=53;
 for(let i=0;i<=steps;i++){
  const x=mix(56.13,63.72,i/steps),taper=.28+.72*step(Math.min(i,steps-i),0,5),z=hz(x),H=ht(x)*taper;
  for(const [w,Y] of hedgeOutline){
   const z2=z+w*taper,c=new T.Color(pick('hedge')).multiplyScalar(.74+.14*Y);
   hp.push(x,h(x,z2)+.081+Y*H,z2);hc.push(c.r,c.g,c.b);
  }
  if(i)for(let k=0;k<8;k++){const a=(i-1)*8+k,b=(i-1)*8+(k+1)%8,c=i*8+(k+1)%8,d=i*8+k;hi.push(a,d,b,b,d,c);}
  for(let j=0;j<12;j++){
   const f=j<6?-.315:j<9?.318:(rnd()-.5)*.51,k=j<9?.23+.61*rnd():.91+.095*rnd(),zz=z+f*taper;
   part('hedge',x+(rnd()-.5)*.128,h(x,zz)+.08+H*k,zz,.059+rnd()*.075,.040+rnd()*.059,.042+rnd()*.052,pick('hedge'),rnd()-.5,rnd()*6.28,rnd()-.5);
  }
 }
 for(let k=1;k<7;k++)hi.push(0,k+1,k,steps*8,steps*8+k,steps*8+k+1);
 const hm=new T.BufferGeometry();hm.setIndex(hi);hm.setAttribute('position',new T.Float32BufferAttribute(hp,3));hm.setAttribute('color',new T.Float32BufferAttribute(hc,3));hm.computeVertexNormals();
 const bush=new T.Mesh(hm,new T.MeshStandardMaterial({roughness:.97,vertexColors:true,side:T.DoubleSide}));
 bush.name='Südhecke · geschnittener geschlossener Körper';bush.castShadow=true;bush.receiveShadow=true;root.add(bush);
 // Rough stone edging flush to the soil bed under the hedge.
 const edging=[];
 for(let x=56.17;x<63.54;x+=.31){
  const a=at('south',x,.149),b=at('south',x+.300,.149),d=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const m=new T.Mesh(new T.BoxGeometry(d,.153,.106),edgeStone);m.position.set((a[0]+b[0])*.5,(h(...a)+h(...b))*.5+.106,(a[1]+b[1])*.5);
  m.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);m.name='Südhecke · gefasste Steinbordkante';m.receiveShadow=true;root.add(m);edging.push(m);
 }
 function tree(name,x,z,H,R,row,rot){
  const Y=h(x,z)+.06,trunk=new T.Mesh(new T.CylinderGeometry(.026,H*.023,H*.85,7),new T.MeshStandardMaterial({color:row?0x564633:0x5d4c37,roughness:.96}));
  trunk.name=name;trunk.position.set(x,Y+H*.425,z);trunk.castShadow=true;root.add(trunk);
  const layers=row?10:7;
  for(let i=0;i<layers;i++){
   const t=i/layers,yy=Y+H*(.24+.74*t),radius=R*(row?Math.pow(1-t,.56):Math.pow(1-t,.86));
   const n=row?10:8;
   part('needles',x,yy,z,radius*.61,H*.13,radius*.61,pick('needles'),0,rot);
   for(let j=0;j<n;j++){
    const a=rot+i*1.07+j*6.28/n,d=radius*(.54+rnd()*.32),w=radius*(.29+rnd()*.21);
    part('needles',x+Math.cos(a)*d,yy+(rnd()-.55)*H*.12,z+Math.sin(a)*d,w,H*(row?.096:.074),w*.66,pick('needles'),.11,Math.PI*.75-a,(rnd()-.5)*.66);
   }
  }
 }
 tree('Nordgarten · locker gewachsene Konifere',50.03,-198.96,2.74,.81,false,.71);
 tree('Nordgarten · niedriger Nadelstrauch',50.17,-197.55,1.34,.57,false,1.35);
 tree('Nordgarten · schmale hohe Thuja',41.80,-194.18,3.22,.72,true,.36);
 function shrub(x,z,R,H,base=0,dark=false){
  const Y=h(x,z)+base;
  for(let i=0;i<31;i++){
   const a=rnd()*6.283,t=rnd(),t2=rnd(),r=R*Math.sqrt(t)*Math.sqrt(1-t2*t2);
   part('leaf',x+Math.cos(a)*r,Y+H*(.23+.72*t2),z+Math.sin(a)*r,R*.27,R*.25,R*.26,
     dark&&i%3===0?0x54424c:pick('leaf'),rnd(),rnd()*6.28,rnd());
  }
 }
 for(const [x,z,r,Y] of [[47.78,interp(behind,47.78)+.43,.42,.27],[49.11,interp(behind,49.11)+.54,.50,.34],[50.06,interp(behind,50.06)+.36,.40,.28]]){
  const y=wallTop(x,z)-h(x,z)-.025;shrub(x,z,r,Y,y,true);
 }
 shrub(64.42,-201.15,.55,.44,.07);
 shrub(66.87,-201.92,.68,.50,.07);
 for(let k=0;k<121;k++){
  const x=46.62+rnd()*3.83,z=interp(behind,x)+.04+rnd()*.47,Y=wallTop(x,z)-.035;
  const H=.05+rnd()*.12;
  part('grass',x,Y+.5*H,z,.020,H,.021,pick('grass'),.18,rnd()*6.28,(rnd()-.5)*.48);
  if(k%8===0)part('flower',x,Y+H,z,.025,.018,.024,k%16===0?0xc2a64e:0xd9cc89);
 }
 const o=new T.Object3D();
 for(const [kind,instances] of Object.entries(nodes)){
  const geo=kind==='grass'?new T.ConeGeometry(1,2,3):new T.IcosahedronGeometry(1,kind==='needles'?1:0);
  const m=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:.94}),instances.length);
  instances.forEach(([x,y,z,sx,sy,sz,col,rx,ry,rz],i)=>{
   o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(sx,sy,sz);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,new T.Color(col));
  });
  m.name='Hofpflanzen · '+kind;m.computeBoundingSphere();m.receiveShadow=true;m.castShadow=kind==='needles';root.add(m);
 }
 root.userData.boundaries68={northMain,narrowDrive,greenBand,southPave,lawn,wallXY};
}

function breiteGlassPorch69({T,scene,city,h,terrainCover,streetMaterial}){
 const row=city.find(b=>b[0]==='DEBW_001000c21pZ');if(!row)return;
 const root=new T.Group();root.name='Breite Straße · weißes Haus mit Glasvordach';scene.add(root);
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 function get(k,inside){
  const raw=row[3][k][1][0],ps=[];
  for(let i=0;i<raw.length;i+=3)ps.push(raw.slice(i,i+3));
  const A=ps[0],B=ps[1],L=Math.hypot(B[0]-A[0],B[2]-A[2]),ux=(B[0]-A[0])/L,uz=(B[2]-A[2])/L;
  let nx=uz,nz=-ux;if(nx*(inside[0]-A[0])+nz*(inside[1]-A[2])>0){nx=-nx;nz=-nz;}
  const at=(u,y,v)=>V(A[0]+u*ux+v*nx,y,A[2]+u*uz+v*nz);
  return {at,ux,uz,nx,nz,L,ps,A,B,u:(x,z)=>(x-A[0])*ux+(z-A[2])*uz};
 }
 const rect=(x,y,w,H)=>[[x-w/2,y],[x+w/2,y],[x+w/2,y+H],[x-w/2,y+H]];
 function tri(f,name,out,holes,depth,mat){
  const tris=T.ShapeUtils.triangulateShape(out.map(p=>new T.Vector2(...p)),holes.map(p=>p.map(q=>new T.Vector2(...q)))),all=[out,...holes].flat();
  const pos=[],uv=[];
  for(const [a,b,c] of tris)for(const i of [a,b,c]){
   const [u,y]=all[i];pos.push(...f.at(u,y,depth).toArray());uv.push(u/2.24,y/2.24);
  }
  geom(name,pos,uv,mat);
 }
 function geom(name,pos,uv,mat){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,mat);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 function quad(f,name,p,mat){
  const pos=[],uv=[];for(const i of [0,1,2,0,2,3]){
   const [x,y,z]=p[i];pos.push(...f.at(x,y,z).toArray());uv.push(x/1.26,(y+z*.44)/1.26);
  }
  geom(name,pos,uv,mat);
 }
 function depth(f,name,r,from,to,mat){
  for(let i=0;i<4;i++){const [x,y]=r[i],[X,Y]=r[(i+1)%4];quad(f,name,[[x,y,from],[X,Y,from],[X,Y,to],[x,y,to]],mat);}
 }
 function box(f,name,x,y,z,w,H,d,mat){
  const g=new T.BoxGeometry(w,H,d),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w*.78+x*.41,uv.getY(i)*H*.78+y*.39);
  const o=new T.Mesh(g,mat);o.name=name;o.position.copy(f.at(x,y,z));o.rotation.y=-Math.atan2(f.uz,f.ux);o.receiveShadow=true;root.add(o);return o;
 }
 const f=get(0,[61,-182]);
 const paint=streetMaterial('plastered_wall',2.24,.47,0xf5ebd7),baseMat=streetMaterial('plastered_wall',1.26,.39,0x93938b);
 const material=(color,roughness=.66,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
 const wood=streetMaterial('wood_58',.92,.38,0x6a4834),brown=material(0x513b30),
   pane=new T.MeshPhysicalMaterial({color:0x7d8f93,roughness:.24,metalness:.18,clearcoat:.73,side:T.DoubleSide}),
   pale=material(0xe4e1d8),sill=material(0xaca18d),edge=material(0x504840,.54,.42),hardware=material(0x8f8c7d,.37,.45),
   greyDoor=material(0x969998,.77,.14),whiteAl=material(0xcfd4d0,.43,.48);
 const glass=new T.MeshPhysicalMaterial({color:0xc2dae0,roughness:.16,metalness:.12,transparent:true,opacity:.43,side:T.DoubleSide,depthWrite:false,clearcoat:.65});
 const tile=streetMaterial('roof_tiles_14',1.45,.49,0x8e7567);
 const floor=(u,v=.10)=>{const a=f.at(u,0,v);return Math.max(13.62,h(a.x,a.z)+.058);};
 const profile=f.ps.map(([x,y,z])=>[f.u(x,z),y]);
 // B→A visually left to right; model coordinate goes A→B.
 const slots=[
  [9.42,16.91,1.05,1.23,'oben'],[6.23,16.91,1.01,1.28,'oben'],[3.14,16.87,1.03,1.27,'oben'],
  [9.56,floor(9.56)+.61,.91,1.14,'unten'],[6.42,floor(6.42)+.61,.87,1.16,'unten'],
  [2.67,floor(2.67),1.04,2.14,'tuer']
 ];
 const ref=[];
 function panel(name,pts,mat,meter=1.13){
  const pos=[],uv=[];
  const polys=pts.length===3?[0,1,2]:[0,1,2,0,2,3];
  for(const k of polys){const p=pts[k];pos.push(...p.toArray());uv.push((p.x+p.z*.38)/meter,p.y/meter);}
  return geom(name,pos,uv,mat);
 }
 const world=(u,y,v)=>f.at(u,y,v);
 function rod(name,A,B,r,m){
  const d=B.clone().sub(A),o=new T.Mesh(new T.CylinderGeometry(r,r,d.length(),9),m);o.name=name;
  o.position.copy(A).lerp(B,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.receiveShadow=true;root.add(o);return o;
 }
 function shuttered(U,Y,W,H,who){
  box(f,who+' · dunkler Anschluss',U,Y+H/2,-.195,W-.03,H-.035,.045,brown);
  box(f,who+' · Scheibe im Falz',U,Y+H*.5,-.161,W-.125,H-.194,.022,pane);
  for(const u of [U-W*.5+.054,U+W*.5-.054,U+.013])box(f,who+' · senkrechter Holzrahmen',u,Y+H*.5,-.137,.057,H-.065,.062,wood);
  for(const y of [Y+.048,Y+H-.053])box(f,who+' · waagrechter Holzrahmen',U,y,-.134,W-.035,.060,.063,wood);
  box(f,who+' · Rollladenkasten',U,Y+H-.052,-.078,W-.047,.127,.097,brown);
  for(let i=0;i<4;i++)box(f,who+' · sichtbare Lamelle',U,Y+H-.109-i*.017,-.094,W-.14,.010,.038,wood);
  box(f,who+' · Holzgriff',U+.094,Y+H*.47,-.104,.020,.068,.018,hardware);
  box(f,who+' · Fensterbank mit Tropfkante',U,Y-.027,.022,W+.133,.059,.239,sill);
 }
 tri(f,'Wohnhaus · weißer Putz mit sechs echten Öffnungen',profile,slots.map(q=>rect(...q)),0,paint);
 for(const [u,y,w,H,kind] of slots){
  depth(f,'Wohnhaus · tiefe Laibung',rect(u,y,w,H),.002,-.19,paint);
  ref.push({name:'Wohnhaus · weißer Putz mit sechs echten Öffnungen',kind,p:world(u,y+H*.48,0).toArray(),normal:[f.nx,0,f.nz]});
  if(kind!=='tuer')shuttered(u,y,w,H,'Wohnfenster '+kind);
  else{
   box(f,'Haustür · tiefer weißer Türflügel',u,y+H*.5,-.168,w-.045,H-.045,.072,pale);
   const cx=u+.018,low=y+.95,spring=y+1.49,R=.176,arch=[[cx-R,low],[cx+R,low],[cx+R,spring]];
   for(let i=1;i<=12;i++){const a=i*Math.PI/12;arch.push([cx+R*Math.cos(a),spring+.30*Math.sin(a)]);}
   tri(f,'Haustür · gewölbtes Glasfeld',arch,[],-.122,pane);
   for(let i=0;i<arch.length;i++){
    const [a,b]=arch[i],[c,d]=arch[(i+1)%arch.length];
    rod('Haustür · Rundbogenprofil',world(a,b,-.111),world(c,d,-.111),.016,whiteAl);
   }
   for(const vv of [y+1.105,y+1.278,y+1.451])box(f,'Haustür · Sprosse',cx,vv,-.100,.33,.020,.033,whiteAl);
   box(f,'Haustür · Griff',u-.335,y+1.002,-.085,.102,.027,.049,hardware);
   box(f,'Haustür · breite Schwelle',u,y-.027,.035,w+.126,.081,.345,sill);
  }
 }
 function plinth(lo,hi,n){
  for(let i=0;i<n;i++){
   const a=mix(lo,hi,i/n),b=mix(lo,hi,(i+1)/n),Y=floor(a)-.044,Z=floor(b)-.044;
   quad(f,'Wohnhaus · grauer Sockel',[[a,Y,.017],[b,Z,.017],[b,Z+.272,.017],[a,Y+.272,.017]],baseMat);
  }
 }
 const mix=T.MathUtils.lerp;
 plinth(.038,2.12,8);plinth(3.21,f.L-.03,19);
 const door=slots.at(-1),u=door[0],Y=door[1];
 // Three transparent hip panels, aluminum profiles, and separate steel ties.
 const A=world(u-1.10,Y+2.31,.04),B=world(u+1.04,Y+2.31,.04),
       C=world(u+1.04,Y+2.22,1.04),D=world(u-1.10,Y+2.22,1.04),
       R=world(u-.07,Y+2.58,.08),S=world(u-.07,Y+2.53,.61);
 panel('Glasvordach · linke Dreiecksscheibe',[A,D,S,R],glass);
 panel('Glasvordach · vordere Dreiecksscheibe',[D,C,S],glass);
 panel('Glasvordach · rechte Dreiecksscheibe',[C,B,R,S],glass);
 for(const [p,q] of [[A,D],[D,C],[C,B],[A,R],[R,B],[R,S],[S,C],[S,D]])rod('Glasvordach · schlankes Aluprofil',p,q,.023,whiteAl);
 for(const [t,p] of [[u-.84,D],[u+.82,C]])rod('Glasvordach · Stütze',world(t,Y+2.09,.03),p,.015,hardware);
 for(const [i,d] of [[0,.45],[1,.73]]){
  const p=world(u,0,d);
  box(f,'Eingangsstufe · Beton',u,Math.max(h(p.x,p.z)+.031,Y-.14-i*.115),d,1.43-i*.09,.153,.50,sill);
 }
 const rr=row[3][8][1][0],rp=[],ru=[];
 const U=V(rr[3]-rr[0],rr[4]-rr[1],rr[5]-rr[2]).normalize();
 const slope69=V(rr[9]-rr[0],rr[10]-rr[1],rr[11]-rr[2]).normalize();
 for(const i of [0,2,1,0,3,2]){
  const xyz=rr.slice(i*3,i*3+3),d=V(xyz[0]-rr[0],xyz[1]-rr[1],xyz[2]-rr[2]);
  rp.push(...xyz);ru.push(d.dot(U)/1.57,d.dot(slope69)/1.57);
 }
 geom('Wohnhaus · dunkle Ziegel an der amtlichen Norddachfläche',rp,ru,streetMaterial('roof_tiles_14',1.57,.52,0xa18b7d)).castShadow=true;
 const eave=19.38;
 rod('Wohnhaus · dunkle Dachrinne',world(-.18,eave,.22),world(f.L+.19,eave-.035,.22),.086,edge);
 rod('Wohnhaus · Fallrohr am Hauseck',world(.36,eave-.29,.096),world(.36,floor(.36)+.11,.096),.046,edge);
 rod('Wohnhaus · oberer Rohrbogen',world(.18,eave-.038,.2),world(.36,eave-.29,.096),.046,edge);

 // The nearer small gabled wing is visible in the street image but not
 // separated in LoD2. Place only the observed volume in the fitted gap,
 // and leave all official surfaces outside the street-facing wall untouched.
 const gDoor=[-2.37,floor(-2.37),2.34,2.18,'garage'];
 const gWin=[-.59,floor(-.59)+.72,.47,.86,'nebenfenster'];
 const outerA=-3.72,outerB=.013,eaveG=Math.max(16.48,gDoor[1]+2.43,gWin[1]+1.17);
 const ridgeG=eaveG+2.76,depthG=5.44,ridgeV=-2.64,W0=floor(-3.70)-.20,W1=floor(0)-.20,sole=Math.min(W0,W1);
 tri(f,'Garagenflügel · Wand mit Tor und Seitenfenster',[[outerA,sole],[outerB,sole],[outerB,eaveG],[outerA,eaveG]],
   [rect(...gDoor),rect(...gWin)],0,paint);
 for(const [u,y,w,H,kind] of [gDoor,gWin]){
  depth(f,'Garagenflügel · tiefe Laibung',rect(u,y,w,H),.002,-.211,paint);
  ref.push({name:'Garagenflügel · Wand mit Tor und Seitenfenster',kind,p:world(u,y+H*.48,0).toArray(),normal:[f.nx,0,f.nz]});
 }
 shuttered(...gWin.slice(0,4),'Garagenfenster');
 const [gu,gy,gw,gH]=gDoor;
 box(f,'Sektionaltor · grauer Torflügel',gu,gy+gH*.5,-.185,gw-.058,gH-.065,.056,greyDoor);
 for(let i=1;i<=4;i++)box(f,'Sektionaltor · waagrechte Segmentfuge',gu,gy+gH*i/5,-.154,gw-.097,.014,.028,edge);
 for(const t of [gu-gw*.5+.040,gu+gw*.5-.040])box(f,'Sektionaltor · Seitenführungen',t,gy+gH*.5,-.149,.045,gH-.022,.061,whiteAl);
 box(f,'Sektionaltor · mittiger Griff',gu+.015,gy+.78,-.131,.105,.026,.037,hardware);
 box(f,'Sektionaltor · Schwelle oben bündig',gu,gy-.033,-.027,gw+.054,.085,.261,sill);
 const geoAt=(a,b,c)=>world(a,b,c);
 panel('Garagenflügel · geschlossener Westgiebel',[geoAt(outerA,sole,0),geoAt(outerA,sole,-depthG),geoAt(outerA,eaveG,-depthG),geoAt(outerA,eaveG,0)],paint);
 panel('Garagenflügel · Giebeldreieck',[geoAt(outerA,eaveG,0),geoAt(outerA,eaveG,-depthG),geoAt(outerA,ridgeG,ridgeV)],paint);
 panel('Garagenflügel · rückwärtiger Abschluss',[geoAt(outerA,sole,-depthG),geoAt(outerB,sole,-depthG),geoAt(outerB,eaveG,-depthG),geoAt(outerA,eaveG,-depthG)],paint);
 const a=outerA-.14,b=.046,front=.14,back=-depthG-.12,roofFront=(x,v,l=0)=>world(x,mix(eaveG-.08,ridgeG,(front-v)/(front-ridgeV))+l,v);
 const roofplate=(name,U,V0,X,Y0,mat,z=0)=>panel(name,[roofFront(U,V0,z),roofFront(X,V0,z),roofFront(X,Y0,z),roofFront(U,Y0,z)],mat,1.45);
 const sk=[-2.18,-.82,-1.30,-1.78]; // left, lower slope, upper slope, right
 const [sl,lv,hv,sr]=[sk[0],sk[1],sk[2]-.26,sk[0]+.76];
 roofplate('Garagendach · Ziegel an linker Dachkante',a,front,sl,ridgeV,tile);
 roofplate('Garagendach · Ziegel an rechter Dachkante',sr,front,b,ridgeV,tile);
 roofplate('Garagendach · Ziegel unter dem Dachfenster',sl,front,sr,lv,tile);
 roofplate('Garagendach · Ziegel über dem Dachfenster',sl,hv,sr,ridgeV,tile);
 roofplate('Garagendach · eingelassenes Dachfenster',sl,lv,sr,hv,pane,-.015);
 for(const [P,Q] of [
  [roofFront(sl,lv,.031),roofFront(sr,lv,.031)],[roofFront(sr,lv,.031),roofFront(sr,hv,.031)],
  [roofFront(sr,hv,.031),roofFront(sl,hv,.031)],[roofFront(sl,hv,.031),roofFront(sl,lv,.031)]])rod('Dachfenster · Metallfassung',P,Q,.027,edge);
 panel('Garagendach · südliche Ziegelfläche',[world(a,ridgeG,ridgeV),world(b,ridgeG,ridgeV),world(b,eaveG-.083,back),world(a,eaveG-.083,back)],tile,1.45);
 rod('Garagendach · dunkle Firstreihe',world(a,ridgeG+.027,ridgeV),world(b,ridgeG+.027,ridgeV),.053,edge);
 rod('Garagenflügel · Regenrinne',world(a,eaveG-.093,.168),world(b,eaveG-.109,.168),.054,edge);
 rod('Garagenflügel · Rinnenablauf zum Wohnhaus',world(.019,eaveG-.106,.168),world(.36,eaveG-.35,.096),.041,edge);
 root.userData.openings69=ref;
}

function breiteSolar70({T,scene,city,h,streetMaterial}){
 const by=id=>city.find(b=>b[0]==='DEBW_001000'+id);
 const house=by('c21ox'),west=by('c21oq'),east=by('c21op');
 if(!house||!west||!east)return;
 const root=new T.Group();root.name='Breite Straße · weißer Giebel und Solarscheune';scene.add(root);
 const V=(x,y,z)=>new T.Vector3(x,y,z),lerp=T.MathUtils.lerp;
 const paint=streetMaterial('plastered_wall',2.24,.43,0xf5eddb);
 const slate=streetMaterial('plastered_wall',1.14,.46,0xa9a393);
 const oak=streetMaterial('wood_58',1.08,.42,0x77503c);
 const terra=streetMaterial('roof_tiles_14',1.62,.49,0xbf8467);
 const brick=streetMaterial('plastered_wall',1.18,.54,0x9e654f);
 const M=(color,roughness=.70,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
 const glass=new T.MeshPhysicalMaterial({color:0x78898b,roughness:.27,metalness:.20,clearcoat:.71,side:T.DoubleSide});
 const ivory=M(0xe4ddca),red=M(0xa65249,.61),brown=M(0x5d4434),dark=M(0x403832),metal=M(0x7d7a6c,.55,.41);
 const blinds=M(0xbdb9ad,.77),zinc=M(0x757770,.46,.46);
 function raw(row,face){const r=row[3][face][1][0],p=[];for(let i=0;i<r.length;i+=3)p.push(r.slice(i,i+3));return p;}
 function get(row,k,inside){
  const ps=raw(row,k),A=ps[0],B=ps[1],L=Math.hypot(B[0]-A[0],B[2]-A[2]),ux=(B[0]-A[0])/L,uz=(B[2]-A[2])/L;
  let nx=uz,nz=-ux;if(nx*(inside[0]-A[0])+nz*(inside[1]-A[2])>0){nx=-nx;nz=-nz;}
  const at=(u,y,v)=>V(A[0]+u*ux+v*nx,y,A[2]+u*uz+v*nz);
  return {at,ux,uz,nx,nz,L,ps,A,B,u:(x,z)=>(x-A[0])*ux+(z-A[2])*uz};
 }
 const rect=(x,y,w,H)=>[[x-w/2,y],[x+w/2,y],[x+w/2,y+H],[x-w/2,y+H]];
 function geom(name,pos,uv,mat){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,mat);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 function tri(f,name,out,holes,dp,mat){
  const tris=T.ShapeUtils.triangulateShape(out.map(p=>new T.Vector2(...p)),holes.map(p=>p.map(q=>new T.Vector2(...q)))),all=[out,...holes].flat();
  const pos=[],uv=[];
  for(const [a,b,c] of tris)for(const i of [a,b,c]){const [u,y]=all[i];pos.push(...f.at(u,y,dp).toArray());uv.push(u/2.24,y/2.24);}
  return geom(name,pos,uv,mat);
 }
 function quad(f,name,p,mat){
  const pos=[],uv=[];for(const i of [0,1,2,0,2,3]){const [x,y,z]=p[i];pos.push(...f.at(x,y,z).toArray());uv.push(x/1.26,(y+z*.44)/1.26);}
  return geom(name,pos,uv,mat);
 }
 function box(f,name,x,y,z,w,H,d,mat){
  const g=new T.BoxGeometry(w,H,d),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w*.78+x*.41,uv.getY(i)*H*.78+y*.39);
  const o=new T.Mesh(g,mat);o.name=name;o.position.copy(f.at(x,y,z));o.rotation.y=-Math.atan2(f.uz,f.ux);o.receiveShadow=true;root.add(o);return o;
 }
 function rod(name,A,B,r,m){
  const d=B.clone().sub(A),o=new T.Mesh(new T.CylinderGeometry(r,r,d.length(),9),m);o.name=name;
  o.position.copy(A).lerp(B,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());root.add(o);return o;
 }
 const foot=(f,u)=>{const a=f.at(u,0,.115);return Math.max(f.ps[2][1]+.077,h(a.x,a.z)+.058);};
 const framed=[];
 function wall(f,name,shape,slots){
  tri(f,name,shape,slots.map(q=>rect(...q)),0,paint);
  for(const [x,y,w,H,kind] of slots){
   const ps=rect(x,y,w,H);
   for(let i=0;i<4;i++){const [a,b]=ps[i],[c,d]=ps[(i+1)%4];quad(f,name+' · Laibung',[[a,b,.002],[c,d,.002],[c,d,-.186],[a,b,-.186]],paint);}
   const gate=kind==='barnGate'||kind==='barnSmall',door=kind==='frontDoor';
   box(f,kind+' · dunkler Anschluss',x,y+H*.5,-.227,w-.025,H-.030,.049,dark);
   if(gate){
    const count=kind==='barnGate'?18:10;
    for(let i=0;i<count;i++){
     const W=(w-.075)/count;
     box(f,kind+' · Holzbrett',x-w*.5+.039+(i+.5)*W,y+H*.5,-.169,W-.009,H-.076,.063,oak);
    }
    const ribs=kind==='barnGate'?[.19,.47,.77]:[.21,.69];
    for(const t of ribs)box(f,kind+' · Zarge',x,y+t*H,-.128,w-.096,.083,.045,brown);
    if(kind==='barnGate'){
     box(f,'Scheunentor · Mittelfalz',x,y+H*.5,-.116,.068,H-.11,.048,dark);
     for(const side of [-1,1]){
      const P=f.at(x+side*(w*.42),y+H*.22,-.088),Q=f.at(x+side*.11,y+H*.63,-.088);
      const d=Q.clone().sub(P),bar=new T.Mesh(new T.BoxGeometry(.061,d.length(),.049),oak);
      bar.name='Scheunentor · diagonale Strebe';bar.position.copy(P).lerp(Q,.5);bar.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());root.add(bar);
     }
    }
    box(f,kind+' · Eisenbeschlag',x-.115,y+H*.47,-.108,.109,.040,.054,metal);
   }else if(door){
    box(f,'Braune Hoftür · Flügel',x,y+H*.5,-.16,w-.068,H-.06,.063,oak);
    box(f,'Braune Hoftür · höheres Glasfeld',x,y+H*.71,-.121,w*.46,H*.37,.029,glass);
    box(f,'Braune Hoftür · Griff',x+w*.31,y+H*.48,-.10,.081,.024,.051,metal);
   }else {
    const frame=kind==='tiny'?slate:ivory;
    box(f,kind+' · Glasfläche',x,y+H*.5,-.180,w-.087,H-.088,.022,glass);
    for(const q of [x-w*.5+.032,x+w*.5-.032])box(f,kind+' · Pfosten',q,y+H*.5,-.138,.048,H-.024,.058,frame);
    for(const q of [y+.031,y+H-.040])box(f,kind+' · Querrahmen',x,q,-.138,w-.023,.049,.058,frame);
    if(kind==='redWide'||kind==='big'||kind==='stable')box(f,kind+' · Mittelsprosse',x,y+H*.5,-.126,.04,H-.096,.042,frame);
    if(kind==='blind'){
     box(f,'Geschlossener Rollladen',x,y+H*.52,-.126,w-.099,H-.129,.032,blinds);
     for(let i=1;i<13;i++)box(f,'Geschlossener Rollladen · feine Trennung',x,y+i*H/14,-.105,w-.11,.009,.009,slate);
    }
    if(kind.startsWith('red')){
     box(f,'Sichtbare rote Rollladenblende',x,y+H+.062,.043,w+.133,.105,.173,red);
     for(const p of [-1,1])box(f,'Rote Blende · Endprofil',x+p*(w*.50+.043),y+H+.057,.053,.041,.117,.161,red);
    }
   }
   box(f,gate||door?'Hof · Tor- oder Eingangsschwelle':'Fensterbank · leicht auskragend',x,y-.025,.024,w+.096,.064,.209,slate);
   framed.push({name,kind,p:f.at(x,y+H*.50,0).toArray(),normal:[f.nx,0,f.nz]});
  }
 }
 const H=get(house,0,[42,-203]),peak=raw(house,10)[2],outline=H.ps.map(([x,y,z])=>[H.u(x,z),y]);
 wall(H,'Wohnhaus · asymmetrischer weißer Ostgiebel',[outline[0],[H.u(peak[0],peak[2]),peak[1]],...outline.slice(1)],
  [[.95,18.64,.82,.77,'redSmall'],[2.62,18.0,1.19,1.26,'redWide'],
   [2.67,16.09,1.13,.91,'redWide'],[.99,16.16,.65,.76,'big'],[1.23,21.32,.42,.49,'tiny']]);
 box(H,'Wohnhaus · grauer Sockel',H.L*.5,foot(H,H.L*.5)+.055,.019,H.L,.20,.044,slate);
 const N=get(house,1,[42,-203]),S=get(house,3,[42,-203]),wallLine=f=>f.ps.map(([x,y,z])=>[f.u(x,z),y]);
 // The two visible return panes are the ones immediately around the gable.

 rod('Wohnhaus · Zinkfallrohr an der Traufe',N.at(.26,19.36,.083),N.at(.26,foot(N,.26)+.10,.083),.039,zinc);

 // The long farm façade consists of two adjoining cadastral bodies. Keep
 // their measured outline, cut only directly visible doors and openings.
 const left=get(west,0,[79,-218]),westRun=get(west,9,[66,-216]),right=get(east,1,[86,-220]);
 const d1=foot(left,2.38),d2=foot(westRun,6.52),dr=foot(right,4.35);
 wall(left,'Solarscheune · große Torwand',wallLine(left),[
  [1.73,d1,2.77,3.04,'barnGate'],[4.18,13.55,1.34,.86,'stable'],[6.28,13.51,1.27,.83,'stable'],[5.6,16.53,.44,.49,'tiny']
 ]);
 wall(westRun,'Solarscheune · langer westlicher Stalltrakt',westRun.ps.slice(0,4).map(([x,y,z])=>[westRun.u(x,z),y]),[
  [2.07,13.64,1.43,.93,'stable'],[4.53,13.63,1.40,.93,'stable'],[6.52,d2,1.27,2.29,'barnSmall'],
  [9.47,13.76,1.04,.80,'stable'],[12.42,13.76,1.02,.82,'stable'],[11.00,16.50,.43,.45,'tiny']
 ]);
 wall(right,'Solarscheune · Wohnteil am Ostende',wallLine(right),[
  [1.74,16.39,1.29,.89,'blind'],[4.24,16.45,.62,.75,'big'],[6.49,16.39,.76,.83,'big'],
  [1.63,13.76,1.11,.91,'blind'],[4.34,dr,1.03,1.99,'frontDoor'],[5.52,13.70,.57,.99,'stable'],[7.06,13.50,1.08,1.26,'stable']
 ]);
 // Brick piers under the longer plaster beam, with weathered joint lines.
 const joints70=[];
 for(const f of [left,westRun])for(const x of (f===left?[3.42,4.96,5.48,7.15]:[.32,1.27,2.87,3.71,5.32,7.31,8.85,10.06,11.79,13.11])){
  const F=foot(f,x);
  box(f,'Stalltrakt · gemauerter Ziegelpfeiler',x,F+.89,.025,.27,1.81,.058,brick);
  for(let j=1;j<26;j++)joints70.push([f,x,F+j*.069]);
 }
 const joints=new T.InstancedMesh(new T.BoxGeometry(.27,.005,.006),slate,joints70.length),jObj=new T.Object3D();
 for(const [i,[f,x,y]] of joints70.entries()){
  jObj.position.copy(f.at(x,y,.056));jObj.rotation.y=-Math.atan2(f.uz,f.ux);jObj.updateMatrix();joints.setMatrixAt(i,jObj.matrix);
 }
 joints.name='Stalltrakt · einzelne Mauerfugen';joints.computeBoundingSphere();root.add(joints);
 for(const f of [westRun,left,right]){
  rod('Solarscheune · lange Traufrinne',f.at(.01,f.A[1]-.085,.141),f.at(f.L,f.B[1]-.085,.141),.071,zinc);
 }
 rod('Solarscheune · Fallrohr am Torpfeiler',left.at(3.40,left.A[1]-.08,.101),left.at(3.40,foot(left,3.40)+.11,.101),.041,zinc);
 // Exact roof polygons, with an aligned parcel seam and physical PV frames.
 // By assigning to separate measured planes the cells follow each slope.
 function cover(row,index,label){
  const ps=raw(row,index).map(a=>V(...a)),outline=ps.map(p=>new T.Vector2(p.x,p.z));
  const indices=T.ShapeUtils.triangulateShape(outline,[]),pos=[],uv=[];
  for(const q of indices)for(const i of q){const p=ps[i];pos.push(...p.toArray());uv.push(p.x/1.62,(p.z*.65+p.y*.76)/1.62);}
  geom(label,pos,uv,terra).castShadow=true;
 }
 cover(house,13,'Wohnhaus · Tonziegel über dem weißen Giebel');
 cover(west,18,'Solarscheune · westlicher Tonziegelhang');
 cover(west,16,'Solarscheune · mittlerer Tonziegelhang');
 cover(east,17,'Solarscheune · östlicher Tonziegelhang');
 const batches=[],p0=coords=>V(...coords);
 const arrays=[
  {name:'PV · niedriger westlicher Dachteil',A:[59.51,18.26,-210.8],B:[75.08,18.17,-213.3],C:[58.83,23.22,-215.02],D:[74.36,23.22,-217.6],lo:.077,hi:.965,slo:.11,shi:.85,n:12,m:4},
  {name:'PV · steiler Mittelteil',A:[75.08,18.06,-213.3],B:[82.9,18.08,-214.56],C:[74.08,25.37,-219.26],D:[81.95,25.37,-220.51],lo:.055,hi:.986,slo:.115,shi:.884,n:7,m:5},
  {name:'PV · steiler Ostteil',A:[82.9,18.13,-214.56],B:[91.36,18.16,-215.91],C:[81.94,25.47,-220.53],D:[90.41,25.47,-221.86],lo:.017,hi:.881,slo:.118,shi:.882,n:7,m:5}
 ];
 const panelBacking=M(0x989d9a,.54,.42),panelCell=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.33,metalness:.20,clearcoat:.55});
 const etched=M(0x697683,.94,.06);
 const o=new T.Object3D();
 const lineGeometry=(()=>{
  const pos=[];
  function strip(x,y,w,h){pos.push(x,y,0,x+w,y,0,x+w,y+h,0,x,y,0,x+w,y+h,0,x,y+h,0);}
  for(let i=1;i<6;i++)strip(-.5+i/6-.0015,-.5,.003,1);
  for(let i=1;i<10;i++)strip(-.5,-.5+i/10-.0015,1,.003);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g;
 })();
 for(const a of arrays){
  const A=p0(a.A),B=p0(a.B),C=p0(a.C),D=p0(a.D),at=(u,v)=>A.clone().lerp(B,u).lerp(C.clone().lerp(D,u),v);
  const uu=B.clone().sub(A).normalize(),nn=uu.clone().cross(C.clone().sub(A)).normalize();if(nn.y<0)nn.negate();
  const vv=nn.clone().cross(uu).normalize(),rotation=new T.Matrix4().makeBasis(uu,vv,nn);
  const boxGeo=new T.BoxGeometry(1,1,1),N=a.n*a.m;
  const frame=new T.InstancedMesh(boxGeo,panelBacking,N),cell=new T.InstancedMesh(boxGeo,panelCell,N),grid=new T.InstancedMesh(lineGeometry,etched,N);
  for(let row=0;row<a.m;row++)for(let col=0;col<a.n;col++){
   const j=row*a.n+col,du=(a.hi-a.lo)/a.n,dv=(a.shi-a.slo)/a.m,u=a.lo+(col+.5)*du,v=a.slo+(row+.5)*dv;
   const P=at(u,v),W=at(u-du*.48,v).distanceTo(at(u+du*.48,v)),H=at(u,v-dv*.48).distanceTo(at(u,v+dv*.48));
   o.quaternion.setFromRotationMatrix(rotation);
   for(const [mesh,Y,x,y,z] of [[frame,.100,W,H,.046],[cell,.126,W-.045,H-.045,.019],[grid,.151,W-.052,H-.052,1]]){
    o.position.copy(P).addScaledVector(nn,Y);o.scale.set(x,y,z);o.updateMatrix();mesh.setMatrixAt(j,o.matrix);
   }
   cell.setColorAt(j,new T.Color([0x263e5c,0x253851,0x2d4260,0x22334c][(row*5+col*7)%4]));
  }
  for(const [mesh,suffix] of [[frame,'Aluminiumrahmen'],[cell,'Glasmodule'],[grid,'Zellraster']]){
   mesh.name=a.name+' · '+suffix;mesh.computeBoundingSphere();mesh.receiveShadow=true;root.add(mesh);
  }
  batches.push({name:a.name,N});
 }
 root.userData.solar70=batches;root.userData.openings70=framed;
}

function breiteBarnApron70({T,scene,h,terrainCover,streetMaterial,rims}){
 if(!rims)return;
 const root=new T.Group();root.name='Solarscheune · Auffahrt und Rasenkante';scene.add(root);
 const mix=T.MathUtils.lerp,step=T.MathUtils.smoothstep;
 function interp(line,x){let i=line.findIndex(p=>p[0]>=x);i=i<0?line.length-1:Math.max(1,i);
  const a=line[i-1],b=line[i];return mix(a[1],b[1],(x-a[0])/(b[0]-a[0]));}
 const stones=[[79.7,-.20],[86.6,-.19],[89,-.013],[94.2,0]];
 const rim=x=>interp(rims.north,x);
 const offset=x=>interp(stones,x);
 const edge=x=>rim(x)+offset(x),pt=x=>[x,edge(x)];
 const roadLift=x=>.035+.008*T.MathUtils.clamp(Math.abs(offset(x))/.24,0,1);
 const paving=(x,z)=>mix(roadLift(x),.070,step(edge(x)-z,0,.96));
 function ground(name,poly,mat,grade){
  const u=mat.userData.meters??1,g=terrainCover(poly,.035,(x,z)=>[x/u,-z/u]),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,h(x,z)+grade(x,z));}
  g.computeVertexNormals();g.computeBoundingSphere();
  const o=new T.Mesh(g,mat);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 const garageBorder=[[82.1,-213.72],[83.38,-210.58],[83.45,-205.1]];
 const footW=[pt(87.31),[87.12,-210.04],[87.32,-215.18]],footE=[pt(88.35),[88.16,-210.30],[88.38,-215.36]];
 const asphalt=streetMaterial('asphalt_02',3.3,.52,0xa9a397),setts=streetMaterial('setts_61',1.33,.44,0xc0ad95),grass=streetMaterial('grass_path_2',2.3,.61,0x93a45e);
 ground('Solarscheune · graue Hoffläche am großen Holztor',[pt(81.1),pt(86.6),...footW,[84.74,-214.80],...garageBorder],asphalt,paving);
 const patio=(x,z)=>mix(paving(x,z),.148,step(edge(x)-z,.40,1.42));
 ground('Solarscheune · gepflasterter Gehstreifen zur Hoftür',[...footW,...footE.slice().reverse()],setts,patio);
 const P=[[88.35,edge(88.35)-.24],[89,edge(89)-.24],[93.53,edge(93.53)-.24]];
 ground('Solarscheune · erhöhter Rasen neben der Haustür',[...P,[94.04,-208.78],[93.85,-213.71],[91.45,-215.51],...footE.slice().reverse().slice(0,2)],grass,
   (x,z)=>mix(.35,.076,step(interp(P,x)-z,.21,3.8)));
 const tan=streetMaterial('plastered_wall',.82,.52,0xa89b80);
 const slabs=new T.InstancedMesh(new T.BoxGeometry(1,1,1),tan,31),o=new T.Object3D();
 for(let i=0;i<31;i++){
  const x=mix(88.42,93.49,i/30),z=interp(P,x),rise=.395+.022*Math.sin(i*1.72);
  o.position.set(x,h(x,z)+rise*.5-.028,z);o.rotation.y=-Math.atan2(interp(P,x+.08)-z,.08);
  o.scale.set(.151,rise,.174);o.updateMatrix();slabs.setMatrixAt(i,o.matrix);slabs.setColorAt(i,new T.Color().setScalar(.85+.13*Math.sin(i*2.159)**2));
 }
 slabs.name='Rasenkante · 31 einzelne Palisaden';slabs.computeBoundingSphere();slabs.receiveShadow=true;root.add(slabs);
 // Small cast-iron drain embedded at the entrance of the paver walk.
 const grate=new T.Group();grate.name='Solarscheune · Straßeneinlauf';root.add(grate);
 const x=87.34,z=edge(x)-.10,y=h(x,z)+.060;
 grate.position.set(x,y,z);
 grate.rotation.y=-Math.atan2(edge(x+.08)-edge(x),.08);
 const iron=new T.MeshStandardMaterial({color:0x5d4d40,roughness:.72,metalness:.39});
 function box(a,b,c,X,Y,Z){const m=new T.Mesh(new T.BoxGeometry(a,b,c),iron);m.position.set(X,Y,Z);grate.add(m);}
 box(.34,.025,.42,0,-.017,0);
 for(let i=0;i<7;i++)box(.022,.016,.385,-.132+.044*i,.011,0);
}

function breiteOrangeGarage71({T,scene,city,h,streetMaterial}){
 const row=city.find(b=>b[0]==='DEBW_001000c21ow');if(!row)return;
 const root=new T.Group();root.name='Breite Straße · Garage mit orangebraunem Holztor';scene.add(root);
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 function get(k,inside){
  const raw=row[3][k][1][0],ps=[];
  for(let i=0;i<raw.length;i+=3)ps.push(raw.slice(i,i+3));
  const A=ps[0],B=ps[1],L=Math.hypot(B[0]-A[0],B[2]-A[2]),ux=(B[0]-A[0])/L,uz=(B[2]-A[2])/L;
  let nx=uz,nz=-ux;if(nx*(inside[0]-A[0])+nz*(inside[1]-A[2])>0){nx=-nx;nz=-nz;}
  const at=(u,y,v)=>V(A[0]+u*ux+v*nx,y,A[2]+u*uz+v*nz);
  return {at,ux,uz,nx,nz,L,ps,A,B,u:(x,z)=>(x-A[0])*ux+(z-A[2])*uz};
 }
 const rect=(x,y,w,H)=>[[x-w/2,y],[x+w/2,y],[x+w/2,y+H],[x-w/2,y+H]];
 function tri(f,name,out,holes,depth,mat){
  const tris=T.ShapeUtils.triangulateShape(out.map(p=>new T.Vector2(...p)),holes.map(p=>p.map(q=>new T.Vector2(...q)))),all=[out,...holes].flat();
  const pos=[],uv=[];
  for(const [a,b,c] of tris)for(const i of [a,b,c]){
   const [u,y]=all[i];pos.push(...f.at(u,y,depth).toArray());uv.push(u/2.24,y/2.24);
  }
  geom(name,pos,uv,mat);
 }
 function geom(name,pos,uv,mat){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,mat);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 function quad(f,name,p,mat){
  const pos=[],uv=[];for(const i of [0,1,2,0,2,3]){
   const [x,y,z]=p[i];pos.push(...f.at(x,y,z).toArray());uv.push(x/1.26,(y+z*.44)/1.26);
  }
  geom(name,pos,uv,mat);
 }
 function depth(f,name,r,from,to,mat){
  for(let i=0;i<4;i++){const [x,y]=r[i],[X,Y]=r[(i+1)%4];quad(f,name,[[x,y,from],[X,Y,from],[X,Y,to],[x,y,to]],mat);}
 }
 function box(f,name,x,y,z,w,H,d,mat){
  const g=new T.BoxGeometry(w,H,d),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w*.78+x*.41,uv.getY(i)*H*.78+y*.39);
  const o=new T.Mesh(g,mat);o.name=name;o.position.copy(f.at(x,y,z));o.rotation.y=-Math.atan2(f.uz,f.ux);o.receiveShadow=true;root.add(o);return o;
 }
 const front=get(3,[46,-208]),L=front.L;
 const paint=streetMaterial('plastered_wall',2.24,.43,0xf5ebd8);
 const plinth=streetMaterial('plastered_wall',1.25,.48,0xb7aa95);
 const timber=streetMaterial('wood_58',.98,.43,0xb8794e);
 const timbersoft=streetMaterial('wood_58',1.18,.44,0xa67958);
 const clay=streetMaterial('roof_tiles_14',1.56,.54,0xc79a7f);
 const M=(color,roughness=.70,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
 const iron=M(0x5c5148,.52,.45),dark=M(0x5d4434),gutter=M(0x777771,.48,.37);
 const floor=(u,w=.10)=>{const a=front.at(u,0,w);return Math.max(14.40,h(a.x,a.z)+.058);};
 const position=L*.51,Y=floor(position),H=2.18,W=4.26;
 const eave=Math.max(Y+H+.29,16.96);
 const ridge=eave+2.49;
 const attic=[L*.478,eave+.53,.77,1.10],gate=[position,Y,W,H];
 const bottom=u=>Math.min(14.30,floor(u)-.185);
 const p=(u,y,v)=>front.at(u,y,v);
 // Gable silhouette is seen directly. Footprint follows the exact official
 // four corners; the observed roof replaces the mismatched lean-to surface.
 const shape=[[0,bottom(0)],[L,bottom(L)],[L,eave],[L*.513,ridge],[0,eave]];
 tri(front,'Garage · weißer Giebel mit Toröffnung und Lukenlaibung',shape,[rect(...gate),rect(...attic)],0,paint);
 for(const d of [gate,attic])depth(front,'Orange Garage · tiefe Laibung',rect(...d),.002,-.202,paint);
 const [ax,ay,aw,ah]=attic,base=Y+.013;
 box(front,'Giebelluke · dunkler Anschluss',ax,ay+ah*.5,-.227,aw-.015,ah-.021,.049,dark);
 for(let i=0;i<8;i++){
  const w=(aw-.047)/8;
  box(front,'Giebelluke · einzelnes senkrechtes Brett',ax-aw*.5+.023+(i+.5)*w,ay+ah*.5,-.169,w-.006,ah-.077,.063,timber);
 }
 box(front,'Giebelluke · mittlerer Schließfalz',ax,ay+ah*.5,-.128,.021,ah-.08,.025,dark);
 box(front,'Giebelluke · kleine Fensterbank',ax,ay-.021,.019,aw+.078,.057,.198,timbersoft);
 box(front,'Tor · Schattenfuge',position,Y+H*.5,-.237,W-.028,H-.021,.062,dark);
 const count=31,cell=(W-.054)/count;
 for(let i=0;i<count;i++){
  const o=box(front,'Holztor · einzelne orangebraune Bohle',position-W*.5+.027+(i+.5)*cell,Y+H*.5,-.169,cell-.007,H-.054,.066,timber);
 }
 for(const i of [1,2.0])box(front,'Holztor · horizontale Stoßfuge',position,Y+(i*H/3),-.128,W-.065,.017,.024,timbersoft);
 box(front,'Holztor · Schließstoß unterhalb des Griffes',position,Y+H*.48,-.130,.026,H-.091,.028,timbersoft);
 box(front,'Holztor · bündiger Griff',position+.13,Y+.94,-.106,.108,.027,.059,iron);
 box(front,'Garagentor · Schwelle bis zum Pflaster',position,Y-.033,-.027,W+.069,.088,.255,plinth);
 const faceU=(x,z)=>front.u(x,z),faceV=(x,z)=>(x-front.A[0])*front.nx+(z-front.A[2])*front.nz;
 const backCorners=[row[3][2][1][0].slice(0,3),row[3][0][1][0].slice(3,6)].map(([x,y,z])=>[faceU(x,z),faceV(x,z)]).sort((a,b)=>a[0]-b[0]);
 const farU0=backCorners[0][0],farU1=backCorners[1][0],farV0=backCorners[0][1],farV1=backCorners[1][1];
 // The footprint's north and east edges are rectangular; preserve the two
 // official attachment notches at the back rather than blocking the gap.
 const far0=p(farU0,0,farV0),far1=p(farU1,0,farV1);
 const backDepth=(farV0+farV1)*.5;
 const points=[];for(const k of [3,4,5,0,1,2]){
  const r=row[3][k][1][0];
  const A=V(...r.slice(0,3)),B=V(...r.slice(3,6));
  points.push([A,B]);
 }
 function plate(name,vertices,meter,mat,roof=false){
  const pos=[],uv=[];
  for(const k of vertices.length===3?[0,1,2]:[0,1,2,0,2,3]){
   const v=vertices[k];pos.push(...v.toArray());
   uv.push(faceV(v.x,v.z)/meter,(roof?faceU(v.x,v.z)*.73+v.y*.69:v.y)/meter);
  }
  const o=geom(name,pos,uv,mat);if(roof)o.castShadow=true;return o;
 }
 for(const [i,[a,b]] of points.entries()){
  if(i===0)continue;
  const u=faceU(a.x,a.z),v=faceU(b.x,b.z),w=faceV(a.x,a.z),t=faceV(b.x,b.z);
  const a0=p(u,Math.min(14.29,h(a.x,a.z)-.09),w),b0=p(v,Math.min(14.29,h(b.x,b.z)-.09),t);
  plate('Garage · geschlossener Seitenwandzug',[a0,b0,p(v,eave,t),p(u,eave,w)],1.9,paint);
 }
 const half=L*.513,ringBack=p(half,ridge,backDepth);
 plate('Garage · schlichter Rückgiebel',[p(0,eave,backDepth),p(L,eave,backDepth),ringBack],1.7,paint);
 const over=.33,frontOver=.52,back=backDepth-.29;
 const eaves=[p(-over,eave-.20,frontOver),p(L+over,eave-.20,frontOver)];
 const peak=p(half,ridge+.063,frontOver),rear=p(half,ridge+.063,back);
 const rearEaves=[p(-over,eave-.20,back),p(L+over,eave-.20,back)];
 for(let i=0;i<2;i++){
  plate('Garage · rotbraune Tonziegel auf Dachseite '+i,[eaves[i],rearEaves[i],rear,peak],1.56,clay,true);
  plate('Garage · Giebelüberstand mit Holzsoffit',[eaves[i].clone().add(V(0,-.074,0)),peak.clone().add(V(0,-.072,0)),p(half,ridge-.055,.009),p(i?L:0,eave-.059,.009)],1.18,timbersoft);
 }
 function beam(name,A,B,w,d,m,round=false){
  const delta=B.clone().sub(A),geom=round?new T.CylinderGeometry(w,w,delta.length(),9):new T.BoxGeometry(w,delta.length(),d),o=new T.Mesh(geom,m);
  o.name=name;o.position.copy(A).lerp(B,.5);o.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());o.receiveShadow=true;root.add(o);
 }
 for(let i=0;i<2;i++){
  beam('Garage · Ortgangbrett',eaves[i].clone().add(V(0,-.076,.016)),peak.clone().add(V(0,-.074,.016)),.138,.102,timbersoft);
  beam('Garage · schmale Traufrinne',eaves[i].clone().add(V(0,-.056,0)),rearEaves[i].clone().add(V(0,-.063,0)),.059,.05,gutter,true);
  for(const t of [.22,.43,.64,.85]){
   const b=eaves[i].clone().lerp(peak,t).add(V(0,-.078,0)),a=b.clone().addScaledVector(V(front.nx,0,front.nz),-.55);
   beam('Garage · sichtbarer Sparrenkopf',b,a,.085,.092,timbersoft);
  }
 }
 beam('Garage · durchgehende Ziegelfirstkappe',peak.clone().add(V(0,.028,0)),rear.clone().add(V(0,.028,0)),.063,.06,clay,true);
 const corner=L-.15;
 beam('Garage · Fallrohr',p(corner,eave-.40,.10),p(corner,floor(corner)+.11,.10),.038,.03,gutter,true);
 beam('Garage · Fallrohrbogen',eaves[1].clone().add(V(0,-.090,0)),p(corner,eave-.40,.10),.038,.03,gutter,true);
 root.userData.openings71=[gate,attic].map(([u,y,w,H])=>({u,y,w,H,p:p(u,y+H*.5,0).toArray(),normal:[front.nx,0,front.nz]}));
 root.userData.gate71={x:p(position,Y,0).x,z:p(position,Y,0).z,y:Y,nx:front.nx,nz:front.nz};
 root.userData.label='Breite Straße · Garage mit orangebraunem Holztor';
 root.userData.sourceId=row[0];
 root.userData.provenance='LGL-Grundriss und sichtbarer Giebel nach Straßenreferenz; nicht vermessen';
}

function breiteBalcony72({T,scene,city,h,terrainCover,streetMaterial,rims}){
 const row=city.find(b=>b[0]==='DEBW_001000c21ox');if(!row||!rims)return;
 const root=new T.Group();root.name='Breite Straße · Gartengiebel mit französischem Balkon';scene.add(root);
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 function get(k,inside){
  const raw=row[3][k][1][0],ps=[];
  for(let i=0;i<raw.length;i+=3)ps.push(raw.slice(i,i+3));
  const A=ps[0],B=ps[1],L=Math.hypot(B[0]-A[0],B[2]-A[2]),ux=(B[0]-A[0])/L,uz=(B[2]-A[2])/L;
  let nx=uz,nz=-ux;if(nx*(inside[0]-A[0])+nz*(inside[1]-A[2])>0){nx=-nx;nz=-nz;}
  const at=(u,y,v)=>V(A[0]+u*ux+v*nx,y,A[2]+u*uz+v*nz);
  return {at,ux,uz,nx,nz,L,ps,A,B,u:(x,z)=>(x-A[0])*ux+(z-A[2])*uz};
 }
 const rect=(x,y,w,H)=>[[x-w/2,y],[x+w/2,y],[x+w/2,y+H],[x-w/2,y+H]];
 function tri(f,name,out,holes,depth,mat){
  const tris=T.ShapeUtils.triangulateShape(out.map(p=>new T.Vector2(...p)),holes.map(p=>p.map(q=>new T.Vector2(...q)))),all=[out,...holes].flat();
  const pos=[],uv=[];
  for(const [a,b,c] of tris)for(const i of [a,b,c]){
   const [u,y]=all[i];pos.push(...f.at(u,y,depth).toArray());uv.push(u/2.24,y/2.24);
  }
  geom(name,pos,uv,mat);
 }
 function geom(name,pos,uv,mat){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,mat);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 function quad(f,name,p,mat){
  const pos=[],uv=[];for(const i of [0,1,2,0,2,3]){
   const [x,y,z]=p[i];pos.push(...f.at(x,y,z).toArray());uv.push(x/1.26,(y+z*.44)/1.26);
  }
  geom(name,pos,uv,mat);
 }
 function depth(f,name,r,from,to,mat){
  for(let i=0;i<4;i++){const [x,y]=r[i],[X,Y]=r[(i+1)%4];quad(f,name,[[x,y,from],[X,Y,from],[X,Y,to],[x,y,to]],mat);}
 }
 function box(f,name,x,y,z,w,H,d,mat){
  const g=new T.BoxGeometry(w,H,d),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w*.78+x*.41,uv.getY(i)*H*.78+y*.39);
  const o=new T.Mesh(g,mat);o.name=name;o.position.copy(f.at(x,y,z));o.rotation.y=-Math.atan2(f.uz,f.ux);o.receiveShadow=true;root.add(o);return o;
 }
 const f=get(3,[43.4,-202]),side=get(1,[44.8,-202]),L=f.L;
 const paint=streetMaterial('plastered_wall',2.30,.46,0xf5edda),timber=streetMaterial('wood_58',1.22,.47,0xad7550);
 const tiles=streetMaterial('roof_tiles_14',1.61,.56,0xcc9076);
 const blockMat=streetMaterial('rock_wall_02',.92,.49,0xaaa79a);
 const M=(color,roughness=.70,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
 const glass=new T.MeshPhysicalMaterial({color:0x738a93,roughness:.27,metalness:.18,clearcoat:.70,side:T.DoubleSide});
 const ivory=M(0xe4ddca),red=M(0xa34b44,.63),silver=M(0x9ba59e,.53,.42);
 const sill=M(0xa39680),blind=M(0xc9c5b7,.83),shade=M(0x494741);const mix=T.MathUtils.lerp;
 const at=(u,y,v)=>f.at(u,y,v);
 const foot=(F,u)=>{const a=F.at(u,0,.136);return Math.max(14.42,h(a.x,a.z)+.058);};
 const a0=foot(f,.84),a1=foot(f,2.16),a2=foot(f,3.47);
 const y0=Math.min(a0,a1,a2)-.075,eave=19.16,peak=22.76,ridgeU=L*.501;
 const openings=[[.81,a0+.11,.93,2.04,'narrowFixed'],
                 [2.115,a1+.049,1.05,2.20,'rolled'],
                 [3.45,a2+.046,1.11,2.26,'terrace'],
                 [2.15,17.87,1.76,1.94,'juliet']];
 const facade=[[0,14.35],[L,14.35],[L,eave],[ridgeU,peak],[0,eave]],refs=[];
 function wall(F,shape,slots,name){
  tri(F,name,shape,slots.map(q=>rect(...q)),0,paint);
  for(const [u,y,w,H,kind] of slots){
   depth(F,'Gartengiebel · tiefe Fensterlaibung',rect(u,y,w,H),.005,-.192,paint);
   box(F,'Gartengiebel · dunkler Anschluss',u,y+H*.5,-.227,w-.025,H-.024,.05,shade);
   box(F,'Gartengiebel · tiefliegendes Glas',u,y+H*.5,-.169,w-.113,H-.135,.028,glass);
   for(const x of [u-w*.5+.039,u+w*.5-.039])box(F,'Gartengiebel · heller senkrechter Rahmen',x,y+H*.5,-.129,.052,H-.036,.056,ivory);
   for(const Y of [y+.031,y+H-.039,y+H*(kind==='juliet'?.49:.32)])box(F,'Gartengiebel · heller Querholm',u,Y,-.124,w-.039,.049,.054,ivory);
   if(kind==='juliet')box(F,'Balkontür · mittlerer Pfosten',u-.044,y+H*.5,-.122,.053,H-.075,.056,ivory);
   if(kind==='rolled'){
    const lo=y+H*.29,hi=y+H-.10;
    box(F,'Mittleres Fenster · halb geschlossener Behang',u,(lo+hi)*.5,-.111,w-.127,hi-lo,.030,blind);
    for(let i=1;i<37;i++)box(F,'Mittleres Fenster · einzelne Rollladenlamelle',u,mix(lo,hi,i/37),-.089,w-.129,.007,.010,sill);
   }
   box(F,'Gartengiebel · rote Rollladenblende',u,y+H+.059,.071,w+.096,.098,.189,red);
   box(F,'Gartengiebel · Fensterbank mit Tropfkante',u,y-.022,.033,w+.113,.071,.223,sill);
   refs.push({name,kind,p:F.at(u,y+H*.48,0).toArray(),normal:[F.nx,0,F.nz]});
  }
 }
 wall(f,facade,openings,'Vorspringender Gartengiebel · fünfteilige Kontur');
 wall(side,side.ps.map(([x,y,z])=>[side.u(x,z),y]),[[2.16,16.11,.79,1.07,'kleinesSeitenfenster']],'Traufe neben Gartengiebel · Fenster mit roter Blende');
 const [cx,cy,cw]=openings[3],bar0=cx-cw*.53,bar1=cx+cw*.53;
 function rod(name,A,B,r,m){
  const d=B.clone().sub(A),o=new T.Mesh(new T.CylinderGeometry(r,r,d.length(),9),m);o.name=name;
  o.position.copy(A).lerp(B,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.receiveShadow=true;root.add(o);
 }
 function beam(name,A,B,width,depth,mat){
  const d=B.clone().sub(A),o=new T.Mesh(new T.BoxGeometry(width,d.length(),depth),mat);o.name=name;
  o.position.copy(A).lerp(B,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.receiveShadow=true;root.add(o);
 }
 const vz=.255,base=cy+.027;
 for(const Y of [base+.095,base+.735,base+.865]){
  rod('Französischer Balkon · silberner Querholm',at(bar0,Y,vz),at(bar1,Y,vz),Y===base+.865?.029:.019,silver);
  for(const x of [bar0,bar1])rod('Französischer Balkon · Wandhalter',at(x,Y,.026),at(x,Y,vz),.022,silver);
 }
 for(let i=0;i<13;i++){
  const u=mix(bar0+.046,bar1-.046,i/12),curve=[at(u,base+.092,vz),at(u,base+.33,vz+.064),at(u,base+.57,vz+.045),at(u,base+.749,vz)];
  for(let k=1;k<curve.length;k++)rod('Französischer Balkon · gebogener Stab',curve[k-1],curve[k],.011,silver);
 }
 for(const u of [bar0,bar1])rod('Französischer Balkon · Endpfosten',at(u,base+.055,vz),at(u,base+.89,vz),.022,silver);
 const topPad=[[0,y0-.03,.01],[L,y0-.03,.01],[L,y0-.03,.44],[0,y0-.03,.44]];
 quad(f,'Gartengiebel · Natursteinschwelle vor den Gläsern',topPad,sill);
 // The photographed cross-gable intersects the existing south roof along
 // each valley, at the analytically derived depth of the measured roof plane.
 const roofAtDepth=(y)=>-Math.max(0,(y-18.625)/.797);
 const over=.33,frontOver=.48,outerY=eave-.37;
 const RoofFront=[at(-over,outerY,frontOver),at(L+over,outerY,frontOver)],ridge=at(ridgeU,peak+.06,frontOver);
 const RoofBack=[at(-over,outerY,roofAtDepth(outerY)-.028),at(L+over,outerY,roofAtDepth(outerY)-.028)],ridgeRear=at(ridgeU,peak+.06,roofAtDepth(peak+.06)-.031);
 function plane(name,p,mat,meter=1.61){
  const pos=[],uv=[];
  for(const k of (p.length===3?[0,1,2]:[0,1,2,0,2,3])){
   const a=p[k];pos.push(...a.toArray());uv.push(f.u(a.x,a.z)/meter,(a.y*.71+a.z*.68)/meter);
  }
  return geom(name,pos,uv,mat);
 }
 for(let i=0;i<2;i++){
  const A=RoofFront[i],B=RoofBack[i];
  plane('Quergiebel · Tonziegel auf Dachseite '+i,[A,B,ridgeRear,ridge],tiles).castShadow=true;
  const u=i?L:0;
  plane('Quergiebel · geschlossene Seitenwange '+i,[at(u,18.62,0),at(u,18.97,roofAtDepth(18.97)),at(u,eave,roofAtDepth(outerY)),at(u,eave,0)],paint,1.9);
  plane('Quergiebel · hölzerner Dachüberstand '+i,[A.clone().add(V(0,-.077,0)),ridge.clone().add(V(0,-.073,0)),at(ridgeU,peak-.03,0),at(u,eave-.07,0)],timber,1.30);
  beam('Quergiebel · kräftiges Ortgangbrett',A.clone().add(V(0,-.085,.020)),ridge.clone().add(V(0,-.078,.020)),.159,.117,timber);
  for(const t of [.20,.45,.69,.89]){
   const b=A.clone().lerp(ridge,t).add(V(0,-.13,0)),a=b.clone().addScaledVector(V(f.nx,0,f.nz),-.55);
   beam('Quergiebel · sichtbarer Sparrenkopf',b,a,.087,.104,timber);
  }
 }
 rod('Quergiebel · Tonziegelfirst',ridge.clone().add(V(0,.026,0)),ridgeRear.clone().add(V(0,.026,0)),.068,tiles);
 // Small independent roof arrays verified on both sides of the cross-gable.
 // The right side in the panorama is the L-shaped east strip. Its
 // geometric module layout is a reconstruction, not an inventory count.
 const pLocal=(x,z)=>[f.u(x,z),(x-f.A[0])*f.nx+(z-f.A[2])*f.nz];
 const localY=v=>18.625-.797*v;
 const slope=V(-f.nx,.797,-f.nz).normalize(),tangent=V(-f.ux,0,-f.uz);
 const normal=tangent.clone().cross(slope).normalize();if(normal.y<0)normal.negate();
 const rotation=new T.Matrix4().makeBasis(tangent,normal.clone().cross(tangent).normalize(),normal);
 const locations=[];
 for(let i=0;i<4;i++)locations.push([-3.08+i*.84,-4.43,.78,.91,'ost']);
 for(let i=0;i<3;i++)locations.push([-3.08,-3.69+i*.77,.78,.91,'ost']);
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)locations.push([5.23+i*.90,-1.89-j*.85,.83,.98,'west']);
 const o=new T.Object3D(),g=new T.BoxGeometry(1,1,1);
 const pvGlass=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.33,metalness:.18,clearcoat:.48});
 const frame=new T.InstancedMesh(g,M(0xa6a7a4,.57,.36),locations.length);
 const module=new T.InstancedMesh(g,pvGlass,locations.length);
 const gridPos=[];
 function strip(x,y,w,b){gridPos.push(x,y,0,x+w,y,0,x+w,y+b,0,x,y,0,x+w,y+b,0,x,y+b,0);}
 for(let i=1;i<6;i++)strip(-.5+i/6-.0015,-.5,.003,1);
 for(let i=1;i<9;i++)strip(-.5,-.5+i/9-.0015,1,.003);
 const gridG=new T.BufferGeometry();gridG.setAttribute('position',new T.Float32BufferAttribute(gridPos,3));gridG.computeVertexNormals();
 const grid=new T.InstancedMesh(gridG,M(0x657480,.95,.08),locations.length);
 for(const [i,[u,v,w,H]] of locations.entries()){
  o.quaternion.setFromRotationMatrix(rotation);
  for(const [mesh,Y,x,y,z] of [[frame,.100,w,H,.046],[module,.126,w-.046,H-.047,.018],[grid,.149,w-.057,H-.055,1]]){
   o.position.copy(at(u,localY(v),v)).addScaledVector(normal,Y);o.scale.set(x,y,z);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);
  }
  module.setColorAt(i,new T.Color([0x263e5c,0x293d53,0x30476b][i%3]));
  for(const off of [-.23,.23]){
   const A=at(u-w*.47,localY(v+off),v+off).addScaledVector(normal,.075);
   const B=at(u+w*.47,localY(v+off),v+off).addScaledVector(normal,.075);
   beam('Kleine PV-Felder · Tragschiene',A,B,.038,.051,silver);
   for(const u1 of [u-w*.33,u+w*.33]){
    const F=at(u1,localY(v+off),v+off);
    beam('Kleine PV-Felder · Dachhaken',F.clone().addScaledVector(normal,.007),F.clone().addScaledVector(normal,.081),.036,.040,silver);
   }
  }
 }
 for(const [mesh,kind] of [[frame,'Aluminiumrahmen'],[module,'Glasmodule'],[grid,'Zellsprossen']]){
  mesh.name='Kleine PV-Felder am Wohnhaus · '+kind;mesh.computeBoundingSphere();mesh.receiveShadow=true;root.add(mesh);
 }
 root.userData.openings72=refs;root.userData.pv72=locations;
 const north=rims.north;
 function edge(x){
  const i=Math.max(1,north.findIndex(p=>p[0]>=x)),a=north[i-1],b=north[i];return mix(a[1],b[1],(x-a[0])/(b[0]-a[0]));
 }
 const wallX0=39.75,wallX1=50.45;
 let seed=127202;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296;};
 const block=new T.InstancedMesh(g,blockMat,32);
 for(let i=0;i<32;i++){
  const x=mix(wallX0,wallX1,i/31),z=edge(x)-.54-.055*Math.sin(i*.18);
  o.position.set(x,h(x,z)+.105,z);o.rotation.set(0,.31+.045*Math.sin(i*3),0);
  o.scale.set(.337,.293+.08*r(),.205+.047*r());o.updateMatrix();block.setMatrixAt(i,o.matrix);block.setColorAt(i,new T.Color().setScalar(.77+r()*.21));
 }
 block.name='Vorgarten · 32 gealterte Einfassungssteine';block.computeBoundingSphere();block.receiveShadow=true;root.add(block);
 const clusters=[],flowers=[];
 for(let i=0;i<236;i++){
  const t=r(),x=mix(39.8,50.43,t),z=edge(x)-.69-r()*.62;
  const yd=h(x,z)+.20+r()*.30;
  clusters.push([x,yd,z,.11+r()*.16,.07+r()*.095,.10+r()*.127,[
    0x304b27,0x53632b,0x64753b,0x79854c,0x536c38][i%5]]);
  if(i%2===0)flowers.push([x+(r()-.5)*.11,yd+.054+r()*.086,z+(r()-.5)*.089,.027+r()*.024,.017+r()*.016,.024+r()*.019,
    [0x938449,0xcfbd63,0xe2d17e,0xe0d685][i%4]]);
 }
 for(let i=0;i<58;i++){
  const x=48.58+r()*1.60,z=-195.62-r()*.58,yd=h(x,z)+.11+r()*.24;
  clusters.push([x,yd,z,.078+r()*.137,.07+r()*.136,.082+r()*.105,[0x4c6036,0x658449,0x7d6a41][i%3]]);
 }
 for(const [name,list] of [['Niedrige blühende Hecke über der Steinkante',clusters],['Kleine Blüten der niedrigen Hecke',flowers]]){
  const m=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),M(0xffffff,.94),list.length);
  for(const [i,[x,y,z,a,b,c,k]] of list.entries()){
   o.position.set(x,y,z);o.rotation.set(r()-.5,r()*6.28,r()-.5);o.scale.set(a,b,c);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,new T.Color(k));
  }
  m.name=name;m.computeBoundingSphere();m.receiveShadow=true;root.add(m);
 }
}

function berblingerStreet97({T,scene,city,rims,drain,h,terrainCover,streetMaterial}){
 if(!rims||!drain||!city.some(b=>b[0]==='DEBW_001000rZDcO'&&b[3].length===9))return;
 const q=new T.Group();q.name='Berblingerstraße Ost · Staketenzaun und Straßenentwässerung';scene.add(q);
 const V=(x,y,z)=>new T.Vector3(x,y,z),std=(c,roughness=.85,metalness=0)=>new T.MeshStandardMaterial({color:c,roughness,metalness,side:T.DoubleSide});
 const wall=streetMaterial('plastered_wall',2.30,.42,0xf5f2e7),roof=streetMaterial('roof_tiles_14',1.25,.58,0x897e76),
 tile=std(0x64605a),shutter=std(0xd0cec2),rim=std(0x5d665e,.51,.36),white=std(0xdfded5),glass=std(0x53707f,.27,.25),black=std(0x383c34),
 concrete=std(0xa6a39a),iron=std(0x594b43,.69,.45),pit=std(0x272922,.96),oak=std(0x806a51),timber=std(0x9a7958),rust=std(0x964f37,.82,.22),green=std(0x658842,.53),
 walk=streetMaterial('asphalt_02',2.75,.48,0xcac1b2),paving=streetMaterial('concrete_pavers',1.28,.49,0xc0b8a7),
 grass=streetMaterial('grass_path_2',1.57,.47,0x85995e),soil=streetMaterial('grass_path_2',1.31,.50,0x8c785a);
 function basis(a,b){
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/L,v=(b[1]-a[1])/L,n=[-v,u];
  return {L,u,v,n,at:(s,y,dep=0)=>V(a[0]+s*u+n[0]*dep,y,a[1]+s*v+n[1]*dep)};
 }
 function vb(F,n,m,u,y,d,w,H,D){
  const o=new T.Mesh(new T.BoxGeometry(w,H,D),m);o.position.copy(F.at(u,y,d));o.rotation.y=-Math.atan2(F.v,F.u);o.name=n;o.receiveShadow=true;q.add(o);return o;
 }
 function rod(n,m,a,b,r=.04,R=r,k=9){
  const d=b.clone().sub(a);if(d.length()<.015)return;
  const o=new T.Mesh(new T.CylinderGeometry(R,r,d.length(),k),m);o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.name=n;o.receiveShadow=true;q.add(o);
 }
 function surface(n,m,p,uv=p.flatMap(v=>[v.x*.67,v.z*.67])){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p.flatMap(v=>v.toArray()),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,m);o.name=n;o.receiveShadow=true;q.add(o);return o;
 }
 const cv=a=>a.map(v=>new T.Vector2(...v)),rect=(u,v,w,H)=>[[u-w/2,v],[u+w/2,v],[u+w/2,v+H],[u-w/2,v+H]],quad=(n,m,a,b,c,d)=>surface(n,m,[a,b,c,a,c,d]);
 function shape(n,m,o,inside,at){
  const P=[o,...inside].flat(),p=T.ShapeUtils.triangulateShape(cv(o),inside.map(cv)).flat().map(i=>P[i]);
  return surface(n,m,p.map(v=>at(...v)),p.flatMap(([u,v])=>[u*.64,v*.69]));
 }
 const ground=(x,z,dy=0)=>V(x,h(x,z)+dy,z),yp=(B,u,offset=0)=>{const a=B.at(u,0,offset);return h(a.x,a.z);},XZ=p=>[p.x,p.z];
 function cover(n,a,m,dy){
  const p=new T.Mesh(terrainCover(a,dy,(x,z)=>[x*.63,z*.63]),m);p.name=n;p.receiveShadow=true;q.add(p);return p;
 }
 const tests=[],holes=[];
 const coords=(rim,x,depth=0)=>{
  const k=rim.findIndex((a,i)=>i>0&&x<=a[0]);if(k<1)return null;
  const [a,b]=rim.slice(k-1,k+1);return [x,a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])+depth];
 };
 const [north,south]=rims.map(r=>r.slice().reverse());
 const path=(rim,a,b,d=0)=>[coords(rim,a,d),...rim.filter(v=>v[0]>a&&v[0]<b).map(([x,z])=>[x,z+d]),coords(rim,b,d)];
 function strip(name,r,A,B,d1,d2,m){
  return cover(name,path(r,A,B,d1).concat(path(r,A,B,d2).reverse()),m,.035);
 }
 strip('Berblingerstraße Ost · Gehweg Süd am gemeinsamen Rand',south,-49.20,-12.05,0,1.52,walk);
 for(const side of [1,-1]){
  const R=side>0?south:north,A=side>0?-49.20:-41.10,B=side>0?-12.05:-9.40,e=path(R,A,B);
  for(let i=1;i<e.length;i++){
   const F=basis(e[i-1],e[i]),n=Math.ceil(F.L/.54);
   if(side>0)tests.push(XZ(F.at(F.L*.5,0)));
   for(let j=0;j<n;j++){
    const u=(j+.50)*F.L/n,x=F.at(u,0);
    const d=side*.073,isRamp=side<0&&(x.x>-17.6||x.x<-38.4),Y=yp(F,u,d)+(isRamp?.041:.060);
    vb(F,'Straßenkante Ost · einzelner Bordstein',concrete,u,Y,d,F.L/n-.009,isRamp?.044:.077,.149);
   }
  }
 }
 const {x:dx,z:dz,u:ux,v:uz,nx,nz,W,H}=drain;
 const U=(x,w,k=.035)=>{const X=dx+ux*x+nx*w,Z=dz+uz*x+nz*w;return ground(X,Z,k);};
 // Asphalt is clipped around this rectangle before draping; no painted slots.
 cover('Gully · dunkler Boden unter den offenen Schlitzen',drain.poly,pit,.004);
 for(const s of [-1,1]){
  const a=U(s*(W/2-.019),-H/2,.032),b=U(s*(W/2-.019),H/2,.032);rod('Gully · gusseiserner Außenrahmen',iron,a,b,.023,.023,7);
  const c=U(-W/2,s*(H/2-.021),.032),d=U(W/2,s*(H/2-.021),.032);rod('Gully · gusseiserner Außenrahmen',iron,c,d,.023,.023,7);
 }
 for(let i=0;i<8;i++){
  const t=(i-3.5)*.064,p=U(t,0,.039);
  const dr=new T.Mesh(new T.BoxGeometry(.025,.038,H-.060),iron);dr.name='Gully · einzelner tragender Roststab';dr.position.copy(p);dr.rotation.y=-Math.atan2(uz,ux);dr.receiveShadow=true;q.add(dr);
 }
 const mz=-342.42,mx=-18.28,my=h(mx,mz),M0=V(mx,my+.040,mz),m0=V(mx,my+.022,mz);
 rod('Fahrbahn · runder Schachtdeckel',iron,m0,M0,.306,.306,36);
 for(let i=0;i<20;i++){
  const a=i/20*Math.PI*2,b=(i+1)/20*Math.PI*2;
  rod('Schachtdeckel · gegossene ringförmige Kante',rim,V(mx+.305*Math.cos(a),my+.044,mz+.305*Math.sin(a)),V(mx+.305*Math.cos(b),my+.044,mz+.305*Math.sin(b)),.014,.014,7);
 }
 for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++)if(j*j+k*k<16){const X=mx+j*.059,Z=mz+k*.059;
  const a=new T.Mesh(new T.BoxGeometry(.026,.010,.030),rim);a.position.set(X,my+.046,Z);a.rotation.y=.35+(j+k)%2*.21;a.name='Schachtdeckel · einzelner Gussnocken';q.add(a);}
 const B=basis([-36.86,-367.34],[-23.07,-360.49]),Wb=basis([-30.60,-379.89],[-36.86,-367.34]),Eb=basis([-23.07,-360.49],[-16.85,-373.07]),Nb=basis([-16.85,-373.07],[-30.60,-379.89]);
 const base=Math.min(...[B,Wb,Eb,Nb].map(F=>yp(F,F.L*.5)))-.15,eave=base+3.01,peak=eave+2.18;
 function wallF(F,name,slots,b=base,top=eave){
  slots=slots.map(([u,y,w,H,k])=>{const low=Math.max(b+.12,Math.min(y,top-H-.13));return [u,low,w,H,k];});
  const outline=[[0,b],[F.L,b],[F.L,top],[0,top]],cuts=slots.map(v=>rect(...v));
  shape(name,wall,outline,cuts,F.at);
  for(const [u,y,w,H,k] of slots){
   const dep=-.174,a=rect(u,y,w,H);holes.push({name,k,p:F.at(u,y+H*.47).toArray(),n:F.n});
   for(let j=0;j<4;j++){const v=a[j],w=a[(j+1)%4];quad('Bungalow · tiefer Wandanschlag',wall,F.at(...v),F.at(...w),F.at(...w,dep),F.at(...v,dep));}
   vb(F,'Öffnung · tiefe Schattenfuge',black,u,y+H*.50,-.205,w-.014,H-.020,.032);
   if(k==='Schiebetür'){
    for(let i=0;i<3;i++){const c=u+(i-1)*w*.327;vb(F,'Schiebetür · eine von drei hohen Scheiben',glass,c,y+H*.5,-.116,w*.327-.054,H-.088,.042);}
    for(let i=0;i<4;i++)vb(F,'Schiebetür · schmales Profil',white,u+(i-1.5)*w/3.07,y+H*.5,-.071,.058,H,.061);
   }else if(k==='Garagentor'){
    vb(F,'Garage · breites weißes Torblatt',white,u,y+H*.5,-.112,w-.10,H-.083,.041);
    for(let i=1;i<6;i++)vb(F,'Garage · horizontale Torfuge',shutter,u,y+H*i/6,-.085,w-.114,.009,.009);
   } else {vb(F,'Bungalow · versenktes Fenster',glass,u,y+H*.5,-.10,w-.105,H-.090,.036);vb(F,'Bungalow · helle Fensterbank',white,u,y-.033,.024,w+.10,.062,.22);}
   for(const a of [.028,.972])vb(F,'Öffnung · waagerechtes Aluminiumprofil',white,u,y+H*a,-.062,w,.056,.075);
  }
 }
 // The current panoramic roof is hipped, unlike the rectangular LoD2 box.
 const recessed=basis([-35.54,-369.98],[-31.87,-368.16]),main=basis([-33.19,-365.52],[-23.07,-360.49]),returnF=basis([-31.87,-368.16],[-33.19,-365.52]),porchBase=yp(recessed,recessed.L*.52);
 wallF(recessed,'Bungalow · zurückgesetzte helle Terrassenwand',[[2.15,porchBase+.18,1.20,2.13,'Schiebetür']]);
 wallF(main,'Bungalow · Gartenfront mit dreiteiliger Schiebetür',[[4.49,yp(main,4.49)+.23,3.55,2.17,'Schiebetür']]);
 wallF(returnF,'Bungalow · Seitenwand der überdachten Terrasse',[]);
 wallF(Wb,'Bungalow · westliche Putzfläche',[]);wallF(Eb,'Bungalow · östliche Putzfläche',[]);wallF(Nb,'Bungalow · rückwärtige Putzfläche',[]);
 const R0=B.at(-.29,eave+.02,.32),R1=B.at(B.L+.29,eave+.02,.32),R2=Nb.at(-.29,eave+.015,.32),R3=Nb.at(Nb.L+.30,eave+.015,.32);
 const K0=R0.clone().lerp(R3,.50).lerp(R1.clone().lerp(R2,.50),.235);K0.y=peak;
 const K1=R0.clone().lerp(R3,.50).lerp(R1.clone().lerp(R2,.50),.765);K1.y=peak;
 const slope=[R0,R1,K1,K0];
 quad('Bungalow · straßenseitige Fläche des Walmdachs',tile,...slope);
 // Dense but shallow individual profiles on the photo-visible roof.
 const roofP=[],roofRGB=[],roofTints=[0x605c56,0x675f56,0x72685e,0x655f59,0x766c62].map(c=>new T.Color(c)),L=R0.distanceTo(R1),W0=2.86;
 function roofAt(x,w,l){
  return R0.clone().lerp(R1,x/L).lerp(K0.clone().lerp(K1,x/L),w/W0).add(V(0,l,0));
 }
 for(let k=0,w=.030;w+.168<W0;w+=.178,k++)for(let j=0,x=.035+(k%2)*.094;x+.196<L-.035;x+=.205,j++){
  const a=roofAt(x,w,.012),b=roofAt(x+.195,w,.012),c=roofAt(x+.195,w+.167,.013),d=roofAt(x,w+.167,.013),A=roofAt(x+.098,w,.029),B=roofAt(x+.098,w+.167,.028);
  const C=roofTints[(j*19+k*17)%roofTints.length];
  for(const p of [a,A,B,a,B,d,A,b,c,A,c,B]){roofP.push(...p.toArray());roofRGB.push(C.r,C.g,C.b);}
 }
 const tg=new T.BufferGeometry();tg.setAttribute('position',new T.Float32BufferAttribute(roofP,3));tg.setAttribute('color',new T.Float32BufferAttribute(roofRGB,3));tg.computeVertexNormals();
 const rt=new T.Mesh(tg,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.89}));rt.name='Bungalow · einzeln geformte dunkle Dachziegel';rt.receiveShadow=true;q.add(rt);
 quad('Bungalow · hintere Walmdachfläche',roof,R3,R2,K1,K0);surface('Bungalow · westlicher Dachwalm',roof,[R0,K0,R3]);surface('Bungalow · östlicher Dachwalm',roof,[R1,R2,K1]);
 for(const [a,b] of [[K0,K1],[R0,K0],[R3,K0],[R1,K1],[R2,K1]])rod('Walmdach · separate First- und Gratabdeckung',tile,a.clone().add(V(0,.041,0)),b.clone().add(V(0,.041,0)),.060);
 rod('Bungalow · durchgehende Dachrinne an der Front',rim,R0.clone().add(V(0,-.076,0)),R1.clone().add(V(0,-.076,0)),.054);
 for(const u of [.19,3.91]){const F=B,lo=yp(F,u)+.025;vb(F,'Terrasse · tragender heller Pfosten',white,u,(lo+eave)/2,.041,.191,eave-lo,.193);}
 const C0=K0.clone().lerp(K1,.35),ch={u:1,v:0,at:(u,y,d)=>V(C0.x+u,y,C0.z+d)};
 vb(ch,'Walmdach · schmaler dunkler Kamin',rim,0,peak+.30,0,.25,.68,.282);vb(ch,'Walmdach · Abdeckblech des Kamins',white,0,peak+.649,0,.319,.063,.361);
 const G=basis([-21.30,-364.08],[-14.26,-357.81]);
 // LoD2 garage wing stays; only the photo-visible frontage is opened.
 wallF(G,'Garage · tief sitzendes weißes Sektionaltor',[[G.L*.50,yp(G,G.L*.50)+.069,4.51,2.17,'Garagentor']],11.20,14.20);
 const lawn=path(north,-38.85,-18.54,-.74).concat([[-18.90,-359.46],[-23.02,-360.19],[-31.90,-364.57],[-36.54,-366.79],[-40.05,-361.95]]);
 cover('Bungalow · Rasen bis zum Staketenzaun',lawn,grass,.037);
 const terrace=[[-36.86,-367.44],[-33.07,-365.53],[-22.98,-360.55],[-23.68,-358.93],[-37.39,-365.55]];
 cover('Bungalow · flache Steinterrasse entlang der Gartenfront',terrace,paving,.047);
 const driveway=path(north,-18.47,-9.41).concat([[-12.90,-357.53],[-16.31,-361.40],[-21.08,-363.82],[-21.22,-359.31],[-18.83,-355.33]]);
 cover('Bungalow · durchgehende Pflasterzufahrt',driveway,paving,.038);
 const fence=[...path(north,-38.87,-18.52,-.30)];
 cover('Staketenzaun · schmaler sichtbarer Bodenstreifen',fence.concat(path(north,-38.87,-18.52,-.87).reverse()),soil,.041);
 let seed=9701;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 let stakes=0;
 for(let j=1;j<fence.length;j++){
  const F=basis(fence[j-1],fence[j]),n=Math.ceil(F.L/.089);
  for(let i=0;i<n;i++){
   const u=F.L*(i+.48)/n,H=.71+rand()*.21,p=F.at(u,yp(F,u)-.047,(rand()-.5)*.032),end=p.clone().add(V((rand()-.5)*.098,H,(rand()-.5)*.077));
   rod('Staketenzaun · unterschiedlich hohe Holzlatte',i%5===0?timber:oak,p,end,.024+rand()*.013,.010+rand()*.011,6);stakes++;
  }
  for(const y of [.27,.63])for(let i=0;i<25;i++){
   const a=F.L*i/25,b=F.L*(i+1)/25;
   rod('Staketenzaun · gespannter Draht',rim,F.at(a,yp(F,a)+y,.022),F.at(b,yp(F,b)+y,.022),.009,.009,5);
  }
 }
 for(const x of [-36.86,-19.85]){
  const p=coords(north,x,-1.03),F=basis(p,coords(north,x+1,-1.03)),a=h(...p);
  vb(F,'Garten · rostfarbene Sichtschutztafel',rust,.055,a+.92,0,1.38,1.74,.043);
  for(const u of [-.657,.747])vb(F,'Sichtschutztafel · gefalzter Rahmen',oak,u,a+.92,.017,.041,1.78,.057);
 }
 // The timber climbing hut is present in the August panorama; free-standing
 // geometry and colour only, no people, no household objects or identifiers.
 const P=[-24.63,-355.31],Y=h(...P),P0=basis(P,[-22.39,-354.22]);
 for(const x of [0,1.72])for(const z of [-.72,.87])vb(P0,'Spielturm · hölzerner Pfosten',timber,x,Y+1.24,z,.095,2.49,.098);
 vb(P0,'Spielturm · Plattform mit Holzboden',oak,.86,Y+1.07,.08,1.86,.125,1.74);
 for(const z of [-.72,.87]){
  for(let i=0;i<=10;i++)vb(P0,'Spielturm · einzelne Holzstrebe',timber,.048+i*.161,Y+1.47,z,.052,.75,.062);
  vb(P0,'Spielturm · oberer Geländerholm',oak,.86,Y+1.838,z,1.86,.069,.081);
 }
 for(const s of [-1,1]){
  const a=P0.at(-.15,Y+2.52,.07),b=P0.at(1.86,Y+2.52,.07),c=P0.at(1.86,Y+1.97,.07+s*.95),d=P0.at(-.15,Y+1.97,.07+s*.95);
  quad('Spielturm · kleines graues Satteldach',rim,a,b,c,d);
  for(let i=1;i<=5;i++){const f=i/6;rod('Spielturm · sichtbare Dachbrettkante',oak,a.clone().lerp(d,f),b.clone().lerp(c,f),.017);}
 }
 const slide=[];
 for(let i=0;i<=12;i++){
  const u=i/12,r=P0.at(.24-1.85*u,Y+.09+(1-u)**1.85*.99,.69-.37*u);
  slide.push([r.clone().add(V(0,0,-.185)),r.clone().add(V(0,0,.185))]);
 }
 for(let i=1;i<slide.length;i++){quad('Spielturm · durchgehende grüne Rutsche',green,slide[i-1][0],slide[i][0],slide[i][1],slide[i-1][1]);for(let k=0;k<2;k++)rod('Rutsche · erhöhtes seitliches Profil',green,slide[i-1][k],slide[i][k],.026);}
 const veg=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),std(0xffffff,.91),7600),o=new T.Object3D(),colors=[0x476331,0x587441,0x68884a,0x507039,0x788d46].map(c=>new T.Color(c));let j=0;
 function leaf(x,y,z,A,n){if(j>=veg.count)return;o.position.set(x,y,z);o.rotation.set(rand()*6,rand()*6,rand()*6);o.scale.set(A*(1+rand()*.38),A*(.51+rand()*.36),A);o.updateMatrix();veg.setMatrixAt(j,o.matrix);veg.setColorAt(j++,colors[n%colors.length]);}
 for(let i=0;i<2150;i++){
  const x=-38.8+20.1*rand(),p=coords(north,x,-.62-.29*rand()),z=p[1],y=h(x,z)+.08+(.22+.39*rand())*Math.abs(Math.sin(x*.77)+.25);
  leaf(x,y,z,.060+.084*rand(),i);
 }
 for(const [x,z,r,H,tree] of [[-18.7,-356.85,1.38,2.82,true],[-36.59,-360.19,1.00,1.36,false],[-21.38,-357.26,.78,.70,false],[-30.33,-360.08,.88,.95,false],[-38.70,-362.56,1.17,1.59,false]]){
  const p=ground(x,z,tree?1.88:0);
  if(tree)rod('Bungalow · Stamm des Kugelbaums',oak,ground(x,z,-.11),p.clone().add(V(.06,.82,0)),.088,.044,10);
  for(let i=0;i<500;i++){const a=rand()*6.283,t=2*rand()-1,b=Math.cbrt(rand()),s=Math.sqrt(1-t*t)*b;
   leaf(x+r*s*Math.cos(a),p.y+(tree?.68:H*.51)+Math.min(.94,H*.50)*t*b,z+r*.75*s*Math.sin(a),.067+.102*rand(),i);}
 }
 // The opposite, taller garden hedge borders the sidewalk without
 // intruding into its walking band. Individual clumps vary in height.
 for(let i=0;i<2930;i++){
  const x=-47.55+21.64*rand(),p=coords(south,x,2.09+.80*rand()),z=p[1],A=Math.sin(x*.48),Ht=1.65+.54*A*A;
  leaf(x,h(x,z)+.12+Ht*rand()**.88,z,.079+.088*rand(),i+2);
 }
 veg.count=j;veg.name='Gartenkante Ost · einzeln geformte Triebe und Baumkrone';veg.receiveShadow=true;q.add(veg);
 q.userData.h97={tests,holes,roofTiles:roofP.length/36,stakes,drain:[dx,dz],drainCenter:U(0,0,.035).toArray(),shaft:[mx,mz],eave,peak};
}

function berblingerCorner96({T,scene,city,rim,h,terrainCover,streetMaterial}){
 const rows=city.filter(v=>/c21v[uv]$/.test(v[0])).sort((a,b)=>a[0].localeCompare(b[0]));
 if(rows[0]?.[3].length!==18||rows[1]?.[3].length!==10||rim?.length!==7)return;
 const q=new T.Group();q.name='Berblingerkurve Süd · Eckhaus, Eingang und Gehweg';scene.add(q);
 const V=(x,y,z)=>new T.Vector3(x,y,z),std=(c,roughness=.85,metalness=0)=>new T.MeshStandardMaterial({color:c,roughness,metalness,side:T.DoubleSide});
 const wall=streetMaterial('plastered_wall',2.30,.45,0xf5f2e7),covered=std(0xe4ddca),
  clay=streetMaterial('roof_tiles_14',1.31,.54,0xc17b59),tile=std(0xa36751),glass=std(0x608091,.28,.36),trim=std(0xe5e2d8),black=std(0x393d37,.59,.22),
  door=std(0x475047),gray=std(0xb6b8ad),zinc=std(0x747b75,.55,.49),oak=std(0x705645),edge=std(0xa7a39a),
  walk=streetMaterial('asphalt_02',2.75,.48,0xb7ae9f),paving=streetMaterial('concrete_pavers',1.2,.56,0xc3bbaa),
  earth=streetMaterial('grass_path_2',1.20,.43,0x897250),lawn=streetMaterial('grass_path_2',1.57,.47,0x7d8e56);
 function surface(n,m,p,uv=p.flatMap(v=>[v.x*.66,v.z*.66])){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p.flatMap(v=>v.toArray()),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,m);o.name=n;o.receiveShadow=true;q.add(o);return o;
 }
 const unpack=a=>Array.from({length:a.length/3},(_,i)=>V(...a.slice(i*3,i*3+3))),rect=(u,v,w,H)=>[[u-w/2,v],[u+w/2,v],[u+w/2,v+H],[u-w/2,v+H]],quad=(n,m,a,b,c,d)=>surface(n,m,[a,b,c,a,c,d]);
 function shape(n,m,R,C,at,uScale=.68){
  const vec=a=>a.map(v=>new T.Vector2(...v));
  const tris=T.ShapeUtils.triangulateShape(vec(R),C.map(vec)).flat(),P=[R,...C].flat(),p=tris.map(i=>P[i]);
  return surface(n,m,p.map(v=>at(...v)),p.flatMap(([u,v])=>[u*uScale,v*uScale]));
 }
 function old(row,skip){
  for(const [i,[k,r]] of row[3].entries()){
   if(skip.includes(i))continue;
   const P=r.map(unpack),a=P[0],N=V(0,0,0);
   for(let j=1;j<a.length-1;j++)N.add(a[j].clone().sub(a[0]).cross(a[j+1].clone().sub(a[0])));
   if(N.lengthSq()<1e-8)continue;
   N.normalize();const U=a[1].clone().sub(a[0]).normalize(),S=N.clone().cross(U),off=a[0].dot(N),uv=P.map(r=>r.map(p=>[p.dot(U),p.dot(S)]));
   shape((k===2?'Dach · erhaltene LoD2-Fläche ':'Haus · erhaltene LoD2-Fläche ')+row[0].slice(-2)+' '+i,k===2?(row[0].endsWith('c21vv')?tile:clay):wall,uv[0],uv.slice(1),(x,y)=>U.clone().multiplyScalar(x).addScaledVector(S,y).addScaledVector(N,off));
  }
 }
 function basis(a,b){
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/L,v=(b[1]-a[1])/L,n=[-v,u];
  return {L,u,v,n,at:(s,y,dep=0)=>V(a[0]+s*u+n[0]*dep,y,a[1]+s*v+n[1]*dep)};
 }
 function vb(F,n,m,u,y,d,w,H,D){
  const o=new T.Mesh(new T.BoxGeometry(w,H,D),m);o.position.copy(F.at(u,y,d));o.rotation.y=-Math.atan2(F.v,F.u);o.name=n;o.receiveShadow=true;q.add(o);return o;
 }
 function rod(n,m,a,b,r=.04,R=r,k=9){
  const d=b.clone().sub(a);if(d.length()<.015)return;
  const o=new T.Mesh(new T.CylinderGeometry(R,r,d.length(),k),m);o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.name=n;o.receiveShadow=true;q.add(o);
 }
 const yp=(F,u,d=0)=>{const a=F.at(u,0,d);return h(a.x,a.z);},at=(x,z,y=0)=>V(x,h(x,z)+y,z);
 const F=basis([-65.31,-353.18],[-75.68,-358.06]),G=basis([-59,-352.55],[-64.42,-355.09]),N=basis([-75.68,-358.06],[-77.36,-354.59]);
 const entryU=4.98,base=yp(F,entryU,1.05),landing=base+.81,openings=[];
 function wallH(name,B,outline,slots){
  shape(name,wall,outline,slots.map(v=>rect(...v)),B.at);
  for(const [u,y,w,H,k] of slots){
   const dep=-.19,C=rect(u,y,w,H),isGate=k==='Tor',isDoor=k==='Tür';
   openings.push({name,k,p:B.at(u,y+H*.47).toArray(),n:B.n});
   for(let j=0;j<4;j++){const a=C[j],b=C[(j+1)%4];quad('Öffnung · tiefe Laibung',wall,B.at(...a),B.at(...b),B.at(...b,dep),B.at(...a,dep));}
   vb(B,'Öffnung · tiefer Anschlag',black,u,y+H*.5,-.200,w-.015,H-.018,.038);
   vb(B,isGate?'Doppelgarage · zurückgesetztes Torblatt':isDoor?'Hauseingang · dunkelgrüne Tür':'Fenster · Glas hinter der Laibung',isGate?gray:isDoor?door:glass,u,y+H*.5,-.103,w-.105,H-.094,.039);
   for(const a of [-1,1])vb(B,'Öffnung · seitlicher Rahmen',trim,u+a*w*.47,y+H*.5,-.061,.059,H,.075);
   for(const c of [.025,.975])vb(B,'Öffnung · waagerechtes Profil',trim,u,y+H*c,-.061,w,.070,.075);
   if(isGate){
    for(let i=0;i<17;i++){
     const x=-w*.428+i*w*.0535,end=x<0?-w*.441:w*.441,Y=y+H*.132+i*H*.045;
     rod('Doppeltor · diagonales Fugenprofil',zinc,B.at(u+x,Y,-.078),B.at(u+end,Math.min(y+H*.950,Y+Math.abs(x-end)*.91),-.078),.008,.008,6);
    }
    vb(B,'Garagentor · kurzer Griff',black,u,y+.833,-.060,.127,.039,.037);
   }else if(!isDoor){
    if(w>1.1)vb(B,'Doppelfenster · mittlere Sprosse',trim,u,y+H*.5,-.061,.064,H-.086,.077);
    vb(B,'Doppelfenster · helle Steinbank',trim,u,y-.045,.021,w+.145,.066,.235);
   }else vb(B,'Hauseingang · schmaler Türgriff',zinc,u+w*.34,y+1.12,-.061,.046,.263,.083);
  }
 }
 const low=12.69,upper=17.785,atSlot=(u,w,H)=>[u,yp(F,u)+1.55,w,H,'Glas'];
 wallH('Eckhaus · Nordfront mit Eingang und Fenstern',F,[[0,low],[F.L,low],[F.L,17.77],[0,17.80]],[
  atSlot(2.84,.53,.99),[entryU,landing,1.14,2.13,'Tür'],atSlot(6.76,.66,1.21),atSlot(9.30,1.56,1.30)
 ]);
 wallH('Eckhaus · westlicher Rücksprung',N,[[0,low],[N.L,low],[N.L,20.37],[0,17.77]],[[1.89,yp(N,1.89)+1.48,.76,1.02,'Glas']]);
 wallH('Garage · Doppelöffnung im niedrigen Anbau',G,[[0,12.67],[G.L,12.67],[G.L,16.36],[0,16.35]],[
  ...[1.43,4.55].map(u=>[u,yp(G,u,.10)+.065,2.48,2.18,'Tor'])
 ]);
 old(rows[0],[0,1,17]);old(rows[1],[1]);
 const E=F.at(0,17.8),U=V(F.u,0,F.v),H=V(-F.n[0],0,-F.n[1]);
 const Nroof=V(-.638*H.x,1,-.638*H.z).normalize(),R=(x,w,dep=0)=>E.clone().addScaledVector(U,x).addScaledVector(H,w).add(V(0,.638*w-.00262*x,0)).addScaledVector(Nroof,dep);
 const outline=unpack(rows[0][3][17][1][0]).map(p=>{const d=p.clone().sub(E);return [d.dot(U),d.dot(H)];});
 const wh=[[2.45,3.37,1.22,1.06],[5.23,3.18,.79,1.03],[8.02,3.31,1.19,1.08]];
 shape('Eckhaus · rotes Ziegeldach mit drei ausgesparten Dachfenstern',tile,outline,wh.map(w=>rect(...w)),R);
 function slab(n,m,u,v,w,l,dep,t=.033){
  const a=R(u-w/2,v-l/2,dep),b=R(u+w/2,v-l/2,dep),c=R(u+w/2,v+l/2,dep),d=R(u-w/2,v+l/2,dep),p=[a,b,c,a,c,d];
  for(const [e,f] of [[a,b],[b,c],[c,d],[d,a]]){const A=e.clone().addScaledVector(Nroof,-t),B=f.clone().addScaledVector(Nroof,-t);p.push(e,f,B,e,B,A);}
  return surface(n,m,p);
 }
 const within=(a,x,z)=>{
  let inside=false;
  for(let i=0,j=a.length-1;i<a.length;j=i++){const [x0,z0]=a[i],[x1,z1]=a[j];if((z0>z)!==(z1>z)&&x<(x1-x0)*(z-z0)/(z1-z0)+x0)inside=!inside;}
  return inside;
 };
 const tilePos=[],rgb=[],tints=[0xaa684e,0xb27052,0xa86650,0x9b624b,0xb77455].map(c=>new T.Color(c));
 for(let k=0,w=.03;w<5.96;w+=.277,k++)for(let i=0,x=-.77+k%2*.106;x<14.51;x+=.229,i++){
  if(![[x,w],[x+.217,w],[x+.217,w+.265],[x,w+.265]].every(([x,w])=>within(outline,x,w)))continue;
  if(wh.some(([a,b,d,e])=>x+.22>a-d/2-.022&&x<a+d/2+.022&&w+.27>b-.022&&w<b+e+.022))continue;
  const a=R(x,w,.012),b=R(x+.215,w,.012),c=R(x+.215,w+.265,.016),d=R(x,w+.265,.016),A=R(x+.108,w,.035),B=R(x+.108,w+.265,.032),T0=tints[(i*17+k*23)%tints.length];
  for(const p of [a,A,B,a,B,d,A,b,c,A,c,B]){tilePos.push(...p.toArray());rgb.push(T0.r,T0.g,T0.b);}
 }
 const tg=new T.BufferGeometry();tg.setAttribute('position',new T.Float32BufferAttribute(tilePos,3));tg.setAttribute('color',new T.Float32BufferAttribute(rgb,3));tg.computeVertexNormals();
 const tm=new T.Mesh(tg,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.89}));tm.name='Eckhaus · einzeln geformte rote Dachziegel';tm.receiveShadow=true;q.add(tm);
 const sky=[];
 for(const [x,w,d,H] of wh){
  const y=w+H*.5;sky.push({p:R(x,y).toArray(),n:Nroof.toArray()});
  slab('Dachfenster · vertieftes Glas',glass,x,y,d-.10,H-.10,-.103,.026);
  for(const c of [-1,1]){
   slab('Dachfenster · seitliches dunkles Anschlussblech',black,x+c*(d*.5+.009),y,.109,H+.131,.070);
   slab('Dachfenster · quer liegendes Anschlussblech',black,x,y+c*(H*.5+.014),d+.12,.114,.069);
  }
 }
 const rline=(B,y,n)=>rod(n,zinc,B.at(-.15,y,.234),B.at(B.L+.18,y,.234),.057);
 rline(F,17.72,'Eckhaus · lange Rinne');rline(G,16.31,'Garage · Rinne');
 for(const [B,u,y] of [[F,F.L-.11,17.72],[G,.19,16.31]]){
  rod('Traufe · Fallrohr am Hauseck',zinc,B.at(u,yp(B,u,.12)+.12,.12),B.at(u,y-.19,.12),.040);rod('Traufe · Bogenstück',zinc,B.at(u,y-.19,.12),B.at(u,y,.239),.040);
 }
 const chimney=R(5.89,5.31),ch={u:1,v:0,at:(x,y,d)=>V(chimney.x+x,y,chimney.z+d)};
 vb(ch,'Dach · gemauerter Kamin',covered,0,chimney.y+.48,0,.53,1.03,.47);
 vb(ch,'Dach · Kaminplatte',zinc,0,chimney.y+.987,0,.616,.070,.55);
 // A short solid stair descends along the wall from the real recessed door.
 const foot=Math.min(...[-.81,.81].flatMap(d=>[.07,1.25].map(z=>yp(F,entryU+d,z))))-.105;
 vb(F,'Eingang · tragendes Podest',covered,entryU,(landing+foot)/2,.61,1.68,landing-foot,1.31);
 vb(F,'Eingang · Podestplatte',edge,entryU,landing+.017,.66,1.77,.059,1.37);
 for(let i=0;i<5;i++){
  const u=entryU-2.27+i*.314,y=base+.117+i*.141,f=Math.min(yp(F,u,.27),yp(F,u,1.27),base)-.073;vb(F,'Eingang · einzelne massive Treppenstufe',covered,u,(y+f)/2,.76,.327,y-f,1.087);
  vb(F,'Eingang · sichtbare Stufenkante',edge,u,y+.008,.77,.332,.048,1.117);
 }
 const railA=F.at(entryU-2.41,base+.920,1.313),railB=F.at(entryU-.88,landing+.88,1.313),railC=F.at(entryU+.88,landing+.88,1.313);
 rod('Eingang · schwarzer Treppenhandlauf',black,railA,railB,.018);rod('Eingang · schwarzer Podesthandlauf',black,railB,railC,.018);
 for(let i=0;i<=22;i++){
  const p=i<11?railA.clone().lerp(railB,i/11):railB.clone().lerp(railC,(i-11)/11),Y=i<11?base+.084+i*.068:landing+.026;
  rod('Eingang · einzelne Geländerstrebe',black,V(p.x,Y,p.z),p,.0085,.0085,7);
 }
 const canopy=17.568;
 vb(F,'Eingang · durchgehende Dachstütze',black,entryU+.73,(landing+canopy)/2,.69,.129,canopy-landing,.131);
 vb(F,'Eingang · Dachunterseite bis an die Fassade',oak,entryU+.11,canopy+.072,.437,2.84,.151,.93);
 vb(F,'Eingang · schmale vordere Dachblende',zinc,entryU+.11,canopy+.11,.895,2.93,.155,.095);
 quad('Eingang · geneigte Abdeckung zwischen Wand und Dachblende',tile,F.at(entryU-1.37,17.823,-.026),F.at(entryU+1.57,17.824,-.026),F.at(entryU+1.57,canopy+.190,.928),F.at(entryU-1.37,canopy+.190,.928));
 // South half: walk attaches to the exact same cross-section vertices as road.
 const sorted=rim.slice().reverse(),edgeAt=(x,off=0)=>{
  const k=sorted.findIndex((a,i)=>i>0&&x<=a[0]);if(k<1)return null;
  const [a,b]=sorted.slice(k-1,k+1);return [x,a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])+off];
 };
 const path=(a,b,o=0)=>[edgeAt(a,o),...sorted.filter(v=>v[0]>a&&v[0]<b).map(([x,z])=>[x,z+o]),edgeAt(b,o)];
 function cover(n,a,m,dy){
  const p=new T.Mesh(terrainCover(a,dy,(x,z)=>[x*.64,z*.64]),m);p.name=n;p.receiveShadow=true;q.add(p);
 }
 const roadProbes=[];
 for(const [A,B,drop] of [[-90.80,-72.10,false],[-72.10,-57.75,true],[-57.75,-49.20,false]]){
  const e=path(A,B),w=path(A,B,1.52).reverse();
  cover('Eckhaus · durchgehender Gehweg an der Straßenkante',[...e,...w],walk,.035);
  for(let i=1;i<e.length;i++){
   const [x0,z0]=e[i-1],[x1,z1]=e[i],dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz),n=Math.ceil(L/.51),B=basis(e[i-1],e[i]);
   roadProbes.push([(x0+x1)/2,(z0+z1)/2]);
   for(let k=0;k<n;k++){const a=(k+.5)*L/n;vb(B,'Gehweg · einzelner Bordstein',edge,a,yp(B,a,.073)+(drop?.046:.066),.073,L/n-.009,drop?.050:.084,.152);}
  }
 }
 const driveway=[...path(-71.96,-58.08,1.52),[-57.5,-358.30],[-58.65,-352.69],[-64.13,-354.86],[-66.00,-352.61],[-68.13,-356.23],[-71.85,-358.77]];
 cover('Eckhaus · durchgehendes Pflaster bis zum Gehweg',driveway,paving,.047);
 const greens=[...path(-87.24,-71.96,1.52),[-71.85,-358.77],[-73.30,-356.84],[-75.63,-357.07],[-79.04,-353.47],[-84.35,-351.43],[-87.91,-353.40]];
 cover('Eckhaus · Rasen hinter der gebogenen Hecke',greens,lawn,.036);
 const edging=[...path(-87.08,-72.04,1.77),[-71.93,-358.64]];
 const soil=path(-87.00,-72.10,1.55).concat(path(-87.00,-72.10,2.42).reverse());
 cover('Eckhaus · schmaler gebogener Pflanzsaum',soil,earth,.041);
 let seed=9601;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const helper=new T.Object3D(),grass=[0x4e6636,0x5c773b,0x718743,0x49642e,0x637b3e].map(c=>new T.Color(c));
 const foliage=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),std(0xffffff),4250);let ix=0;
 function leaf(x,y,z,r,c){
  if(ix>=foliage.count)return;
  helper.position.set(x,y,z);helper.rotation.set(rand()*6,rand()*6,rand()*6);helper.scale.set(r*(.75+rand()*.63),r*.57,r);helper.updateMatrix();foliage.setMatrixAt(ix,helper.matrix);foliage.setColorAt(ix++,c);
 }
 for(let i=1;i<edging.length;i++){
  const a=edging[i-1],b=edging[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
  for(let n=0;n<Math.ceil(L*132);n++){const t=rand(),x=a[0]+(b[0]-a[0])*t+(rand()-.5)*.51,z=a[1]+(b[1]-a[1])*t+(rand()-.5)*.57;leaf(x,h(x,z)+.13+rand()*.55,z,.064+.067*rand(),grass[n%grass.length]);}
 }
 for(const [x,z,r,H] of [[-81.59,-357.34,1.39,3.06],[-69.05,-359.34,1.06,2.61]]){
  const p=at(x,z,-.11),Q=at(x+.12,z+.03,H-.67);
  rod('Vorgarten · Stamm des rund geschnittenen Laubbaums',oak,p,Q,.107,.068);
  for(let k=0;k<575;k++){
   const a=rand()*6.283,t=2*rand()-1,b=Math.cbrt(rand()),s=Math.sqrt(1-t*t)*b;
   leaf(Q.x+r*s*Math.cos(a),Q.y+.66+.99*b*t,Q.z+r*s*Math.sin(a),.089+.111*rand(),grass[k%grass.length]);
  }
 }
 foliage.count=ix;foliage.name='Vorgarten · gebogene Schnitthecke und zwei Laubkronen';foliage.receiveShadow=true;q.add(foliage);
 const pavers=[];
 for(let j=-38;j<42;j++)for(let k=-38;k<41;k++){
  const x=-64.65+(k+(j%2)*.5)*.240,z=-357.1+j*.152;
  if([-1,1].every(d=>[-1,1].every(e=>within(driveway,x+d*.115,z+e*.072))))pavers.push([x,z,k,j]);
 }
 const pm=new T.InstancedMesh(new T.BoxGeometry(.229,.019,.142),std(0xffffff,.90),pavers.length),tones=[0xa8a197,0xb4aa98,0xb1a793,0x9c9885,0xa5a08c,0xa39e91].map(c=>new T.Color(c)),M=new T.Matrix4();
 for(const [i,[x,z,k,j]] of pavers.entries()){
  const X=at(x+.10,z).sub(at(x-.10,z)).normalize(),Z=at(x,z+.063).sub(at(x,z-.063)).normalize(),Y=Z.clone().cross(X).normalize();if(Y.y<0)Y.negate();
  M.makeBasis(X,Y,X.clone().cross(Y).normalize());helper.position.copy(at(x,z,.057));helper.quaternion.setFromRotationMatrix(M);helper.scale.set(1,1,1);helper.updateMatrix();
  pm.setMatrixAt(i,helper.matrix);pm.setColorAt(i,tones[(i*13+2*k+9*j+1211)%tones.length]);
 }
 pm.name='Eckhaus · einzeln gesetztes Pflaster';pm.receiveShadow=true;q.add(pm);
 const lamp=edgeAt(-86.02,1.42),p=at(...lamp),top=p.clone().add(V(0,4.52,0));
 rod('Straßenleuchte · konischer Mast',zinc,p,top,.056,.035,12);
 rod('Straßenleuchte · lichtdurchlässiges Gehäuse',glass,top,top.clone().add(V(0,.282,0)),.148,.183,20);
 rod('Straßenleuchte · runder heller Schirm',trim,top.clone().add(V(0,.275,0)),top.clone().add(V(0,.350,0)),.369,.342,28);
 q.userData.h96={openings,sky,roadProbes,pavers:pavers.length,tiles:tilePos.length/36,landing,base,canopyP:F.at(entryU+.73,canopy,.69).toArray()};
}

function berblingerGarden95({T,scene,rim,h,terrainCover,streetMaterial}){
 if(rim?.length!==6||Math.abs(rim[0][0]+65.59)>.08)return;
 const q=new T.Group();q.name='Berblingerkurve · Vorgarten, Pflaster und Straßenkante';scene.add(q);
 const V=(x,y,z)=>new T.Vector3(x,y,z),std=(c,roughness=.85,metalness=0)=>new T.MeshStandardMaterial({color:c,roughness,metalness,side:T.DoubleSide});
 const paving=streetMaterial('concrete_pavers',1.22,.47,0xb7af9c),gravel=streetMaterial('gravel_58',1.37,.59,0xb8b3a5),
  paleGravel=streetMaterial('gravel_58',1.31,.60,0xcac1ab),kerb=std(0xa6a59d),wash=std(0xc8c9bc),seam=std(0x989487),green=std(0x354c41,.71,.18),silver=std(0x737f72,.68,.26),
  liners=[std(0x747c72),std(0xd0cec1),std(0xddded2),std(0x909a8d)],paper=std(0xdeceb3),trunk=std(0x73604b),bark=std(0x766048),wood=std(0xab8b62),wood2=std(0xb59b75);
 const sorted=rim.slice().reverse();
 const E=(x,off=0)=>{
  const i=sorted.findIndex((a,k)=>k>0&&x<=a[0]);if(i<1)return null;
  const [a,b]=sorted.slice(i-1,i+1),t=(x-a[0])/(b[0]-a[0]);return [x,a[1]+(b[1]-a[1])*t-off];
 };
 const path=(a,b,off=0)=>[E(a,off),...sorted.filter(p=>p[0]>a&&p[0]<b).map(([x,z])=>[x,z-off]),E(b,off)];
 const cover=(name,outline,m,y)=>{
  const o=new T.Mesh(terrainCover(outline,y,(x,z)=>[x*.67,z*.67]),m);o.name=name;o.receiveShadow=true;q.add(o);return o;
 };
 const steps=[
  {name:'Leichter Kies · Hofseite zur Straße',edge:path(-90.22,-86.05),poly:[[-86.05,-369.54],[-88.61,-371.03],[-91.41,-369.65],[-94.40,-368.71],[-93.7,-363.97],[-91.7,-361.64]],m:paleGravel},
  {name:'Pflasterkeil · durchgehendes Bett bis an die Fahrbahn',edge:path(-86.05,-80.30),poly:[[-80.69,-370.84],[-81.47,-373.85],[-84.88,-375.10],[-86.05,-369.54]],m:paving},
  {name:'Kieseinfahrt · durchgehender Anschluss bis an die Fahrbahn',edge:path(-80.30,-70.88),poly:[[-71.36,-367.37],[-69.34,-374.06],[-67.78,-381.32],[-63.91,-390.10],[-62.80,-395.19],[-69.10,-397.50],[-72.80,-391.03],[-78.00,-387.04],[-82.45,-382.88],[-83.36,-377.40],[-81.47,-373.85],[-80.69,-370.84]],m:gravel}
 ];
 // Omit the old mouth vertex inside the asphalt. Start the new driveway at
 // the vertex list of the modeled road, not at an orthophoto pixel estimate.
 steps[2].poly.splice(0,1);
 for(const a of steps){a.out=[...a.edge,...a.poly];cover(a.name,a.out,a.m,.035);}
 function box(name,m,P,H,w,D,yaw=0){
  const o=new T.Mesh(new T.BoxGeometry(w,H,D),m);o.position.copy(P);o.rotation.y=yaw;o.name=name;o.receiveShadow=true;q.add(o);return o;
 }
 function rod(n,m,a,b,r=.04,R=r,k=8){
  const d=b.clone().sub(a);if(d.length()<.015)return;
  const o=new T.Mesh(new T.CylinderGeometry(R,r,d.length(),k),m);o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.name=n;o.receiveShadow=true;q.add(o);return o;
 }
 function bendPoint(x,z,off=0){return V(x,h(x,z)+off,z);}
 const edgeTests=[];
 for(const a of steps)for(let i=1;i<a.edge.length;i++){
  const [x0,z0]=a.edge[i-1],[x1,z1]=a.edge[i],dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz),n=Math.ceil(L/.49),yaw=-Math.atan2(dz,dx);
  edgeTests.push({name:a.name,x:(x0+x1)/2,z:(z0+z1)/2});
  for(let k=0;k<n;k++){
   const t=(k+.5)/n,x=x0+dx*t+dz/L*.075,z=z0+dz*t-dx/L*.075;
   const low=a===steps[2],lift=low?.043:.060;
   box('Kurvenkante · abgesenkter einzelner Bordstein',kerb,bendPoint(x,z,lift),low?.051:.082,L/n-.010,.152,yaw);
  }
 }
 const border=[[-80.30,-369.34],[-80.69,-370.84],[-81.47,-373.85]];
 for(let i=1;i<border.length;i++){
  const [x0,z0]=border[i-1],[x1,z1]=border[i],dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz),n=Math.ceil(L/.40);
  for(let k=0;k<n;k++){const t=(k+.50)/n;box('Pflasterkeil · schmaler Randeinfassungsstein',seam,bendPoint(x0+t*dx,z0+t*dz,.065),.090,L/n-.008,.092,-Math.atan2(dz,dx));}
 }
 const contains=(outline,x,z)=>{
  let inside=false;
  for(let i=0,k=outline.length-1;i<outline.length;k=i++){
   const [ax,az]=outline[i],[bx,bz]=outline[k];
   if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)inside=!inside;
  }
  return inside;
 };
 const blocks=[],pl=steps[1].out,a=.506,b=Math.sqrt(1-a*a),X=[b,a],Z=[-a,b],project=(u,v)=>[-83.2+X[0]*u+Z[0]*v,-370.88+X[1]*u+Z[1]*v];
 const pW=.193,pD=.134;
 for(let r=-53;r<54;r++)for(let k=-34;k<36;k++){
  const u=(k+.29+.5*(Math.abs(r)%2))*pW,v=r*pD;
  const full=[-1,1].every(d=>[-1,1].every(e=>contains(pl,...project(u+d*pW*.5,v+e*pD*.5))));
  if(full && !contains([[-84.99,-371.92],[-82.75,-370.83],[-81.90,-372.64],[-84.14,-373.71]],...project(u,v))){
   blocks.push([u,v,k,r]);
  }
 }
 const inst=new T.InstancedMesh(new T.BoxGeometry(pW-.011,.026,pD-.009),std(0xffffff,.90),blocks.length),o=new T.Object3D(),M=new T.Matrix4();
 const colors=[0xa79e8a,0xa09883,0xafa596,0xa5a08f,0xb4a999,0x9b947f,0xada58e].map(c=>new T.Color(c));
 for(const [j,[u,v,k,r]] of blocks.entries()){
  const lift=(a,b)=>{const [x,z]=project(a,b);return bendPoint(x,z);},x=lift(u+.085,v).sub(lift(u-.085,v)).normalize(),z=lift(u,v+.057).sub(lift(u,v-.057)).normalize();
  const y=z.clone().cross(x).normalize();if(y.y<0)y.negate();M.makeBasis(x,y,x.clone().cross(y).normalize());o.quaternion.setFromRotationMatrix(M);
  o.position.copy(lift(u,v)).add(V(0,.045,0));o.updateMatrix();inst.setMatrixAt(j,o.matrix);inst.setColorAt(j,colors[(k*13+r*31+16373)%colors.length]);
 }
 inst.name='Vorplatz · einzelne rechteckige Steine im Halbverband';inst.receiveShadow=true;q.add(inst);
 const Xk=-85.13,Zk=-371.39,yk=h(Xk,Zk);
 box('Neben dem Schrank · schmaler Betonsockel',wash,V(Xk,yk+.55,Zk),1.10,.423,.433,.405);
 box('Neben dem Schrank · Abdeckung des Nebenkastens',paper,V(Xk,yk+1.106,Zk),.091,.461,.465,.405);
 // Dark green posts and horizontal privacy strips divided by real wire,
 // not a flat facade or fence image. Follow the grade point by point.
 const fence=[[-89.40,-377.63],[-87.22,-377.07],[-85.01,-376.43],[-82.84,-375.60],[-80.75,-374.70]];
 const wire=[];
 for(let j=0;j<fence.length;j++){
  const [x,z]=fence[j],y=h(x,z);
  box('Sichtschutz · grüner Pfosten',green,V(x,y+.594,z),1.215,.063,.071,-.31);
  box('Sichtschutz · eigene Pfostenkappe',silver,V(x,y+1.213,z),.045,.074,.080,-.31);
  if(!j)continue;
  const [a,b]=fence[j-1],dx=x-a,dz=z-b,L=Math.hypot(dx,dz),u=dx/L,v=dz/L;
  const point=(s,H,offset=0)=>bendPoint(a+s*u-offset*v,b+s*v+offset*u,H);
  for(let t=0;t<4;t++){
   const A=.085+t*.243,B=A+.217,n=Math.ceil(L/.29);
   for(let i=0;i<n;i++){
    const s=(i+.45)*L/n;
    box('Sichtschutz · getrenntes Flechtband',liners[t],point(s,(A+B)/2,.009),B-A,L/n+.004,.039,-Math.atan2(v,u));
   }
  }
  for(let i=1;i<L/.135;i++)wire.push([point(i*.135,.065,.035),point(i*.135,1.116,.035)]);
  for(const H of [.07,.301,.547,.791,1.034,1.111])for(let i=0;i<8;i++)wire.push([point(L*i/8,H,.038),point(L*(i+1)/8,H,.038)]);
 }
 const fenceWire=new T.InstancedMesh(new T.CylinderGeometry(.008,.008,1,5),green,wire.length);
 for(const [i,[a,b]] of wire.entries()){
  const D=b.clone().sub(a);o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),D.clone().normalize());o.scale.set(1,D.length(),1);o.updateMatrix();fenceWire.setMatrixAt(i,o.matrix);
 }
 fenceWire.name='Sichtschutz · verschweißte grüne Drahtlinien';fenceWire.receiveShadow=true;q.add(fenceWire);
 const mulch=streetMaterial('grass_path_2',1.15,.42,0x8e7155);
 cover('Pflanzbeet · schmale Form vor der Hausfront',[[-81.25,-379.24],[-83.45,-378.53],[-87.70,-380.50],[-89.72,-383.13],[-88.23,-386.24],[-81.18,-382.74]],mulch,.039);
 let seed=950120;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const bush=[[-81.92,-380.28,1.02,1.95,.80,0],[-84.11,-381.91,1.09,1.27,.83,1],[-85.32,-382.88,1.00,1.39,.94,1],[-87.19,-382.60,1.11,2.01,.92,0],[-89.42,-383.60,1.16,2.65,.91,0],[-88.60,-380.67,.76,1.29,.68,0],[-86.43,-379.45,.76,.96,.72,0]];
 const greens=[0x4a602f,0x637b43,0x74884a,0x576a3d,0x405432,0x78844b].map(c=>new T.Color(c)),blooms=[0xba8cad,0xc799b5,0xd7b0c9,0xa87a9f,0xcba7af].map(c=>new T.Color(c));
 const foliage=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),std(0xffffff,.91),7800);
 let count=0;
 function blip(x,y,z,s,c){
  if(count>=foliage.count)return;
  o.position.set(x,y,z);o.rotation.set(rand()*3,rand()*6,rand()*3);
  o.scale.set(s*(1.08+rand()*.45),s*(.47+rand()*.40),s*(.83+rand()*.31));o.updateMatrix();foliage.setMatrixAt(count,o.matrix);foliage.setColorAt(count++,c);
 }
 for(const [x,z,R,H,D,flowers] of bush){
  const y=h(x,z);
  for(let i=0;i<480;i++){
   const u=rand()*6.283,t=2*rand()-1,r=Math.cbrt(rand()),f=Math.sqrt(1-t*t)*r;
   blip(x+Math.cos(u)*R*f,y+H*(.51+t*r*.49),z+Math.sin(u)*D*f,.056+.088*rand(),greens[(i*5+Math.floor(rand()*11))%greens.length]);
  }
  if(flowers)for(let i=0;i<31;i++){
   const u=i*2.399963,f=.34+.72*rand(),X=x+Math.cos(u)*R*f,Z=z+Math.sin(u)*D*f,Y=y+H*(.63+.32*Math.sqrt(1-f*f*.83));
   for(let k=0;k<11;k++){
    const a=k*2.399963,r=.071*Math.sqrt(k/11);
    blip(X+Math.cos(a)*r,Y+.017+(.059-r*.45)*rand(),Z+Math.sin(a)*r,.030+.022*rand(),blooms[(i+k)%blooms.length]);
   }
  }
 }
 const tree=[-90.97,-385.13],treeBase=bendPoint(...tree,-.05);
 rod('Garten · Stamm des größeren Laubgehölzes',trunk,treeBase,treeBase.clone().add(V(.13,2.64,.12)),.062,.026,10);
 for(let i=0;i<7;i++){
  const a=i*2.399963,t=treeBase.clone().add(V(Math.cos(a)*(.57+i*.045),2.82+i*.11,Math.sin(a)*(.58+i*.04)));
  rod('Garten · verzweigter Leitast',trunk,treeBase.clone().add(V(.07,1.61+i*.080,.05)),t,.024,.006,7);
  for(let k=0;k<172;k++){
   const a=rand()*6.283,r=Math.cbrt(rand())*.59,f=2*rand()-1;
   blip(t.x+Math.cos(a)*r,t.y+.11+f*r,t.z+Math.sin(a)*r*(.73+.25*rand()),.055+.083*rand(),greens[(i+k)%greens.length]);
  }
 }
 // The compact vertical conifers at the boundary between the two yards
 // are separate from the lower clipped hedge and from the broadleaf bed.
 for(const [x,z,r,H] of [[-86.35,-372.89,.57,2.13],[-86.59,-374.06,.57,1.98],[-87.22,-375.06,.60,1.92],[-87.96,-375.56,.53,1.77]]){
  const y=h(x,z);
  for(let k=0;k<510;k++){
   const f=rand(),t=k*2.399963,rad=r*Math.sqrt(rand())*(.71+.28*Math.sin(f*3.1416)-.48*f*f*f);
   blip(x+rad*Math.cos(t),y+.08+f*H,z+rad*Math.sin(t),.047+.066*rand(),greens[(k+Math.floor(rand()*21))%greens.length]);
  }
 }
 foliage.count=count;foliage.name='Vorgarten · Laubgehölze und rosafarbene Blütendolden';foliage.receiveShadow=true;q.add(foliage);
 // Pile only in the documented 2023 outdoor arrangement: rounded bark
 // and paler end-grain caps with irregular lengths, no replicated photo.
 const K=[-88.52,-372.33];
 let logCount=0;
 for(let row=0;row<5;row++)for(let col=0;col<6-row;col++){
  const x=K[0]+(col-(5-row)*.5)*.298+.067*(row%2),z=K[1]+(rand()-.5)*.24;
  const y=h(x,z)+.130+row*.226,r=.100+.035*rand(),depth=.81+.60*rand(),j=(rand()-.5)*.14;
  const a=V(x+j,y-.018,z+.48),b=V(x-.31-j,y+.029,z+.48-depth);
  rod('Holzpolter · einzelner Stamm mit Rinde',bark,a,b,r,r*.86,9);
  const u=a.clone().sub(b).normalize();rod('Holzpolter · helle Schnittfläche',logCount%3===0?wood2:wood,a,a.clone().addScaledVector(u,.009),r*.92,r*.92,9);
  logCount++;
 }
 // Low scattered aggregate at the curb and within the drive. The small
 // fragments are actual geometry atop the continuous grade-aligned bed.
 const grit=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),std(0xffffff,.96),4300),gritColours=[0x96948b,0x897f71,0xab9e87,0x727674,0x9d9a8f].map(v=>new T.Color(v));
 let n=0;
 for(let k=0;k<11500&&n<grit.count;k++){
  const x=-94.1+26.4*rand(),z=-382.8+20*rand();
  const which=contains(steps[0].out,x,z)?0:contains(steps[2].out,x,z)?2:-1;
  if(which<0)continue;
  const r=.013+.030*rand();o.position.copy(bendPoint(x,z,.040+r*.29));o.rotation.set(rand()*6,rand()*6,rand()*6);o.scale.set(r*(.8+rand()*.5),r*.57,r);o.updateMatrix();grit.setMatrixAt(n,o.matrix);grit.setColorAt(n++,gritColours[Math.floor(rand()*gritColours.length)]);
 }
 grit.count=n;grit.name='Kurvenhöfe · kleiner räumlicher Kies im Vordergrund';grit.receiveShadow=true;q.add(grit);
 q.userData.h95={edgeTests,pavers:blocks.length,wire:wire.length,logs:logCount,plants:count,roadLift:.035};
}

function berblingerSolar94({T,scene,city,h,terrainCover,streetMaterial,upgrade95}){
 const all=Object.fromEntries(city.filter(v=>/c21v[klt]$/.test(v[0])).map(v=>[v[0].slice(-1),v[3]]));
 if(all.k?.length!==10||all.l?.length!==5||all.t?.length!==5)return;
 const q=new T.Group();q.name='Berblingerstraße · Solarhaus an der Kurve';scene.add(q);
 const V=(x,y,z)=>new T.Vector3(x,y,z),std=(c,roughness=.82,metalness=0)=>new T.MeshStandardMaterial({color:c,roughness,metalness,side:T.DoubleSide});
 const wall=streetMaterial('plastered_wall',2.45,.36,0xe8e5d8),roof=streetMaterial('roof_tiles_14',1.31,.60,0x817570),tileBase=std(0x7d6b61,.90),plaster=std(0xe4ddca),
  zinc=std(0x7f8581,.52,.52),dark=std(0x3f3732),frame=std(0x5e493a),glass=std(0x557180,.23,.33),sand=std(0xa99075),flat=std(0x9b9790),
  gravel=streetMaterial('gravel_58',1.16,.65,0xa9a8a2),paver=streetMaterial('concrete_pavers',1.13,.53,0xb6b0a1),concrete=std(0xbab5a8),
  solar=std(0x293f53,.24,.31),cell=std(0x314759,.31,.23),cellLine=std(0x828d97,.56,.47),oak=std(0x806349,.82);
 const refs=[];
 const poly=a=>a.map(v=>new T.Vector2(...v));
 const unpack=r=>Array.from({length:r.length/3},(_,i)=>V(...r.slice(i*3,i*3+3)));
 function mesh(n,m,ps,uv=ps.flatMap(v=>[v.x*.66,v.z*.66])){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ps.flatMap(v=>v.toArray()),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,m);o.name=n;o.receiveShadow=true;q.add(o);return o;
 }
 function quad(n,m,a,b,c,d){return mesh(n,m,[a,b,c,a,c,d]);}
 function flatFace(n,m,outline,holes,at){
  const tr=T.ShapeUtils.triangulateShape(poly(outline),holes.map(poly)).flat(),P=[outline,...holes].flat(),p=tr.map(i=>P[i]);
  return mesh(n,m,p.map(v=>at(...v)),p.flatMap(([u,v])=>[u*.64,v*.64]));
 }
 function oldShell(key,omit,wallM,roofM){
  for(const [i,[k,rs]] of all[key].entries()){
   if(omit.includes(i))continue;
   const R=rs.map(unpack),a=R[0],N=a[1].clone().sub(a[0]).cross(a[2].clone().sub(a[0]));
   if(N.lengthSq()<1e-8)continue;
   const U=a[1].clone().sub(a[0]).normalize(),X=N.clone().normalize().cross(U);
   const coords=R.map(r=>r.map(p=>[p.dot(U),p.dot(X)])),off=a[0].dot(N.normalize()),at=(u,v)=>U.clone().multiplyScalar(u).addScaledVector(X,v).addScaledVector(N,off);
   flatFace('LoD2 · '+key+' Fläche '+i,k===2?roofM:wallM,coords[0],coords.slice(1),at);
  }
 }
 function basis(a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),u=dx/L,v=dz/L;
  return {L,u,v,n:[v,-u],at:(s,y,dep=0)=>V(a[0]+s*u+v*dep,y,a[1]+s*v-u*dep)};
 }
 function vb(F,n,m,u,y,d,w,H,D){
  const o=new T.Mesh(new T.BoxGeometry(w,H,D),m);o.position.copy(F.at(u,y,d));o.rotation.y=-Math.atan2(F.v,F.u);o.name=n;o.receiveShadow=true;q.add(o);return o;
 }
 function rod(n,m,a,b,r=.04,R=r){
  const d=b.clone().sub(a);if(d.length()<.015)return;
  const o=new T.Mesh(new T.CylinderGeometry(R,r,d.length(),8),m);o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.name=n;o.receiveShadow=true;q.add(o);
 }
 const rect=(u,b,w,H)=>[[u-w*.5,b],[u+w*.5,b],[u+w*.5,b+H],[u-w*.5,b+H]];
 function facade(name,F,b,t,slots,M=wall){
  flatFace(name,M,[[0,b],[F.L,b],[F.L,t],[0,t]],slots.map(v=>rect(...v)),F.at);
  for(const [u,y,w,H,k] of slots){
   const dep=-.18,C=rect(u,y,w,H);
   refs.push({name,k,p:F.at(u,y+H*.47).toArray(),n:F.n});
   for(let j=0;j<4;j++){const a=C[j],b=C[(j+1)%4];quad('Aussparung · räumliche Laibung',M,F.at(...a),F.at(...b),F.at(...b,dep),F.at(...a,dep));}
   vb(F,'Öffnung · Schattenfuge',dark,u,y+H*.5,-.211,w-.014,H-.016,.033);
   const isGate=k==='Tor';
   vb(F,isGate?'Doppelgarage · zurückgesetztes braunes Torblatt':'Haus · getrennte Glasscheibe',isGate?oak:glass,u,y+H*.5,-.112,w-.112,H-.085,.039);
   for(const d of [-1,1])vb(F,'Öffnung · seitlicher Rahmen',isGate?sand:frame,u+d*w*.468,y+H*.5,-.080,.064,H+.013,.067);
   for(const d of [.03,.97])vb(F,'Öffnung · waagerechter Rahmen',isGate?sand:frame,u,y+H*d,-.08,w,.062,.067);
   if(isGate){for(let j=1;j<5;j++)vb(F,'Garagentor · waagerechte Sektion',dark,u,y+H*j/5,-.085,w-.13,.010,.008);vb(F,'Tor · Griff',zinc,u,y+.45,-.073,.107,.041,.046);}
   else{vb(F,'Doppelfenster · mittleres Profil',frame,u,y+H*.5,-.079,.053,H-.075,.073);vb(F,'Fenster · Steinsohlbank',concrete,u,y-.033,.012,w+.132,.069,.235);}
  }
 }
 const F=basis([-74.27,-386.07],[-90.82,-391.57]);
 const ground=(F,u,d=0)=>{const p=F.at(u,0,d);return h(p.x,p.z);};
 const sills=[[2.48,ground(F,2.48)+1.62,2.35,1.21,'Glas'],[2.62,ground(F,2.62)+.20,1.06,.54,'Keller'],[7.93,ground(F,7.93)+1.37,1.83,1.08,'Glas']];
 facade('Solarhaus · verputzte Straßenfront mit Aussparungen',F,11.95,16.60,sills);
 oldShell('k',[0,8],wall,roof);
 // Coordinate frame of the matching official south roof with real skylight apertures.
 const e=V(-90.82,16.60,-391.57),u=V(-74.27,16.60,-386.07).sub(e),v=V(-88.95,20.11,-397.29).sub(e);
 const L=u.length(),W=v.length();u.normalize();v.normalize();
 const N=v.clone().cross(u).normalize();if(N.y<0)N.negate();
 const R=(x,w,k=0)=>e.clone().addScaledVector(u,x).addScaledVector(v,w).addScaledVector(N,k);
 const windows=[[7.34,3.83,1.03,1.21],[10.78,4.41,1.02,1.21]];
 const outer=[[-.20,-.28],[L+.24,-.28],[L+.22,W],[-.20,W]];
 flatFace('Solardach · durchgehende Ziegelfläche mit zwei Dachöffnungen',tileBase,outer,windows.map(w=>rect(...w)),R);
 function slab(n,m,u,v,w,l,_du,_dv,dc,th=.032){
  const a=R(u-w/2,v-l/2,dc),b=R(u+w/2,v-l/2,dc),c=R(u+w/2,v+l/2,dc),d=R(u-w/2,v+l/2,dc);
  const pts=[a,b,c,a,c,d];
  for(const [p,r] of [[a,b],[b,c],[c,d],[d,a]]){const P=p.clone().addScaledVector(N,-th),Q=r.clone().addScaledVector(N,-th);pts.push(p,r,Q,p,Q,P);}
  return mesh(n,m,pts);
 }
 const tiles=[],cols=[],palette=[0x75635a,0x78675d,0x806b60,0x79675c,0x706159].map(c=>new T.Color(c));
 for(let j=0,w=-.247;w+.293<W;w+=.305,j++)for(let i=0,x=-.172+(j%2)*.108;x+.216<L+.218;x+=.227,i++){
  if(windows.some(([u,v,d,h])=>x+.22>u-d/2-.022&&x<u+d/2+.022&&w+.295>v-.022&&w<v+h+.022))continue;
  const a=R(x,w,.012),b=R(x+.215,w,.012),c=R(x+.215,w+.293,.016),d=R(x,w+.293,.016),A=R(x+.108,w,.032),B=R(x+.108,w+.293,.030);
  const c0=palette[(i*17+j*31)%palette.length];
  for(const p of [a,A,B,a,B,d,A,b,c,A,c,B]){tiles.push(...p.toArray());cols.push(c0.r,c0.g,c0.b);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(tiles,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.computeVertexNormals();
 const tile=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.89}));tile.name='Solardach · versetzte Reihen dunkelbrauner Einzelziegel';tile.receiveShadow=true;q.add(tile);
 for(const [x,w,d,H] of windows){
  const y=w+H*.5;
  slab('Dachfenster · vertieftes Glas',glass,x,y,d-.129,H-.116,0,0,-.106,.037);
  for(const s of [-1,1]){
   slab('Dachfenster · dunkler seitlicher Eindeckrahmen',zinc,x+s*(d*.5+.002),y,.087,H+.135,0,0,.063);
   slab('Dachfenster · oberes und unteres Anschlussblech',zinc,x,y+s*(H*.5+.014),d+.09,.121,0,0,.063);
  }
 }
 // The panorama resolves a single row; the exact panel divisions and rail sizes are approximated.
 const panelUV=[];
 for(const a of [3.51,4.69])slab('PV · durchlaufende Unterkonstruktionsschiene',zinc,4.11,a,5.48,.055,0,0,.110,.053);
 for(let i=0;i<5;i++){
  const x=1.96+i*1.075,w=4.10;panelUV.push([x,w]);
  slab('PV · einzelnes Solarmodul mit Aluminiumkante',zinc,x,w,1.049,1.745,0,0,.185,.054);
  slab('PV · dunkle aktive Glasfläche',solar,x,w,1.003,1.699,0,0,.192,.019);
  for(let j=1;j<=5;j++)slab('PV · feine Trennlinie im Glas',cellLine,x-.492+j*.164,w,.008,1.673,0,0,.193,.004);
  for(let j=1;j<=9;j++)slab('PV · quer liegende Zelltrennung',cell,x,w-.834+j*.167,.990,.009,0,0,.194,.003);
 }
 rod('Solarhaus · Regenrinne entlang der Traufe',zinc,R(-.22,-.28,-.091),R(L+.24,-.28,-.091),.066);
 rod('Solarhaus · Firstziegel',tileBase,R(-.09,W,.045),R(L+.07,W,.045),.092);
 for(const x of [.18,L-.20]){
  const A=R(x,-.248,-.10),B=R(x,-.106,-.284);rod('Solarhaus · gekrümmter Rinnenanschluss',zinc,A,B,.041);
  rod('Solarhaus · Fallrohr am Hauseck',zinc,B,V(B.x,h(B.x,B.z)+.17,B.z),.041);
 }
 const chim=R(5.35,W-.26,.05);
 const Ch={u:1,v:0,at:(a,y,d)=>V(chim.x+a,y,chim.z+d)};
 vb(Ch,'Solarhaus · grauer Kamin',dark,0,chim.y+.37,0,.46,.91,.41);vb(Ch,'Solarhaus · Kaminabdeckung',zinc,0,chim.y+.828,0,.59,.071,.53);
 const G=basis([-63.43,-395.15],[-69.04,-397.42]);
 const gates=[1.49,4.55].map(u=>[u,ground(G,u,.21)+.075,2.41,2.24,'Tor']);
 facade('Doppelgarage · zwei ausgesparte Tore',G,11.02,14.51,gates,wall);
 oldShell('l',[0],wall,flat);
 for(let i=0;i<5;i++)vb(G,'Doppelgarage · heller Dachrand',concrete,G.L*(i+.50)/5,14.49,.065,G.L/5+.018,.196,.262);
 // Small public utility enclosure, visually distinct from the paved approach.
 const K=basis([-82.75,-370.83],[-84.99,-371.92]);
 oldShell('t',[4],plaster,flat);
 vb(K,'Versorgungskasten · flacher Betondeckel',concrete,K.L*.50,14.70,-.90,K.L+.155,.129,2.06);
 vb(K,'Versorgungskasten · Metalltür',zinc,K.L*.52,13.66,.018,1.45,.986,.051);
 for(let i=0;i<7;i++)vb(K,'Versorgungskasten · Lüftungsschlitz',dark,K.L*.50,14.48-i*.048,.023,1.91,.013,.012);
 const drv=[[-81.40,-367.15],[-73.80,-365.46],[-71.36,-367.37],[-69.34,-374.06],[-67.78,-381.32],[-63.91,-390.10],[-62.80,-395.19],[-69.10,-397.50],[-72.80,-391.03],[-78.00,-387.04],[-82.45,-382.88],[-83.36,-377.40]];
 const st=[[-86.25,-370.14],[-84.60,-374.36],[-80.94,-373.13],[-79.01,-369.23],[-79.49,-367.07],[-82.37,-366.38]];
 function groundMesh(n,points,mat,lift){const o=new T.Mesh(terrainCover(points,lift,(x,z)=>[x*.63,z*.63]),mat);o.name=n;o.receiveShadow=true;q.add(o);}
 if(!upgrade95){groundMesh('Solarhaus · zusammenhängende Kieszufahrt',drv,gravel,.026);groundMesh('Versorgungskasten · eigener Pflastervorplatz',st,paver,.027);}
 const curb=[[-73.80,-365.46],[-71.36,-367.37],[-69.34,-374.06],[-67.78,-381.32],[-65.08,-387.59]];
 const leaves=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),std(0xffffff,.93),4900),o=new T.Object3D();
 const hedge=[[-83.10,-373.17],[-81.39,-372.62],[-79.07,-371.64],[-76.75,-370.84]];
 let seed=94,j=0;
 const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const greens=[0x506537,0x576a32,0x677a3d,0x4e6637,0x3e562d].map(c=>new T.Color(c));
 for(const [line,H,w] of [[hedge,.96,.48],[curb,1.06,.40]]){
  for(let i=1;i<line.length;i++){
   const a=line[i-1],b=line[i],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);
   const n=Math.ceil(L*160);
   for(let k=0;k<n&&j<leaves.count;k++){
    const u=rnd(),off=(rnd()-.5)*w*2,x=a[0]+dx*u-dz/L*off,z=a[1]+dz*u+dx/L*off;
    const y=h(x,z)+.12+H*rnd(),s=.054+.070*rnd();
    o.position.set(x,y,z);o.rotation.set(rnd()*3,rnd()*6,rnd()*3);o.scale.set(s,s*(.62+rnd()*.50),s*(.78+rnd()*.40));o.updateMatrix();leaves.setMatrixAt(j,o.matrix);leaves.setColorAt(j++,greens[Math.floor(rnd()*greens.length)]);
   }
  }
 }
 leaves.count=j;leaves.name='Zufahrt · geschnittene Hecken aus einzelnen Blattflächen';leaves.receiveShadow=true;q.add(leaves);
 let curbCount=0;
 for(let j=1;j<curb.length;j++){
  const a=curb[j-1],b=curb[j],F=basis(a,b),n=Math.ceil(F.L/.54);
  for(let i=0;i<n;i++){
   const p=(i+.5)*F.L/n,Y=ground(F,p,-.06);
   vb(F,'Zufahrt · einzelner niedriger Bordstein',concrete,p,Y+.092,-.06,F.L/n-.013,.147,.180);curbCount++;
  }
 }
 const east=basis([-74.27,-386.07],[-71.02,-395.94]);
 east.n.forEach((v,i)=>east.n[i]=-v);
 const ng=east.at(2.15,0,-.16);const entranceY=h(ng.x,ng.z);
 vb(east,'Seiteneingang · kleiner weißer Wetterschutz',plaster,2.76,entranceY+2.67,-.62,2.58,.146,1.26);
 vb(east,'Seiteneingang · gedunkeltes Türfeld',frame,2.76,entranceY+1.23,-.032,1.08,2.24,.088);
 for(let i=0;i<3;i++)vb(east,'Seiteneingang · niedrige Trittstufe',concrete,2.71,entranceY+.062+i*.106,-.97+i*.263,1.57,.14,.322);
 q.userData.h94={refs,windows:windows.map(([x,w,_,H])=>({p:R(x,w+H*.5).toArray(),n:N.toArray()})),panels:panelUV.map(([x,w])=>({p:R(x,w).toArray(),n:N.toArray()})),curbCount,grade:[[-77.6,-370.52],[-75.92,-382.99],[-67.24,-394.62]],tileCount:tiles.length/36};
}

function berblingerResidence93({T,scene,city,h,terrainCover,streetMaterial,upgrade95}){
 const row=city.find(b=>b[0]==='DEBW_001000c21vo');
 if(row?.[3]?.length!==62)return;
 const q=new T.Group();q.name='Berblingerstraße · Wohnhaus mit rotem Walmdach';scene.add(q);
 const V=(x,y,z)=>new T.Vector3(x,y,z),std=(c,roughness=.82,metalness=0)=>new T.MeshStandardMaterial({color:c,roughness,metalness,side:T.DoubleSide});
 const wall=streetMaterial('plastered_wall',2.45,.42,0xf5ebd7),roof=streetMaterial('roof_tiles_14',1.45,.54,0xad6c50),roof2=streetMaterial('roof_tiles_14',1.45,.53,0xa9654a);
 const tileEdge=std(0xa36751,.91),edge=std(0x644d42),gutter=std(0x525b50,.57,.45),silver=std(0xb3b6b0,.5,.5),oak=std(0x78503a),dark=std(0x38332b),blind=std(0xdcd2ba),stone=std(0x938777),glass=std(0x68828c,.24,.25),curtain=std(0xe4ddca),
  aggregate=streetMaterial('gravel_58',1.55,.59,0xd1c4aa),sock=streetMaterial('rock_wall_02',.89,.34,0x928775);
 const refs=[],roofMeshes=[],grade=[],tileFaces=[];
 function mesh(n,m,p,uv=p.flatMap(v=>[v.x*.63,v.z*.63])){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p.flatMap(v=>v.toArray()),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,m);o.name=n;o.receiveShadow=true;q.add(o);return o;
 }
 const quad=(n,m,a,b,c,d,uv)=>mesh(n,m,[a,b,c,a,c,d],uv);
 function line(n,m,a,b,r,R=r){
  const d=b.clone().sub(a);if(d.length()<.015)return;
  const o=new T.Mesh(new T.CylinderGeometry(R,r,d.length(),8),m);o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.name=n;o.receiveShadow=true;q.add(o);
 }
 function basis(a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),u=dx/L,v=dz/L;
  return {L,u,v,n:[-v,u],at:(s,y,dep=0)=>V(a[0]+s*u-v*dep,y,a[1]+s*v+u*dep)};
 }
 function box(F,n,m,u,y,d,w,H,D){
  const o=new T.Mesh(new T.BoxGeometry(w,H,D),m);o.position.copy(F.at(u,y,d));o.rotation.y=-Math.atan2(F.v,F.u);o.name=n;o.receiveShadow=true;q.add(o);return o;
 }
 const rect=(u,y,w,H)=>[[u-w*.5,y],[u+w*.5,y],[u+w*.5,y+H],[u-w*.5,y+H]];
 function facade(name,F,corners,slots){
  const holes=slots.map(v=>rect(...v)),xy=a=>a.map(v=>new T.Vector2(...v)),all=[corners,...holes].flat();
  const pts=T.ShapeUtils.triangulateShape(xy(corners),holes.map(xy)).flat().map(i=>all[i]);
  mesh(name,wall,pts.map(v=>F.at(...v)),pts.flatMap(([u,y])=>[u*.64,y*.75]));
  for(const [u,y,w,H,k] of slots){
   const dep=-.165,cut=rect(u,y,w,H);
   refs.push({name,k,p:F.at(u,y+H*.47).toArray(),n:F.n});
   for(let j=0;j<4;j++){const a=cut[j],b=cut[(j+1)%4];quad('Wohnfenster · tiefe Putzlaibung',wall,F.at(...a),F.at(...b),F.at(...b,dep),F.at(...a,dep),[0,0,1,0,1,1,0,0,1,1,0,1]);}
   box(F,'Wohnfenster · dunkler Anschluss',dark,u,y+H*.5,-.226,w-.011,H-.011,.025);
   if(k==='Rollladen'){
    box(F,'Wohnfenster · geschlossener heller Rollladen',blind,u,y+H*.5,-.106,w-.11,H-.08,.033);
    for(let i=1;i<Math.floor(H/.072);i++)box(F,'Rollladen · einzelne Lamellenfuge',stone,u,y+i*.072,-.085,w-.115,.006,.008);
   } else {
    box(F,k==='Dreiergruppe'?'Walmdachflügel · eines von drei hohen Glasfeldern':'Wohnfenster · Fensterglas',glass,u,y+H*.5,-.115,w-.094,H-.080,.028);
    for(let i=0;i<Math.floor(w/.095);i++)box(F,'Fenster · helle Gardinenfalte',curtain,u-w*.38+i*.078,y+H*.54,-.098,.041,H*.70,.012);
   }
   for(const a of [-1,1])box(F,'Wohnfenster · brauner Blendrahmen',oak,u+w*.477*a,y+H*.5,-.068,.060,H+.013,.083);
   for(const k of [.018,.982])box(F,'Wohnfenster · oberes und unteres braunes Rahmenholz',oak,u,y+k*H,-.068,w,.053,.085);
   if(k!=='Dreiergruppe')box(F,'Wohnfenster · vorspringende Sohlbank',stone,u,y-.037,.012,w+.122,.063,.245);
  }
  for(let i=0;i<Math.ceil(F.L/.32);i++){
   const k=Math.ceil(F.L/.32),p=F.at(F.L*(i+.50)/k,0,.033),g=h(p.x,p.z);
   box(F,'Wohnhaus · bodennaher Steinsockel',sock,F.L*(i+.50)/k,g+.069,.023,F.L/k+.004,.180,.069);
  }
 }
 const A=basis([-109.33,-349.83],[-105.83,-357.48]),B=basis([-105.08,-357.14],[-102.56,-362.74]),C=basis([-98.74,-362.69],[-96.91,-366.73]);
 // The front eave is substantially higher in the panorama than the dip in
 // the old LoD2 face #51. Only correct the roadside low vertices; preserve all ridges.
 const bottom=11.99,baseAt=(F,u)=>{const a=F.at(u,0,.04);return h(a.x,a.z);},at=(F,u,k,w,H)=>[u,baseAt(F,u)+(k==='Dreiergruppe'?.60:.88),w,H,k];
 facade('Altbau · Straßengiebel mit zwei Öffnungen',A,[[0,bottom],[A.L,bottom],[A.L,17.85],[A.L*.49,20.41],[0,18.11]],[
  at(A,2.38,'Glas',.81,1.04),at(A,4.35,'Glas',.79,1.05)]);
 facade('Zwischenflügel · drei ausgesparte Wohnfenster',B,[[0,bottom],[B.L,bottom],[B.L,16.46],[0,17.84]],[
  at(B,1.12,'Rollladen',1.03,1.04), at(B,2.87,'Glas',.94,1.03),at(B,4.71,'Glas',.85,1.04)]);
 facade('Walmdachflügel · drei echte Fensteröffnungen',C,[[0,bottom],[C.L,bottom],[C.L,17.16],[0,17.16]],[
  ...[1.28,2.13,2.98].map(u=>at(C,u,'Dreiergruppe',.78,1.68))]);
 const omit=new Set([6,8,14,16,38]);
 function lift(x,y,z){return y>=14.06&&y<14.5&&x>=-102.57&&x<=-102.43&&z< -362.73?16.46:y;}
 for(const [i,[kind,rings]] of row[3].entries()){
  if(omit.has(i)||kind!==1&&kind!==2)continue;
  const isRoof=kind===2;
  const R=rings.map(r=>Array.from({length:r.length/3},(_,j)=>{
   const [x,y,z]=r.slice(j*3,j*3+3);return V(x,y,z);
  }));
  // Repair the seam where the roadside roof abuts the taller hip volume.
  if(i===51||i===25||i===45||i===17)for(const r of R)for(const p of r)p.y=lift(p.x,p.y,p.z);
  const a=R[0],n=V(0,0,0);
  for(let j=1;j<a.length-1;j++)n.add(a[j].clone().sub(a[0]).cross(a[j+1].clone().sub(a[0])));
  if(n.lengthSq()<1e-8)continue;
  const axes=[Math.abs(n.x),Math.abs(n.y),Math.abs(n.z)],axis=axes.indexOf(Math.max(...axes));
  const xy=p=>axis===0?new T.Vector2(p.z,p.y):axis===1?new T.Vector2(p.x,p.z):new T.Vector2(p.x,p.y);
  const tr=T.ShapeUtils.triangulateShape(a.map(xy),R.slice(1).map(r=>r.map(xy))).flat(),P=R.flat(),p=tr.map(j=>P[j]);
  const U=(isRoof?(a[1].clone().sub(a[0])):V(axis===0?0:1,0,axis===0?1:0)).normalize(),W=n.clone().normalize().cross(U).normalize();
  const o=mesh(isRoof?'Ziegeldach · Dachfläche '+i:'Wohnhaus · erhaltene Putzfläche '+i,isRoof?(i>=57&&i<=60?tileEdge:roof):wall,p,p.flatMap(s=>[s.dot(U)*.77,s.dot(W)*.77]));
  if(isRoof){
   roofMeshes.push(o.name);
   if([51,52,55,56,57,58,59,60].includes(i))tileFaces.push({index:i,pts:p,U,W});
  }
 }
 // Low-profile, staggered clay tiles, trimmed to each surveyed facet.
 const tilePos=[],tileRGB=[],tiles=[0xa7684d,0xaf7051,0x985e46,0xb87755,0xa96d50,0x9d664c].map(c=>new T.Color(c));
 for(const {index,pts} of tileFaces){
  if(pts.length<3)continue;
  const dir=(index>=57&&index<=60?V(.414,0,-.910):V(.908,0,.419)).normalize(),cross=V(-dir.z,0,dir.x);
  const local=p=>[p.dot(dir),p.dot(cross),p.y],P=pts.map(local);
  const minU=Math.min(...P.map(v=>v[0])),maxU=Math.max(...P.map(v=>v[0])),minW=Math.min(...P.map(v=>v[1])),maxW=Math.max(...P.map(v=>v[1]));
  function sample(u,w,raise){
   for(let j=0;j<P.length;j+=3){
    const [a,b,c]=P.slice(j,j+3),d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);
    if(Math.abs(d)<1e-8)continue;
    const r=((u-a[0])*(c[1]-a[1])-(w-a[1])*(c[0]-a[0]))/d,l=((w-a[1])*(b[0]-a[0])-(u-a[0])*(b[1]-a[1]))/d;
    if(Math.min(r,l,1-r-l)<.001)continue;
    return dir.clone().multiplyScalar(u).addScaledVector(cross,w).add(V(0,a[2]+r*(b[2]-a[2])+l*(c[2]-a[2])+raise,0));
   }
  }
  for(let k=0,w=minW+.035;w+.293<maxW;k++,w+=.304)for(let j=0,u=minU+.027+(k%2)*.108;u+.218<maxU;j++,u+=.229){
   const a=sample(u,w,.012),b=sample(u+.218,w,.012),c=sample(u+.218,w+.292,.016),d=sample(u,w+.292,.016),
    A=sample(u+.109,w,.033),B=sample(u+.109,w+.292,.035);
   if(!a||!b||!c||!d||!A||!B)continue;
   const C=tiles[(j*31+k*17+index)%tiles.length];
   for(const p of [a,A,B,a,B,d,A,b,c,A,c,B]){tilePos.push(...p.toArray());tileRGB.push(C.r,C.g,C.b);}
  }
 }
 if(tilePos.length){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(tilePos,3));g.setAttribute('color',new T.Float32BufferAttribute(tileRGB,3));g.computeVertexNormals();
  const o=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.89}));o.name='Ziegeldach · versetzte Reihen mit gewölbten Einzelziegeln';o.receiveShadow=true;q.add(o);
 }
 for(const [F,y0,y1] of [[A,18.11,17.85],[B,17.84,16.46],[C,17.16,17.16]]){
  const a=F.at(-.10,y0-.067,.220),b=F.at(F.L+.10,y1-.067,.220);
  quad('Dach · räumlicher Traufüberstand',edge,F.at(-.1,y0-.063,0),F.at(F.L+.10,y1-.063,0),b,a,[0,0,4,0,4,1,0,0,4,1,0,1]);
  if(F!==A)line('Traufe · dunkle Rinne',gutter,a,b,.052);
  const u=F.L-.21,p=F.at(u,0,.137),y=baseAt(F,u);
  if(F!==A){line('Traufe · Fallrohr',gutter,F.at(u,y+.19,.137),F.at(u,y1-.25,.137),.039);line('Traufe · Anschlussbogen',gutter,F.at(u,y1-.25,.137),F.at(u,y1-.067,.222),.039);}
 }
 const ridge=[[-107.65,20.41,-353.50],[-114.74,20.41,-356.79]],hip=[[-99.38,18.49,-367.01],[-100.57,18.49,-364.39]];
 for(const [a,b] of [ridge,hip])line('Ziegeldach · separate Firstabdeckung',roof2,V(...a).add(V(0,.044,0)),V(...b).add(V(0,.044,0)),.091);
 const flue=V(-103.25,16.95,-360.25);
 line('Zwischenflügel · schlankes Abgasrohr',silver,flue,flue.clone().add(V(0,1.16,0)),.059);
 line('Abgasrohr · runde Regenhaube',silver,flue.clone().add(V(0,1.14,0)),flue.clone().add(V(0,1.183,0)),.084);
 const gravel=[[-94.8,-370.32],[-86.4,-369.62],[-80.74,-366.87],[-82.77,-365.18],[-85.63,-362.56],[-89.94,-363.44],[-93.6,-363.32],[-95.12,-364.27],[-96.29,-368.31]];
 if(upgrade95){gravel.length=0;gravel.push([-94.8,-370.32],[-89.83,-371.24],[-88.10,-369.18],[-90.06,-364.25],[-93.60,-363.32],[-95.12,-364.27],[-96.29,-368.31]);}
 const pad=new T.Mesh(terrainCover(gravel,.026,(x,z)=>[x*.66,z*.66]),aggregate);pad.name='Vorgarten · helle Kieszufahrt an der Kurve';pad.receiveShadow=true;q.add(pad);
 grade.push([-92.25,-367.92],[-94.65,-366.98],[-90.93,-368.25]);
 let seed=93;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const rock=new T.Mesh(new T.DodecahedronGeometry(1,2),std(0x858277,.97));rock.name='Vorgarten · einzelner großer Findling';rock.position.set(-96.7,h(-96.7,-355.9)+.23,-355.9);rock.scale.set(.64,.62,.49);rock.rotation.set(.13,-.29,.19);rock.receiveShadow=true;q.add(rock);
 const plants=[[-93.04,-360.33,.75,1.37,.60],[-93.5,-361.03,.86,1.56,.67],[-94.03,-361.92,.76,1.60,.64],[-94.68,-362.72,.75,1.40,.63],[-95.25,-363.53,.61,1.17,.54],[-96.71,-363.75,.52,1.77,.57],[-101.40,-354.10,.73,.60,.64],[-95.18,-354.88,.75,.47,.59]];
 const leaves=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),std(0xffffff,.94),plants.length*425+850),o=new T.Object3D();
 const pal=[0x4c6829,0x536e31,0x637b36,0x758848,0x425e25].map(c=>new T.Color(c));let j=0;
 const set=(x,y,z,s)=>{o.position.set(x,y,z);o.rotation.set(rnd()*3,rnd()*6,rnd()*3);o.scale.set(s,s*(.63+rnd()*.51),s*(.78+rnd()*.39));o.updateMatrix();leaves.setMatrixAt(j,o.matrix);leaves.setColorAt(j++,pal[Math.floor(rnd()*pal.length)]);};
 for(const [x,z,r,H,dd] of plants){
  const y=h(x,z);
  for(let i=0;i<425;i++){const a=rnd()*Math.PI*2,f=2*rnd()-1,rr=Math.cbrt(rnd()),t=Math.sqrt(1-f*f)*rr;set(x+Math.cos(a)*r*t,y+H*(.51+f*.48*rr),z+Math.sin(a)*dd*t,.071+.072*rnd());}
 }
 const x=-99.05,z=-358.67,y=h(x,z),tr=std(0x75614a);
 line('Vorgarten · junger Obstbaum mit eigenem Stamm',tr,V(x,y-.05,z),V(x+.12,y+1.91,z-.09),.047,.024);
 for(let i=0;i<5;i++){
  const a=i*2.399963,tip=V(x+Math.cos(a)*(.34+rnd()*.26),y+1.59+i*.18,z+Math.sin(a)*(.34+rnd()*.26));
  line('Obstbaum · dünner Leitast',tr,V(x+.08,y+1.03+i*.105,z-.03),tip,.019,.008);
  for(let k=0;k<170;k++){const a=rnd()*Math.PI*2,f=rnd()*2-1,r=Math.cbrt(rnd())*.355;set(tip.x+Math.cos(a)*r,tip.y+.03+f*r,tip.z+Math.sin(a)*r,.041+.052*rnd());}
 }
 leaves.name='Vorgarten · einzeln geformte Blätter an Hecke und Obstbaum';leaves.receiveShadow=true;q.add(leaves);
 q.userData.h93={refs,roofMeshes,grade};
}

function whiteBarn92({T,scene,footprint,xy,h,terrainCover,streetMaterial}){
 if(footprint?.points?.length!==4||footprint.points[0][0]!==9.8529191)return;
 const root=new T.Group();root.name='Berblinger Wiese · weiße Halle mit hohen Fenstergruppen';scene.add(root);
 const V=(x,y,z)=>new T.Vector3(x,y,z),std=(c,roughness=.81,metalness=0)=>new T.MeshStandardMaterial({color:c,roughness,metalness,side:T.DoubleSide});
 const pale=std(0xe4e6df,.76,.11),panel=std(0xdadfd8,.78,.16),roof=std(0x9b8980,.74,.19),roofDark=std(0x746e64,.77,.15),zinc=std(0xb9bfb7,.52,.34),
 trim=std(0xe0e4d7,.63,.23),steel=std(0x606d62,.62,.20),dark=std(0x455448,.65,.16),glass=std(0x5c786e,.24,.31),
 limestone=streetMaterial('plastered_wall',1.8,.46,0xd4cdbf),aggregate=streetMaterial('gravel_58',1.75,.56,0xc0b29d);
 const corners=footprint.points.map(xy),seed=Math.min(...corners.map(p=>h(...p))),floor=seed-.16,eave=seed+4.83,first=eave+.57;
 const polyArea=corners.reduce(([x,z],p)=>[x+p[0]/4,z+p[1]/4],[0,0]);
 function basis(a,b){
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/L,v=(b[1]-a[1])/L,n=[-v,u];
  if((a[0]-polyArea[0])*n[0]+(a[1]-polyArea[1])*n[1]<0)n.forEach((v,i)=>n[i]=-v);
  return {L,u,v,n,a:(s,y,d=0)=>V(a[0]+s*u+d*n[0],y,a[1]+s*v+d*n[1])};
 }
 const F=basis(corners[1],corners[0]),N=basis(corners[0],corners[3]),R=basis(corners[3],corners[2]),S=basis(corners[2],corners[1]);
 function mesh(name,m,pts,uv=pts.flatMap(p=>[p.x*.59,p.z*.59])){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(p=>p.toArray()),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 function quad(name,m,a,b,c,d){return mesh(name,m,[a,b,c,a,c,d]);}
 function box(B,name,m,u,y,d,w,H,D){
  const a=new T.Mesh(new T.BoxGeometry(w,H,D),m);a.name=name;a.position.copy(B.a(u,y,d));a.rotation.y=-Math.atan2(B.v,B.u);a.receiveShadow=true;root.add(a);return a;
 }
 function beam(name,m,a,b,w,d=w){
  const t=b.clone().sub(a),o=new T.Mesh(new T.BoxGeometry(w,t.length(),d),m);
  o.name=name;o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),t.normalize());o.receiveShadow=true;root.add(o);return o;
 }
 function rod(name,m,a,b,r1,r2=r1,s=10){const t=b.clone().sub(a),o=new T.Mesh(new T.CylinderGeometry(r2,r1,t.length(),s),m);
  o.name=name;o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),t.normalize());o.receiveShadow=true;root.add(o);return o;}
 const rect=(u,y,w,H)=>[[u-w*.5,y],[u+w*.5,y],[u+w*.5,y+H],[u-w*.5,y+H]], refs=[];
 const windows=[[F.L*.456,seed+1.12,1.66,2.38],[F.L*.795,seed+1.11,1.48,2.31]];
 function skin(B,name,gable,slots=[]){
  const t=gable?[[0,floor],[B.L,floor],[B.L,eave],[B.L/2,first],[0,eave]]:[[0,floor],[B.L,floor],[B.L,eave],[0,eave]];
  const holes=slots.map(v=>rect(...v)),shape=v=>v.map(q=>new T.Vector2(...q));
  const tr=T.ShapeUtils.triangulateShape(shape(t),holes.map(shape)).flat(),arr=[t,...holes].flat(),p=tr.map(i=>arr[i]);
  mesh(name,pale,p.map(q=>B.a(...q)),p.flatMap(([u,y])=>[u*.64,y*.66]));
  for(const [u,y,w,H] of slots){
   const dep=-.183,cut=rect(u,y,w,H);
   refs.push({name,p:B.a(u,y+H*.47).toArray(),normal:[...B.n]});
   for(let j=0;j<4;j++){
    const [a,b]=cut[j],[c,d]=cut[(j+1)%4];
    quad('Fenster · weißer gekanteter Laibungsanschluss',trim,B.a(a,b),B.a(c,d),B.a(c,d,dep),B.a(a,b,dep));
   }
   box(B,'Fenster · Anschluss hinter Fensterebene',dark,u,y+H*.5,dep,w-.018,H-.018,.060);
   const slit=w*.322;
   // The two flanking panes read darker in the panorama. Keep the centre
   // split into narrower light-framed panes with a real upper transom.
   for(const j of [-1,1])box(B,'Fenster · seitliches dunkleres Glasfeld',dark,u+j*(w+slit)*.25,y+H*.5,dep+.070,(w-slit)*.5-.041,H-.080,.043);
   for(const j of [-1,1])for(const k of [.31,.805])
    box(B,'Fenster · getrenntes mittleres Sichtfeld',glass,u+j*slit*.242,y+H*k,dep+.073,slit*.5-.035,H*(k>.5?.34:.60)-.044,.042);
   for(const d of [-w*.5,-slit*.5,0,slit*.5,w*.5])
    box(B,'Fenster · hochrechteckiges Sprossenprofil',Math.abs(d)<slit*.51?trim:steel,u+d,y+H*.5,dep+.127,Math.abs(d)<.012?.039:.057,H,.094);
   for(const k of [.023,.977])box(B,'Fenster · waagrechter Außenrahmen',steel,u,y+k*H,dep+.127,w,.051,.098);
   box(B,'Fenster · mittlere Quersprosse',trim,u,y+H*.624,dep+.133,slit+.032,.068,.107);
   box(B,'Fenster · hellerblechgefasste Sohlbank',trim,u,y-.026,.074,w+.142,.058,.323);
  }
  for(let u=.44;u<B.L-.24;u+=.68){
   let a=floor+.26,b=gable?eave+(first-eave)*(1-Math.abs(2*u/B.L-1))-.044:eave-.036;
   let es=slots.filter(([x,y,w])=>Math.abs(u-x)<w/2+.065).map(v=>[v[1]-.044,v[1]+v[3]+.042]).sort((a,b)=>a[0]-b[0]);
   for(const [l,k] of es){if(l>a+.05)box(B,'Weißes Blech · senkrechte Anschlussfuge',panel,u,(l+a)*.5,.010,.022,l-a,.022);a=k;}
   if(b>a+.042)box(B,'Weißes Blech · senkrechte Anschlussfuge',panel,u,(b+a)*.5,.010,.022,b-a,.022);
  }
  box(B,'Weiße Halle · bodennaher Betonsockel',limestone,B.L*.5,floor+.19,.022,B.L-.024,.38,.168);
 }
 skin(F,'Weiße Halle · Wiesengiebel mit zwei Öffnungen',true,windows);
 skin(N,'Weiße Halle · nördliches Blechfeld',false);skin(R,'Weiße Halle · rückseitiger Giebel',true);skin(S,'Weiße Halle · südliches Blechfeld',false);
 const fR=F.a(F.L/2,first,.21),rR=R.a(R.L/2,first,.21);
 for(const side of [-1,1]){
  const F0=F.a(side<0?-.3:F.L+.3,eave-.024,.21),R0=R.a(side>0?-.3:R.L+.3,eave-.024,.21);
  quad('Weiße Halle · flach geneigtes Blechdach',roof,F0,fR,rR,R0);
  beam('Weiße Halle · schmaler Giebelabschluss',roofDark,F0.clone().add(V(0,-.038,0)),fR.clone().add(V(0,-.034,0)),.128,.134);
  beam('Weiße Halle · hinterer Giebelabschluss',roofDark,R0.clone().add(V(0,-.038,0)),rR.clone().add(V(0,-.034,0)),.128,.134);
  rod('Weiße Halle · graue Zinkrinne',zinc,F0.clone().add(V(0,-.084,0)),R0.clone().add(V(0,-.084,0)),.051,.051);
  for(let i=1;i<12;i++){
   const k=i/12;beam('Weiße Halle · feine Profilrippe auf dem Dach',roofDark,F0.clone().lerp(R0,k).add(V(0,.026,0)),fR.clone().lerp(rR,k).add(V(0,.026,0)),.024,.027);
  }
 }
 beam('Weiße Halle · Blechfirst',roofDark,fR.clone().add(V(0,.042,0)),rR.clone().add(V(0,.042,0)),.115,.105);
 for(const u of [.142,F.L-.154]){
  const a=F.a(u,0,.148),y=h(a.x,a.z)+.142;
  rod('Weiße Halle · Fallrohr am Giebel',zinc,F.a(u,y,.148),F.a(u,eave-.154,.148),.043);
  rod('Weiße Halle · kleiner Rohrbogen',zinc,F.a(u,eave-.154,.148),F.a(u,eave-.086,.262),.043);
 }
 const path=[[.125,.09],[F.L-.11,.09],[F.L-.04,1.43],[F.L*.5,1.66],[.12,1.27]].map(([u,d])=>{const p=F.a(u,0,d);return [p.x,p.z];});
 const a=new T.Mesh(terrainCover(path,.073,(x,z)=>[x*.63,z*.63]),aggregate);a.name='Weiße Halle · schmaler Kiesstreifen zur Wiese';a.receiveShadow=true;root.add(a);
 // The small stack photographed beside the left wall is temporary.
 // Geometry gives it a legible scale without painting it on the hall.
 const palletWood=std(0x886e52,.92),palletEnds=std(0xad926d,.86);
 for(const [x,d,L,depth,n] of [[.85,.88,.86,.61,6],[1.68,.56,.64,.52,3]]){
  const A=F.a(x,0,d),base=h(A.x,A.z)+.079;
  for(let j=0;j<n;j++){
   const shift=.018*Math.sin(j*2.7),Y=base+j*.127;
   for(let i=0;i<5;i++){
    box(F,'Hallenrand · einzelnes Oberbrett der Palette',palletWood,x+shift,Y+.110,d+depth*(i*.202-.406),L,.039,.096);
    if(i===0||i===2||i===4)box(F,'Hallenrand · einzelnes Unterbrett der Palette',palletEnds,x+shift,Y+.028,d+depth*(i*.202-.406),L-.07,.031,.087);
   }
   for(const u of [-.35,0,.35])for(const dd of [-.38,0,.38])
    box(F,'Hallenrand · einzelner Palettenklotz',palletEnds,x+u*L+shift,Y+.069,d+dd*depth,.095,.064,.091);
  }
 }
 const groundMarks=[];
 for(const T of [.17,.44,.74]){
  const p=F.a(T*F.L,0,.67);groundMarks.push([p.x,p.z]);
 }
 root.userData.h92={refs,groundMarks,corners,first,eave,base:floor};
}

function meadowHalls91({T,scene,city,h,terrainCover,streetMaterial}){
 const row=id=>city.find(a=>a[0]==='DEBW_001000'+id);
 if(!row('c21zF'))return;
 const root=new T.Group();root.name='Hallen hinter der Berblinger Wiese';scene.add(root);
 const V=(x,y,z)=>new T.Vector3(x,y,z),std=(c,roughness=.81,metalness=0)=>new T.MeshStandardMaterial({color:c,roughness,metalness,side:T.DoubleSide});
 const shellMat=streetMaterial('plastered_wall',2.45,.43,0xcac5b5),oxide=streetMaterial('wood_58',1.68,.46,0x966455),
 plinth=streetMaterial('plastered_wall',1.8,.46,0xd1c9b8),roofMat=std(0xa08273,.76,.14),roofWest=std(0x93786e,.81,.19),
 soil=streetMaterial('gravel_58',1.68,.45,0xa99d85);
 const zinc=std(0xa7aaa3,.48,.42),shadow=std(0x42413a,.73,.11),iron=std(0x5d6863,.61,.27),brown=std(0x815e47,.77),cream=std(0xd0cec0,.64),glass=std(0x526568,.25,.25);
 function mesh(name,m,pts,uv=pts.flatMap(p=>[p.x*.59,p.z*.59])){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(p=>p.toArray()),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 function quad(name,m,a,b,c,d){return mesh(name,m,[a,b,c,a,c,d]);}
 function basis(ax,az,bx,bz,nx,nz){
  const L=Math.hypot(bx-ax,bz-az),u=(bx-ax)/L,v=(bz-az)/L;return {L,u,v,n:[nx,nz],a:(s,y,d=0)=>V(ax+s*u+d*nx,y,az+s*v+d*nz)};
 }
 function box(B,name,m,u,y,d,w,H,D){
  const a=new T.Mesh(new T.BoxGeometry(w,H,D),m);a.name=name;a.position.copy(B.a(u,y,d));a.rotation.y=-Math.atan2(B.v,B.u);a.receiveShadow=true;root.add(a);return a;
 }
 function beam(name,m,a,b,w,d=w){
  const t=b.clone().sub(a),o=new T.Mesh(new T.BoxGeometry(w,t.length(),d),m);
  o.name=name;o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),t.normalize());o.receiveShadow=true;root.add(o);return o;
 }
 function rod(name,m,a,b,r1,r2=r1,s=10){const t=b.clone().sub(a),o=new T.Mesh(new T.CylinderGeometry(r2,r1,t.length(),s),m);
  o.name=name;o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),t.normalize());o.receiveShadow=true;root.add(o);return o;}
 const rect=(u,y,w,H)=>[[u-w*.5,y],[u+w*.5,y],[u+w*.5,y+H],[u-w*.5,y+H]], refs=[];
 function shell(B,name,m,out,openings){
  const shape=v=>v.map(q=>new T.Vector2(...q));
  const holes=openings.map(([u,y,w,H,k])=>k==='arch'?
   [[u-w/2,y],[u+w/2,y],...Array.from({length:11},(_,i)=>{const a=i/10*Math.PI;return [u+w*.5*Math.cos(a),y+H-w*.5+w*.5*Math.sin(a)];})]:rect(u,y,w,H));
  const tr=T.ShapeUtils.triangulateShape(shape(out),holes.map(shape)).flat(),arr=[out,...holes].flat();
  const p=tr.map(i=>arr[i]);mesh(name,m,p.map(q=>B.a(...q)),p.flatMap(([u,y])=>[u*.64,y*.66]));
  for(const [idx,[u,y,w,H,k,N=1]] of openings.entries()){
   const dep=k==='arch'?-.219:-.22,cut=holes[idx],frame=k==='arch'?brown:k==='dark'?iron:cream;
   refs.push({name,k,p:B.a(u,y+H*.47).toArray(),normal:[...B.n]});
   for(let j=0;j<cut.length;j++){
    const [a,b]=cut[j],[c,d]=cut[(j+1)%cut.length];
    quad('Halle · ausgesparte tiefe Fensterlaibung',frame,B.a(a,b),B.a(c,d),B.a(c,d,dep),B.a(a,b,dep));
   }
   if(k==='arch'){
    const f=T.ShapeUtils.triangulateShape(shape(cut),[]).flat().map(i=>cut[i]);
    mesh('Holzgiebel · eingelassenes Rundbogenfenster',glass,f.map(v=>B.a(...v,dep+.025)),f.flatMap(([u,y])=>[u,y]));
    beam('Rundbogen · mittlerer Sprossenstab',frame,B.a(u,y+.02,dep+.08),B.a(u,y+H-.053,dep+.08),.035);
    for(let i=1;i<cut.length;i++)beam('Rundbogen · gebogener Holzrahmen',frame,B.a(...cut[i-1],dep+.09),B.a(...cut[i],dep+.09),.062);
    beam('Rundbogen · seitlicher Rahmen',frame,B.a(...cut.at(-1),dep+.09),B.a(...cut[0],dep+.09),.061);
    box(B,'Holzgiebel · schmale tiefe Fensterbank',frame,u,y-.045,.055,w+.133,.073,.28);continue;
   }
   box(B,'Fensterband · dunkle Rahmenfuge',shadow,u,y+H*.5,dep,w-.018,H-.018,.055);
   for(let i=0;i<N;i++){
    const x=u-w/2+w*(i+.50)/N;
    box(B,'Fensterband · einzeln eingesetzte Scheibe',glass,x,y+H*.5,dep+.057,w/N-.067,H-.088,.037);
    if(k==='dark'&&i%3===0)box(B,'Fensterband · dunkles unteres Feld',iron,x,y+.256,dep+.085,w/N-.083,.43,.042);
   }
   for(let i=0;i<=N;i++)box(B,'Fensterband · senkrechte Profile',frame,u+w*(i/N-.5),y+H*.5,dep+.126,.062,H,.072);
   for(const z of [.028,H-.028])box(B,'Fensterband · waagrechte Profile',frame,u,y+z,dep+.121,w,.066,.059);
   if(k==='door')box(B,'Halle · senkrechter Türgriff',zinc,u+w*.26,y+1.09,dep+.156,.031,.58,.055);
   else box(B,'Fensterband · untere Betonbank',plinth,u,y-.048,.063,w+.16,.093,.37);
  }
 }
 const F=basis(-214.59,-355.65,-186.36,-343.87,-.385,.923),G=basis(-186.36,-343.87,-180.50,-357.91,.923,.385);
 // Window sequence read from across the field; exact profile widths are
 // approximate. Leave the far rear and hidden sections at official LoD2.
 const low=14.75,top=21.31,openings=[[6.45,17.80,5.55,2.38,'dark',6],[12.10,17.78,1.15,2.46,'door',1],[15.41,17.80,4.90,2.37,'dark',5],[20.33,17.79,3.54,2.30,'win',3],[25.73,15.77,1.16,.52,'win',2],[28.01,15.80,1.08,.50,'win',2]];
 const eg=[[7.18,20.05,.764,1.12,'arch'],[1.46,15.76,1.13,.53,'win',2],[3.60,15.78,1.07,.54,'win',2],[10.49,15.81,1.06,.53,'win',2]];
 shell(F,'Wiesenseite · massive Wand mit echtem Fensterband',shellMat,[[0,low],[F.L,low],[F.L,top],[0,top]],openings);
 const split=18.18;
 shell(G,'Giebel · weißer Sockel mit kleinen Lichtöffnungen',plinth,[[0,low],[G.L,low],[G.L,split],[0,split]],eg.slice(1));
 shell(G,'Giebel · rotbraune Holzverkleidung mit Rundbogen',oxide,[[0,split],[G.L,split],[G.L,21.30],[7.60,22.65],[0,21.31]],eg.slice(0,1));
 const boardRanges=[];
 for(let i=0;i<Math.ceil(G.L/.148);i++){
  const u=(i+.5)*.148;if(u>=G.L-.048)continue;
  const g=u<7.6?21.31+(22.65-21.31)*u/7.6:22.65+(21.30-22.65)*(u-7.6)/(G.L-7.6);
  if(Math.abs(u-7.18)<.441){boardRanges.push([u,split,20.017,i]);boardRanges.push([u,21.202,g,i]);}
  else boardRanges.push([u,split,g,i]);
 }
 const boards=new T.InstancedMesh(new T.BoxGeometry(.128,1,.054),std(0xffffff,.87),boardRanges.length),o=new T.Object3D();
 const wood=[0x8d5b40,0x966145,0xa66e4c,0x83553f,0x9b6247,0x9c6a51,0x8a5e47].map(c=>new T.Color(c));
 for(const [i,[u,b,t,k]] of boardRanges.entries()){
  o.position.copy(G.a(u,(b+t)*.5,.034));o.scale.set(1,t-b-.015,1);o.rotation.set(0,-Math.atan2(G.v,G.u),0);o.updateMatrix();boards.setMatrixAt(i,o.matrix);boards.setColorAt(i,wood[(k*7+Math.floor(k*.8))%wood.length]);
 }
 boards.name='Wiesengiebel · einzelne verwitterte Holzbretter';boards.receiveShadow=true;root.add(boards);
 beam('Holzgiebel · Sockelabdeckung',cream,G.a(.015,split,.118),G.a(G.L-.015,split,.118),.076,.224);
 const A=V(-214.59,21.31,-355.65),B=V(-186.36,21.31,-343.87),C=V(-180.50,21.30,-357.91),D=V(-208.73,21.30,-369.70),R=V(-211.67,22.65,-362.66),S=V(-183.44,22.65,-350.88);
 const Rf=V(-.923,0,-.385),Sf=Rf.clone().negate(),Fo=V(-.385,0,.923),Go=Fo.clone().negate();
 const Aa=A.clone().addScaledVector(Rf,.51).addScaledVector(Fo,.64),Bb=B.clone().addScaledVector(Sf,.51).addScaledVector(Fo,.64);
 const Cc=C.clone().addScaledVector(Sf,.51).addScaledVector(Go,.44),Dd=D.clone().addScaledVector(Rf,.51).addScaledVector(Go,.44);
 const Rr=R.clone().addScaledVector(Rf,.51).add(V(0,.035,0)),Ss=S.clone().addScaledVector(Sf,.51).add(V(0,.035,0));
 for(const [p,q,r,s,m] of [[Aa,Bb,Ss,Rr,roofMat],[Dd,Cc,Ss,Rr,roofWest]]){
  quad('Halle · durchgängige flach geneigte Dachfläche',m,p,q,r,s);
  const K=Math.floor(p.distanceTo(q)/.47);
  for(let i=1;i<K;i++){
   const t=i/K,pa=p.clone().lerp(q,t).add(V(0,.029,0)),pb=s.clone().lerp(r,t).add(V(0,.029,0));
   beam('Dach · flache Blechnaht',roofWest,pa,pb,.036,.028);
  }
 }
 for(const [a,b] of [[Aa,Bb],[Bb,Ss],[Ss,Cc],[Cc,Dd],[Dd,Rr],[Rr,Aa]])beam('Dach · matte abgekantete Randblende',brown,a,b,.141,.174);
 beam('Dach · Firstkappe',roofWest,Rr.clone().add(V(0,.066,0)),Ss.clone().add(V(0,.066,0)),.128,.134);
 rod('Wiesenseite · lange Zinkrinne',zinc,Aa.clone().add(V(0,-.115,0)),Bb.clone().add(V(0,-.114,0)),.072,.072);
 for(let u=.47;u<F.L-.21;u+=1.17)
  beam('Wiesenseite · einzelner sichtbarer Sparrenkopf',brown,F.a(u,21.20,.04),F.a(u,21.22,.63),.126,.153);
 for(const u of [.31,F.L-.24]){
  const p=F.a(u,0,.253),y=h(p.x,p.z)+.156;
  rod('Wiesenseite · bodennahes Fallrohr',zinc,F.a(u,y,.253),F.a(u,20.96,.253),.058);
  rod('Regenwasser · Rohrbogen unter der Traufe',zinc,F.a(u,20.94,.253),F.a(u,21.18,.55),.059);
 }
 const cp=R.clone().lerp(S,.43).lerp(A.clone().lerp(B,.43),.48);
 rod('Hallendach · zierliches Abluftrohr',zinc,cp.clone().add(V(0,-.065,0)),cp.clone().add(V(0,.995,0)),.079,.066);
 rod('Abluftrohr · Überwurfhaube',shadow,cp.clone().add(V(0,.932,0)),cp.clone().add(V(0,1.015,0)),.116,.116,12);
 const path=[];for(const [u,d] of [[.58,.12],[24.57,.12],[25.91,1.60],[17.31,1.66],[.63,1.47]])path.push(F.a(u,0,d));
 const apr=new T.Mesh(terrainCover(path.map(p=>[p.x,p.z]),.069,(x,z)=>[x*.55,z*.55]),soil);apr.name='Hallenwand · schmaler Kiesstreifen am Sockel';apr.receiveShadow=true;root.add(apr);
 // The higher hall carries a different material and larger glazing grid.
 // Only the two public-facing visible upper fields are reconstructed.
 const upper=std(0xb6b8b4,.65,.14);
 const U=basis(-173.51,-368.08,-167.41,-382.89,.925,.381);
 const W=basis(-174.30,-364.28,-188.48,-370.16,-.383,.924);
 for(const [B,u,y,w,H,N,base,ty1,ty2,label] of [
  [U,6.20,19.18,8.85,3.54,7,13.21,23.05,23.59,'Südostwand'],
  [W,7.90,18.05,8.78,3.45,7,13.21,22.04,22.05,'Südseite']
 ]){
  shell(B,'Hohe Halle · ausgesparte Oberlichtfelder '+label,upper,[[0,base],[B.L,base],[B.L,ty2],[0,ty1]],[[u,y,w,H,'upper',N]]);
  for(let i=1;i<=3;i++)
   box(B,'Hohe Halle · separater waagrechter Sprossenriegel',cream,u,y+i*H/4,-.052,w-.022,.061,.071);
  for(let i=0;i<5;i++){
   const x=(i+.45)*B.L/5;
   if(Math.abs(x-u)>w*.5+.09)box(B,'Hohe Halle · feine Profilblechfuge',zinc,x,(base+ty1)*.5,.018,.024,ty1-base-.06,.029);
  }
  for(const z of [.055,B.L-.055])box(B,'Hohe Halle · heller Eckpfosten',cream,z,(base+ty1)*.5,.041,.119,ty1-base+.027,.113);
  beam('Hohe Halle · helle obere Metallkante',cream,B.a(.018,ty1+.04,.05),B.a(B.L-.019,ty2+.04,.05),.108,.152);
 }
 root.userData.h91={refs,boardCount:boardRanges.length};
}

function berblingerMeadow90({T,scene,roads,xy,h,terrainCover,streetMaterial}){
 const root=new T.Group();root.name='Berblingerstraße · Wiese mit flacher Mulde';scene.add(root);
 const V=(x,y,z)=>new T.Vector3(x,y,z),std=(c,roughness=.85,metalness=0)=>new T.MeshStandardMaterial({color:c,roughness,metalness,side:T.DoubleSide});
 const plus=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k],mix=(a,b,t)=>[T.MathUtils.lerp(a[0],b[0],t),T.MathUtils.lerp(a[1],b[1],t)];
 const Y=(p,y=0)=>V(p[0],h(...p)+y,p[1]),P=p=>[p.x,p.z];
 const line=roads[80].points.map(xy),a=line.at(-2),b=line.at(-3),len=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/len,(b[1]-a[1])/len],n=[-u[1],u[0]];
 function section(i){
  const normal=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],ll=Math.hypot(dx,dz);return [-dz/ll,dx/ll];};
  const p=normal(line[i-1],line[i]),q=normal(line[i],line[i+1]),m=plus(p,q),k=Math.hypot(...m),bis=m.map(v=>v/k);
  const K=2.5/Math.max(.54,bis[0]*q[0]+bis[1]*q[1]);return plus(line[i],bis,K);
 }
 const nA=section(line.length-2),nB=section(line.length-3),edge=t=>mix(nA,nB,t/len),W=(t,d=0)=>plus(edge(t),n,-d);
 const D=(x,z)=>{const t=(x-nA[0])*u[0]+(z-nA[1])*u[1],cen=edge(t);return [t,(cen[0]-x)*n[0]+(cen[1]-z)*n[1]];};
 const land=std(0xffffff,.98);land.vertexColors=true;
 const stone=std(0xbab3a0),drain=std(0x655549,.79,.42),cast=std(0x55493e,.78,.51);
 function mesh(name,m,pts){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(p=>p.toArray()),3));g.setAttribute('uv',new T.Float32BufferAttribute(pts.flatMap(p=>[p.x*.59,p.z*.59]),2));g.computeVertexNormals();
  const o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 function surf(name,poly,m,offset){
  const o=new T.Mesh(terrainCover(poly,offset,(x,z)=>[x*.63,z*.63]),m);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 function beam(name,m,a,b,w,d=w){
  const t=b.clone().sub(a),o=new T.Mesh(new T.BoxGeometry(w,t.length(),d),m);
  o.name=name;o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),t.normalize());o.receiveShadow=true;root.add(o);return o;
 }
 function noise(x,z){return Math.sin(x*.117+z*.153)*.47+Math.sin(x*.73-z*.41)*.21+Math.cos(x*.479+z*.634)*.19+Math.cos(x*.044-z*.09)*.15;}
 function tint(mesh,ocean=false){
  const p=mesh.geometry.attributes.position,arr=[],c0=new T.Color(0x697f40),c1=new T.Color(0x92a05a);
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),[t,d]=D(x,z);
   const v=T.MathUtils.clamp(.47+.196*noise(x,z)+(ocean?.038*Math.cos(d*.8):0),.12,.94);
   const c=c0.clone().lerp(c1,v);arr.push(c.r,c.g,c.b);
  }
  mesh.geometry.setAttribute('color',new T.Float32BufferAttribute(arr,3));
 }
 const outline=[W(36.8,3.8),W(58,3.8),W(78,3.8),W(88.8,3.8),[-116,-342],[-134,-350],[-150,-357],[-174,-365],[-181,-361],[-186,-344],[-196,-337],[-201,-339],[-200,-333],[-208,-331],[-218,-335],[-218,-326],[-209,-313],[-195,-303],[-184,-303],[-178,-309],[-162,-306],[-151,-299],W(36.8,8.75)];
 tint(surf('Wiese · unversiegelte Hauptfläche auf DGM',outline,land,.051));
 const grassNarrow=surf('Wiese · kurzer Grasrand am Holzplatz',[W(5,.08),W(20.3,.08),W(20.3,1.98),W(5,2.84)],land,.043);tint(grassNarrow);
 // The near roadside dip is modeled relative to its shoulders. Its bottom
 // follows the DGM -- do not claim independent depth measurements.
 const cross=[.025,.17,.35,.66,1.04,1.32,1.61,1.92,2.22,2.60,2.95,3.23,3.49,3.8];
 function relief(t,d){
  const taper=T.MathUtils.smoothstep(t,36.8,43.2)*(1-T.MathUtils.smoothstep(t,82,88.8));
  const shoulder=.17*Math.exp(-((d-2.63)**2)/.36)+.101*Math.exp(-((d-.36)**2)/.13);
  return .051+shoulder*taper;
 }
 const strips=[];
 for(let j=1;j<cross.length;j++){
  const p=cross[j-1],q=cross[j],o=surf('Wiese · Geländeabschnitt der flachen Mulde', [W(36.8,p),W(88.8,p),W(88.8,q),W(36.8,q)],land,.051);
  const g=o.geometry.attributes.position;for(let i=0;i<g.count;i++){
   const [t,d]=D(g.getX(i),g.getZ(i));g.setY(i,h(g.getX(i),g.getZ(i))+relief(t,d));
  }
  g.needsUpdate=true;o.geometry.computeVertexNormals();tint(o,true);strips.push(o);
 }
 const edgeGrassCut=[W(20.3,.055),W(36.8,.055),W(36.8,8.75),[-151.1,-298.15],[-150.71,-293.14],[-148.21,-290.82],W(20.3,2.15)];
 const gravel=streetMaterial('gravel_58',1.72,.47,0xb6ab8e);
 const access=surf('Holzhalle · kurze unbefestigte Kieszufahrt zur Wiese',edgeGrassCut,gravel,.045);
 // Lower granite edging continues only along the visible roadside, not as
 // a second sidewalk or diagonal path through the field.
 const curb=[];
 let prev=W(20.3);
 for(let t=20.94;t<=88.8+.64;t+=.64){
  const A=prev,B=W(Math.min(t,88.8));prev=B;
  if(Math.hypot(A[0]-B[0],A[1]-B[1])<.001)continue;
  const C=plus(A,n,-.115),E=plus(B,n,-.115),H=t<36.4?.073:.109;
  const a=Y(A,.033),b=Y(B,.033),c=Y(B,H-.019),d=Y(A,H-.019),e=Y(E,H),f=Y(C,H);
  mesh('Wiese · niedriger einzelner Randstein',stone,[a,b,c,a,c,d,d,c,e,d,e,f]);curb.push(mix(A,B,.5));
 }
 const gutter=W(43.86,-.087),gy=h(...gutter)+.047;
 const frameMat=std(0x453e35,.86,.27),door=new T.Mesh(new T.BoxGeometry(.37,.027,.265),frameMat);
 door.name='Wiesenrand · rechteckiger Straßeneinlauf';door.position.set(gutter[0],gy-.007,gutter[1]);door.rotation.y=-Math.atan2(u[1],u[0]);root.add(door);
 for(let i=0;i<8;i++){
  const p=plus(gutter,u,(i-3.5)*.045);
  beam('Straßeneinlauf · einzelne Gussstrebe',drain,V(plus(p,n,.112)[0],gy+.012,plus(p,n,.112)[1]),V(plus(p,n,-.112)[0],gy+.012,plus(p,n,-.112)[1]),.016);
 }
 const cap=W(46.43,-1.34),cy=h(...cap)+.037;
 function disk(name,m,r,off){const o=new T.Mesh(new T.CylinderGeometry(r,r,.017,24),m);o.name=name;o.position.set(cap[0],cy+off,cap[1]);o.receiveShadow=true;root.add(o);}
 disk('Straße · runder Schachtdeckel mit Gussrand',cast,.336,.016);disk('Straße · eingelassener Kern des Deckels',drain,.289,.026);
 const idx=[[-173.8,-364.6],[-150.9,-356.9],[-135.0,-350.4],[-116.25,-342.70]];
 const leaf=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),std(0xffffff,.93),1700),obj=new T.Object3D();
 const color=[0x304722,0x40572b,0x4c6030,0x39532a,0x607041,0x254425].map(c=>new T.Color(c));let j=0;
 for(let k=1;k<idx.length;k++){
  const A=idx[k-1],B=idx[k],L=Math.hypot(A[0]-B[0],A[1]-B[1]);
  for(let t=.5;t<L-.34;t+=.51){
   // Leave the two air-photo interruptions behind the meadow.
   if((k===1&&t>13.7&&t<15.65)||(k===2&&t>6.36&&t<7.65))continue;
   for(let v=0;v<12;v++){
    const wt=(v*.61803+t*.8162)%1,p=plus(mix(A,B,t/L),[Math.sin(v*1.14+t*.9),Math.cos(v*1.18)],.52*wt);
    obj.position.copy(Y(p,.21+1.23*wt+.09*Math.sin(t*.92)));obj.scale.set(.29+.29*wt,.21+.27*(1-wt),.31+.25*wt);obj.rotation.set(wt*.12,wt*8.17,t*.14);obj.updateMatrix();leaf.setMatrixAt(j,obj.matrix);leaf.setColorAt(j,color[(v+Math.floor(t*4.3))%color.length]);j++;
   }
  }
 }
 leaf.count=j;leaf.name='Wiese · hintere Heckenkante mit sichtbaren Unterbrechungen';leaf.castShadow=true;leaf.receiveShadow=true;root.add(leaf);
 // A handful of blades per shared GPU instance; no photo cutouts.
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute([-.17,0,0,.03,0,0,-.045,1,.10,-.04,0,0,.17,0,0,.13,.78,.10,.01,0,-.14,.02,0,.15,.13,.78,.03,-.12,0,-.13,.14,0,.08,-.14,.59,.22],3));g.computeVertexNormals();
 const grassSamples=[],blades=22500;
 const ct=[0x688345,0x768c48,0x83994e,0x617a41,0x8a9250,0x758749,0x9ca05e].map(c=>new T.Color(c));
 function inside(x,z){let ok=false;for(let i=0,j=outline.length-1;i<outline.length;j=i++){const [a,b]=outline[i],[c,d]=outline[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)ok=!ok;}return ok;}
 function rnd(i){const r=Math.sin(i*42.6611+.3)*15562.64;return r-Math.floor(r);}
 for(let i=0;i<37080;i++){
  let t=37+rnd(2*i+1)*51,d=.27+rnd(2*i+2)*8.55,p=W(t,d);
  if(i>=11500){
   p=[-217+rnd(2*i+1)*100,-365+rnd(2*i+2)*70];[t,d]=D(...p);if(!inside(...p))continue;
  }
  if(grassSamples.length>=blades)break;
  const y=d<=3.81?relief(t,d):.054,scale=.12+.19*rnd(8121+i);
  grassSamples.push([p,y,scale,i]);
 }
 const foliage=new T.InstancedMesh(g,std(0xffffff,.96),grassSamples.length);
 for(const [i,[p,y,s,k]] of grassSamples.entries()){
  obj.position.copy(Y(p,y-.004));obj.scale.set((.38+rnd(k+9)*.69)*s,.055+rnd(k+12)*.18,s);obj.rotation.set(0,k*2.399963,0);obj.updateMatrix();foliage.setMatrixAt(i,obj.matrix);foliage.setColorAt(i,ct[(k+Math.floor(10*rnd(k+280)))%ct.length]);
 }
 foliage.name='Wiese · unterschiedlich hohe Grashalme';foliage.receiveShadow=true;root.add(foliage);
 const blooms=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),std(0xffffff,.91),236);
 for(let i=0;i<236;i++){
  const t=36.9+rnd(40000+i)*33,d=.23+rnd(45000+i)*6.51,p=W(t,d),height=.089+rnd(i+8188)*.047;
  obj.position.copy(Y(p,d<=3.81?relief(t,d)+height:.052+height));obj.rotation.set(0,i*1.9,0);obj.scale.set(.013+rnd(i+800)*.012,.011,.014+rnd(i+900)*.011);obj.updateMatrix();blooms.setMatrixAt(i,obj.matrix);blooms.setColorAt(i,new T.Color(i%5===0?0xd4c467:0xd9b646));
 }
 blooms.name='Wiese · vereinzelte kleine gelbe Blüten';root.add(blooms);
 root.userData.meadow90={grassCount:grassSamples.length,curb,gutter,cap,walkChecks:[W(20.3,.055),W(36.8,.055)],strips:strips.length,probes:[45,56,66,76,82].map(t=>[W(t,1.28),W(t,2.61),h(...W(t,1.28)),h(...W(t,2.61))])};
}

function berblingerLink89({T,scene,roads,xy,h,terrainCover,streetMaterial,frame}){
 if(!frame)return;
 const root=new T.Group();root.name='Berblingerstraße · durchgehender Gehweg und Werkstatt';scene.add(root);
 const V=(x,y,z)=>new T.Vector3(x,y,z),std=(c,roughness=.81,metalness=0)=>new T.MeshStandardMaterial({color:c,roughness,metalness,side:T.DoubleSide});
 const walk=streetMaterial('asphalt_04',2.8,.43,0xbbb8b1),pavers=streetMaterial('concrete_pavers',1.8,.52,0x9d9a8d),grass=streetMaterial('grass_path_2',2.4,.51,0x93a45e),gravel=streetMaterial('gravel_58',1.28,.43,0xb7af98);
 const stone=std(0xbcb8aa),metal=std(0xd0d5d3,.69,.19),bright=std(0xe4e4dc,.81),black=std(0x424746,.64,.26),zinc=std(0xa6adaa,.49,.42),glass=std(0x5c7681,.29,.25),leaf=std(0xffffff,.91);
 const plus=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k],mix=(a,b,t)=>[T.MathUtils.lerp(a[0],b[0],t),T.MathUtils.lerp(a[1],b[1],t)];
 const Y=(p,y=0)=>V(p[0],h(...p)+y,p[1]),P=p=>[p.x,p.z];
 function mesh(name,m,pts){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(p=>p.toArray()),3));g.setAttribute('uv',new T.Float32BufferAttribute(pts.flatMap(p=>[p.x*.59,p.z*.59]),2));g.computeVertexNormals();
  const o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 function quad(name,m,a,b,c,d){return mesh(name,m,[a,b,c,a,c,d]);}
 function beam(name,m,a,b,w,d=w){
  const t=b.clone().sub(a),o=new T.Mesh(new T.BoxGeometry(w,t.length(),d),m);
  o.name=name;o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),t.normalize());o.receiveShadow=true;root.add(o);return o;
 }
 function rod(name,m,a,b,r1,r2=r1,s=10){const t=b.clone().sub(a),o=new T.Mesh(new T.CylinderGeometry(r2,r1,t.length(),s),m);
  o.name=name;o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),t.normalize());o.receiveShadow=true;root.add(o);return o;}
 const l=roads[80].points.map(xy),a=l.at(-2),b=l.at(-3),len=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/len,(b[1]-a[1])/len],n=[-u[1],u[0]];
 function roadSection(i){
  const normal=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],ll=Math.hypot(dx,dz);return [-dz/ll,dx/ll];};
  const p=normal(l[i-1],l[i]),q=normal(l[i],l[i+1]),m=plus(p,q),k=Math.hypot(...m),bis=m.map(v=>v/k);
  const K=2.5/Math.max(.54,bis[0]*q[0]+bis[1]*q[1]);return plus(l[i],bis,-K);
 }
 const rA=roadSection(l.length-2),rB=roadSection(l.length-3),edge=t=>mix(rA,rB,t/len),walkP=(t,d)=>plus(edge(t),n,d);
 function surf(name,poly,m,offset){
  const o=new T.Mesh(terrainCover(poly,offset,(x,z)=>[x*.55,z*.55]),m);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 const stop=47.35,ww=1.88,south=frame.south,s0=south.at(-2),s1=south.at(-1),v0=[s1[0]-s0[0],s1[1]-s0[1]],l0=Math.hypot(...v0);
 const oldOut=[-v0[1]/l0,v0[0]/l0];if((s1[0]-frame.P[0])*oldOut[0]+(s1[1]-frame.P[1])*oldOut[1]<0)oldOut.forEach((v,i)=>oldOut[i]=-v);
 const begin=[plus(s1,oldOut,.148),plus(s1,oldOut,1.65)],end=[walkP(stop,.10),walkP(stop,ww)];
 const beginT=(s1[0]-rA[0])*u[0]+(s1[1]-rA[1])*u[1];
 function walkHeight(x,z){const dt=(x-s1[0])*u[0]+(z-s1[1])*u[1];return T.MathUtils.lerp(.119,.103,T.MathUtils.smoothstep(dt,.0,1.95));}
 const route=surf('Berblingerstraße · geschlossener Gehweg zwischen Gewerbe und Wohnhäusern',[begin[0],walkP(2.4,.10),end[0],end[1],walkP(2.4,ww),begin[1]],walk,.103);
 const pos=route.geometry.attributes.position;
 for(let i=0;i<pos.count;i++)pos.setY(i,h(pos.getX(i),pos.getZ(i))+walkHeight(pos.getX(i),pos.getZ(i)));
 pos.needsUpdate=true;route.geometry.computeVertexNormals();
 const curbs=[];
 let prev=s1;
 for(let t=beginT+.61;t<=stop+.61;t+=.61){
  const s=prev,q=walkP(Math.min(t,stop),0);prev=q;const len=Math.hypot(s[0]-q[0],s[1]-q[1]);if(len<.002)continue;
  const he=t>10.9&&t<32.8?.094:.139;const S=plus(s,n,.151),Q=plus(q,n,.151);
  const fade=t<1.6?T.MathUtils.lerp(.128,.139,Math.max(0,t)/1.6):he;
  mesh('Gehweg · einzelner Bordstein an der Werkstatt',stone,[Y(s,.028),Y(q,.028),Y(q,fade-.020),Y(s,.028),Y(q,fade-.020),Y(s,fade-.020),Y(s,fade-.020),Y(q,fade-.020),Y(Q,fade),Y(s,fade-.020),Y(Q,fade),Y(S,fade)]);
  curbs.push(mix(s,q,.5));
 }
 const drive=[walkP(10.9,ww),walkP(33.9,ww),[-131.47,-283.87],[-131.96,-280.68],[-140.5,-268.30],[-144.21,-266.0]];
 surf('Werkstatt · deutlich abgesetzter Pflasterhof',drive,pavers,.096);
 for(let t=11.2;t<33.7;t+=.244)
  beam('Werkstattzufahrt · schmale Reihe aus Granitsteinen',stone,Y(walkP(t,ww),.102),Y(walkP(t+.202,ww),.102),.068,.047);
 surf('Wohnseite · Grasstreifen hinter dem Gehweg',[walkP(34.15,ww),walkP(stop,ww),walkP(stop,ww+3.36),[-126.33,-293.72],[-129.8,-286.5],[-132.39,-284.19]],grass,.082);

 const turf=surf('Werkstatt · Schotter unter den Hecken',[walkP(34.50,ww+.16),walkP(stop,ww+.16),walkP(stop,ww+1.57),walkP(34.50,ww+1.90)],gravel,.096);
 const F0=[-131.98,-280.70],F1=[-140.51,-268.33],gL=Math.hypot(F1[0]-F0[0],F1[1]-F0[1]),g=[(F1[0]-F0[0])/gL,(F1[1]-F0[1])/gL],out=[-g[1],g[0]];
 const F=(u,y,o=0)=>V(F0[0]+u*g[0]+o*out[0],y,F0[1]+u*g[1]+o*out[1]);
 function box(name,m,u,y,d,w,H,D){
  const a=new T.Mesh(new T.BoxGeometry(w,H,D),m);a.name=name;a.position.copy(F(u,y,d));a.rotation.y=-Math.atan2(g[1],g[0]);a.receiveShadow=true;root.add(a);return a;
 }
 const gate0=F(3.21,0,.24),gy=Math.max(15.70,h(gate0.x,gate0.z)+.094),dy=Math.max(15.67,h(-136.36,-275.45)+.105);
 const openings=[[3.21,gy,3.83,4.14,'gate'],[7.01,dy,1.15,2.52,'door'],[11.53,17.09,2.77,1.36,'win'],[11.53,21.13,2.72,1.41,'win']];
 const outline=[[0,15.57],[gL,15.57],[gL,21.76],[gL*.5,24.53],[0,21.78]],rect=(u,y,w,H)=>[[u-w*.5,y],[u+w*.5,y],[u+w*.5,y+H],[u-w*.5,y+H]];
 const holes=openings.map(v=>rect(...v)),shape=v=>v.map(q=>new T.Vector2(...q)),tr=T.ShapeUtils.triangulateShape(shape(outline),holes.map(shape)).flat(),arr=[outline,...holes].flat();
 const skin=mesh('Werkstattgiebel · Blechfassade mit ausgesparten Öffnungen',metal,tr.map(i=>F(...arr[i])));
 const refs=[],jointPts=[];
 for(const [u,y,w,H,k] of openings){
  const cut=rect(u,y,w,H),d=-.224;
  refs.push({k,p:F(u,y+H*.5).toArray(),normal:out});
  for(let i=0;i<4;i++){const [a,b]=cut[i],[c,f]=cut[(i+1)%4];quad('Werkstatt · sichtbare Laibung',bright,F(a,b),F(c,f),F(c,f,d),F(a,b,d));}
  box('Werkstatt · dunkler Anschluss hinter der Zarge',black,u,y+H*.5,d,w-.012,H-.012,.079);
  if(k==='gate'){
   for(let j=0;j<7;j++)box('Werkstatttor · Sektion',bright,u,y+(j+.50)*H/7,d+.075,w-.074,H/7-.018,.088);
   for(let j=0;j<2;j++)for(let i=0;i<3;i++)box('Werkstatttor · einzelnes Sichtfenster',glass,u+w*((i+.5)/3-.5),y+H*(.596+j*.133),d+.132,w/3-.09,.347,.049);
   for(const z of [-1,1])box('Werkstatttor · Metallführung',zinc,u+z*(w*.5-.035),y+H*.5,d+.148,.061,H,.111);
   const v=[F(u-w/2,0,.73),F(u+w/2,0,.73),F(u+w/2,0,-.224),F(u-w/2,0,-.224)];
   v.forEach((p,i)=>p.y=i<2?h(p.x,p.z)+.100:Math.max(y-.011,h(p.x,p.z)+.100));
   quad('Werkstatttor · niveaugleiche Schwelle',stone,...v);
  }else if(k==='door'){
   box('Nebentür · anthrazitfarbenes Türblatt',black,u,y+H*.5,d+.091,w-.111,H-.093,.088);
   for(let i=0;i<4;i++)box('Nebentür · horizontaler Glasstreifen',glass,u+.036,y+H*(.21+i*.171),d+.143,w*.53,.168,.042);
   box('Nebentür · Griff',zinc,u+w*.31,y+1.056,d+.177,.044,.414,.082);
  }else{
   for(let i=0;i<2;i++)box('Werkstattfenster · tief sitzende Scheibe',glass,u+w*((i+.50)/2-.5),y+H*.5,d+.081,w/2-.078,H-.085,.046);
   for(const i of [-.5,0,.5])box('Werkstattfenster · tiefer dunkler Rahmen',black,u+w*i,y+H*.5,d+.119,.068,H,.087);
   for(const k of [.027,H-.027])box('Werkstattfenster · dunkle horizontale Zarge',black,u,y+k,d+.126,w,.072,.089);
   box('Werkstattfenster · schmale vorspringende Bank',zinc,u,y-.033,.033,w+.135,.064,.272);
  }
 }
 const ridge=gL*.5,top=u=>u<ridge?21.78+(24.53-21.78)*u/ridge:24.53+(21.76-24.53)*(u-ridge)/ridge;
 for(let x=.40;x<gL-.19;x+=.71){
  const es=openings.filter(([u,y,w])=>Math.abs(x-u)<w*.5+.047).map(v=>[v[1]-.042,v[1]+v[3]+.042]).sort((a,b)=>a[0]-b[0]);let from=15.64;
  for(const [y,e] of es){if(y>from+.045)box('Werkstatt · senkrechte Blechnaht',zinc,x,(y+from)*.5,.014,.018,y-from,.026);from=e;}
  if(top(x)>from+.05)box('Werkstatt · senkrechte Blechnaht',zinc,x,(top(x)+from)*.5,.014,.018,top(x)-from,.026);
 }
 for(const [i,j] of [[0,ridge],[ridge,gL]]){
  const a=F(i,top(i)+.016,-.024),b=F(j,top(j)+.016,-.024),c=F(j,top(j)+.047,.62),d=F(i,top(i)+.047,.62);
  quad('Werkstatt · durchgehender Giebelüberstand',black,a,b,c,d);
  beam('Werkstatt · gefalteter Dachabschluss',zinc,c,d,.098,.127);
  for(let u=i+.49;u<j-.18;u+=.93)beam('Werkstatt · sichtbarer Sparrenkopf',stone,F(u,top(u)-.096,.037),F(u,top(u)-.084,.571),.109,.110);
 }

 box('Werkstatt · kleine Wandleuchte über der Nebentür',zinc,6.91,21.58,.15,.289,.083,.237);
 const clusters=[0x304827,0x425835,0x476039,0x587044,0x647849,0x51673c].map(c=>new T.Color(c)),spr=new T.InstancedMesh(new T.IcosahedronGeometry(1,2),leaf,588),dummy=new T.Object3D();
 for(let i=0;i<14;i++){
  const t=34.78+i*.83,d=ww+.80+(i>8?.20:0),p=walkP(t,d),R=.37+.17*Math.sin(i*.48)**2,H=1.1+.44*Math.sin(i*.92)**2;
  for(let j=0;j<42;j++){
   const k=i*42+j,b=j*2.399963,dt=(j*.618033988)%1,s=Math.sqrt((j*.30172)%1),ring=Math.sin(Math.PI*dt)*s*R;
   dummy.position.copy(Y([p[0]+Math.cos(b)*ring,p[1]+Math.sin(b)*ring],.14+H*dt));dummy.scale.set(.107+.162*s,.128+.192*s,.14+.137*s);dummy.rotation.set(b*.1,b*.44,dt*3);dummy.updateMatrix();spr.setMatrixAt(k,dummy.matrix);spr.setColorAt(k,clusters[(i+j+Math.floor(dt*4))%clusters.length]);
  }
 }
 spr.name='Grundstücksgrenze · individuell gesetzte Heckenbüschel';spr.castShadow=true;spr.receiveShadow=true;root.add(spr);
 const basket=std(0x797e77,.71,.22),grit=streetMaterial('rock_wall_02',.77,.67,0x8c8a83);
 const L0=walkP(39.2,ww+.62),L1=walkP(44.6,ww+.62);
 beam('Gartenkante · schmale steingefüllte Gabione',grit,Y(L0,.554),Y(L1,.554),.94,.37);
 for(let i=0;i<=23;i++){
  const p=mix(L0,L1,i/23),r=plus(p,n,-.195);
  beam('Gabione · senkrechter Draht',basket,Y(r,.111),Y(r,1.013),.015);
 }
 for(let y=.175;y<1.04;y+=.095)beam('Gabione · waagrechter Draht',basket,Y(plus(L0,n,-.20),y),Y(plus(L1,n,-.20),y),.014);
 const fixtures=walkP(45.65,ww+.17),head=plus(fixtures,n,-.49);
 rod('Werkstattweg · konischer Laternenmast',zinc,Y(fixtures,.086),Y(fixtures,4.48),.064,.037,12);
 beam('Werkstattweg · gekrümmter Lampenarm',zinc,Y(fixtures,4.445),Y(head,4.55),.074);
 const lamp=new T.Mesh(new T.SphereGeometry(1,12,8),zinc);lamp.name='Werkstattweg · ovaler Leuchtenkopf';lamp.position.copy(Y(head,4.57));lamp.scale.set(.32,.107,.166);root.add(lamp);
 const cover=walkP(23.4,ww+2.28),y=h(...cover)+.102;
 rod('Werkstatthof · eingelassener Kontrollschacht',stone,V(cover[0],y-.021,cover[1]),V(cover[0],y+.005,cover[1]),.312,.312,23);
 root.userData.h89={begin,end,drive:[walkP(10.9,ww),walkP(33.9,ww)],refs,curbs,fixtures,axis:u};
}

function whiteHouse88({T,scene,roads,xy,h,terrainCover,streetMaterial}){
 const root=new T.Group();root.name='Berblingerstraße · weißes Haus mit grauem Vorbau';scene.add(root);
 const V=(x,y,z)=>new T.Vector3(x,y,z),std=(color,roughness=.81,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
 const pale=streetMaterial('plastered_wall',2.36,.41,0xe3e1d4),gray=streetMaterial('plastered_wall',2.36,.41,0xa7aaa8),
 gravel=streetMaterial('gravel_58',1.8,.53,0xa19a87),walk=streetMaterial('asphalt_04',2.8,.43,0xbbb8b1),pavers=streetMaterial('concrete_pavers',1.79,.65,0xcac0a4),
 lawn=streetMaterial('grass_path_2',2.42,.51,0x809253),stone=streetMaterial('rock_wall_02',1.15,.42,0xaea798);
 const trim=std(0xdadbd5,.61),dark=std(0x485052,.55,.31),metal=std(0x52636c,.59,.22),rail=std(0x373f3d,.58,.33),glass=std(0x697a7a,.21,.23),plinth=std(0xb1a99a),tile=streetMaterial('roof_tiles_14',2.40,.53,0x655f59),black=std(0x333632);
 const plus=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k],mix=(a,b,t)=>[T.MathUtils.lerp(a[0],b[0],t),T.MathUtils.lerp(a[1],b[1],t)];
 const Y=(p,y=0)=>V(p[0],h(...p)+y,p[1]),P=(a)=>[a.x,a.z];
 function basis(ax,az,bx,bz,nx,nz){
  const L=Math.hypot(bx-ax,bz-az),u=(bx-ax)/L,v=(bz-az)/L;return {L,u,v,n:[nx,nz],a:(s,y,d=0)=>V(ax+s*u+d*nx,y,az+s*v+d*nz)};
 }
 const F=basis(-114.91,-304.05,-117.42,-294.73,-.965,-.260),
       G=basis(-104.65,-306.81,-107.41,-300.66,-.912,-.409),
       U=basis(-116.48,-304.62,-118.05,-298.89,-.965,-.265);
 function mesh(name,m,pts,uv=pts.flatMap(p=>[p.x*.59,p.z*.59])){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(p=>p.toArray()),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 function faces(name,m,p){const a=mesh(name,m,[p[0],p[1],p[2],p[0],p[2],p[3]]);return a;}
 function box(B,name,m,u,y,d,w,H,D){
  const a=new T.Mesh(new T.BoxGeometry(w,H,D),m);a.name=name;a.position.copy(B.a(u,y,d));a.rotation.y=-Math.atan2(B.v,B.u);a.receiveShadow=true;root.add(a);return a;
 }
 function beam(name,m,a,b,w,d=w){
  const t=b.clone().sub(a),o=new T.Mesh(new T.BoxGeometry(w,t.length(),d),m);o.name=name;o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),t.normalize());o.receiveShadow=true;root.add(o);return o;
 }
 function rod(name,m,a,b,r1,r2=r1,s=10){const d=b.clone().sub(a),o=new T.Mesh(new T.CylinderGeometry(r2,r1,d.length(),s),m);
  o.name=name;o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.receiveShadow=true;root.add(o);return o;}
 const rect=(u,y,w,H)=>[[u-w*.5,y],[u+w*.5,y],[u+w*.5,y+H],[u-w*.5,y+H]], refs=[];
 function shell(B,name,m,out,openings){
  const shape=v=>v.map(q=>new T.Vector2(...q));
  const holes=openings.map(o=>rect(...o)),tr=T.ShapeUtils.triangulateShape(shape(out),holes.map(shape)).flat(),arr=[out,...holes].flat();
  const p=tr.map(i=>arr[i]);mesh(name,m,p.map(q=>B.a(...q)),p.flatMap(([u,y])=>[u*.64,y*.66]));
  for(const [u,y,w,H,k,N=1] of openings){
   const dep=k==='gate'?-.245:-.16,cut=rect(u,y,w,H);
   refs.push({name,k,p:B.a(u,y+H*.5).toArray(),normal:[...B.n]});
   for(let j=0;j<4;j++){
    const [a,b]=cut[j],[c,d]=cut[(j+1)%4];
    faces('Fensteranlage · tief modellierte Laibung',k==='gate'?gray:pale,[B.a(a,b),B.a(c,d),B.a(c,d,dep),B.a(a,b,dep)]);
   }
   box(B,'Öffnung · tiefer dunkler Montageanschluss',dark,u,y+H*.5,dep,w-.018,H-.018,.065);
   if(k==='gate'){
    box(B,'Garage · anthrazitfarbenes breites Tor',metal,u,y+H*.50,dep+.078,w-.10,H-.098,.071);
    for(let i=1;i<=5;i++)box(B,'Garage · waagrechte Torfuge',dark,u,y+H*i/6,dep+.119,w-.15,.012,.014);
    for(const side of [-1,1])box(B,'Garage · metallische Torführung',dark,u+side*(w*.5-.035),y+H*.5,dep+.144,.062,H,.11);
    box(B,'Garage · eingelassener Zuggriff',dark,u-.058,y+.885,dep+.136,.151,.034,.048);
    box(B,'Garage · bodenbündige Metallschwelle',dark,u,y+.008,.060,w,.023,.404);
    continue;
   }
   for(let j=0;j<N;j++){
    const x=u-w/2+w*(j+.50)/N;
    box(B,'Fenster/Tür · einzeln gerahmte Scheibe',glass,x,y+H*.50,dep+.052,w/N-.081,H-.101,.032);
    if(k==='shade'&&j===0){
     box(B,'Obergeschoss · halb gesenkter Rollladen',dark,x,y+H*.748,dep+.086,w/N-.083,H*.447,.043);
     for(let i=0;i<6;i++)box(B,'Rollladen · geformtes Profil',metal,x,y+H*(.56+i*.069),dep+.111,w/N-.091,.012,.015);
    }
   }
   for(let i=0;i<=N;i++)box(B,'Fenster · weißer Vertikalrahmen',trim,u+w*(i/N-.5),y+H*.50,dep+.120,.057,H,.069);
   for(const z of [.029,H-.029])box(B,'Fenster · weißer Querrahmen',trim,u,y+z,dep+.121,w,.059,.067);
   if(k==='door')box(B,'Hauseingang · Stahlgriff',silver88,u+w*.26,y+1.09,dep+.164,.035,.61,.098);
   else box(B,'Fenster · auskragende helle Bank',trim,u,y-.029,.052,w+.118,.061,.27);
  }
 }
 const silver88=std(0xa6acaa,.39,.45);
 const m0=F.a(5.3,0,.4),terraceY=h(m0.x,m0.z)+.49;
 const tt=F.L,top=5.07;
 const main=[[2.45,19.41,1.52,1.24,'shade',2],[6.68,19.25,1.68,1.38,'shade',2],[7.38,terraceY+.035,1.12,2.52,'door',1],[9.00,terraceY+.032,.92,2.22,'door',1]];
 shell(F,'Weißer Giebel · Ausschnitte am Obergeschoss und Eingang',pale,[[0,13.89],[tt,13.89],[tt,19.88],[top,23.25],[0,19.95]],main);
 const porch=[[1.22,15.95,1.54,1.26,'win',2],[3.59,15.86,1.03,1.18,'win',1],[4.67,14.18,.79,.53,'win',1]];
 shell(U,'Grauer Vorbau · ausgesparte Fenster',gray,[[0,13.88],[U.L,13.88],[U.L,19.17],[0,19.17]],porch);
 const sd=1.55,base=13.89,cap=19.17;
 for(const u of [0,U.L])faces('Grauer Vorbau · geschlossene Seitenfläche',gray,[U.a(u,base,0),U.a(u,base,-sd),U.a(u,cap,-sd),U.a(u,cap,0)]);
 faces('Grauer Vorbau · flaches Blechdach',metal,[U.a(-.054,cap+.037,.068),U.a(U.L+.054,cap+.037,.068),U.a(U.L+.054,cap+.037,-sd-.042),U.a(-.054,cap+.037,-sd-.042)]);
 beam('Grauer Vorbau · abgekantete Attika',dark,U.a(-.06,cap+.025,.076),U.a(U.L+.06,cap+.025,.076),.09);
 rod('Vorbau · schmales Regenfallrohr',silver88,U.a(2.27,14.03,.236),U.a(2.27,18.42,.236),.041);
 const gd=G.a(G.L*.5,0,.60),doorY=Math.max(15.43,h(gd.x,gd.z)+.094);
 shell(G,'Flachdachgarage · ausgespartes breites Tor',pale,[[0,15.23],[G.L,15.23],[G.L,18.13],[0,18.13]],[[G.L*.5,doorY,4.59,2.12,'gate']]);
 beam('Flachdachgarage · dunkle Dachkante',dark,G.a(-.089,18.15,.103),G.a(G.L+.09,18.15,.103),.083,.174);
 const a0=F.a(0,19.95),a1=F.a(tt,19.88),r0=F.a(top,23.25),r1=V(-106.08,23.25,-294.87),f0=V(-104.08,19.92,-299.16),f1=V(-108.09,19.88,-290.53);
 for(const [V1,V2,V3,V4] of [[a0,r0,r1,f0],[a1,r0,r1,f1]]){
  const f=V1.clone().lerp(V2,.5),g=V4.clone().lerp(V3,.5),u=V1.clone().sub(V2).setY(0).normalize(),p=V1.clone().addScaledVector(u,.235).add(V(0,-.045,0));
  faces('Weißes Haus · dunkle kleinteilige Dachziegel',tile,[p,V2,V3,V4.clone().addScaledVector(u,.235).add(V(0,-.045,0))]);
  const za=f.clone().sub(g).setY(0).normalize();
  const top1=p.clone().addScaledVector(za,.295),top2=V2.clone().addScaledVector(za,.295);
  faces('Dach · geschlossene Untersicht im Überstand',plinth,[p,V2,top2,top1]);
  beam('Giebel · dunkel abgesetzter Ortgang',black,top1,top2,.143,.151);
 }
 beam('Dach · dunkler First',dark,r0.clone().add(V(0,.084,0)),r1.clone().add(V(0,.084,0)),.128,.111);
 const cp=r0.clone().lerp(r1,.54).add(V(-.20,-.61,-1.06));
 const chimney=new T.Mesh(new T.BoxGeometry(.37,1.24,.49),gray);chimney.name='Dach · verputzter Kaminschacht';chimney.position.copy(cp);root.add(chimney);
 const cb=new T.Mesh(new T.BoxGeometry(.53,.102,.64),stone);cb.name='Dach · Überstand der Kaminabdeckung';cb.position.copy(cp).add(V(0,.649,0));root.add(cb);
 const TL=6.50,TR=tt+.45,wT=1.95;
 box(F,'Eingang · auskragender betonierter Podestboden',plinth,(TL+TR)*.5,terraceY-.096,wT/2,TR-TL,.213,wT);
 const rodRun=(u,d,v,e)=>{
  const y=terraceY,segments=Math.max(1,Math.ceil(Math.hypot(u-v,d-e)/.135));
  beam('Eingang · oberer Handlauf',rail,F.a(u,y+1.01,d),F.a(v,y+1.01,e),.054);
  beam('Eingang · unterer Geländerrahmen',rail,F.a(u,y+.143,d),F.a(v,y+.143,e),.034);
  for(let i=0;i<=segments;i++){
   const k=i/segments,x=T.MathUtils.lerp(u,v,k),z=T.MathUtils.lerp(d,e,k);
   beam('Eingang · einzelne senkrechte Geländerstrebe',rail,F.a(x,y+(i===0||i===segments?0:.14),z),F.a(x,y+.984,z),i===0||i===segments?.046:.022);
  }
 };
 rodRun(TL,wT-.05,TR,wT-.05);rodRun(TR,wT-.05,TR,.09);
 for(let i=0;i<3;i++){
  const origin=F.a(TL-(i+.55)*.32,0,1.15),sl=h(origin.x,origin.z)+.052,hi=terraceY-i*.16;
  if(hi>sl+.035)box(F,'Eingang · seitliche einzelne Podeststufe',plinth,TL-(i+.55)*.32,(hi+sl)*.5,1.16,.325,hi-sl,1.50);
 }
 // Continuous southern pedestrian edge, shared with the adjoining 0.87 mesh.
 const l=roads[80].points.map(xy),a=l.at(-2),b=l.at(-3),len=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/len,(b[1]-a[1])/len],n=[-u[1],u[0]];
 function roadSection(i){
  const normal=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],ll=Math.hypot(dx,dz);return [-dz/ll,dx/ll];};
  const p=normal(l[i-1],l[i]),q=normal(l[i],l[i+1]),m=plus(p,q),k=Math.hypot(...m),bis=m.map(v=>v/k);
  const K=2.5/Math.max(.54,bis[0]*q[0]+bis[1]*q[1]);return plus(l[i],bis,-K);
 }
 const rA=roadSection(l.length-2),rB=roadSection(l.length-3),edge=t=>mix(rA,rB,t/len),walkP=(t,d)=>plus(edge(t),n,d);
 function ground(name,m,poly,dy){const z=new T.Mesh(terrainCover(poly,dy,(x,z)=>[x*.55,z*.55]),m);z.name=name;z.receiveShadow=true;root.add(z);return z;}
 const t0=47.35,t1=78.15,front0=55.4,front1=72.6,ww=1.88;
 ground('Wohnseite · verlängerter Gehweg bis zur gelben Garage',walk,[walkP(t0,.10),walkP(t1,.10),walkP(t1,ww),walkP(t0,ww)],.103);
 const ap=[walkP(front0,ww),walkP(front1,ww),P(G.a(.12,0,.10)),P(G.a(G.L-.11,0,.10)),P(U.a(.15,0,.15)),P(U.a(U.L-.17,0,.28)),P(F.a(tt+.83,0,wT+.13))];
 ground('Weißes Haus · durchgehend gepflasterte Auffahrt',pavers,ap,.096);
 // Running-bond pavers are individual pieces above the shared
 // terrain-following bed; narrow joints remain visible at street height.
 const stoneCenters=[],p0=walkP(front0,ww),pD=.170,pU=.264;
 function insideDrive(x,z){
  let inside=false;
  for(let i=0,j=ap.length-1;i<ap.length;j=i++){
   const [ax,az]=ap[i],[bx,bz]=ap[j];
   if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)inside=!inside;
  }
  return inside;
 }
 for(let r=0;r<111;r++)for(let i=-1;i<79;i++){
  const p=plus(plus(p0,u,(i+.5*(r%2))*pU),n,(r+.5)*pD);
  if(![-1,1].every(dx=>[-1,1].every(dz=>insideDrive(...plus(plus(p,u,dx*.124),n,dz*.077)))))continue;
  stoneCenters.push([p,r,i]);
 }
 const pavingMat=std(0xffffff,.91),blocks=new T.InstancedMesh(new T.BoxGeometry(.251,.018,.156),pavingMat,stoneCenters.length);
 const stride=new T.Object3D(),shadesP=[0xa29987,0xaaa18f,0xa69b85,0xb0a591,0xa39e92,0xb0a898,0xa49b8b].map(c=>new T.Color(c)),rotM=new T.Matrix4();
 for(const [i,[p,j,k]] of stoneCenters.entries()){
  const x1=Y(plus(p,u,-.12)),x2=Y(plus(p,u,.12)),side1=Y(plus(p,n,-.073)),side2=Y(plus(p,n,.073));
  const X=x2.sub(x1).normalize(),Z=side2.sub(side1).normalize(),up=Z.clone().cross(X).normalize();
  if(up.y<0)up.negate();
  rotM.makeBasis(X,up,X.clone().cross(up).normalize());stride.position.copy(Y(p,.106));stride.quaternion.setFromRotationMatrix(rotM);stride.updateMatrix();
  blocks.setMatrixAt(i,stride.matrix);blocks.setColorAt(i,shadesP[((j*13+k*7+j*k)%shadesP.length+shadesP.length)%shadesP.length]);
 }
 blocks.name='Auffahrt · einzelne Pflastersteine im Halbverband';blocks.receiveShadow=true;root.add(blocks);
 const border=walkP(front1+.15,ww+.26);
 ground('Weißes Haus · schmaler Pflanzstreifen zwischen Nachbarn',lawn,[border,walkP(t1,ww),walkP(t1,ww+3.1),P(G.a(-.35,0,1.9)),P(G.a(-.12,0,.21))],.071);
 const curb=[];
 for(let t=t0;t<t1-.02;t+=.61){
  const end=Math.min(t+.599,t1),s=walkP(t,0),q=walkP(end,0),S=walkP(t,.143),Q=walkP(end,.143);
  const low=t>front0-.42&&t<front1+.42,top=low?.105:.147;
  const ab=Y(s,.027),bb=Y(q,.027),c=Y(q,top-.026),d=Y(s,top-.026),e=Y(S,top),f=Y(Q,top);
  mesh('Wohnseite · verlängerter einzeln gesetzter Bord',plinth,[ab,bb,c,ab,c,d,d,c,f,d,f,e]);curb.push(mix(s,q,.5));
 }
 const plants=[[-120.9,-301.8,.71,1.19],[-121.6,-298.9,1.18,.96],[-120.0,-294.7,1.04,1.4],[-118.2,-303.93,.80,1.46],[-116.3,-304.79,.69,.62],
  [-117.17,-315.74,.52,.78],[-114.93,-314.93,.44,1.12],[-112.82,-314.08,.46,.99],[-109.98,-313.34,.49,1.22],[-107.57,-312.32,.40,1.37]];
 const fi=new T.InstancedMesh(new T.IcosahedronGeometry(1,2),std(0xffffff,.91),plants.length*48),o=new T.Object3D();
 const shades=[0x476237,0x5b7143,0x7d8b55,0x546942,0x8e9b64,0x4c603e].map(c=>new T.Color(c));
 for(const [i,[x,z,r,H]] of plants.entries()){
  for(let j=0;j<48;j++){
   const b=j*2.399963,t=(j*.618033988)%1,s=Math.sqrt((j*.30172)%1),ring=Math.sin(Math.PI*t)*s*r;
   o.position.copy(Y([x+Math.cos(b)*ring,z+Math.sin(b)*ring],.14+H*t));o.scale.set(.135+.21*s,.134+.226*s,.14+.23*s);o.rotation.set(b*.1,b*.44,t*3);o.updateMatrix();fi.setMatrixAt(i*48+j,o.matrix);fi.setColorAt(i*48+j,shades[(i+j+Math.floor(t*4))%shades.length]);
  }
 }
 fi.name='Vorgarten · gestaffelte Sträucher und Formgehölze';fi.castShadow=true;fi.receiveShadow=true;root.add(fi);
 for(const p of [walkP(63.3,ww+2.82),walkP(65.81,ww+3.84)]){
  const y=h(...p)+.102;rod('Pflaster · runder heller Schachtdeckel',plinth,V(p[0],y-.021,p[1]),V(p[0],y+.006,p[1]),.32,.32,23);
 }
 const channel=walkP(72.0,ww+.38),cy=h(...channel)+.101;
 const gutter=new T.Mesh(new T.BoxGeometry(.34,.020,.24),metal);gutter.name='Auffahrt · schmales Entwässerungsgitter';gutter.position.set(channel[0],cy,channel[1]);gutter.rotation.y=-Math.atan2(u[1],u[0]);root.add(gutter);
 for(let j=0;j<6;j++){const p=plus(channel,u,(j-2.5)*.043);beam('Auffahrt · einzelne Roststrebe',silver88,V(plus(p,n,.10)[0],cy+.014,plus(p,n,.10)[1]),V(plus(p,n,-.10)[0],cy+.014,plus(p,n,-.10)[1]),.018);}
 ground('Vorbau · schmaler Kiesstreifen im Pflaster',gravel,[[-118.9,-304.5],[-118.5,-304.68],[-119.37,-300.93],[-119.95,-300.78]],.106);
 // Adjacent house's visible south-facing module field, approximated
 // from the same streetside image; keep glass parallel to the LoD2 roof.
 const pr=V(-96.29,23.76,-327.43),qr=V(-83.22,23.76,-322.48),pvU=qr.clone().sub(pr).normalize();
 const dr=V(-98.04,21.07,-322.81).sub(pr).normalize(),pvUp=dr.clone().cross(pvU).normalize();
 if(pvUp.y<0)pvUp.negate();
 const PV=(u,d,y)=>pr.clone().addScaledVector(pvU,u).addScaledVector(dr,d).addScaledVector(pvUp,y);
 const solar=new T.InstancedMesh(new T.BoxGeometry(1,1,1),std(0xffffff,.35,.34),32),rim=new T.InstancedMesh(new T.BoxGeometry(1,1,1),silver88,32);
 const tr=new T.Object3D(),pvm=new T.Matrix4().makeBasis(pvU,pvUp,pvU.clone().cross(pvUp).normalize());
 const pc=[0x243b52,0x2d4556,0x344c5f,0x283d50].map(c=>new T.Color(c));let jpv=0;
 for(let r=0;r<4;r++)for(let i=0;i<8;i++){
  const u=1.42+i*1.48,d=.96+r*.94;
  tr.quaternion.setFromRotationMatrix(pvm);tr.position.copy(PV(u,d,.141));tr.scale.set(1.405,.031,.889);tr.updateMatrix();solar.setMatrixAt(jpv,tr.matrix);solar.setColorAt(jpv,pc[(i+2*r+r*i)%pc.length]);
  tr.position.copy(PV(u,d,.103));tr.scale.set(1.448,.041,.927);tr.updateMatrix();rim.setMatrixAt(jpv,tr.matrix);jpv++;
 }
 solar.name='Nachbarhaus · 32 angenäherte Solarmodule';rim.name='Nachbarhaus · Modulrahmen';solar.receiveShadow=rim.receiveShadow=true;root.add(rim,solar);
 root.userData.h88={refs,stoneCount:stoneCenters.length,checks:[walkP(front0,ww),walkP(front1,ww)],join:[walkP(t1,.14),walkP(t1,ww)],curb};
}

function berblingerHouse87({T,scene,roads,xy,h,terrainCover,streetMaterial}){
 const root=new T.Group();root.name='Berblingerstraße · Wohngiebel und gelbe Doppelgarage';scene.add(root);
 const V=(x,y,z)=>new T.Vector3(x,y,z),std=(color,roughness=.81,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
 const gray=streetMaterial('plastered_wall',2.24,.24,0x64666a), render=streetMaterial('plastered_wall',2.1,.44,0xdac271),light=std(0xcfd2c4),line=std(0x515352),black=std(0x383c3c,.61,.27),silver=std(0xa6aca9,.44,.49),door=std(0xb4bdba,.64,.19),plinth=std(0x918c84),glass=std(0x5e7180,.21,.23),deep=std(0x403e38,.88);
 const gravel=streetMaterial('gravel_58',1.8,.53,0xb7b5a5),walk=streetMaterial('asphalt_04',2.8,.43,0xbbb8b1), pavers=streetMaterial('concrete_pavers',1.79,.65,0xa7a49f),lawn=streetMaterial('grass_path_2',2.42,.51,0x84945a);
 const tiles=streetMaterial('roof_tiles_14',2.35,.49,0x6a6867);
 const plus=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k],mix=(a,b,t)=>[T.MathUtils.lerp(a[0],b[0],t),T.MathUtils.lerp(a[1],b[1],t)];
 const Y=(p,y=0)=>V(p[0],h(...p)+y,p[1]),P=(a)=>[a.x,a.z];
 function basis(ax,az,bx,bz){
  const L=Math.hypot(bx-ax,bz-az),u=(bx-ax)/L,v=(bz-az)/L,n=[-v,u];
  if(n[0]>0)n.forEach((v,i)=>n[i]=-v);
  return {L,u,v,n,a:(s,y,d=0)=>V(ax+s*u+d*n[0],y,az+s*v+d*n[1])};
 }
 const F=basis(-94.50,-332.21,-98.04,-322.81),G=basis(-94.99,-336.61,-97.48,-329.94);
 function mesh(name,m,pts,uv=pts.flatMap(p=>[p.x*.59,p.z*.59])){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(p=>p.toArray()),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 function box(B,name,m,u,y,d,w,H,D){
  const a=new T.Mesh(new T.BoxGeometry(w,H,D),m);a.name=name;a.position.copy(B.a(u,y,d));a.rotation.y=-Math.atan2(B.v,B.u);a.receiveShadow=true;root.add(a);return a;
 }
 function beam(name,m,a,b,w,d=w){
  const t=b.clone().sub(a),o=new T.Mesh(new T.BoxGeometry(w,t.length(),d),m);o.name=name;o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),t.normalize());o.receiveShadow=true;root.add(o);return o;
 }
 function rod(name,m,a,b,r1,r2=r1,s=10){const d=b.clone().sub(a),o=new T.Mesh(new T.CylinderGeometry(r2,r1,d.length(),s),m);
  o.name=name;o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.receiveShadow=true;root.add(o);return o;}
 const rect=(u,y,w,H)=>[[u-w*.5,y],[u+w*.5,y],[u+w*.5,y+H],[u-w*.5,y+H]], refs=[];
 function shell(B,name,m,out,openings){
  const shape=v=>v.map(q=>new T.Vector2(...q));
  const holes=openings.map(o=>rect(...o)),tr=T.ShapeUtils.triangulateShape(shape(out),holes.map(shape)).flat(),arr=[out,...holes].flat();
  const p=tr.map(i=>arr[i]);mesh(name,m,p.map(q=>B.a(...q)),p.flatMap(([u,y])=>[u*.64,y*.66]));
  for(const [u,y,w,H,k,N=1] of openings){
   const dep=k==='open'?-.25:k==='closed'?-.24:-.16,cut=rect(u,y,w,H);
   refs.push({name,k,p:B.a(u,y+H*.5).toArray(),normal:[...B.n]});
   for(let j=0;j<4;j++){
    const [a,b]=cut[j],[c,d]=cut[(j+1)%4];
    mesh('Öffnung · tiefe Laibung',k==='open'?deep:k==='closed'?render:light,[B.a(a,b),B.a(c,d),B.a(c,d,dep),B.a(a,b),B.a(c,d,dep),B.a(a,b,dep)],[0,0,1,0,1,1,0,0,1,1,0,1]);
   }
   if(k==='open'||k==='closed'){
    for(const s of [-1,1])box(B,'Doppelgarage · Laufschiene',silver,u+s*(w*.5-.041),y+H*.5,dep+.14,.078,H,.113);
    box(B,'Doppelgarage · obere graue Torzarge',silver,u,y+H-.045,dep+.12,w,.088,.128);
    if(k==='open'){
     box(B,'Offene Garage · Innenboden',plinth,u,y-.027,-2.14,w-.05,.068,4.2);
     box(B,'Offene Garage · Rückwand',deep,u,y+H*.51,-4.21,w-.026,H+.06,.106);
     for(const s of [-1,1])box(B,'Offene Garage · innere Wange',deep,u+s*(w*.5-.016),y+H*.51,-2.22,.086,H+.06,4.02);
     box(B,'Offene Garage · Innenraumdecke',deep,u,y+H+.023,-2.18,w-.026,.078,4.14);
    }else{
     box(B,'Flügel der geschlossenen Garage',door,u,y+H*.50,dep+.078,w-.10,H-.098,.071);
     for(const dx of [-.5,0,.5])box(B,'Garagentor · feine Stehfuge',silver,u+dx*(w-.11),y+H*.51,dep+.122,.013,H-.14,.017);
     box(B,'Garagentor · mittiger Griff',black,u+.032,y+1.00,dep+.149,.146,.039,.043);
    }
    const a=B.a(u-w/2,0,1.14),b=B.a(u+w/2,0,1.14),c=B.a(u+w/2,0,-.25),d=B.a(u-w/2,0,-.25);
    const Q=[a,b,c,d].map((p,j)=>p.setY(j<2?h(p.x,p.z)+.099:Math.max(y-.029,h(p.x,p.z)+.099)));
    mesh('Doppelgarage · flache Rampe vom Pflaster zur Schwelle',plinth,[Q[0],Q[1],Q[2],Q[0],Q[2],Q[3]]);
    for(const [x,z] of [[0,3],[1,2]]){
     const A=Q[x].clone().setY(h(Q[x].x,Q[x].z)+.098),D=Q[z].clone().setY(h(Q[z].x,Q[z].z)+.098);
     mesh('Garagenschwelle · geschlossener Seitenanschluss',plinth,[A,D,Q[z],A,Q[z],Q[x]]);
    }
   }else{
    box(B,'Fenster/Tür · tiefe dunkle Fuge',black,u,y+H*.5,dep,w-.018,H-.018,.061);
    for(let j=0;j<N;j++){
     const x=u-w/2+w*(j+.5)/N;
     box(B,'Fenster/Tür · Scheibe',glass,x,y+H*.50,dep+.052,w/N-.081,H-.101,.032);
     if(k==='shutter'){
      box(B,'Fenster · fast geschlossener Rollladen',door,x,y+H*.58,dep+.081,w/N-.087,H*.785,.040);
      for(let i=0;i<15;i++)box(B,'Rollladen · horizontale Lamelle',silver,x,y+H*(.225+i*.047),dep+.105,w/N-.091,.012,.017);
     }
    }
    for(let i=0;i<=N;i++)box(B,'Fenster/Tür · Leibungsprofil senkrecht',black,u+w*(i/N-.5),y+H*.5,dep+.128,.061,H,.070);
    for(const z of [.027,H-.027])box(B,'Fenster/Tür · Leibungsprofil waagrecht',black,u,y+z,dep+.128,w,.056,.070);
    if(k!=='door'&&k!=='shutter')box(B,'Fenster · vorspringende Bank',plinth,u,y-.03,.048,w+.142,.073,.28);
    if(k==='door')box(B,'Haustür · senkrechte Griffstange',silver,u+.245,y+1.03,dep+.157,.023,.70,.061);
   }
  }
 }
 const low=[[4.90,14.23,.99,2.38,'door',1],[6.68,15.10,1.02,1.00,'win',2],[8.46,15.12,1.04,1.27,'win',2]];
 const high=[[3.06,17.92,1.17,1.38,'shutter',1],[4.72,17.92,1.23,1.38,'shutter',1],[6.42,17.92,1.24,1.39,'shutter',1],[4.94,21.10,.66,.72,'win',1],[5.98,21.04,.67,.72,'win',1]];
 const ridge=5.11,roofAt=u=>u<ridge?20.83+2.93*u/ridge:23.76-(23.76-21.07)*(u-ridge)/(F.L-ridge);
 shell(F,'Wohnhaus · heller unterer Giebel mit Öffnungen',light,[[0,13.87],[F.L,13.87],[F.L,17.38],[0,17.38]],low);
 shell(F,'Wohnhaus · grauer Plattengiebel mit Öffnungen',gray,[[0,17.38],[F.L,17.38],[F.L,21.07],[ridge,23.76],[0,20.83]],high);
 // Panel joints and siding remain interrupted through each opening.
 function seams(B,opens,y0,y1,step,m){
  for(let y=y0;y<=y1+.001;y+=step){
   let u=.022,max=F.L-.022;
   while(max>0&&roofAt(max)<y+.06)max-=.035;
   while(u<max&&roofAt(u)<y+.06)u+=.035;
   for(const a of [...opens].sort((a,b)=>a[0]-b[0])){
    const [p,base,w,H]=a;if(y<base-.028||y>base+H+.025)continue;
    const l=p-w*.5-.024,r=p+w*.5+.024;
    if(l>u&&u<max)box(B,'Giebel · horizontale Fassadenfuge',m,(u+Math.min(l,max))*.5,y,.007,Math.min(l,max)-u,.009,.014);
    u=Math.max(u,r);
   }
   if(u<max)box(B,'Giebel · horizontale Fassadenfuge',m,(u+max)*.5,y,.007,max-u,.009,.014);
  }
 }
 seams(F,low,14.10,17.33,.142,plinth);seams(F,high,17.38,23.15,1.41,line);
 for(const u of [.98,2.51,4.01,5.51,7.06,8.52]){
  let cursor=17.39,top=roofAt(u)-.09;
  for(const [x,y,w,H] of [...high].sort((a,b)=>a[1]-b[1]))if(Math.abs(u-x)<w/2+.03){
   if(y>cursor+.018)box(F,'Plattengiebel · senkrechte Fuge',line,u,(y+cursor)*.5,.008,.012,y-cursor,.013);cursor=y+H+.022;
  }
  if(top>cursor+.018)box(F,'Plattengiebel · senkrechte Fuge',line,u,(top+cursor)*.5,.008,.012,top-cursor,.013);
 }
 const GarageH=G.L;
 const streetTop=u=>T.MathUtils.lerp(16.54,20.66,u/GarageH);
 const openU=2.12,closedU=4.88,gateY=u=>{const a=G.a(u,0,.28);return Math.max(14.135,h(a.x,a.z)+.076);};
 const garage=[[openU,gateY(openU),2.52,2.10,'open'],[closedU,gateY(closedU),2.47,2.17,'closed']];
 shell(G,'Gelbe Garage · zwei getrennte Toröffnungen',render,[[0,13.82],[GarageH,13.82],[GarageH,20.66],[0,16.54]],garage);
 const K=basis(-94.99,-336.61,-86.56,-333.43),J=basis(-97.48,-329.94,-95.61,-329.23);
 shell(K,'Gelbe Garage · niedrige seitliche Putzfläche',render,[[0,13.82],[K.L,13.82],[K.L,16.54],[0,16.54]],[]);
 shell(J,'Gelbe Garage · hohe Stirn des Pultdachs',render,[[0,13.82],[J.L,13.82],[J.L,20.66],[0,20.66]],[]);
 const gg=[V(-94.99,16.54,-336.61),V(-86.56,16.54,-333.43),V(-87.95,18.81,-329.74),V(-94.50,18.81,-332.21),V(-95.61,20.66,-329.23),V(-97.48,20.66,-329.94)];
 const roofShape=gg.map(q=>new T.Vector2(q.x,q.z)),roofTri=T.ShapeUtils.triangulateShape(roofShape,[]).flat().map(i=>gg[i].clone().add(V(0,.039,0)));
 mesh('Gelbe Garage · durchgehendes geneigtes Pultdach',tiles,roofTri);
 const A=G.a(-.22,streetTop(0)-.12,.24),B=G.a(G.L+.11,streetTop(G.L)+.042,.24),C=G.a(G.L,streetTop(G.L)+.038,-.012),D=G.a(0,streetTop(0)+.039,-.012);
 mesh('Garage · schmale Dachauskragung',tiles,[A,B,C,A,C,D]);
 beam('Garage · dunkle Ortgangblende',black,A,B,.147,.152);
 const topA=F.a(-.22,20.72,.35),topB=F.a(ridge,23.91,.37),topC=F.a(F.L+.22,20.95,.35);
 const vA=F.a(0,20.83,.012),vB=F.a(ridge,23.76,.012),vC=F.a(F.L,21.07,.012);
 mesh('Wohngiebel · lückenlose Dachuntersicht',light,[vA,vB,topB,vA,topB,topA,vB,vC,topC,vB,topC,topB]);
 for(const [a,b] of [[topA,topB],[topB,topC]]){
  beam('Wohngiebel · gedoppelter dunkler Ortgang',black,a,b,.149,.246);
  beam('Wohngiebel · heller unterer Abschluss',silver,a.clone().add(V(0,-.103,0)),b.clone().add(V(0,-.103,0)),.065,.11);
 }
 const railingFrom=2.27,railingTo=6.98;
 box(F,'Eingang · goldgelbe Balkonblende',render,(railingFrom+railingTo)*.5,17.66,1.48,railingTo-railingFrom,.69,.204);
 box(F,'Eingang · auskragende Untersicht',light,(railingFrom+railingTo)*.5,17.39,.68,railingTo-railingFrom,.158,1.71);
 box(F,'Balkon · Abdeckung der Brüstung',plinth,(railingFrom+railingTo)*.5,18.004,1.48,railingTo-railingFrom+.032,.076,.24);
 for(let i=0;i<=9;i++){
  const u=T.MathUtils.lerp(railingFrom,railingTo,i/9);
  beam('Balkon · schlanker Metallpfosten',black,F.a(u,18.025,1.48),F.a(u,18.262,1.48),.031);
 }
 beam('Balkon · Metallhandlauf',black,F.a(railingFrom,18.27,1.48),F.a(railingTo,18.27,1.48),.063);
 const flower=std(0xffffff,.82),fi=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),flower,116),obj=new T.Object3D();
 const flowerColors=[0x94415b,0x6e3f62,0x9b5b79,0xc58295,0x315133,0x4e6941].map(n=>new T.Color(n));
 for(let b=0;b<2;b++){
  const x=b?6.48:5.72;
  box(F,'Balkon · länglicher Pflanzkasten',black,x,18.005,1.36,.71,.205,.251);
  for(let i=0;i<58;i++){
   const j=i+b*58,t=(i*.618033988)%1,s=(i*.311283+b*.57)%1;
   obj.position.copy(F.a(x+(t-.5)*.81,18.12+.242*s,1.38+.17*Math.sin(i*9.3)+.085*s));obj.scale.set(.040+.021*t,.038+.029*s,.034+.030*t);obj.updateMatrix();
   fi.setMatrixAt(j,obj.matrix);fi.setColorAt(j,flowerColors[(i+b+Math.floor(s*7))%flowerColors.length]);
  }
 }
 fi.name='Balkon · rosa Blüten mit Blattwerk';root.add(fi);
 const downpipe=(B,u,yt)=>{const a=B.a(u,0,.23),y=h(a.x,a.z);
 rod('Wohngiebel · Fallrohr',silver,B.a(u,y+.19,.23),B.a(u,yt,.23),.054,.054);};
 downpipe(F,F.L-.11,20.90);downpipe(G,.12,16.49);
 const l=roads[80].points.map(xy),a=l.at(-2),b=l.at(-3),len=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/len,(b[1]-a[1])/len],n=[-u[1],u[0]];
 // Same road section interpolation as the draped carriageway. This keeps
 // the drawn kerb outside the two exact side edges at the OSM bend.
 function roadSection(i){
  const normal=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],ll=Math.hypot(dx,dz);return [-dz/ll,dx/ll];};
  const p=normal(l[i-1],l[i]),q=normal(l[i],l[i+1]),m=plus(p,q),k=Math.hypot(...m),bis=m.map(v=>v/k);
  const K=2.5/Math.max(.54,bis[0]*q[0]+bis[1]*q[1]);return plus(l[i],bis,-K);
 }
 const rA=roadSection(l.length-2),rB=roadSection(l.length-3),edge=t=>mix(rA,rB,t/len),walkP=(t,d)=>plus(edge(t),n,d);
 function ground(name,m,poly,dy){const z=new T.Mesh(terrainCover(poly,dy,(x,z)=>[x*.55,z*.55]),m);z.name=name;z.receiveShadow=true;root.add(z);return z;}
 const t0=78.15,t1=107.65,front0=83.65,front1=100.15,ww=1.88;
 const sidewalk=ground('Wohnseite · durchgehender Gehweg',walk,[walkP(t0,.10),walkP(t1,.10),walkP(t1,ww),walkP(t0,ww)],.103);
 const ap=[walkP(front0,ww),walkP(front1,ww),[-94.28,-337.41],[-94.99,-336.65],[-97.65,-330.13],[-98.19,-322.68],[-100.14,-320.86]];
 const apron=ground('Einfahrt · gepflasterter Garagen- und Eingangshof',pavers,ap,.096);
 const curb=[];
 for(let t=t0;t<t1-.02;t+=.61){
  const end=Math.min(t+.599,t1),s=walkP(t,0),q=walkP(end,0),S=walkP(t,.143),Q=walkP(end,.143);
  const low=t>front0-.42&&t<front1+.42,top=low?.105:.147;
  const ab=Y(s,.027),bb=Y(q,.027),c=Y(q,top-.026),d=Y(s,top-.026),e=Y(S,top),f=Y(Q,top);
  mesh('Wohnseite · einzeln geformter Bordstein',plinth,[ab,bb,c,ab,c,d,d,c,f,d,f,e]);curb.push(mix(s,q,.5));
 }
 // Light granite separator lies on the boundary, not across the road.
 for(let t=front0;t<front1;t+=.202){
  const s=walkP(t,ww),e=walkP(t+.177,ww);
  beam('Einfahrt · einzelne helle Granitzeile',light,Y(s,.102),Y(e,.102),.102,.044);
 }
 const soil=[walkP(t0,ww),walkP(front0-.02,ww),[-100.14,-320.86],[-98.04,-322.70],[-97.6,-319.10],[-100.05,-313.93]];
 ground('Vorgarten · Pflanzstreifen zwischen Zufahrt und Gehweg',lawn,soil,.081);
 const mids=[walkP(83.45,3.55),walkP(84.04,3.95),walkP(85.34,4.88),walkP(86.1,5.55)],
       X=walkP(84.18,5.23);
 const island=Array.from({length:36},(_,i)=>{const a=i/36*Math.PI*2;return plus(plus(X,u,1.82*Math.cos(a)),n,1.52*Math.sin(a));});
 ground('Vorgarten · gerundete Kiesinsel im Pflaster',gravel,island,.115);
 for(let i=0;i<island.length;i++){
  const a=island[i],b=island[(i+1)%island.length];
  beam('Kiesinsel · einzelne Einfassung',plinth,Y(a,.124),Y(b,.124),.113,.079);
 }
 const leaf=new T.InstancedMesh(new T.IcosahedronGeometry(1,2),std(0xffffff,.91),571),fol=[0x475f35,0x566d41,0x637b42,0x738a4e,0x3e572d,0x5b7645].map(c=>new T.Color(c));
 let k=0;
 function foliage(p,count,R,H,form){
  for(let j=0;j<count;j++){
   const t=(j*.6180339888)%1,b=(j*.7548776662)%1,a=j*2.39996323;
   const boost=form==='cone'?Math.pow(1-t,.59):Math.sin(Math.PI*t)*.81+.14;
   const pa=plus(p,[Math.cos(a),Math.sin(a)],R*boost*(.26+.73*b));
   obj.position.copy(Y(pa,.11+t*H));obj.rotation.set(t*1.35,a*.14,b*.6);
   const v=.12+.22*b;obj.scale.set(v,v*(form==='cone'?1.64:.82),v*.83);obj.updateMatrix();leaf.setMatrixAt(k,obj.matrix);leaf.setColorAt(k,fol[(j+k+Math.floor(t*13))%fol.length]);k++;
  }
 }
 for(const [i,p] of mids.entries())foliage(p,42,.37+i*.074,.49+i*.13,'round');
 for(let i=0;i<6;i++)foliage(walkP(101.65+i*.62,ww+.40+i*.21),48,.25+i*.042,1.25+.27*Math.sin(i*1.76)+i*.09,'cone');
 const trunk=walkP(84.3,5.50),d0=Y(trunk,.12),d1=Y(trunk,1.99),d2=Y(plus(trunk,n,.14),2.5);
 rod('Vorgarten · Hochstamm auf Kiesinsel',deep,d0,d1,.073,.043);rod('Vorgarten · oberer Stamm',deep,d1,d2,.04,.027);
 for(let i=0;i<5;i++){
  const a=i/5*Math.PI*2;
  rod('Vorgarten · verzweigter Ast',deep,d1,Y(plus(trunk,[Math.cos(a),Math.sin(a)],.61),2.48-.12*Math.sin(a)),.03,.016);
 }
 for(let j=0;j<115;j++){
  const th=j*2.399,rr=Math.sqrt((j*.61803)%1),t=(j*.3817216)%1,p=plus(trunk,[Math.cos(th),Math.sin(th)],1.03*rr);
  obj.position.copy(Y(p,2.26+Math.sqrt(1-rr*rr)*t*.67));obj.scale.set(.19+.15*t,.13+.07*t,.20+.133*t);
  obj.rotation.set(th*.01,th*.14,rr);obj.updateMatrix();leaf.setMatrixAt(k,obj.matrix);leaf.setColorAt(k,fol[(j+Math.floor(rr*14))%fol.length]);k++;
 }
 leaf.count=k;leaf.name='Vorgarten · einzelne Blattbüschel und Nadelgehölze';leaf.castShadow=true;leaf.receiveShadow=true;root.add(leaf);
 // Small public street fixture seen next to the hedge, not in the driveway.
 const mast=walkP(101.45,ww+.27),head=plus(mast,n,-.49);
 rod('Wohnseite · leicht konischer Laternenmast',silver,Y(mast,.086),Y(mast,4.67),.062,.037,12);
 const dome=std(0xc1c6be,.44,.30),o=new T.Mesh(new T.SphereGeometry(1,12,8),dome);
 o.name='Wohnseite · gerundetes Leuchtengehäuse';o.position.copy(Y(head,4.72));o.scale.set(.38,.115,.188);o.rotation.y=Math.atan2(n[1],-n[0]);root.add(o);
 beam('Wohnseite · kurzer Laternenarm',silver,Y(mast,4.63),Y(head,4.72),.076);
 const drainPts=[walkP(89.25,ww+1.82),walkP(95.66,ww+1.51)];
 for(const p of drainPts){const y=h(...p)+.101;rod('Einfahrt · eingelassener runder Deckel',plinth,V(p[0],y-.026,p[1]),V(p[0],y+.006,p[1]),.312,.312,22);rod('Einfahrt · Deckelrand',black,V(p[0],y-.013,p[1]),V(p[0],y+.003,p[1]),.336,.336,22);}
 root.userData.h87={refs,ap,curb,mast,checks:[walkP(front0,ww),walkP(front1,ww)],roadPoints:[edge(t0),edge(t1)]};
}

function timberHall86({T,scene,city,h,terrainCover,streetMaterial}){
 const row=id=>city.find(a=>a[0]==='DEBW_001000'+id);
 if(!row('ic3kb')||!row('pJB0j'))return;
 const root=new T.Group();root.name='Berblingerstraße · Holzhalle mit vier Toren';scene.add(root);
 const V=(x,y,z)=>new T.Vector3(x,y,z),std=(color,roughness=.81,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
 const backing=streetMaterial('wood_58',1.68,.46,0x92847c),battenM=std(0xffffff,.91),gold=std(0xa88152,.82),dim=std(0x64615a,.94),bright=std(0xe5ddd0,.62),al=std(0xb9bdb8,.58,.34),shade=std(0x444948,.78),metal=std(0xaaaead,.63,.24),glass=std(0x687976,.24,.31);
 const facadeConcrete=streetMaterial('plastered_wall',1.6,.36,0xd4cab8);
 const red=std(0x9d4439,.68,.19),red2=std(0xab5042,.61,.20),redSide=std(0x873930,.69,.19),redEdge=std(0x783c34,.67,.21);
 function mesh(name,m,pts,uv=pts.flatMap(p=>[p.x*.59,p.z*.59])){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(p=>p.toArray()),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 function bar(name,m,a,b,w,d){
  const p=b.clone().sub(a),o=new T.Mesh(new T.BoxGeometry(w,p.length(),d),m);o.name=name;o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),p.normalize());o.receiveShadow=true;root.add(o);return o;
 }
 function rod(name,m,a,b,r1,r2=r1){
  const t=b.clone().sub(a),o=new T.Mesh(new T.CylinderGeometry(r2,r1,t.length(),11),m);o.name=name;o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),t.normalize());o.receiveShadow=true;root.add(o);return o;
 }
 function box(B,name,m,u,y,d,w,H,D){
  const a=new T.Mesh(new T.BoxGeometry(w,H,D),m);a.name=name;a.position.copy(B.a(u,y,d));a.rotation.y=-Math.atan2(B.v,B.u);a.receiveShadow=true;root.add(a);return a;
 }
 function pts(r,j){let p=r[3][j][1][0];return Array.from({length:p.length/3},(_,i)=>V(...p.slice(i*3,i*3+3)));}
 const ref=V(-161.0,18,-293.4),ranges=[],apertures=[];
 function wall(r,index,lookups,style='silver'){
  const p=pts(r,index),a=p[0],pair=p.reduce((q,b)=>Math.hypot(b.x-a.x,b.z-a.z)>Math.hypot(q.x-a.x,q.z-a.z)?b:q,p[1]),L=Math.hypot(pair.x-a.x,pair.z-a.z);
  if(L<.025)return null;
  const u=(pair.x-a.x)/L,v=(pair.z-a.z)/L,ex=(r[0].endsWith('pJB0j')?V(-161.9,18,-290.15):ref),nu=(ex.x-a.x)*(-v)+(ex.z-a.z)*u>0?1:-1,n=[nu*v,-nu*u];
  const B={u,v,L,n,a:(s,y,d=0)=>V(a.x+s*u+d*n[0],y,a.z+s*v+d*n[1])};
  const get=(p)=>[(p.x-a.x)*u+(p.z-a.z)*v,p.y];
  const shell=p.map(get),shape=xy=>xy.map(x=>new T.Vector2(...x)),bottom=Math.min(...p.map(a=>a.y)),top=xx=>{
   let H=bottom;
   for(let i=0;i<shell.length;i++){const a=shell[i],b=shell[(i+1)%shell.length];if((xx>=Math.min(a[0],b[0])&&xx<=Math.max(a[0],b[0]))&&Math.abs(a[0]-b[0])>1e-4)H=Math.max(H,T.MathUtils.lerp(a[1],b[1],(xx-a[0])/(b[0]-a[0])));}
   return H;
  };
  if(Math.max(...p.map(a=>a.y))-bottom<.31)return B;
  const opens=lookups.map(([s,y,w,H,k,N])=>{
   const a=B.a(s,0,.06);return [s,y===null?Math.max(bottom+.074,h(a.x,a.z)+.079):y,w,H,k,N];
  });
  const rect=(u,y,w,H)=>[[u-w*.5,y],[u+w*.5,y],[u+w*.5,y+H],[u-w*.5,y+H]],holes=opens.map(a=>rect(...a));
  const indices=T.ShapeUtils.triangulateShape(shape(shell),holes.map(shape)).flat(),verts=[shell,...holes].flat(),g=indices.map(i=>verts[i]);
  const name='Holzhalle · ausgesparte Fassadenfläche '+r[0].slice(-5)+' '+index;
  mesh(name,backing,g.map(q=>B.a(...q)),g.flatMap(([x,y])=>[x*.57,y*.57]));
  for(const [u,y,w,H,k,N] of opens){
   const dep=k==='gate'?-.305:-.148,p=rect(u,y,w,H);apertures.push({name,k,p:B.a(u,y+H*.5).toArray(),normal:n});
   for(let j=0;j<4;j++){
    const [a,b]=p[j],[c,d]=p[(j+1)%4];
    mesh('Öffnung · tiefe Holzlaibung',k==='gate'?gold:dim,[B.a(a,b),B.a(c,d),B.a(c,d,dep),B.a(a,b),B.a(c,d,dep),B.a(a,b,dep)]);
   }
   box(B,'Öffnung · dunkler Anschluss hinter der Rahmenebene',shade,u,y+H*.5,dep,w-.018,H-.018,.065);
   if(k==='gate'){
    const band=y+H*.47;
    for(let i=0;i<11;i++)box(B,'Tor · abgesetztes Stahlpaneel',metal,u,y+H*(i+.50)/11,dep+.075,w-.08,H/11-.018,.082);
    for(let i=0;i<N;i++)box(B,'Tor · einzelnes getöntes Sichtfeld',glass,u-w/2+(i+.50)*w/N,band,dep+.125,w/N-.106,.325,.045);
    for(const j of [-1,1]){
     box(B,'Tor · beidseitige Metallführung',al,u+j*(w/2-.039),y+H*.5,dep+.119,.068,H,.118);
     box(B,'Tor · seitlicher tragender Holzpfosten',gold,u+j*(w/2+.088),y+H*.5,.030,.139,H+.09,.201);
    }
    const p0=B.a(u-w/2,0,.31),p1=B.a(u+w/2,0,.31),p2=B.a(u+w/2,0,-.22),p3=B.a(u-w/2,0,-.22);
    const all=[p0,p1,p2,p3].map(p=>p.setY(Math.max(y-.068,h(p.x,p.z)+.053)));
    mesh('Tor · bodennahe Betonschwelle',facadeConcrete,[all[0],all[1],all[2],all[0],all[2],all[3]]);
   }else{
    for(let i=0;i<N;i++)box(B,'Fenster · einzelne, eingelassene Scheibe',glass,u+w*((i+.50)/N-.5),y+H*.5,dep+.057,w/N-.095,H-.09,.037);
    for(let i=0;i<=N;i++)box(B,'Fenster · heller vertikaler Rahmen',bright,u-w*.5+w*i/N,y+H*.5,dep+.115,.062,H,.111);
    for(const z of [.029,H-.029])box(B,'Fenster · heller Querrahmen',bright,u,y+z,dep+.119,w,.058,.111);
    box(B,'Fenster · hervorstehende Fensterbank',bright,u,y-.037,.063,w+.17,.075,.36);
   }
  }
  // Individually shaded boards, with a warm sheltered strip beneath
  // the roof and more silver-grey oxidation on the lower outer front.
  if(L>1){
   const count=Math.ceil(L/.159),w=L/count;
   for(let i=0;i<count;i++){
    const xx=w*(i+.5),bot=bottom+.011,roof=top(xx)-.025;if(roof-bot<.10)continue;
    const gaps=opens.filter(([u,y,l])=>Math.abs(xx-u)<(l+w)*.5+.009).map(v=>[v[1]-.018,v[1]+v[3]+.019]).sort((a,b)=>a[0]-b[0]);
    const cols=[];let y=bot;
    for(const [p,q] of gaps){if(p-y>.053)cols.push([y,Math.min(p,roof)]);y=Math.max(y,q);}
    if(roof-y>.052)cols.push([y,roof]);
    for(const [start,end] of cols)for(let k=0;k<6;k++){
     const dt=(Math.sin(i*3.449+index)*.078);
     const q=T.MathUtils.lerp(start,end,k===0?0:k/6+dt),r=T.MathUtils.lerp(start,end,k===5?1:(k+1)/6+dt);
     if(r-q>.040)ranges.push({B,x:xx,q,r,w,seed:i+index*131,weather:style,roof,bottom});
    }
   }
  }
  return B;
 }
 const main=row('ic3kb'),annex=row('pJB0j');
 const M=new Map(),W=new Map();
 for(let i=0;i<17;i++){
  const ops=i===15?[[5.92,null,4.23,3.54,'gate',6]]:
   i===2?[[2.16,16.75,2.01,1.10,'win',2]]:
   i===1?[[1.25,17.00,1.20,.95,'win',2],[1.37,19.18,1.03,1.02,'win',2]]:
   i===6?[[2.05,16.72,1.27,.87,'win',2],[3.58,19.87,1.17,1.03,'win',2]]:[];
  M.set(i,wall(main,i,ops,[0,1,3,6,7].includes(i)?'gold':'silver'));
 }
 for(let i=0;i<4;i++){
  const ops=i===1?[[1.18,null,1.62,3.15,'gate',2],[4.20,null,2.88,3.42,'gate',4],[8.46,null,3.00,3.45,'gate',4]]:[];
  W.set(i,wall(annex,i,ops,i===1?'gold':'silver'));
 }
 const boards=new T.InstancedMesh(new T.BoxGeometry(1,1,1),battenM,ranges.length),dummy=new T.Object3D();
 for(const [i,{B,x,q,r,w,seed,weather,roof,bottom}] of ranges.entries()){
  const t=Math.sin(seed*48.172+2)*12784.23,brightness=.76+.40*(t-Math.floor(t));
  const c0=new T.Color(weather==='gold'?0xa58157:0x716b64),c1=new T.Color(weather==='gold'?0xc69b65:0xb6a48f);
  const c=c0.lerp(c1,T.MathUtils.smoothstep(((q+r)*.5-bottom)/(roof-bottom),.20,.95)).multiplyScalar(brightness);
  dummy.position.copy(B.a(x,(q+r)*.5,.037));dummy.rotation.set(0,-Math.atan2(B.v,B.u),0);
  dummy.scale.set(w-.016,r-q,.039+.031*(t-Math.floor(t)));dummy.updateMatrix();boards.setMatrixAt(i,dummy.matrix);boards.setColorAt(i,c);
 }
 boards.name='Holzhalle · senkrechte verwitterte Einzelbretter';boards.receiveShadow=true;root.add(boards);

 function surfaceRoof(r,index,m){
  const p=pts(r,index),shape=p.map(q=>new T.Vector2(q.x,q.z)),ix=T.ShapeUtils.triangulateShape(shape,[]),g=ix.flatMap(a=>a.map(i=>p[i].clone().add(V(0,.026,0))));
  mesh('Holzhalle · rotes Blech nach amtlichem Dachprofil',m,g);
  const slope=new T.Plane().setFromCoplanarPoints(p[0],p[1],p[2]);
  if(Math.abs(slope.normal.y)<.2)return;
  // Clip standing ridges to each official roof polygon in a roof-aligned frame.
  const ux=.912,uz=.410,wx=-uz,wz=ux,at=p.map(q=>[q.x*ux+q.z*uz,q.x*wx+q.z*wz]);
  const low=Math.min(...at.map(q=>q[0])),hi=Math.max(...at.map(q=>q[0]));
  const on=(u,w)=>{const x=u*ux+w*wx,z=u*uz+w*wz,y=-(slope.constant+slope.normal.x*x+slope.normal.z*z)/slope.normal.y;return V(x,y+.059,z);};
  for(let u=low+.11;u<hi-.035;u+=.281){
   const hits=[];
   for(let i=0;i<at.length;i++){
    const [x,w]=at[i],[b,c]=at[(i+1)%at.length];if(u>=Math.min(x,b)&&u<Math.max(x,b)&&Math.abs(b-x)>.001)hits.push(T.MathUtils.lerp(w,c,(u-x)/(b-x)));
   }
   hits.sort((a,b)=>a-b);
   for(let i=1;i<hits.length;i+=2)if(hits[i]-hits[i-1]>.10)bar('Dach · einzeln geformter Blechfalz',redSide,on(u,hits[i-1]+.014),on(u,hits[i]-.014),.031,.033);
  }
  if(index===18)bar('Dach · kantige rote Firstkappe',redEdge,p[0].clone().add(V(0,.069,0)),p[4].clone().add(V(0,.069,0)),.154,.093);
 }
 for(const i of [17,18,19,20])surfaceRoof(main,i,i===19?redSide:red);
 surfaceRoof(annex,4,red2);
 // Close the visible height difference between the shed ridge and
 // the higher main roof with folded flashing along the original junction.
 const j0=V(-167.23,21.459,-294.45),j1=V(-155.29,21.459,-289.10);
 const k0=j0.clone().add(V(0,.154,-.118)),k1=j1.clone().add(V(0,.154,-.118));
 mesh('Dach · gekantetes rotes Anschlussblech am Pultdach',redSide,[j0,j1,k1,j0,k1,k0]);
 mesh('Dach · überdeckte obere Kehle',redSide,[k0,k1,k1.clone().add(V(.067,.022,-.205)),k0,k1.clone().add(V(.067,.022,-.205)),k0.clone().add(V(.067,.022,-.205))]);

 function eave(B,h0,h1,depth){
  const A=B.a(0,h0,.032),D=B.a(B.L,h1,.032),P=B.a(0,h0-.11,depth),Q=B.a(B.L,h1-.11,depth);
  mesh('Traufe · überstehendes rotes Profilblech',red2,[A,D,Q,A,Q,P]);
  bar('Traufe · rote Stirnblende',redEdge,P.clone().add(V(0,-.04,0)),Q.clone().add(V(0,-.04,0)),.121,.158);
  rod('Traufe · durchgehende Zinkrinne',al,P.clone().add(V(0,-.125,.025)),Q.clone().add(V(0,-.125,.025)),.067,.067);
  for(let u=.49;u<B.L-.14;u+=1.02){
   const y=T.MathUtils.lerp(h0,h1,u/B.L)-.155;
   bar('Traufe · sichtbarer Holzsparren',gold,B.a(u,y,.018),B.a(u,y-.074,depth-.06),.099,.123);
  }
 }
 eave(M.get(15),21.24,21.24,.59);eave(W.get(1),20.23,20.24,.76);eave(M.get(2),20.25,20.25,.48);
 const east=M.get(6),p=east.a(2.40,0,.205),base=h(p.x,p.z);
 rod('Giebelseite · freistehendes verzinktes Abluftrohr',al,p.clone().setY(base+.38),p.clone().setY(22.23),.097,.097);
 rod('Abluftrohr · oberer Rohrkragen',dim,p.clone().setY(22.14),p.clone().setY(22.25),.11,.11);
 for(const y of [17.12,19.29,21.07])bar('Abluftrohr · Wandabstandshalter',al,east.a(2.40,y,-.014),east.a(2.40,y,.21),.056,.058);
 const rain=M.get(2),edge=rain.a(.21,0,.36),s=h(edge.x,edge.z);
 rod('Hofseite · Fallrohr am rechten Fassadenknick',al,edge.clone().setY(s+.19),edge.clone().setY(19.72),.061,.061);
 rod('Fallrohr · gekröpfter Zulauf',al,edge.clone().setY(19.72),rain.a(.21,20.04,.52),.061,.061);
 function ground(name,m,poly,dy){const z=new T.Mesh(terrainCover(poly,dy,(x,z)=>[x*.53,z*.53]),m);z.name=name;z.receiveShadow=true;root.add(z);return z;}
 const apron=[[-178.08,-295.98],[-168.47,-291.68],[-156.44,-286.30],[-151.28,-284.04],[-154.14,-276.9],[-159.80,-276.3],[-167.85,-279.29],[-181.11,-286.91]];
 const apr=ground('Hof · helle Betonplatte vor den vier Toren',facadeConcrete,apron,.071);
 const skirt=[apron[4],[-151.82,-273.64],[-152.05,-270.13],[-156.2,-268.4],[-164.44,-272.33],[-174.48,-274.31],[-184.2,-279.47],apron[7],apron[6],apron[5]];
 ground('Hof · flacher Kiesanschluss zum Holzplatz',streetMaterial('gravel_58',2.45,.41,0xc0ad8e),skirt,.065);
 const shade2=std(0x969184,.9);
 for(const [a,b] of [[[-174.63,-294.45],[-177.81,-285.42]],[[-165.12,-290.35],[-168.66,-279.54]],[[-158.76,-287.46],[-162.16,-277.44]]]){
  const L=Math.hypot(a[0]-b[0],a[1]-b[1]),x=(b[1]-a[1])/L*.017,z=(a[0]-b[0])/L*.017;
  ground('Betonplatte · eingeschnittene Dehnfuge',shade2,[[a[0]+x,a[1]+z],[b[0]+x,b[1]+z],[b[0]-x,b[1]-z],[a[0]-x,a[1]-z]],.075);
 }
 root.userData.hall86={apertures,boardCount:ranges.length,land:[-164.61,-281.26],apron};
}

function berblingerDetail85({T,scene,h,terrainCover,streetMaterial,frame}){
 if(!frame)return;const {P,poly,north,south,C,mix,plus}=frame;
 const root=new T.Group();root.name='Berblingerstraße · Einmündung und Holzplatz';scene.add(root);
 const V=(x,y,z)=>new T.Vector3(x,y,z),std=(color,roughness=.81,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
 const concrete=streetMaterial('plastered_wall',1.45,.30,0xd7d0bc);
 const walk=streetMaterial('asphalt_04',2.4,.43,0xacc0bf),grass=streetMaterial('grass_path_2',2.7,.34,0x95ac72);
 const gravel=streetMaterial('gravel_58',2.4,.4,0xd0c3a9),street=streetMaterial('asphalt_02',3.3,.33,0xb4ac9f);
 const zinc=std(0xbcc0bc,.39,.45),dark=std(0x747a72,.57,.45),milk=std(0xece7cc,.36,.19),iron=std(0x53514b,.65,.34);
 const Y=(p,y=0)=>V(p[0],h(...p)+y,p[1]),at=(p,y=0)=>V(p[0],y,p[1]);
 function mesh(name,m,pts,uv){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(p=>p.toArray()),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 function surf(name,ps,m,offset){
  const o=new T.Mesh(terrainCover(ps,offset,(x,z)=>[x*.60,z*.60]),m);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 function segment(name,m,a,b,g){
  const d=b.clone().sub(a),o=new T.Mesh(g(d.length()),m);o.name=name;o.position.copy(a).lerp(b,.5);
  o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.receiveShadow=true;root.add(o);return o;
 }
 const bar=(n,m,a,b,w,d)=>segment(n,m,a,b,l=>new T.BoxGeometry(w,l,d)),
 rod=(n,m,a,b,r1,r2=r1,s=10)=>segment(n,m,a,b,l=>new T.CylinderGeometry(r2,r1,l,s));
 surf('Berblingerstraße · durchgehende texturierte Fahrbahn',poly,street,.035);
 function normal(A,B){
  const dx=B[0]-A[0],dz=B[1]-A[1],L=Math.hypot(dx,dz);const u=[-dz/L,dx/L];
  return (u[0]*(A[0]-P[0])+u[1]*(A[1]-P[1]))>0?u:u.map(v=>-v);
 }
 function offset(path,fn){
  return path.map((p,i)=>plus(p,normal(path[Math.max(0,i-1)], path[Math.min(i+1,path.length-1)]),fn(i/(path.length-1))));
 }
 const curbPts=[];
 function curb(path,name,southSide){
  for(let i=1;i<path.length;i++){
   const A=path[i-1],B=path[i],L=Math.hypot(A[0]-B[0],A[1]-B[1]),n=normal(A,B),jmax=Math.max(1,Math.ceil(L/.7));
   for(let j=0;j<jmax;j++){
    const p=mix(A,B,j/jmax+.006/jmax),q=mix(A,B,(j+1)/jmax-.006/jmax),
     pp=plus(p,n,.165),qq=plus(q,n,.165);
    const dip=southSide&&i>=5&&i<=12,top=dip?.078:.128;
    const a=Y(p,.028),b=Y(q,.028),c=Y(q,top-.026),d=Y(p,top-.026),
     e=Y(plus(p,n,.043),top),f=Y(plus(q,n,.043),top),g=Y(pp,top),k=Y(qq,top);
    const v=[a,b,c,a,c,d,d,c,f,d,f,e,e,f,k,e,k,g];mesh(name,concrete,v,v.flatMap((p,j)=>[j%3*.45,p.y*.6]));
    curbPts.push(mix(p,q,.5));
   }
  }
 }
 curb(north,'Holzplatz · einzeln gesetzter Kurvenbord',false);
 curb(south,'Wohnseite · niedriger abgesenkter Bord',true);
 const grassOuter=offset(north,u=>1.15+2.25*Math.sin(Math.PI*u));
 surf('Holzplatz · Gras zwischen Bord und Kieshof',offset(north,()=>.151).concat([...grassOuter].reverse()),grass,.124);
 const turn=offset(north,()=>1.76).slice(0,5);
 surf('Schnellstraße · schmaler Gehstreifen am Mast',offset(north,()=>.157).slice(0,5).concat([...turn].reverse()),walk,.134);
 const G=[[-165.5,-279],[-153.2,-284],[-145.1,-274.1],[-145.4,-269.1]];
 surf('Holzplatz · geschotterte Einfahrt',grassOuter.concat([...G].reverse()),gravel,.048);
 surf('Berblingerstraße · Gehweg auf der Wohnseite',offset(south,()=>.148).concat(offset(south,u=>1.44+.21*u).reverse()),walk,.119);
 const L=plus(north[4],normal(north[3],north[5]),.60),base=h(...L)+.108;
 rod('Einmündung · leicht konischer Zinkmast',zinc,at(L,base),at(L,base+6.32),.077,.044,14);
 rod('Einmündung · Mastfuß mit Schutzmanschette',dark,at(L,base),at(L,base+.24),.108,.099,12);
 const E=plus(L,frame.A,.16),end=plus(E,[-.905,.425],.69);
 bar('Langfeldleuchte · kurzer geneigter Ausleger',zinc,at(L,base+6.27),at(E,base+6.34),.092,.095);
 const hood=(name,m,a,b,width,height)=>{
  const o=new T.Mesh(new T.BoxGeometry(Math.hypot(a[0]-b[0],a[1]-b[1]),height,width),m);o.name=name;o.position.copy(at(mix(a,b,.5),base+6.40));o.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);root.add(o);return o;
 };
 hood('Langfeldleuchte · abgeflachtes Gehäuse',zinc,E,end,.305,.132);
 hood('Langfeldleuchte · eingelassene Streuscheibe',milk,mix(E,end,.12),mix(E,end,.94),.239,.034).position.y-=.072;
 // The leafy screen on the residential side is behind the footway, not
 // inside its clearance envelope. Its canopy is deliberately uneven.
 const H0=plus(south.at(-1),normal(south.at(-2),south.at(-1)),2.22),
    H1=plus(south.at(-8),normal(south.at(-9),south.at(-7)),2.77);
 const foot=std(0xbab4a5,.85),leafMat=std(0xffffff,.93),foliage=new T.InstancedMesh(new T.IcosahedronGeometry(1,2),leafMat,286);
 const F=[0x304326,0x405932,0x4c6031,0x526a34,0x3c502a,0x587044].map(x=>new T.Color(x)),leafDummy=new T.Object3D();
 for(let i=0;i<14;i++){
  const p=mix(H0,H1,i/14),q=mix(H0,H1,(i+1)/14);
  bar('Gartengrenze · niedrige Sockelabdeckung',foot,Y(p,.18),Y(q,.18),.22,.31);
 }
 for(let i=0;i<286;i++){
  const rr=Math.sin(i*37.32+4)*22417.5439,t=rr-Math.floor(rr),k=(i%21+.5)/21;
  const p=plus(mix(H0,H1,k),normal(south.at(-2),south.at(-1)),.78*(t-.5)),H=2.1+.60*Math.cos(9*k)+.33*Math.sin(22*k);
  leafDummy.position.copy(Y(p,.31+t*H));leafDummy.scale.set(.18+.21*t,.20+.25*(1-t),.22+.26*t);leafDummy.rotation.set(t*1.6,t*8.9,t*8.1);leafDummy.updateMatrix();
  foliage.setMatrixAt(i,leafDummy.matrix);foliage.setColorAt(i,F[(i+Math.floor(t*13))%F.length]);
 }
 foliage.name='Wohnseite · in der Höhe abgestufte Laubhecke';foliage.castShadow=true;foliage.receiveShadow=true;root.add(foliage);
 const k=plus(L,C,.56),back=new T.Mesh(new T.BoxGeometry(1.05,.167,.043),zinc);
 back.name='Berblingerstraße · blaues Straßenschild am Mast';back.position.copy(at(k,base+2.29));back.rotation.y=-Math.atan2(C[1],C[0]);root.add(back);
 const skin=new T.TextureLoader().load('./data/berblinger-schild.png');skin.colorSpace=T.SRGBColorSpace;
 const plate=new T.MeshBasicMaterial({map:skin});const z=[-C[1],C[0]];
 for(const sign of [-1,1]){
  const o=new T.Mesh(new T.PlaneGeometry(1.023,.146),plate);o.name='Berblingerstraße · Schildschrift';o.position.copy(at(plus(k,z,.027*sign),base+2.29));o.rotation.y=back.rotation.y+(sign===1?0:Math.PI);root.add(o);
 }
 const lids=[plus(P,frame.B,4.81),plus(plus(P,C,9.34),[-C[1],C[0]],.51)];
 for(const p of lids){
  const y=h(...p)+.041;rod('Fahrbahn · Gussring',iron,at(p,y-.017),at(p,y+.008),.355,.355,24);
  rod('Fahrbahn · eingelassener runder Schachtdeckel',dark,at(p,y-.012),at(p,y+.011),.282,.282,24);
  for(let i=-2;i<=2;i++){const a=i*.092,x=Math.sqrt(.255**2-a*a);bar('Schachtdeckel · Gusssteg',iron,V(p[0]-x,y+.016,p[1]+a),V(p[0]+x,y+.016,p[1]+a),.019,.015);}
 }
 // Visible stacks annotate the 2023 panorama, rather than permanent site objects.
 const bary=normal(north[8],north[11]),along=[bary[1],-bary[0]],bark=std(0xffffff,.90),wood=std(0xffffff,.91);
 const logs=[],seed=(i)=>{const q=Math.sin(i*53.176+4.4)*15637.2511;return q-Math.floor(q);};
 for(let pile=0;pile<5;pile++){
  const center=plus(plus(north[9],bary,2.05+pile*.078),along,(pile-1)*1.12);
  for(let j=0;j<4;j++)for(let i=0;i<5-j;i++){
   const id=pile*26+9*j+i,p=plus(center,along,(i-(4-j)*.5)*.177+(seed(id)-.5)*.037);
   const r=.068+seed(id+260)*.034,H=.67+seed(id+349)*.41,diff=(seed(id+76)-.5)*.12;
   const a=plus(p,bary,-H*.5),b=plus(plus(p,bary,H*.5),along,diff),y=h(...p)+.15+j*.159+seed(id+44)*.035;
   logs.push([at(a,y),at(b,y+(seed(id+37)-.5)*.13),r,id]);
  }
 }
 const barkInst=new T.InstancedMesh(new T.CylinderGeometry(.91,1,1,7,1,true),bark,logs.length),ends=new T.InstancedMesh(new T.CylinderGeometry(.89,.97,1,7),wood,logs.length*2),o=new T.Object3D();
 const bcol=[0x554330,0x705543,0x443d32,0x857259,0x624f3c].map(c=>new T.Color(c)),ecol=[0x987346,0xc0a074,0x866747,0xaf865b,0xa38958].map(c=>new T.Color(c));
 function inst(mesh,i,p,q,r,matCol){
  const d=q.clone().sub(p);o.position.copy(p).lerp(q,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.clone().normalize());o.scale.set(r,d.length(),r);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,matCol);
 }
 for(const [i,[p,q,r,id]] of logs.entries()){
  const d=q.clone().sub(p).normalize();inst(barkInst,i,p,q,r,bcol[id%bcol.length]);
  inst(ends,2*i,p.clone().addScaledVector(d,-.006),p.clone().addScaledVector(d,.022),r,ecol[id%ecol.length]);
  inst(ends,2*i+1,q.clone().addScaledVector(d,-.018),q.clone().addScaledVector(d,.005),r*.92,ecol[(id+2)%ecol.length]);
 }
 barkInst.name='Holzplatz · 70 einzelne Scheite mit Rinde';ends.name='Holzplatz · separat sichtbares Stirnholz';barkInst.castShadow=ends.castShadow=true;root.add(barkInst,ends);
 root.userData.berblinger85={P,poly,L,lids,curbPts,logCount:logs.length};
}

function schnellstrasseHall84({T,scene,city,roads,xy,h,terrainCover,streetMaterial}){
 const row=city.find(o=>o[0]==='DEBW_001000c21zG');if(!row)return;
 const root=new T.Group();root.name='An der Schnellstraße · Werkhalle mit Außentreppe';scene.add(root);
 const V=(x,y,z)=>new T.Vector3(x,y,z),std=(c,roughness=.72,metalness=.1)=>new T.MeshStandardMaterial({color:c,roughness,metalness,side:T.DoubleSide});
 const clad=std(0xb9c1c2),gable=std(0xc9cecd),silver=std(0xbec5c2,.49,.42),shadow=std(0x3c4748),white=std(0xdfe2dc),skin=std(0xa6ada9),glass=std(0x617680,.19,.28),rubber=std(0x3e4543),step=std(0x909a96,.68,.34);
 const panels=std(0x779096,.42,.23);panels.transparent=true;panels.opacity=.73;panels.depthWrite=false;
 const asphalt=streetMaterial('asphalt_04',3.15,.42,0xd3cabb);
 const conc=streetMaterial('plastered_wall',1.25,.47,0xa9a89f);
 function basis(ax,az,bx,bz,nx,nz){
  const L=Math.hypot(bx-ax,bz-az),u=(bx-ax)/L,v=(bz-az)/L;
  return {L,u,v,n:[nx,nz],a:(s,y,d=0)=>V(ax+s*u+d*nx,y,az+s*v+d*nz)};
 }
 const E=basis(-196.52,-266.89,-214.53,-291.62,.8086,-.5887);
 const F=basis(-213.37,-254.55,-196.52,-266.89,.5909,.8068);
 const getY=(B,u,d)=>{const a=B.a(u,0,d);return h(a.x,a.z);}, refs=[];
 function mesh(name,m,pts,uv){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(p=>p.toArray()),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 function box(B,name,m,u,y,d,w,H,D){
  const a=new T.Mesh(new T.BoxGeometry(w,H,D),m);a.name=name;a.position.copy(B.a(u,y,d));a.rotation.y=-Math.atan2(B.v,B.u);a.receiveShadow=true;root.add(a);return a;
 }
 function beam(name,m,a,b,w,d=w){
  const t=b.clone().sub(a),o=new T.Mesh(new T.BoxGeometry(w,t.length(),d),m);
  o.name=name;o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),t.normalize());o.receiveShadow=true;root.add(o);return o;
 }
 const rect=(u,y,w,H)=>[[u-w*.5,y],[u+w*.5,y],[u+w*.5,y+H],[u-w*.5,y+H]];
 function facade(B,name,m,outer,openings,maxY){
  const shape=v=>v.map(q=>new T.Vector2(...q));
  const holes=openings.map(o=>rect(...o)),tr=T.ShapeUtils.triangulateShape(shape(outer),holes.map(shape)).flat(),arr=[outer,...holes].flat();
  const p=tr.map(i=>arr[i]);mesh(name,m,p.map(q=>B.a(...q)),p.flatMap(([u,y])=>[u*.64,y*.66]));
  for(const [u,y,w,H,k,N=1] of openings){
   const dep=k==='gate'?-.245:-.157,cut=rect(u,y,w,H);
   refs.push({name,k,p:B.a(u,y+H*.5).toArray(),normal:[...B.n]});
   for(let j=0;j<4;j++){
    const [a,b]=cut[j],[c,d]=cut[(j+1)%4];
    mesh('Profilblech · tiefe Laibung',silver,[B.a(a,b),B.a(c,d),B.a(c,d,dep),B.a(a,b),B.a(c,d,dep),B.a(a,b,dep)],[0,0,1,0,1,1,0,0,1,1,0,1]);
   }
   box(B,'Abschluss hinter Rahmen',shadow,u,y+H*.5,dep,w-.018,H-.018,.05);
   const edge=u-w*.5;
   if(k==='gate'){
    for(let i=0;i<8;i++){
     const y0=y+(i+.5)*(H/8);
     box(B,'Hallentor · Sektion',skin,u,y0,dep+.075,w-.094,H/8-.024,.08);
    }
    for(let i=0;i<4;i++)box(B,'Hallentor · Sichtfenster',glass,edge+w*(i+.50)/4,y+H*.51,dep+.132,w/4-.18,.29,.035);
    for(const s of [-1,1])box(B,'Hallentor · Führungsschiene',silver,u+s*(w*.5-.041),y+H*.5,dep+.14,.079,H,.112);
    box(B,'Hallentor · Gummidichtung',rubber,u,y+.034,dep+.118,w-.075,.047,.085);
    box(B,'Hallentor · Betonschwelle',conc,u,y-.025,.21,w+.05,.084,.79);
   }else{
    for(let i=0;i<N;i++){
     const c=edge+w*(i+.50)/N;
     box(B,'Fenster/Tür · Glasscheibe',glass,c,y+H*.5,dep+.061,w/N-.089,H-.11,.048);
     if(k==='blind'){
      box(B,'Fenster · teilweise gesenkter Rollladen',skin,c,y+H*.688,dep+.10,w/N-.095,H*.58,.045);
      for(let j=1;j<=6;j++)box(B,'Fenster · Aluminiumlamelle',silver,c,y+H*(.4+j*.079),dep+.126,w/N-.097,.014,.017);
     }
    }
    for(let i=0;i<=N;i++)box(B,'Fenster/Tür · Rahmen vertikal',white,edge+w*i/N,y+H*.5,dep+.126,.062,H,.076);
    for(const dy of [.033,H-.033])box(B,'Fenster/Tür · Rahmen quer',white,u,y+dy,dep+.126,w,.057,.076);
    if(k!=='door')box(B,'Fenster · auskragende Sohlbank',silver,u,y-.03,.01,w+.14,.061,.33);
    else{
     box(B,'Glastür · Edelstahlgriff',silver,u+w*.26,y+1.02,dep+.169,.03,.35,.08);
     box(B,'Glastür · Metalltritt',silver,u,y-.019,.11,w+.083,.048,.29);
    }
   }
  }
  // Standing seams have a shallow section and stop at the rough openings.
  const pieces=[];for(let u=.16;u<B.L-.09;u+=.34){
   const cuts=openings.filter(([x,y,w])=>Math.abs(u-x)<w/2+.065).map(a=>[a[1]-.024,a[1]+a[3]+.025]).sort((a,b)=>a[0]-b[0]);let now=16;
   for(const [lo,hi] of cuts){if(lo>now+.10)pieces.push([u,now,lo]);now=Math.max(now,hi);}
   if(maxY(u)>now+.10)pieces.push([u,now,maxY(u)]);
  }
  const ribs=new T.InstancedMesh(new T.BoxGeometry(.029,1,.028),silver,pieces.length),stub=new T.Object3D();
  for(const [i,[u,y,y2]] of pieces.entries()){
   stub.position.copy(B.a(u,(y+y2)*.5,.016));stub.rotation.y=-Math.atan2(B.v,B.u);stub.scale.set(1,y2-y,1);stub.updateMatrix();ribs.setMatrixAt(i,stub.matrix);
  }
  ribs.name='Fassade · abgekantete Profilblech-Fugen';ribs.receiveShadow=true;root.add(ribs);
 }
 const flank=[
  [2.72,17.33,2.52,1.10,'win',3],[3.25,20.56,2.88,.70,'win',3],
  [7.05,16.28,1.12,2.30,'door'],[8.15,20.16,2.86,1.34,'win',4],
  [12.93,Math.max(16.24,getY(E,12.93,.10)+.075),4.06,4.35,'gate'],
  [19.10,Math.max(16.24,getY(E,19.1,.10)+.075),4.05,4.36,'gate'],
  [25.28,Math.max(16.24,getY(E,25.28,.10)+.075),4.02,4.31,'gate']
 ];
 const deck=18.76;
 const front=[
  [2.16,17.22,1.10,.99,'win',2],[2.12,19.18,1.52,1.22,'blind',2],
  [6.15,16.27,1.49,2.11,'door',2],[6.26,deck+.022,1.05,2.33,'door'],
  [8.14,deck+.022,1.02,2.33,'door'],[11.01,19.32,2.21,1.50,'blind',2],
  [11.16,17.05,1.83,.78,'win',2],[17.69,17.18,2.12,.97,'blind',2],[17.69,20.08,2.17,1.32,'blind',2]
 ];
 const ridgeU=10.28,cap=x=>x<ridgeU?22.36+(26.10-22.36)*x/ridgeU:26.10+(22.23-26.10)*(x-ridgeU)/(F.L-ridgeU);
 facade(E,'Werkhalle · Ostseite mit Torausschnitten',clad,[[0,15.92],[E.L,15.92],[E.L,22.24],[0,22.23]],flank,()=>22.18);
 facade(F,'Werkhalle · Giebel mit Fensteröffnungen',gable,[[0,15.92],[F.L,15.92],[F.L,22.23],[ridgeU,26.10],[0,22.36]],front,x=>cap(x)-.025);
 // Official ridge and eaves, resurfaced in observed grey sheet metal.
 const roofEast=std(0xb7bfbb,.75,.19),roofWest=std(0x69716e,.81,.19);
 const S0=V(-213.37,22.36,-254.55),S1=V(-196.52,22.23,-266.89),R0=V(-205.08,26.10,-260.62);
 const N0=V(-231.38,22.36,-279.32),N1=V(-214.53,22.24,-291.62),R1=V(-223.09,26.10,-285.38);
 for(const [name,m,A,B,C,D] of [['helles Blech zur Straße',roofEast,S1,N1,R1,R0],['dunklere westliche Dachfläche',roofWest,S0,N0,R1,R0]]){
  const rr=[A,B,C,A,C,D];mesh('Werkhalle · '+name,m,rr,rr.flatMap(a=>[a.x*.37,a.z*.37]));
  const rim=std(name.startsWith('hell')?0xbcc4be:0x747c77,.70,.2);
  for(let i=1;i<37;i++){
   const k=i/37;const at=A.clone().lerp(B,k).add(V(0,.026,0)),to=D.clone().lerp(C,k).add(V(0,.027,0));
   beam('Satteldach · stehender Blechfalz',rim,at,to,.026,.024);
  }
 }
 beam('Satteldach · gekanteter First',silver,R0.clone().add(V(0,.05,0)),R1.clone().add(V(0,.05,0)),.112,.105);
 const point=(B,u,y,d)=>B.a(u,y,d);
 beam('Giebel · linke helle Ortgangblende',silver,point(F,0,22.39,.15),point(F,ridgeU,26.14,.15),.19,.18);
 beam('Giebel · rechte helle Ortgangblende',silver,point(F,ridgeU,26.14,.15),point(F,F.L,22.26,.15),.19,.18);
 beam('Straßentraufe · Rinne',silver,point(E,.02,22.21,.17),point(E,E.L,22.22,.17),.16,.19);
 for(const u of [.22,10.05,29.9]){
  beam('Straßentraufe · Fallrohr',silver,point(E,u,16.22,.21),point(E,u,21.94,.21),.09);
  beam('Straßentraufe · Rohrknie',silver,point(E,u,21.94,.21),point(E,u,22.15,.10),.09);
 }
 // The adjacent dark-roofed hall is visible behind the west corner.
 const Annex=basis(-212.49,-244.78,-221.13,-256.72,.810,-.586);
 box(Annex,'Nachbarhalle · rotes Blechband unter der Traufe',std(0xaa4936),Annex.L*.5,21.67,.031,Annex.L-.12,.66,.058);
 beam('Nachbarhalle · abgeknickte Dachkante',silver,Annex.a(.05,22.07,.108),Annex.a(Annex.L-.05,22.07,.108),.121);
 for(const u of [3.65,7.77,12.41]){
  box(Annex,'Nachbarhalle · kleines Fenster mit tiefem Rahmen',shadow,u,19.34,.039,1.31,.71,.097);
  box(Annex,'Nachbarhalle · dunkle Fensterfläche',glass,u,19.34,.093,1.13,.53,.024);
  box(Annex,'Nachbarhalle · untere weiße Einfassung',white,u,18.994,.119,1.32,.055,.161);
 }
 const yardPoints=[];
 const road=roads[82].points.map(xy),a=road.at(-3),b=road.at(-2),L=Math.hypot(b[0]-a[0],b[1]-a[1]),U=(b[0]-a[0])/L,Q=(b[1]-a[1])/L;
 const roadWest=u=>[a[0]+u*U-2.52*Q,a[1]+u*Q+2.52*U],pl=(p)=>[p.x,p.z];
 const r0=roadWest(4.0),r1=roadWest(42);
 const poly=[pl(F.a(.13,0,.14)),pl(F.a(0,0,9.5)),r1,r0,pl(E.a(E.L-.14,0,.12)),pl(E.a(.02,0,.12))];
 const surface=new T.Mesh(terrainCover(poly,.043,(x,z)=>[x*.61,z*.62]),asphalt);surface.name='Werkhalle · befestigter Hof bis zur Straße';surface.receiveShadow=true;root.add(surface);
 for(let i=0;i<=16;i++)yardPoints.push(roadWest(4+(42-4)*i/16));
 // The roadside separator is shallow and interrupted at the two usable edges.
 const curb=std(0xbcb8a8,.93,0);
 for(let u=7.6;u<38.0;u+=.79){
  if((u>=10.6&&u<=15.6)||(u>=32.7&&u<=36.1))continue;
  const [x,z]=roadWest(u),[X,Z]=roadWest(u+.75);
  const p=V(x-Q*.075,h(x,z)+.049,z+U*.075),end=V(X-Q*.075,h(X,Z)+.049,Z+U*.075);
  beam('Hofkante · flacher Bordsteinblock',curb,p,end,.113,.113);
  // The beam helper aligns its long axis exactly to the grade.
 }
 const left=1.27,right=10.98,depth=2.06,low=14.75,base=getY(F,low,depth)+.047,n=14,run=low-right,dy=(deck-base)/n;
 box(F,'Podest · verzinkter Stahlboden',step,(left+right)*.5,deck-.066,depth*.5,right-left,.132,depth);
 for(const x of [left+.11,5.91,right-.13]){
  const y=getY(F,x,depth-.08)+.046;
  box(F,'Podest · Stahlstütze bis zum Boden',silver,x,(y+deck-.13)*.5,depth-.08,.093,deck-.13-y,.093);
 }
 for(let i=0;i<n;i++){
  const u=low-(i+.50)*run/n,y=base+(i+1)*dy;
  box(F,'Außentreppe · einzelne Gitterstufe',step,u,y-.022,depth-.53,run/n+.014,.044,1.06);
  for(let j=0;j<7;j++)box(F,'Außentreppe · Querrost',silver,u,y+.003,depth-.99+j*.147,run/n-.012,.009,.016);
 }
 function rail(u,d,y,U2,D2,Y2,mode){
  const hh=1.0,divs=Math.ceil(Math.hypot(u-U2,d-D2)/.90);
  beam('Geländer · durchlaufender Handlauf',silver,point(F,u,y+hh,d),point(F,U2,Y2+hh,D2),.052);
  for(let j=0;j<=divs;j++){
   const k=j/divs,U3=T.MathUtils.lerp(u,U2,k),D3=T.MathUtils.lerp(d,D2,k),Y3=T.MathUtils.lerp(y,Y2,k);
   beam('Geländer · verzinkter Pfosten',silver,point(F,U3,Y3,D3),point(F,U3,Y3+hh,D3),.038);
   if(mode==='glass'&&j<divs){
    const t=(j+.5)/divs,u4=T.MathUtils.lerp(u,U2,t);
    box(F,'Podest · eingelassenes Geländerfeld',panels,u4,y+.499,d,(U2-u)/divs-.068,.776,.02);
   }
  }
  if(mode==='rail')for(const s of [.37,.66])beam('Geländer · unterer Holm',silver,point(F,u,y+s,d),point(F,U2,Y2+s,D2),.028);
 }
 rail(left,depth,deck,right,depth,deck,'glass');
 rail(left,.13,deck,left,depth,deck,'rail');
 rail(right,.10,deck,right,depth-1.10,deck,'rail');
 for(const d of [depth,depth-1.06]){
  beam('Außentreppe · schräge Stahlwange',step,point(F,low,base+.04,d),point(F,right,deck-.083,d),.145,.07);
  rail(right,d,deck,low,d,base,'rail');
 }
 const stepLand=F.a(low+.37,0,depth-.53);
 root.userData.hall84={refs,yardPoints,stepLand:[stepLand.x,base,stepLand.z],deck,stairs:n};
}

function ulmerHall83({T,scene,city,roads,xy,h,terrainCover,streetMaterial}){
 const row=city.find(o=>o[0]==='DEBW_001000hbeZr');if(!row)return;
 const root=new T.Group();root.name='Ulmer Straße · Gewerbehalle mit verglasten Sektionaltoren';scene.add(root);
 const V=(x,y,z)=>new T.Vector3(x,y,z),std=(c,roughness=.81,metalness=0)=>new T.MeshStandardMaterial({color:c,roughness,metalness,side:T.DoubleSide});
 const main=std(0xb5b8b7,.70,.14),side=std(0xcccecc,.72,.10),bright=std(0xf0f0e5),trim=std(0xb9c0bd,.57,.40),shadow=std(0x3c4748,.74,.15),steel=std(0x929992,.58,.32);
 const lightMetal=std(0xd0d5d0,.58,.24),gateMetal=std(0x9ca5a5,.61,.37),roofMat=std(0x6d7375,.80,.20),pvMat=std(0x273b4d,.35,.45),silver=std(0xb9bbb5,.47,.42),line=std(0x525b65,.59,.22);
 const stony=streetMaterial('plastered_wall',1.45,.49,0xc0bfb4),pave=streetMaterial('concrete_pavers',1.76,.49,0xb6b8ad),asphalt=streetMaterial('asphalt_04',2.92,.55,0xadada5);
 const grass=streetMaterial('grass_path_2',2.19,.47,0x9ca469),gravel=streetMaterial('gravel_58',1.31,.53,0xbab4a4);
 const glass=new T.MeshPhysicalMaterial({color:0x5b727c,roughness:.27,metalness:.20,clearcoat:.65,side:T.DoubleSide});
 const doorGlass=new T.MeshPhysicalMaterial({color:0x4e6d65,roughness:.22,metalness:.25,clearcoat:.66,side:T.DoubleSide});
 const officeGlass=new T.MeshPhysicalMaterial({color:0x58808d,roughness:.23,metalness:.18,clearcoat:.39,side:T.DoubleSide});
 function basis(ax,az,bx,bz,nx,nz){
  const L=Math.hypot(bx-ax,bz-az),u=(bx-ax)/L,v=(bz-az)/L;return {L,u,v,n:[nx,nz],a:(s,y,d=0)=>V(ax+s*u+d*nx,y,az+s*v+d*nz)};
 }
 const F=basis(-154.94,-181.32,-169.49,-201.40,.80971,-.58683),
 S=basis(-154.94,-181.32,-170.16,-170.23,.58894,.80818),
 W=basis(-170.16,-170.23,-184.68,-190.29,-.8101,.5863),
 N=basis(-184.68,-190.29,-169.49,-201.40,-.59033,-.80716);
 function box(B,name,m,u,y,d,w,H,D){
  const a=new T.Mesh(new T.BoxGeometry(w,H,D),m);a.name=name;a.position.copy(B.a(u,y,d));a.rotation.y=-Math.atan2(B.v,B.u);a.receiveShadow=true;root.add(a);return a;
 }
 function beam(name,m,a,b,w,d){const t=b.clone().sub(a),o=new T.Mesh(new T.BoxGeometry(w,t.length(),d),m);
  o.name=name;o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),t.normalize());o.receiveShadow=true;root.add(o);return o;}
 function rod(name,m,a,b,r1,r2=r1,s=10){const d=b.clone().sub(a),o=new T.Mesh(new T.CylinderGeometry(r2,r1,d.length(),s),m);
  o.name=name;o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.receiveShadow=true;root.add(o);return o;}
 function mesh(name,m,pts,uv){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(p=>p.toArray()),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 const rect=(u,y,w,H)=>[[u-w*.5,y],[u+w*.5,y],[u+w*.5,y+H],[u-w*.5,y+H]];
 function face(B,name,m,outer,holes=[],d=0){
  const shape=v=>v.map(q=>new T.Vector2(...q));
  const tr=T.ShapeUtils.triangulateShape(shape(outer),holes.map(shape)).flat(),coords=[outer,...holes].flat();
  const p=tr.map(i=>coords[i]);return mesh(name,m,p.map(q=>B.a(...q,d)),p.flatMap(([u,y])=>[u*.64,y*.66]));
 }
 const atGround=(B,u)=>{const a=B.a(u,0,.135);return Math.max(16.798,h(a.x,a.z)+.058);};
 const east=[
  [3.77,18.05,3.83,1.35,'office'],[10.31,atGround(F,10.31),3.83,2.77,'entry'],
  [15.82,atGround(F,15.82),3.32,4.76,'garage'],[21.44,atGround(F,21.44),3.52,4.78,'garage']
 ];
 const south=[[2.65,18.06,3.18,1.37,'shutter'],[7.06,18.06,2.06,1.32,'shutter'],[10.85,18.06,1.96,1.30,'shutter'],[14.12,18.02,.92,1.26,'shutter'],[16.58,18.01,1.73,1.29,'shutter']];
 const refs=[],ribs=[],o=new T.Object3D();
 function shell(B,name,m,out,sl,topAt){
  face(B,name,m,out,sl.map(v=>rect(...v)));
  for(const [u,y,w,H,k] of sl){
   const dep=k==='garage'?-.245:-.187,cut=rect(u,y,w,H);
   refs.push({name,k,p:B.a(u,y+H*.5).toArray(),normal:[B.n[0],0,B.n[1]]});
   for(let j=0;j<4;j++){
    const [a,b]=cut[j],[c,d]=cut[(j+1)%4];
    mesh('Tiefer Metallrahmen · Laibung',lightMetal,[B.a(a,b,0),B.a(c,d,0),B.a(c,d,dep),B.a(a,b,0),B.a(c,d,dep),B.a(a,b,dep)],[0,0,1,0,1,1,0,0,1,1,0,1]);
   }
   box(B,'Anschluss unter der Verglasung',shadow,u,y+H*.5,dep,w-.024,H-.026,.065);
   if(k==='garage'){
    const rows=5,cols=3,lower=.44;
    box(B,'Sektionaltor · graues geschlossenes Unterpaneel',gateMetal,u,y+lower*.53,dep+.056,w-.104,lower-.054,.079);
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
     const x=u-w/2+(j+.50)*w/cols,y0=y+lower+(i+.50)*(H-lower)/rows;
     box(B,'Sektionaltor · einzelnes Glasfeld',glass,x,y0,dep+.059,w/cols-.087,(H-lower)/rows-.078,.041);
    }
    for(let i=0;i<=rows;i++)box(B,'Sektionaltor · horizontale Stahlsektion',lightMetal,u,y+lower+i*(H-lower)/rows-.015,dep+.111,w-.07,.073,.085);
    for(let j=0;j<=cols;j++)box(B,'Sektionaltor · vertikaler Rahmensteg',trim,u-w/2+j*w/cols+(j===0?.049:j===cols?-.048:0),y+lower+(H-lower)*.50,dep+.106,.070,H-lower-.044,.087);
    box(B,'Sektionaltor · unterer Gummianschlag',shadow,u,y+.044,dep+.121,w-.086,.058,.094);
    box(B,'Sektionaltor · graue Betonschwelle',stony,u,y-.019,.028,w+.087,.066,.328);
   }else if(k==='entry'){
    for(let j=0;j<4;j++)box(B,'Eingang · grünlich spiegelndes Glasfeld',doorGlass,u-w*.5+(j+.5)*w/4,y+1.36,dep+.060,w/4-.074,2.64,.046);
    for(let j=0;j<=4;j++)box(B,'Eingang · Aluminium-Pfosten',steel,u-w*.5+j*w/4,y+1.368,dep+.109,.073,2.71,.085);
    box(B,'Eingang · helles breites Schwellenblech',bright,u,y+.016,dep+.129,w-.071,.052,.247);
    box(B,'Eingang · gerader Türgriff',steel,u+.179,y+1.09,dep+.154,.038,.391,.100);
   }else{
    const n=w>3.0?4:w>1.3?2:1;
    for(let j=0;j<n;j++){
     const x=u-w*.5+(j+.5)*w/n;box(B,'Fensterband · einzelne Verglasung',officeGlass,x,y+H*.5,dep+.051,w/n-.097,H-.105,.042);
     if(k==='shutter')box(B,'Bürofenster · teils gesenkter heller Rollladen',lightMetal,x,y+H*.713,dep+.090,w/n-.094,H*.466,.048);
    }
    for(let j=0;j<=n;j++)box(B,'Fensterband · weißes Vertikalprofil',bright,u-w*.5+j*w/n,y+H*.5,dep+.104,.062,H-.039,.073);
    for(const z of [.042,.954])box(B,'Fensterband · weißes Querprofil',bright,u,y+H*z,dep+.111,w-.046,.058,.072);
    box(B,'Fensterband · kleine graue Fensterbank',trim,u,y-.034,.021,w+.135,.067,.298);
    if(k==='shutter')box(B,'Bürofenster · außenliegender Rollladenkasten',bright,u,y+H+.064,.056,w+.16,.109,.186);
   }
  }
  // Standing rib seams stop at the actual openings, never cross the glass.
  for(let u=.17;u<B.L;u+=.234){
   const clear=sl.filter(([x,y,w,H])=>Math.abs(x-u)<w*.5+.047).map(([x,y,w,H])=>[y-.041,y+H+.049]).sort((a,b)=>a[0]-b[0]);
   const top=topAt(u)-.095;let y=16.78;
   for(const [lo,hi] of clear){if(lo-y>.053)ribs.push([B,u,y,lo]);y=Math.max(y,hi);}
   if(top-y>.053)ribs.push([B,u,y,top]);
  }
 }
 shell(F,'Ostfront · silbergraue Metallhaut',main,[[0,16.56],[F.L,16.56],[F.L,23.33],[0,23.33]],east,()=>23.33);
 shell(S,'Südfassade · seitliche Metallhaut',side,[[0,16.56],[S.L,16.56],[S.L,21.67],[0,23.33]],south,u=>T.MathUtils.lerp(23.33,21.67,u/S.L));
 shell(W,'Westfassade · Industrieprofil',side,[[0,16.56],[W.L,16.56],[W.L,21.68],[0,21.67]],[],u=>T.MathUtils.lerp(21.67,21.68,u/W.L));
 shell(N,'Nordfassade · Industrieprofil',main,[[0,16.56],[N.L,16.56],[N.L,23.33],[0,21.68]],[],u=>T.MathUtils.lerp(21.68,23.33,u/N.L));
 const seamMat=std(0xeff1ed,.72,.16),seams=new T.InstancedMesh(new T.BoxGeometry(1,1,1),seamMat,ribs.length),
 seamCols=[0x969b98,0xb2b7b2,0xa0a6a4,0xc2c5c0,0xa5aaa7].map(c=>new T.Color(c));
 for(const [i,[B,u,y,Z]] of ribs.entries()){
  o.position.copy(B.a(u,(y+Z)*.5,.018));o.rotation.set(0,-Math.atan2(B.v,B.u),0);o.scale.set(.018+(i%7===0?.009:0),Z-y,.028);o.updateMatrix();
  seams.setMatrixAt(i,o.matrix);seams.setColorAt(i,seamCols[(i*3+i%11)%seamCols.length]);
 }
 seams.name='Halle · senkrechte Profile der Fassadenbleche';seams.receiveShadow=true;root.add(seams);
 for(const [B,lo,hi] of [[F,0,1.81],[F,5.81,8.35],[F,12.27,14.11],[F,17.51,19.65],[F,23.23,F.L],[S,0,S.L],[W,0,W.L],[N,0,N.L]])
  box(B,'Halle · schmaler sichtbarer Betonsockel',stony,(lo+hi)*.5,16.77,.013,hi-lo,.27,.078);
 for(const u of [1.71,8.43,13.43,19.00,24.07]){
  box(F,'Hallenfront · kompakte Außenleuchte',bright,u,21.67,.115,.288,.125,.251);
  box(F,'Hallenfront · Lichtaustritt unter dem Gehäuse',lightMetal,u,21.612,.185,.209,.029,.145);
 }
 for(const u of [.097,F.L-.107])rod('Halle · schlankes silbernes Fallrohr',steel,F.a(u,23.30,.096),F.a(u,16.88,.096),.042);
 for(const u of [13.66,17.81,19.45,23.58]){
  const p=F.a(u,0,.232),y=h(p.x,p.z);
  rod('Tore · kurze verzinkte Rammschutzstütze',steel,F.a(u,y+.009,.232),F.a(u,y+.545,.232),.046,.044,11);
 }
 // Measured four-point shed roof slopes down away from the glazed front.
 const corners=[V(-169.49,23.33,-201.40),V(-184.68,21.68,-190.29),V(-170.16,21.67,-170.23),V(-154.94,23.33,-181.32)];
 const c0=corners.reduce((a,b)=>a.add(b),V(0,0,0)).multiplyScalar(.25);
 const rim=corners.map(v=>v.clone().sub(c0).multiplyScalar(1.026).add(c0).add(V(0,.045,0)));
 const rr=[rim[0],rim[1],rim[2],rim[0],rim[2],rim[3]];
 for(let i=0;i<rr.length;i+=3)if(rr[i+1].clone().sub(rr[i]).cross(rr[i+2].clone().sub(rr[i])).y<0)[rr[i+1],rr[i+2]]=[rr[i+2],rr[i+1]];
 mesh('Halle · flach geneigtes amtliches Pultdach',roofMat,rr,rr.flatMap(p=>[p.x*.37,p.z*.31]));
 for(let i=0;i<rim.length;i++)beam('Halle · durchgehende dünne Dachblende',trim,rim[i],rim[(i+1)%rim.length],.102,.202);
 const vx=corners[2].clone().sub(corners[3]).normalize(),vz=corners[0].clone().sub(corners[3]).normalize(),up=vz.clone().cross(vx).normalize();
 if(up.y<0)up.negate();
 const R=(u,v,d=.072)=>corners[3].clone().addScaledVector(vx,u).addScaledVector(vz,v).addScaledVector(up,d);
 const pm=new T.Matrix4().makeBasis(vz,up,vx.clone().negate()),frameQ=new T.Quaternion().setFromRotationMatrix(pm);
 const details=[];
 // Two broad panel fields supported by DOP20. The module grid is
 // approximate; an access aisle is kept open between the fields.
 for(const [j,position] of [[0,2.72],[1,13.25]]){
  const mods=new T.InstancedMesh(new T.BoxGeometry(1,1,1),pvMat,90),
   bases=new T.InstancedMesh(new T.BoxGeometry(1,1,1),silver,90),colors=[0x1d2b37,0x263e53,0x233349,0x27394c].map(c=>new T.Color(c));
  let n=0;
  for(let a=0;a<9;a++)for(let b=0;b<10;b++){
   const u=1.30+(a+.5)*1.78,v=position+(b+.5)*.81;const c=R(u,v,.149);
   o.position.copy(c);o.quaternion.copy(frameQ);o.scale.set(.752,.049,1.697);o.updateMatrix();mods.setMatrixAt(n,o.matrix);mods.setColorAt(n,colors[(a*3+b*5+a*b)%colors.length]);
   o.position.copy(R(u,v,.105));o.scale.set(.79,.033,1.737);o.updateMatrix();bases.setMatrixAt(n,o.matrix);n++;
  }
  mods.name='Dach · PV-Feld '+(j+1)+' mit einzelnen Modulen';bases.name='Dach · silberne Modulrahmen '+(j+1);mods.receiveShadow=true;bases.receiveShadow=true;
  root.add(bases,mods);details.push({start:position,modules:n});
  for(let a=0;a<9;a++)for(const d of [.20,1.56]){
   const u=1.30+a*1.78+d;
   beam('Solardach · zwei Auflageschienen je Modulreihe',line,R(u,position+.015,.070),R(u,position+8.09,.070),.043,.061);
  }
 }
 function ground(name,poly,m,offset){
  const g=terrainCover(poly,offset,(x,z)=>[x*.60,-z*.61]),o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 const apron=[[-154.83,-181.31],[-169.43,-201.54],[-170.52,-205.08],[-166.7,-208.3],[-157.5,-211.0],[-148.7,-213.2],[-140.8,-203.2],[-137.6,-199.7],[-142.4,-195.4],[-147.8,-191.0],[-151.7,-186.5]];
 const apronMesh=ground('Halle · durchgehend befestigter Hof',apron,asphalt,.043);
 // Approach meets the western edge of An der Schnellstraße without
 // placing any paving on its traffic lanes. The transition uses its real
 // OSM cross-section direction and the same base terrain mesh.
 const line82=roads[82].points.map(xy),a2=line82.at(-3),b2=line82.at(-2),L=Math.hypot(b2[0]-a2[0],b2[1]-a2[1]),
  U=(b2[0]-a2[0])/L,Q=(b2[1]-a2[1])/L;
 const at=(u,d)=>[a2[0]+u*U+d*Q,a2[1]+u*Q-d*U];
 const throat=[[-140.8,-203.2],at(L-21.4,-2.52),at(L-15.15,-2.52),[-137.6,-199.7]];
 ground('Halle · Anschluss der Einfahrt an An der Schnellstraße',throat,asphalt,.039);
 ground('Halle · südlicher Rasenstreifen bis zur Ulmer Straße',[[-154.88,-181.25],[-170.12,-170.21],[-170.18,-166.56],[-161.33,-169.36],[-152.13,-175.80]],grass,.038);
 ground('Hallenfront · schmaler heller Gehstreifen',[[...F.a(.17,0,.12).toArray().filter((_,i)=>i!==1)],[...F.a(24.26,0,.12).toArray().filter((_,i)=>i!==1)],[...F.a(24.26,0,1.01).toArray().filter((_,i)=>i!==1)],[...F.a(.17,0,1.01).toArray().filter((_,i)=>i!==1)]],pave,.051);
 const posts=[1.49,F.L-.49];
 for(const u of posts){
  const x=F.a(u,0,.34),y=h(x.x,x.z);
  box(F,'Hallenecke · kleiner Kiesstreifen am Sockel',gravel,u,y+.022,.36,1.28,.069,.47);
 }
 // Simple public delineators on the grass edge, but no invented parking
 // markings, parked cars, business graphics, names or registration plates.
 const shrubs=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),std(0xffffff,.94),148);
 const straw=[0x69724a,0x765d38,0x7d774c,0x5c6640,0x807151].map(c=>new T.Color(c));let jShrub=0;
 for(const [u,w,H] of [[.98,.49,.59],[7.38,.49,.44],[12.72,.40,.37]]){
  const A=F.a(u,0,.51),y=h(A.x,A.z);
  for(let i=0;i<48;i++){
   const k=i*2.399963,f=(i+.5)/48,rr=Math.sqrt(1-(2*f-1)**2);
   o.position.set(A.x+Math.cos(k)*rr*w,y+.23+(2*f-1)*H*.47,A.z+Math.sin(k)*rr*w*.66);o.rotation.set(k,k*.14,.25);
   o.scale.set(.066+.064*f,.058+.039*f,.073);o.updateMatrix();shrubs.setMatrixAt(jShrub,o.matrix);shrubs.setColorAt(jShrub,straw[(i*3+i%11)%straw.length]);jShrub++;
  }
 }
 shrubs.count=jShrub;shrubs.name='Hallenfront · kleine einzelne Kiesbeetsträucher';shrubs.receiveShadow=true;root.add(shrubs);
 const postsRoad=[[-156.3,-156.94],[-141.71,-167.13]];

 for(const [x,z] of postsRoad){
  const y=h(x,z),B=basis(x,z,x+.69,z+.72,.72,-.69);
  box(B,'Straßenrand · weißer Leitpfosten',bright,0,y+.524,0,.118,1.00,.073);
  box(B,'Straßenrand · schwarzes Reflektorband',shadow,0,y+.725,.043,.115,.262,.015);
  box(B,'Straßenrand · kleiner heller Reflektor',bright,0,y+.747,.057,.063,.071,.013);
 }
 root.userData.hall83={refs,details,throat,apron,eastSign:[F.n[0],F.n[1]],main:[-156.85,20.36,-186.18]};
}

function breiteWest82({T,scene,h,terrainCover,streetMaterial,west}){
 const root=new T.Group();root.name='Breite Straße · westliche Einmündung zur Ulmer Straße';scene.add(root);
 const V=(x,y,z)=>new T.Vector3(x,y,z),std=(c,roughness=.81,metalness=0)=>new T.MeshStandardMaterial({color:c,roughness,metalness,side:T.DoubleSide});
 const concrete=streetMaterial('plastered_wall',1.44,.43,0xc0bbae),warm=streetMaterial('plastered_wall',1.50,.48,0xe5ddd0),
 rock=streetMaterial('rock_wall_02',.83,.56,0xa9a89a),asphalt=streetMaterial('asphalt_02',2.50,.54,0x93928d),grass=streetMaterial('grass_path_2',2.94,.39,0x9ba568);
 const redMetal=std(0x9b2623,.63,.1),whiteMetal=std(0xece7d7,.54,.07),zinc=std(0xa6a6a0,.63,.39),gray=std(0x858781,.53,.40),shade=std(0x51554f),tile=std(0xa76852),blue=std(0x2d6898,.56,.14);
 const roadPaint=std(0xdfded1,.91);
 const dirt=streetMaterial('gravel_58',.98,.49,0xaba194);
 function rod(name,m,a,b,r1,r2=r1,s=10){const d=b.clone().sub(a),o=new T.Mesh(new T.CylinderGeometry(r2,r1,d.length(),s),m);
  o.name=name;o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.receiveShadow=true;root.add(o);return o;}
 function beam(name,m,a,b,w,d){const t=b.clone().sub(a),o=new T.Mesh(new T.BoxGeometry(w,t.length(),d),m);
  o.name=name;o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),t.normalize());o.receiveShadow=true;root.add(o);return o;}
 function mesh(name,m,pts,uv){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(p=>p.toArray()),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 function ground(name,poly,m,offset){
  const g=terrainCover(poly,offset,(x,z)=>[x*.57,-z*.57]),o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 const M=[-114.446,-189.999],N=[-121.189,-184.706],ref=[-99.8,-202.94];
 const ux=(ref[0]-M[0])/Math.hypot(ref[0]-M[0],ref[1]-M[1]),uz=(ref[1]-M[1])/Math.hypot(ref[0]-M[0],ref[1]-M[1]),nx=-uz,nz=ux;
 function ulmer(u,d){return [M[0]+u*ux+d*nx,M[1]+u*uz+d*nz];}
 function dash(name,u,span,d,w){
  const p=[ulmer(u,d-w/2),ulmer(u+span,d-w/2),ulmer(u+span,d+w/2),ulmer(u,d+w/2)];
  return ground(name,p,roadPaint,.047);
 }
 // Short separated markings along the main carriageway; no fake street
 // name or zebra crossing has been painted onto the asphalt.
 const markings=[];
 for(const a of [-13.9,-8.13,-2.36,3.54,9.23,14.91]){
  dash('Ulmer Straße · kurze weiße Mittellinienmarkierung',a,2.61,-.04,.138);markings.push([a+1.30,-.04]);
 }
 for(const a of [-7.25,-3.19,.87,4.93]){
  dash('Einmündung · unterbrochene Randlinie an der Breiten Straße',a,1.93,2.94,.119);markings.push([a+.96,2.94]);
 }
 // The hedge and curved sidewalk turn onto Ulmer on the north/east side.
 // Both contours follow the asphalt boundary; there is no detached sidewalk.
 const ne=west.slice(1,8);
 const back=ne.map(([x,z],i)=>[x+(.36+.24*i),z-(1.26-.13*i)]);
 const walkInner=ne.map(([x,z],i)=>[x+(.12+.025*i),z-(.04+.026*i)]);
 const sidewalk=walkInner.concat(back.slice().reverse());
 ground('Nordostseite · gebogener Asphaltgehweg',sidewalk,asphalt,.048);
 const sw=west.slice(21,26);
 const sb=sw.map(([x,z],i)=>[x-1.11+(i*.09),z+1.39-i*.15]);
 const sIn=sw.map(([x,z])=>[x-.04,z+.04]);
 ground('Südseite · fortgesetzter Geh- und Radweg',sIn.concat(sb.slice().reverse()),asphalt,.047);
 const G1=back.concat([[-96.62,-205.72],[-91.6,-206.12],[-91.0,-182.38],[-98.86,-178.37]]);
 ground('Nordostseite · begrünte Ecke hinter dem Gehwegbogen',G1,grass,.034);
 const G2=[[-117.59,-180.8],[-115.21,-175.37],[-113.62,-171.91],[-104.87,-171.82],[-101.40,-173.03],[-103.7,-175.01],[-107.33,-176.09],[-112.93,-180.23]];
 ground('Südwestseite · Rasenkeil am Straßenanschluss',G2,grass,.033);
 function curb(name,points){
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],L=Math.hypot(a[0]-b[0],a[1]-b[1]),n=Math.ceil(L/.57);
   const p=t=>{const x=T.MathUtils.lerp(a[0],b[0],t),z=T.MathUtils.lerp(a[1],b[1],t);return V(x,h(x,z)+.107,z);};
   for(let j=0;j<n;j++)
    beam(name,concrete,p((j+.023)/n),p((j+.977)/n),.118,.141);
  }
 }
 curb('Nordostseite · einzeln modellierter Kurvenbord',walkInner);
 // Small blue cycle-track roundel before the junction; sign symbol
 // built with thin raised strokes rather than a downloaded texture.
 const bx=-124.47,bz=-177.10,gB=h(bx,bz),orient=V(.65,0,.76).normalize(),right=V(orient.z,0,-orient.x);
 const BP=(x,y,d)=>V(bx,gB+y,bz).addScaledVector(right,x).addScaledVector(orient,d);
 rod('Radweg · verzinkter Pfosten',zinc,BP(0,-.045,0),BP(0,2.57,0),.026);
 rod('Radweg · blaues Rundschild',blue,BP(0,2.48,-.012),BP(0,2.48,.023),.306,.306,36);
 for(const x of [-.136,.129]){
  const center=BP(x,2.406,.033),tor=new T.Mesh(new T.TorusGeometry(.081,.012,8,24),whiteMetal);
  tor.name='Radweg · erhabener Radumriss';tor.position.copy(center);tor.quaternion.setFromUnitVectors(V(0,0,1),orient);root.add(tor);
 }
 const lines=[[-.135,2.407,-.023,2.553],[-.023,2.553,.056,2.405],[.056,2.405,-.135,2.407],[.056,2.405,.128,2.405],[.128,2.405,.085,2.566],[.085,2.566,.139,2.566],[-.069,2.553,.027,2.553]];
 for(const [a,b,c,d] of lines)rod('Radweg · Fahrradrahmen am Schild',whiteMetal,BP(a,b,.037),BP(c,d,.037),.013,.013,6);
 // White stepped wall with a warm tile cap on the far corner.
 const wallP=[[-124.98,-192.64],[-122.87,-196.54],[-119.98,-199.28],[-115.38,-201.79],[-108.52,-206.99],[-105.82,-209.34]];
 const caps=[1.49,1.26,.81,.56,.55];
 for(let i=1;i<wallP.length;i++){
  const a=wallP[i-1],b=wallP[i],H=caps[i-1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/.64);
  const p=(j,y)=>{const x=T.MathUtils.lerp(a[0],b[0],j/n),z=T.MathUtils.lerp(a[1],b[1],j/n);return V(x,h(x,z)+y,z);};
  for(let j=0;j<n;j++){
   beam('Gegenüber · abgestufte weiße Gartenmauer',warm,p(j,H/2),p(j+1,H/2),H,.265);
   beam('Gegenüber · rote Abdeckung der Gartenmauer',tile,p(j,H+.025),p(j+1,H+.025),.058,.326);
  }
 }
 const Sx=-103.54,Sz=-182.93,sY=h(Sx,Sz),f=V(.759,0,.651),v=V(f.z,0,-f.x);
 const P=(u,y,d)=>V(Sx,sY+y,Sz).addScaledVector(v,u).addScaledVector(f,d);
 rod('Vorfahrt gewähren · Metallpfosten',zinc,P(0,-.058,-.068),P(0,2.85,-.068),.041);
 const triangle=(name,m,k,d)=>{
  const center=2.68,L=.423*k,H=.331*k;
  const p=[P(-L,center+H,d),P(L,center+H,d),P(0,center-2*H,d)];
  mesh(name,m,p,[0,1,1,1,.5,0]);
 };
 triangle('Vorfahrt gewähren · Rückseite aus Metall',gray,1.030,-.014);
 triangle('Vorfahrt gewähren · rotes Dreieck in Fahrtrichtung',redMetal,1,.031);
 triangle('Vorfahrt gewähren · helle Einlage',whiteMetal,.763,.034);
 for(const a of [-.22,.22])boxBolt(a,2.839);
 function boxBolt(u,y){rod('Vorfahrtsschild · Befestigungsniete',gray,P(u,y,-.021),P(u,y,.041),.0138,.0138,6);}
 // Camera frames show the taper at mid-height and the bent mast head.
 const Lx=-101.99,Lz=-181.74,gL=h(Lx,Lz),Lp=(x,y,z)=>V(Lx+x,gL+y,Lz+z);
 const pts=[Lp(0,0,0),Lp(.014,2.39,0),Lp(.20,3.27,-.071),Lp(.145,5.51,-.14),Lp(.083,5.82,-.019),Lp(-.09,5.97,.168),Lp(-.42,6.077,.340),Lp(-.87,6.031,.568),Lp(-1.09,6.015,.70)];
 const c=new T.CatmullRomCurve3(pts),gs=new T.TubeGeometry(c,48,.048,9,false),ga=gs.attributes.position;
 for(let i=0;i<ga.count;i++){
  const rr=Math.floor(i/10)/48,q=c.getPointAt(rr),k=T.MathUtils.lerp(1.63,.66,rr);
  ga.setXYZ(i,q.x+(ga.getX(i)-q.x)*k,q.y+(ga.getY(i)-q.y)*k,q.z+(ga.getZ(i)-q.z)*k);
 }
 ga.needsUpdate=true;gs.computeVertexNormals();gs.computeBoundingSphere();
 const lamp=new T.Mesh(gs,zinc);lamp.name='Ortsrand · gebogener und verjüngter Leuchtenmast';lamp.receiveShadow=true;root.add(lamp);
 beam('Straßenleuchte · flacher Lampenkopf',shade,Lp(-.89,6.018,.59),Lp(-1.62,5.942,1.024),.226,.114);
 beam('Straßenleuchte · Unterseite mit heller Abdeckung',whiteMetal,Lp(-.99,5.950,.665),Lp(-1.56,5.898,.992),.147,.030);
 const str=std(0x424845,.67,.40);
 rod('Weitere Straßenleuchte an der Ulmer Straße',zinc,V(-117.20,h(-117.20,-201.4),-201.4),V(-117.20,h(-117.20,-201.4)+4.85,-201.4),.038);
 beam('Weitere Straßenleuchte · Lampenkopf',str,V(-117.20,h(-117.20,-201.4)+4.85,-201.4),V(-116.92,h(-117.20,-201.4)+4.84,-201.09),.123,.067);
 // Leaves behind the kerb use a narrow rounded crest; all trunks and
 // vegetation sit outside the paved merge and the branch travel paths.
 let seed=60357;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296;};
 const fol=new T.BufferGeometry();fol.setAttribute('position',new T.Float32BufferAttribute([-.52,0,0,0,.31,.06,.54,0,0,-.52,0,0,.54,0,0,0,-.28,.052],3));fol.computeVertexNormals();
 const hedge=[[-102.10,-181.43],[-102.19,-183.21],[-102.85,-185.43],[-103.29,-187.92],[-104.03,-190.42],[-103.37,-193.58],[-102.26,-195.85],[-100.89,-197.69]];
 const n=6900,ins=new T.InstancedMesh(fol,std(0xffffff,.91),n),tmp=new T.Object3D();
 const tint=[0x4f592a,0x617042,0x6e7746,0x4a692d,0x819052,0x435929].map(c=>new T.Color(c));
 for(let i=0;i<n;i++){
  const q=(hedge.length-1)*rand(),j=Math.min(hedge.length-2,Math.floor(q)),t=q-j,a=hedge[j],b=hedge[j+1];
  const a0=rand()*6.283,f=2*rand()-1,b0=Math.sqrt(1-f*f)*Math.cbrt(rand());
  const x=T.MathUtils.lerp(a[0],b[0],t)+Math.cos(a0)*b0*.62,z=T.MathUtils.lerp(a[1],b[1],t)+Math.sin(a0)*b0*.61;
  tmp.position.set(x,h(x,z)+1.08+f*(.81+.08*Math.sin(q*2.7)),z);tmp.rotation.set(a0,f*3,b0*3);
  const R=.10+rand()*.28;tmp.scale.set(R,R*.86,R);
  tmp.updateMatrix();ins.setMatrixAt(i,tmp.matrix);ins.setColorAt(i,tint[(i*3+i%11)%tint.length]);
 }
 ins.name='Nordostseite · einzeln modellierte Blätter der geschwungenen Hecke';ins.receiveShadow=true;root.add(ins);
 for(const [x,z,height,w] of [[-124.5,-194.5,9.3,1.91],[-121.49,-199.04,7.23,1.34],[-116.79,-204.26,8.52,1.62]]){
  const y=h(x,z),C=(u,v,d)=>V(x+u,y+v,z+d);
  rod('Gegenüber · Konifere mit eigenem Stamm',shade,C(0,0,0),C(0,height*.91,0),.15,.048,8);
  const f=new T.InstancedMesh(fol,std(0xffffff,.90),1700);
  for(let i=0;i<f.count;i++){
   const a=rand()*6.283,t=.16+.84*rand(),spread=w*(1-t)*(.66+.34*rand());
   tmp.position.copy(C(Math.cos(a)*spread,t*height,Math.sin(a)*spread));tmp.rotation.set(a,t*4,rand()*3);
   const R=.23+rand()*.51;tmp.scale.set(R,R*.69,R);tmp.updateMatrix();f.setMatrixAt(i,tmp.matrix);f.setColorAt(i,tint[(i*5+i%13)%tint.length]);
  }
  f.name='Gegenüber · unterschiedlich hohe Konifere';f.receiveShadow=true;root.add(f);
 }
 root.userData.west82={markings:markings.map(([u,d])=>ulmer(u,d)),ne,west,S:[Sx,Sz],L:[Lx,Lz],nodes:[M,N]};
}

function breiteGlassGarden81({T,scene,city,h,terrainCover,streetMaterial,rims}){
 const shed=city.find(b=>b[0]==='DEBW_001000ic3k3');if(!shed||!rims?.fullSouth)return;
 const root=new T.Group();root.name='Breite Straße · Gewächshaus und Blumengarten';scene.add(root);
 const V=(x,y,z)=>new T.Vector3(x,y,z),std=(c,roughness=.81,metalness=0)=>new T.MeshStandardMaterial({color:c,roughness,metalness,side:T.DoubleSide});
 const teal=streetMaterial('wood_58',.88,.59,0x59676c),grayWood=streetMaterial('wood_58',1.25,.62,0x657376),
 tile=streetMaterial('roof_tiles_14',1.57,.62,0x9b6552),soil=streetMaterial('gravel_58',.87,.55,0x7d6853),lawn=streetMaterial('grass_path_2',1.24,.42,0x9da76a),
 paver=streetMaterial('concrete_pavers',1.32,.56,0xc0baaa),concrete=streetMaterial('plastered_wall',1.36,.44,0xd3cbbf);
 const frame=std(0xa6a99b,.46,.54),rubber=std(0x756e5e,.86),rock=std(0xa9a594,.93),zinc=std(0xb1b1a3,.57,.37),metal=std(0x885f48,.65,.31),wire=std(0xb7b9af,.56,.27);
 const glazing=new T.MeshPhysicalMaterial({color:0xb6ccc0,roughness:.30,metalness:.10,clearcoat:.32,transparent:true,opacity:.43,side:T.DoubleSide,depthWrite:false});
 const roofGlazing=new T.MeshPhysicalMaterial({color:0xc2cec5,roughness:.25,metalness:.10,clearcoat:.45,transparent:true,opacity:.53,side:T.DoubleSide,depthWrite:false});
 const glassGreen=new T.MeshPhysicalMaterial({color:0x9da98b,roughness:.38,metalness:.06,clearcoat:.27,transparent:true,opacity:.42,side:T.DoubleSide,depthWrite:false});
 function basis(ax,az,bx,bz,nx,nz){const L=Math.hypot(bx-ax,bz-az),u=(bx-ax)/L,v=(bz-az)/L;return {L,u,v,a:(s,y,d=0)=>V(ax+s*u+d*nx,y,az+s*v+d*nz)};}
 function box(F,name,m,u,y,d,w,H,D){
  const g=new T.BoxGeometry(w,H,D),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(w+D)*.67+u*.36,uv.getY(i)*H*.71+y*.37);
  const a=new T.Mesh(g,m);a.name=name;a.position.copy(F.a(u,y,d));a.rotation.y=-Math.atan2(F.v,F.u);a.receiveShadow=true;root.add(a);return a;
 }
 function rod(name,m,a,b,r1,r2=r1,s=10){const d=b.clone().sub(a),o=new T.Mesh(new T.CylinderGeometry(r2,r1,d.length(),s),m);
  o.name=name;o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.receiveShadow=true;root.add(o);return o;}
 function beam(name,m,a,b,w,d){const t=b.clone().sub(a),o=new T.Mesh(new T.BoxGeometry(w,t.length(),d),m);
  o.name=name;o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),t.normalize());o.receiveShadow=true;root.add(o);return o;}
 function mesh(name,m,pts,uv){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(p=>p.toArray()),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 const quad=(name,m,a,b,c,d,uv=[0,0,1,0,1,1,0,0,1,1,0,1])=>mesh(name,m,[a,b,c,a,c,d],uv);
 let seed=903305;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296;};
 const helper=new T.Object3D(),Y=V(0,1,0);
 const rim=x=>{
  const tr=rims.fullSouth;let i=tr.findIndex(p=>p[0]>=x);i=i<0?tr.length-1:Math.max(1,i);const a=tr[i-1],b=tr[i];return T.MathUtils.lerp(a[1],b[1],(x-a[0])/(b[0]-a[0]));
 };
 function ground(name,poly,m,offset){
  const g=terrainCover(poly,offset,(x,z)=>[x*.73,-z*.73]),o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 // Carry the 0.80 lawn and walkway past the rear-most edge without
 // replacing the front strip or double-layering the other house's drive.
 const lawnSeam=[[-84.88,-161.41],[-77.86,-161.36]];
 ground('Hinterer Garten · Rasen bis zum Gewächshaus',lawnSeam.concat([[-77.65,-157.01],[-78.26,-153.85],[-86.25,-153.74],[-86.09,-158.77]]),lawn,.039);
 const walking=[[-83.91,rim(-83.91)+.17],[-83.30,rim(-83.30)+.149],[-82.45,-162.48],[-83.12,-161.78]];
 ground('Gartenweg · Fortsetzung über das hintere Beet',[[...walking[3]],[...walking[2]],[-82.34,-161.28],[-82.52,-157.89],[-84.33,-157.62],[-84.75,-158.13],[-83.18,-158.45]],paver,.054);
 ground('Gewächshaus · schmaler Pflastersaum zur Wiese',[[-84.85,-160.34],[-81.04,-160.41],[-80.42,-159.91],[-80.91,-156.94],[-84.69,-157.04]],paver,.049);
 ground('Schuppenweg · Platten am schmalen hinteren Abzweig',[[-87.22,-162.65],[-86.54,-162.42],[-87.02,-154.24],[-88.67,-154.34],[-88.75,-154.87],[-87.64,-154.86]],paver,.048);
 ground('Östlicher Hausweg · dunkle Steinplatten bis hinter den Garten',[[-75.86,-170.65],[-75.17,-169.18],[-75.44,-161.66],[-76.26,-159.50],[-77.14,-159.79],[-76.24,-162.48]],paver,.046);
 const frontBed=[[-83.38,rim(-83.38)+.77],[-80.24,rim(-80.24)+.63],[-77.10,rim(-77.10)+.67],[-77.47,-172.64],[-78.81,-170.88],[-81.05,-170.93],[-83.20,-171.60]];
 const rearBed=[[-86.23,-160.08],[-84.72,-159.35],[-84.87,-157.56],[-85.63,-154.87],[-87.14,-154.37],[-87.32,-158.60]];
 ground('Garten · dunkles geschwungenes Blumenbeet an der Straße',frontBed,soil,.051);
 ground('Garten · schmales Beet am Gartenschuppen',rearBed,soil,.052);
 // Source-visible panes: separate framed surfaces, not a glass-colored box.
 const gx=-82.91,gz=-159.43,gW=2.57,gD=2.61,gy=h(gx,gz)+.069,wallH=1.36,ridgeH=2.19,RR=.024;
 const G=(x,y,z)=>V(gx+x,gy+y,gz+z);
 const L=gW/2,D=gD/2,sh=gW/3;
 const trim=basis(gx-L,gz-D,gx+L,gz-D,0,-1);
 box(trim,'Gewächshaus · niedriger gemauerter Rand',concrete,L,gy+.050,-D,gW+.186,.153,gD+.190);
 for(const x of [-L,L]){
  for(let i=0;i<3;i++){
   const a=-D+i*gD/3,b=-D+(i+1)*gD/3;
   quad('Gewächshaus · leicht getöntes seitliches Glas',i===1?glassGreen:glazing,G(x,.135,a+.024),G(x,.135,b-.024),G(x,wallH-.014,b-.024),G(x,wallH-.014,a+.024));
  }
  for(const z of [-D,-D/3,D/3,D])
   beam('Gewächshaus · vertikaler Aluminiumrahmen',frame,G(x,.099,z),G(x,wallH+.038,z),.044,.047);
  for(const y of [.137,wallH])beam('Gewächshaus · seitliche Führung',frame,G(x,y,-D),G(x,y,D),.046,.048);
 }
 for(const z of [-D,D]){
  for(let i=0;i<3;i++){
   const a=-L+i*sh,b=a+sh;
   quad(i===1?'Gewächshaus · verglaste mittlere Tür':'Gewächshaus · getrenntes Endfeld',glazing,G(a+.025,.154,z),G(b-.025,.154,z),G(b-.025,wallH-.032,z),G(a+.025,wallH-.032,z));
  }
  mesh('Gewächshaus · dreieckiges Giebelfeld',glazing,[G(-L+.02,wallH+.025,z),G(L-.02,wallH+.025,z),G(0,ridgeH-.025,z)],[0,0,1,0,.5,1]);
  for(const x of [-L,-L/3,L/3,L])beam('Gewächshaus · Giebelseitenprofil',frame,G(x,.14,z),G(x,wallH+.04,z),.039,.042);
  for(const x of [-L,L])beam('Gewächshaus · schräges Giebelprofil',frame,G(x,wallH,z),G(0,ridgeH,z),.047,.048);
  beam('Gewächshaus · Querriegel am Giebel',frame,G(-L,wallH,z),G(L,wallH,z),.044,.041);
 }
 for(const side of [-1,1])for(let i=0;i<3;i++){
  const z0=-D+i*gD/3,z1=-D+(i+1)*gD/3,vent=side===1&&i===1;
  const y=vent?.134:.0;
  quad(vent?'Gewächshaus · leicht geöffnetes Dachfenster':'Gewächshaus · einzelne Dachscheibe',roofGlazing,G(side*L,wallH+y,z0+.025),G(side*L,wallH+y,z1-.025),G(0,ridgeH,z1-.025),G(0,ridgeH,z0+.025));
  beam('Gewächshaus · einzelner Dachsparren',frame,G(side*L,wallH+y,z0),G(0,ridgeH,z0),.045,.032);
  if(vent){
   beam('Gewächshaus · hochstehender Lüftungsflügel',frame,G(side*L,wallH+y,z0),G(side*L,wallH+y,z1),.049,.045);
   rod('Gewächshaus · Fensteraufsteller',zinc,G(side*(L-.017),wallH-.08,(z0+z1)/2),G(side*(L-.017),wallH+y,(z0+z1)/2),.010);
  }
 }
 beam('Gewächshaus · Aluminiumfirst',frame,G(0,ridgeH,-D-.008),G(0,ridgeH,D+.012),.052,.049);
 beam('Gewächshaus · kleiner Schiebetürgriff',frame,G(.29,.64,-D-.036),G(.29,.96,-D-.036),.025,.049);
 for(const x of [-.88,.88]){
  const F=basis(gx+x,gz-D+.18,gx+x,gz+D-.16,1,0),mat=std(0x584f3d);
  box(F,'Gewächshaus · niedrige Pflanzbox hinter Glas',mat,F.L*.5,gy+.24,.0,F.L,.261,.491);
 }
 const blue=std(0x355d84,.63,.1),cap=std(0x30475b,.65,.06);
 const sx=-77.36,sz=-158.17,sy=h(sx,sz);
 rod('Blaues Regenfass · schmaler Boden',blue,V(sx,sy+.026,sz),V(sx,sy+.106,sz),.265,.307,20);
 rod('Blaues Regenfass · gerundeter Korpus',blue,V(sx,sy+.095,sz),V(sx,sy+.77,sz),.308,.337,20);
 rod('Blaues Regenfass · leicht gewölbter Deckel',cap,V(sx,sy+.767,sz),V(sx,sy+.817,sz),.353,.326,20);
 for(const y of [.158,.693])rod('Blaues Regenfass · modellierter Wulst',blue,V(sx,sy+y,sz),V(sx,sy+y+.038,sz),.347,.347,20);
 rod('Blaues Regenfass · kleiner Auslass',frame,V(sx,sy+.208,sz-.297),V(sx,sy+.208,sz-.392),.024,.019,8);
 // Shed footprint follows all four outer faces from official LoD2 data.
 // The directly visible blank north gable carries vertical boards only.
 const toPts=(ring)=>Array.from({length:ring.length/3},(_,i)=>V(...ring.slice(i*3,i*3+3)));
 for(const i of [0,1,2,3,4,5]){
  const pts=toPts(shed[3][i][1][0]),a=pts[0],b=pts[1],len=Math.hypot(b.x-a.x,b.z-a.z);
  const tri=T.ShapeUtils.triangulateShape(pts.map(p=>new T.Vector2((p.x-a.x)*(b.x-a.x)/len+(p.z-a.z)*(b.z-a.z)/len,p.y)),[]).flat().map(i=>pts[i]);
  mesh('Geräteschuppen · exakt auf LoD2-Kontur',i===2||i===5?teal:grayWood,tri,tri.flatMap(v=>[v.x*.66+v.z*.61,v.y*.72]));
 }
 const front=basis(-91.23,-154.52,-87.14,-154.05,.11416,-.99345);
 const east=basis(-87.14,-154.05,-87.74,-148.97,.9931,.1173);
 for(const [F,n,H] of [[front,35,19.315],[east,39,19.329]]){
  for(let i=0;i<n;i++){
   const u=(i+.5)*F.L/n,m=i%9===1||i%13===5?grayWood:teal;
   const top=F===front?H+1.91*(1-Math.abs(2*u/F.L-1)):H;
   box(F,'Geräteschuppen · einzelne dunkle senkrechte Bretter',m,u,(top+16.82)*.5,.025,F.L/n-.013,top-16.82,.063);
  }
  box(F,'Geräteschuppen · schmaler Natursteinsockel',rock,F.L*.5,16.86,.015,F.L,.204,.080);
 }
 const tColors=[0x8c5847,0x966147,0xa36c53,0x7d5346,0xa26b58].map(v=>new T.Color(v));
 for(const k of [6,7]){
  const p=toPts(shed[3][k][1][0]),a=p[0],b=p[1],c=p[2],d=p[3];
  const pts=[a,b,c,a,c,d];
  for(let i=0;i<pts.length;i+=3)if(pts[i+1].clone().sub(pts[i]).cross(pts[i+2].clone().sub(pts[i])).y<0)[pts[i+1],pts[i+2]]=[pts[i+2],pts[i+1]];
  mesh('Geräteschuppen · geneigtes rotes Dach',tile,pts.map(q=>q.clone().add(V(0,.047,0))),pts.flatMap(q=>[q.x*.65+q.z*.39,q.y*.58+q.z*.30]));
  const S=k===6?a:b, R=k===6?b:a, T0=k===6?d:c,T1=k===6?c:d;
  const roofTile=new T.InstancedMesh(new T.CylinderGeometry(.036,.039,1,7),std(0xffffff,.90),216);let j=0;
  for(let row=0;row<12;row++)for(let col=0;col<18;col++){
   const u=(row+.36)/12,v=(col+.30+.43*(row%2))/18,bot=S.clone().lerp(R,v),top=T0.clone().lerp(T1,v);
   helper.position.copy(bot).lerp(top,u).add(V(0,.067,0));helper.quaternion.setFromUnitVectors(Y,top.clone().sub(bot).normalize());helper.scale.set(1,.258,1);helper.updateMatrix();roofTile.setMatrixAt(j,helper.matrix);roofTile.setColorAt(j,tColors[Math.floor(rand()*tColors.length)]);j++;
  }
  roofTile.name='Geräteschuppen · plastische Tonziegelreihen';roofTile.receiveShadow=true;root.add(roofTile);
 }
 for(const [u,y] of [[-.119,19.29],[front.L+.113,19.28]])
  beam('Geräteschuppen · heller schmaler Ortgang',grayWood,front.a(u,y,.173),front.a(front.L*.50,21.27,.173),.087,.151);
 // Five ornamental clusters beside the road. Distinct leaf profiles for the
 // upright yellow flowers and the broad-leaf pink/white flowering shrub.
 const foliage=new T.BufferGeometry();
 foliage.setAttribute('position',new T.Float32BufferAttribute([-.52,0,0,0,.32,.067,.54,0,0,-.52,0,0,.54,0,0,0,-.28,.052],3));foliage.computeVertexNormals();
 const pal=[0x4c6b37,0x658449,0x3e5627,0x52632d,0x768c49,0x59663f].map(v=>new T.Color(v));
 const plants=[[-78.07,rim(-78.07)+2.11,.54,1.05,.60],[-79.08,rim(-79.08)+1.79,.80,1.09,.77],[-81.27,rim(-81.27)+1.64,.92,.89,.73],[-81.41,-172.21,.43,.41,.42],[-85.13,-159.67,.67,.53,.73],[-84.59,-163.15,.42,.49,.48]];
 const leaf=new T.InstancedMesh(foliage,std(0xffffff,.91),1850);
 for(let i=0;i<leaf.count;i++){
  const [x,z,r,H,D0]=plants[i%plants.length],a=rand()*6.283,f=2*rand()-1,b=Math.cbrt(rand()),q=Math.sqrt(1-f*f)*b;
  helper.position.set(x+Math.cos(a)*q*r,h(x,z)+H*.57+f*b*H*.52,z+Math.sin(a)*q*D0);
  helper.rotation.set(a,f*3,b*3);
  const r0=.090+rand()*.194;helper.scale.set(r0,r0*.77,r0);
  helper.updateMatrix();leaf.setMatrixAt(i,helper.matrix);leaf.setColorAt(i,pal[(i*3+i%11)%pal.length]);
 }
 leaf.name='Garten · echte Blattflächen rund um die Blumenrispen';leaf.receiveShadow=true;root.add(leaf);
 const plantPoints=[];
 const bloom=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),std(0xffffff,.88),1100);
 const tints=[0xc9a15b,0xf2ba34,0xf5c853,0xf0af32,0xdd8e9b,0xdbbac1,0xf1dace,0xecd5bc].map(v=>new T.Color(v));
 const stem=std(0x777e43,.85);let ib=0;
 function florets(x,z,H,kind,a){
  plantPoints.push([x,z,rim(x)]);
  const p=V(x,h(x,z)+.08,z),tip=p.clone().add(V(.153*Math.cos(a),H,.128*Math.sin(a)));
  rod(kind?'Rosaweiße Staude · realer dünner Blütenstiel':'Gelbe Staude · einzelner Blütenstiel',stem,p,tip,.008,.004,6);
  const n=kind?21:10;
  for(let j=0;j<n;j++){
   const a=j*2.399963,r=kind?(.024+.104*(1-j/n)):(.021+.090*Math.sqrt(j/n));
   helper.position.copy(tip).add(V(Math.cos(a)*r,kind?-.035+j*.011:.051*Math.sin(j/7),Math.sin(a)*r));
   helper.rotation.set(a,.2,j*.49);const w=kind?.039+.017*rand():.044+.022*rand();helper.scale.set(w,w*.70,w*.86);helper.updateMatrix();
   bloom.setMatrixAt(ib,helper.matrix);bloom.setColorAt(ib,tints[(kind?4:0)+Math.floor(rand()*4)]);ib++;
  }
 }
 for(let i=0;i<30;i++){const a=i*2.399963,s=.23+.54*Math.sqrt(i/30);florets(-79.04+Math.cos(a)*s,rim(-79.04)+1.72+Math.sin(a)*s,.54+.66*rand(),true,a);}
 for(let i=0;i<27;i++){const a=i*2.399963,s=.17+.62*Math.sqrt(i/27);florets(-81.15+Math.cos(a)*s,rim(-81.15)+1.62+Math.sin(a)*s,.36+.74*rand(),false,a);}
 bloom.count=ib;bloom.name='Vorgarten · einzelne gelbe und rosaweiße Blüten';bloom.receiveShadow=true;root.add(bloom);
 const marker=new T.Mesh(new T.DodecahedronGeometry(1,0),rock);marker.name='Vorgarten · einzelner heller Feldstein';
 const markerZ=rim(-84.20)+1.07;marker.position.set(-84.20,h(-84.20,markerZ)+.287,markerZ);marker.scale.set(.247,.386,.267);marker.rotation.set(.16,.33,.13);marker.receiveShadow=true;root.add(marker);
 // Continue the documented rust-colored frame / white-pillared mesh along
 // the garden; reuse the 0.79 endpoint as a seam, without duplicating it.
 const fenceXs=[-84.752,-81.08,-77.61,-75.40];
 for(const x of fenceXs.slice(0,-1)){
  const z=rim(x)+.323,y=h(x,z),F=basis(x,z,x+1,z,0,-1);
  box(F,'Gartenzaun · weißer Mauerpfeiler',concrete,0,y+.308,0,.505,.609,.467);
  box(F,'Gartenzaun · Steinabdeckung',rock,0,y+.626,0,.603,.077,.557);
 }
 let wireCount=0;
 for(let i=1;i<fenceXs.length;i++){
  const a=fenceXs[i-1]+.246,b=fenceXs[i]-.248,z0=rim(a)+.323,z1=rim(b)+.323;
  const F=basis(a,z0,b,z1,.05,-.999),h0=h(a,z0),h1=h(b,z1);
  const P=(u,y)=>F.a(u,T.MathUtils.lerp(h0,h1,u/F.L)+y-.021*Math.sin(u/F.L*Math.PI));
  for(const y of [.124,.699])for(let j=0;j<8;j++)
   rod('Gartenzaun · rostbrauner Rahmengurt',metal,P(F.L*j/8,y),P(F.L*(j+1)/8,y),.021,.021,7);
  for(const u of [0,F.L])rod('Gartenzaun · seitlicher Rahmen',metal,P(u,.125),P(u,.698),.022);
  const segs=[],n=Math.ceil(F.L/.072);
  for(let j=1;j<n;j++){const u=F.L*j/n;segs.push([P(u,.139),P(u,.680)]);}
  for(let y=.188;y<.681;y+=.056)for(let j=0;j<10;j++)segs.push([P(j*F.L/10,y),P((j+1)*F.L/10,y)]);
  const meshG=new T.InstancedMesh(new T.CylinderGeometry(.006,.006,1,6),wire,segs.length);
  for(const [j,[A,B]] of segs.entries()){
   const d=B.clone().sub(A);helper.position.copy(A).lerp(B,.50);helper.quaternion.setFromUnitVectors(Y,d.clone().normalize());helper.scale.set(1,d.length(),1);helper.updateMatrix();meshG.setMatrixAt(j,helper.matrix);
  }
  meshG.name='Gartenzaun · einzeln geformte verzinkte Drähte';meshG.receiveShadow=true;root.add(meshG);wireCount+=segs.length;
  for(let j=0;j<11;j++){const a=P(j*F.L/11,.074),b=P((j+1)*F.L/11,.074);beam('Gartenzaun · niedriger durchgehender Sockel',soil,a,b,.141,.184);}
 }
 // The west gable of the 0.79 house is now unobstructed in this view.
 // Keep official wall and roof profile but cut the apertures read in 2023.
 const H=basis(-75.52,-169.14,-75.54,-160.22,-.999997,.00224);
 const facade=[[0,16.58],[H.L,16.58],[H.L,22.87],[4.51,26.14],[0,22.76]];
 const wSlots=[[1.66,17.78,1.31,1.25,0],[4.02,17.82,.74,.96,0],[6.36,17.86,.90,1.08,0],[1.84,20.10,1.16,1.40,1],[4.05,20.29,.70,.97,0],[6.49,20.29,1.08,1.22,1],[4.19,23.34,.83,1.36,1]];
 const rr=(x,y,w,H)=>[[x-w/2,y],[x+w/2,y],[x+w/2,y+H],[x-w/2,y+H]];
 const holes=wSlots.map(v=>rr(...v)),pts=[facade,...holes].flat();
 const flat=arr=>arr.map(([x,y])=>new T.Vector2(x,y));
 const tria=T.ShapeUtils.triangulateShape(flat(facade),holes.map(flat)).flat().map(i=>pts[i]);
 const plaster=streetMaterial('plastered_wall',2.2,.43,0xf2eee3),capGray=std(0xa6abad),win=std(0x637b84,.30,.23),winFrame=std(0xdcdad0);
 mesh('Westgiebel am Garten · Putzwand mit sieben Aussparungen',plaster,tria.map(v=>H.a(...v)),tria.flatMap(([x,y])=>[x*.62,y*.66]));
 for(const [x,y,w,v,k] of wSlots){
  box(H,'Westgiebel · vertiefter Anschluss',rubber,x,y+v*.5,-.181,w-.019,v-.015,.048);
  box(H,k?'Westgiebel · geschlossener Rollladen':'Westgiebel · Glas hinter der Laibung',k?winFrame:win,x,y+v*.5,-.143,w-.117,v-.091,.030);
  for(const s of [-1,1])box(H,'Westgiebel · weißer Fensterrahmen',winFrame,x+s*(w*.444),y+v*.5,-.132,.047,v-.043,.069);
  if(w>1&&k===0)box(H,'Westgiebel · mittige Fenstersprosse',winFrame,x,y+v*.5,-.102,.058,v-.056,.067);
  if(k)for(let i=1;i<Math.floor(v/.063);i++)box(H,'Westgiebel · Rollladenlamelle',capGray,x,y+i*.063,-.120,w-.114,.037,.023);
  box(H,'Westgiebel · steinerne Fensterbank',capGray,x,y-.029,.022,w+.093,.064,.276);
  box(H,'Westgiebel · oberes graues Tropfprofil',capGray,x,y+v+.026,.011,w+.056,.069,.195);
 }
 box(H,'Westgiebel · blaugrauer Sockel',capGray,H.L*.5,16.91,.013,H.L,.406,.057);
 const hx=H.a(.11,0,.108);
 rod('Westgiebel · Fallrohr an der Straßenecke',metal,H.a(.11,22.68,.112),H.a(.11,h(hx.x,hx.z)+.193,.112),.047);
 root.userData.hof81={lawnSeam,walking,wireCount,g:[gx,gy,gz],flowers:ib,plantPoints,westWindows:wSlots};
}

function breiteCarport80({T,scene,city,h,terrainCover,streetMaterial,rims}){
 if(!city.some(b=>b[0]==='DEBW_001000c21qk')||!rims?.fullSouth)return;
 const root=new T.Group();root.name='Breite Straße · Holzcarport und moderner Anbau';scene.add(root);
 const V=(x,y,z)=>new T.Vector3(x,y,z),std=(c,roughness=.81,metalness=0)=>new T.MeshStandardMaterial({color:c,roughness,metalness,side:T.DoubleSide});
 const wall=streetMaterial('plastered_wall',2.20,.42,0xf6f1e7),sand=streetMaterial('plastered_wall',2.19,.32,0xcac0ac),
 shellStone=streetMaterial('rock_wall_02',.94,.57,0xb7b2a1),concrete=streetMaterial('concrete_pavers',1.42,.49,0xc1bcb0),
 wood=streetMaterial('wood_58',1.21,.57,0x53594e),roof=streetMaterial('roof_tiles_14',1.30,.53,0x55514b),old=streetMaterial('plastered_wall',1.46,.51,0xa7a699);
 const dark=std(0x41433f),white=std(0xe4e1d6),steel=std(0xaea99a,.54,.39),iron=std(0x535a58,.52,.45),blind=std(0x71706a),glass=std(0x587282,.26,.26);
 const bal=new T.MeshPhysicalMaterial({color:0xb8ceca,roughness:.27,opacity:.58,transparent:true,side:T.DoubleSide,depthWrite:false,clearcoat:.32});
 function basis(ax,az,bx,bz,nx,nz){
  const L=Math.hypot(bx-ax,bz-az),u=(bx-ax)/L,v=(bz-az)/L;return {L,u,v,n:[nx,nz],a:(s,y,d=0)=>V(ax+s*u+d*nx,y,az+s*v+d*nz)};
 }
 function box(F,name,m,u,y,d,w,H,D){
  const g=new T.BoxGeometry(w,H,D),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(w+D)*.67+u*.36,uv.getY(i)*H*.71+y*.37);
  const a=new T.Mesh(g,m);a.name=name;a.position.copy(F.a(u,y,d));a.rotation.y=-Math.atan2(F.v,F.u);a.receiveShadow=true;root.add(a);return a;
 }
 function rod(name,m,a,b,r1,r2=r1,s=10){const d=b.clone().sub(a),o=new T.Mesh(new T.CylinderGeometry(r2,r1,d.length(),s),m);
  o.name=name;o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.receiveShadow=true;root.add(o);return o;}
 function beam(name,m,a,b,w,d){const t=b.clone().sub(a),o=new T.Mesh(new T.BoxGeometry(w,t.length(),d),m);
  o.name=name;o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),t.normalize());o.receiveShadow=true;root.add(o);return o;}
 function mesh(name,m,pts,uv){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(p=>p.toArray()),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 function face(F,name,m,out,holes=[],d=0){
  const shape=v=>v.map(q=>new T.Vector2(...q));
  const tr=T.ShapeUtils.triangulateShape(shape(out),holes.map(shape)).flat(),coords=[out,...holes].flat();
  const p=tr.map(i=>coords[i]);return mesh(name,m,p.map(q=>F.a(...q,d)),p.flatMap(([u,y])=>[u*.64,y*.64]));
 }
 const quad=(name,m,a,b,c,d,uv=[0,0,1,0,1,1,0,0,1,1,0,1])=>mesh(name,m,[a,b,c,a,c,d],uv);
 const rect=(x,y,w,H)=>[[x-w/2,y],[x+w/2,y],[x+w/2,y+H],[x-w/2,y+H]];
 const E=basis(-89.59,-168.77,-89.57,-161.26,1,-.00266),
 N=basis(-97.95,-168.67,-89.59,-168.77,-.01196,-.99993),
 W=basis(-97.95,-168.67,-97.88,-159.16,-.999973,.00736),
 S=basis(-97.88,-159.16,-93.61,-159.23,.01639,.999866),
 SE=basis(-93.62,-161.23,-89.57,-161.26,.00741,.99997);
 const ylo=16.29,eave=20.96,peak=24.98,at=3.82,refs=[];
 function shell(F,name,out,sl,mat=wall){
  face(F,name,mat,out,sl.map(s=>rect(...s)));
  for(const [u,y,w,H,k] of sl){
   const dep=k==='portal'?-.227:-.165;
   const shape=rect(u,y,w,H);refs.push({name,k,p:F.a(u,y+H*.5).toArray(),normal:[F.n[0],0,F.n[1]]});
   for(let i=0;i<shape.length;i++){
    const a=shape[i],b=shape[(i+1)%shape.length];quad('Aussparung · räumliche Putzlaibung',mat,F.a(...a,0),F.a(...b,0),F.a(...b,dep),F.a(...a,dep));
   }
   box(F,'Rahmen am inneren Anschlag',dark,u,y+H*.5,dep,w-.018,H-.018,.057);
   box(F,k==='portal'?'Eingang · dunkles Türblatt mit Füllung':'Fenster · Glas in der Öffnung',k==='portal'?wood:glass,u,y+H*.5,dep+.043,w-.093,H-.099,.039);
   for(const a of [-.453,.453])box(F,'Fenster · seitliches Aluminiumprofil',k==='main'||k==='small'?white:iron,u+w*a,y+H*.5,dep+.087,.059,H-.041,.073);
   for(const a of [.044,.954])box(F,'Fenster · oberes und unteres Profil',iron,u,y+H*a,dep+.085,w-.044,.052,.086);
   if(k==='louver'){
    const n=Math.floor((H-.08)/.069);
    for(let i=0;i<n;i++)box(F,'Anbau · außenliegende einzelne Lamelle',blind,u,y+.065+i*.069,dep+.110,w-.116,.044,.059);
   }else if(k==='tower'){
    box(F,'Anbau · schlanker Mittelpfosten',iron,u,y+H*.5,dep+.102,.066,H-.121,.091);
    box(F,'Anbau · horizontales Trennprofil',iron,u,y+H*.349,dep+.103,w-.085,.066,.094);
   }else if(k==='portal'){
    box(F,'Eingang · Griff aus Metall',steel,u+w*.26,y+1.04,dep+.108,.051,.23,.083);
   }else{
    if(w>.81)box(F,'Giebelfenster · Mittelsteg',white,u,y+H*.5,dep+.091,.046,H-.067,.056);
    box(F,'Fensterbank · schmale Steinkante',old,u,y-.033,.024,w+.081,.050,.234);
   }
  }
 }
 const gables=[[3.96,21.39,.89,1.17,'main'],[1.87,18.93,.77,.62,'small'],[4.73,18.76,.68,.78,'small'],[6.22,17.34,.83,2.06,'portal']];
 shell(E,'Altbau · weißer Giebel',[[0,ylo],[E.L,ylo],[E.L,eave],[at,peak],[0,eave]],gables);
 face(N,'Altbau · nördliche Traufwand',wall,[[0,ylo],[N.L,ylo],[N.L,eave],[0,eave]]);
 face(W,'Altbau · westlicher Giebel',wall,[[0,ylo],[W.L,ylo],[W.L,20.79],[4.66,peak],[0,eave]]);
 face(S,'Altbau · südliche Traufwand',wall,[[0,ylo],[S.L,ylo],[S.L,20.79],[0,20.79]]);
 face(SE,'Altbau · zurückspringende südliche Traufwand',wall,[[0,ylo],[SE.L,ylo],[SE.L,eave],[0,eave]]);
 const ext=basis(-93.62,-161.23,-93.61,-159.23,1,-.005);
 face(ext,'Altbau · realer Rücksprung',wall,[[0,ylo],[ext.L,ylo],[ext.L,20.79],[0,eave]]);
 const L=V(-98.20,eave,-168.93),M=V(-89.39,eave,-169.01),R=V(-89.36,eave,-161.04),R2=V(-98.11,20.79,-158.99),P=V(-89.39,peak,-164.95),Q=V(-98.17,peak,-164.01);
 const uv=[0,0,5,0,5,3,0,0,5,3,0,3];
 quad('Altbau · dunkelbraunes geneigtes Norddach',roof,L,M,P,Q,uv);
 const inset=V(-93.58,eave,-161.04),rear=V(-93.59,20.79,-158.99);
 quad('Altbau · Dach am rückwärtigen Rücksprung',roof,Q,P,R,inset,uv);
 quad('Altbau · südwestliche Dachfläche',roof,Q,inset,rear,R2,uv);
 for(const [a,b] of [[M,P],[P,R],[L,Q],[Q,R2]])beam('Giebel · geschlossenes graues Ortgangbrett',old,a,b,.128,.165);
 const tiles=new T.InstancedMesh(new T.CylinderGeometry(.050,.052,1,7,1),std(0xffffff,.88),990),
 o=new T.Object3D(),Y=V(0,1,0),tones=[0x55534c,0x625e55,0x514f48,0x686357,0x56514a].map(q=>new T.Color(q));
 let tileId=0;
 for(let j=0;j<21;j++){
  const t=(j+.37)/21,l0=L.clone().lerp(Q,t),r0=M.clone().lerp(P,t),dir=P.clone().sub(M).normalize();
  for(let i=0;i<43;i++){
   o.position.copy(l0).lerp(r0,(i+.33+.46*(j%2))/43).add(V(0,.044,-.029));o.quaternion.setFromUnitVectors(Y,dir);o.scale.set(1,.29,1);o.updateMatrix();
   tiles.setMatrixAt(tileId,o.matrix);tiles.setColorAt(tileId,tones[(i*17+j*19+i*j)%tones.length]);tileId++;
  }
 }
 tiles.count=tileId;tiles.name='Altbau · einzelne Dachziegelreihen';tiles.receiveShadow=true;root.add(tiles);
 // The cream, flat-roofed extension actually projects over the entrance.
 // The lower east face is recessed; its open porch is not a dark decal.
 const F=basis(-89.42,-172.65,-89.40,-168.43,1,0),
 GN=basis(-97.56,-172.65,-89.42,-172.65,0,-1),
 PN=basis(-91.00,-172.62,-91.00,-168.43,1,0),
 FW=basis(-97.56,-168.44,-97.56,-172.65,-1,0);
 const yb=20.47,yt=24.50;
 shell(F,'Anbau · vorspringende obere Stirnseite',[[0,yb],[F.L,yb],[F.L,yt],[0,yt]],[[2.16,22.58,2.33,.81,'louver']],sand);
 shell(GN,'Anbau · schmale Nordseite mit hohem Glas',[[0,ylo],[GN.L,ylo],[GN.L,yt],[0,yt]],
  [[6.75,21.1,.98,2.40,'tower'],[6.82,19.87,.88,.67,'small'],[3.88,17.17,.57,.45,'small']],sand);
 face(FW,'Anbau · ruhige westliche Rückwand',sand,[[0,ylo],[FW.L,ylo],[FW.L,yt],[0,yt]]);
 shell(PN,'Anbau · zurückgesetzte Haustür unter dem Überstand',[[0,ylo],[PN.L,ylo],[PN.L,yb],[0,yb]],[[1.54,17.44,1.10,2.28,'portal'],[3.10,17.45,.75,2.24,'portal'],[.46,18.67,.43,.69,'small']],sand);
 const x0=-97.61,x1=-89.35,z0=-172.71,z1=-168.37;
 quad('Anbau · flaches Dach mit Metallkante',old,V(x0,yt,z0),V(x1,yt,z0),V(x1,yt,z1),V(x0,yt,z1));
 quad('Anbau · helle Untersicht über den Eingangsstufen',sand,V(-91.05,yb,z0),V(x1,yb,z0),V(x1,yb,z1),V(-91.05,yb,z1));
 for(const [a,b] of [[V(x0,yt,z0),V(x1,yt,z0)],[V(x1,yt,z0),V(x1,yt,z1)],[V(x1,yt,z1),V(x0,yt,z1)]])beam('Anbau · schlankes silbernes Randprofil',steel,a,b,.061,.084);
 const col=F.a(.40,0,.033),gCol=h(col.x,col.z);
 rod('Anbau · weiße runde Stütze für den Überstand',white,F.a(.40,gCol+.097,.034),F.a(.40,yb,.034),.109,.104,16);
 rod('Anbau · Zinkfallrohr an der Nordostkante',steel,GN.a(7.84,24.47,.087),GN.a(7.84,16.88,.089),.040);
 const stairU=1.73,st=PN.a(stairU,0,1.99),groundSt=h(st.x,st.z),top=17.44,run=1.92,rise=(top-groundSt)/5;
 for(let i=1;i<=5;i++){
  const H=i*rise,d=run-(i-.5)*.303;
  box(PN,'Eingang · tatsächliche einzelne Betonstufe',concrete,stairU,groundSt+H/2,d,1.55,H,.351);
  box(PN,'Eingang · dunkle Stufenkante',dark,stairU,groundSt+H-.018,d+.169,1.56,.027,.039);
 }
 box(PN,'Eingang · oberes Betonpodest',concrete,stairU,top-.066,.185,1.66,.151,.702);
 box(PN,'Eingang · seitliches mattes Glasgeländer',bal,stairU+.855,top+.443,.369,.022,.777,.713);
 for(const u of [stairU-.86,stairU+.86]){
  const a=PN.a(u,groundSt+.96,run+.11),b=PN.a(u,top+1.0,.38);
  rod('Eingang · Edelstahlhandlauf',steel,a,b,.027);
  for(const f of [.06,.43,.81]){
   const p=a.clone().lerp(b,f),base=T.MathUtils.lerp(groundSt,top,f);
   rod('Eingang · Geländerstütze',steel,p.clone().setY(base+.03),p,.019);
  }
 }
 // The dark timber structure is an open carport: no cars are modeled
 // from the dated image, so the opening remains free and walkable.
 const cv=[[.23,.69],[2.46,2.9],[4.94,2.88],[7.20,.69]],Cp=E.a(.0,0,2.76);
 const zc0=-168.69,zc1=-161.45;
 const cp=[[V(-89.64,19.43,zc0),V(-86.77,19.28,zc0),V(-86.77,19.28,zc1),V(-89.64,19.43,zc1)],
 [V(-89.65,19.27,zc0),V(-86.73,19.11,zc0),V(-86.73,19.11,zc1),V(-89.65,19.27,zc1)]];
 for(const [i,[a,b,c,d]] of cp.entries())quad(i?'Carport · hölzerne Unterseite':'Carport · schlichtes leicht geneigtes Dach',i?wood:dark,a,b,c,d);
 beam('Carport · langer dunkler vorderer Tragbalken',wood,cp[1][1],cp[1][2],.173,.206);
 beam('Carport · durchgehende Dachkante',dark,cp[0][1].clone().add(V(.026,-.058,0)),cp[0][2].clone().add(V(.026,-.058,0)),.114,.167);
 for(const u of [.31,2.67,4.93,7.04]){
  const p=E.a(u,0,2.72),base=h(p.x,p.z)+.058,top=19.16;
  beam('Carport · eigener dunkler Holzpfosten',wood,E.a(u,base,2.72),E.a(u,top,2.72),.121,.136);
  for(const s of [-1,1])beam('Carport · schräge Kopfstrebe',wood,E.a(u,top-.536,2.72),E.a(u+s*.39,top-.031,2.72),.109,.101);
  box(E,'Carport · kleiner verzinkter Pfostenschuh',iron,u,base+.048,2.72,.143,.134,.159);
 }
 for(let i=0;i<16;i++){
  const u=.19+(i+.36)*7.03/16;beam('Carport · querliegender sichtbarer Sparren',wood,E.a(u,19.252,-.015),E.a(u,19.087,2.805),.082,.103);
 }
 const bowl=E.a(6.82,20.27,.343);
 const dish=new T.Mesh(new T.SphereGeometry(1,18,12),old);dish.position.copy(bowl);dish.scale.set(.112,.37,.398);dish.rotation.z=-.253;dish.rotation.y=.215;dish.name='Giebel · kleine Satellitenschüssel';root.add(dish);
 rod('Giebel · Wandhalter der Schüssel',iron,E.a(6.81,20.40,.01),bowl,.030);
 const tr=rims.fullSouth;
 const rim=x=>{
  let i=tr.findIndex(p=>p[0]>=x);i=i<0?tr.length-1:Math.max(1,i);const a=tr[i-1],b=tr[i];return T.MathUtils.lerp(a[1],b[1],(x-a[0])/(b[0]-a[0]));
 };
 function ground(name,poly,m,offset){
  const g=terrainCover(poly,offset,(x,z)=>[x*.73,-z*.73]),o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 const fp=[-97.65,-94.5,-92.31,-90.10,-87.77,-84.95].map(x=>[x,rim(x)+.048]);
 ground('Anbau und Carport · zusammenhängende gepflasterte Einfahrt',fp.concat([[-85.11,-170.96],[-86.59,-167.6],[-86.76,-161.72],[-89.54,-161.15],[-89.39,-168.42],[-97.57,-168.31]]),concrete,.039);
 const turf=streetMaterial('grass_path_2',1.31,.53,0x9ca66e),earth=streetMaterial('gravel_58',1.21,.61,0x84775f);
 const greenXs=[-84.95,-82.61,-79.2,-76.08],greenedge=greenXs.map(x=>[x,rim(x)+.048]);
 ground('Garten · durchgehender Rasen neben dem Carport',greenedge.concat([[-76.06,-164.47],[-77.86,-161.36],[-84.88,-161.41]]),turf,.039);
 ground('Garten · schmaler Pflasterweg vom Straßenrand',[[-83.91,rim(-83.91)+.17],[-83.30,rim(-83.30)+.149],[-82.45,-162.48],[-83.12,-161.78]],concrete,.054);
 ground('Garten · gebogene Pflanzrabatte',[[-87.75,-174.18],[-85.02,-175.18],[-84.02,-174.41],[-83.35,-170.91],[-84.24,-167.16],[-85.82,-164.11],[-87.04,-165.44],[-86.77,-169.88]],earth,.052);
 const kerb=[[-91.9,-173.6],[-90.92,-173.86],[-89.52,-173.7],[-88.58,-173.23],[-88.02,-172.70],[-87.98,-171.57]];
 const rock=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),std(0xffffff,.95),42);
 const colors=[0xa6a694,0xaaa18e,0x9f9e89,0xb2ad9d].map(v=>new T.Color(v));
 let rid=0;
 for(let i=1;i<kerb.length;i++){
  const a=kerb[i-1],b=kerb[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.25);
  for(let k=0;k<n;k++){
   const t=(k+.5)/n,x=T.MathUtils.lerp(a[0],b[0],t),z=T.MathUtils.lerp(a[1],b[1],t);
   o.position.set(x,h(x,z)+.137,z);o.rotation.set(.03*Math.sin(k),Math.atan2(a[1]-b[1],b[0]-a[0])+.15*Math.sin(k),.035);
   o.scale.set(.211,.158+.025*Math.cos(k),.237);o.updateMatrix();rock.setMatrixAt(rid,o.matrix);rock.setColorAt(rid,colors[(i+k)%colors.length]);rid++;
  }
 }
 rock.count=rid;rock.name='Eingangszone · einzeln gesetzte grobe Randsteine';rock.receiveShadow=true;root.add(rock);
 const plants=[[-86.36,-173.89,1.05,1.45,.97],[-85.33,-170.68,1.03,1.08,.81],[-85.59,-167.70,.96,.89,.73],[-84.43,-168.65,.53,.60,.48],[-84.75,-165.74,.61,.72,.56],[-87.45,-172.75,.38,.48,.30]];
 const pal=[0x3e5126,0x46602d,0x657241,0x536939,0x70834a,0x465b23].map(v=>new T.Color(v));
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.52,0,0,0,.31,.06,.54,0,0,-.52,0,0,.54,0,0,0,-.28,.052],3));g.computeVertexNormals();
 const inst=new T.InstancedMesh(g,std(0xffffff,.89),3750);
 let seed=86603;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296;};
 for(let i=0;i<inst.count;i++){
  const [x,z,r,H,D]=plants[i%plants.length],a=rand()*6.283,f=2*rand()-1,b=Math.cbrt(rand()),q=Math.sqrt(1-f*f)*b;
  o.position.set(x+Math.cos(a)*q*r,h(x,z)+H*.57+f*b*H*.52,z+Math.sin(a)*q*D);
  o.rotation.set(a,f*3,b*3);
  const R=.064+rand()*.194;o.scale.set(R,R*.8,R);
  o.updateMatrix();inst.setMatrixAt(i,o.matrix);inst.setColorAt(i,pal[(i*3+i%11)%pal.length]);
 }
 inst.name='Vorgarten · einzelne Blätter an sechs geschnittenen Sträuchern';inst.receiveShadow=true;root.add(inst);
 const pie=E.a(1.16,0,1.86),dr=h(pie.x,pie.z);
 rod('Zufahrt · flacher runder Kanaldeckel',iron,pie.clone().setY(dr+.035),pie.clone().setY(dr+.063),.31,.31,28);
 root.userData.holes80=refs;root.userData.road80={drive:fp,green:greenedge};
}

function breiteBlueGarage79({T,scene,city,h,terrainCover,streetMaterial,rims}){
 const shed=city.find(o=>o[0]==='DEBW_001000c21qi'),house=city.find(o=>o[0]==='DEBW_001000c21qh');if(!shed||!house||!rims?.fullSouth)return;
 const root=new T.Group();root.name='Breite Straße · blaugraues Doppeltor und Drahtzaun';scene.add(root);
 const V=(x,y,z)=>new T.Vector3(x,y,z),std=(c,roughness=.81,metalness=0)=>new T.MeshStandardMaterial({color:c,roughness,metalness,side:T.DoubleSide});
 const wall=streetMaterial('plastered_wall',2.2,.43,0xf2eee3),old=streetMaterial('plastered_wall',1.14,.47,0x939ca2),red=streetMaterial('roof_tiles_14',1.63,.65,0xa6664c),
 wood=streetMaterial('wood_58',.88,.59,0x6a829b),wood2=streetMaterial('wood_58',.88,.56,0x657889),mortar=streetMaterial('plastered_wall',1.66,.47,0xc3b5a3);
 const ceramic=std(0xa26249),dark=std(0x424e56),glass=std(0x547385,.31,.23),light=std(0xe4e1d7),roller=std(0xdbd9cf),green=std(0x597346),
 zinc=std(0x858d91,.51,.47),iron=std(0x464746,.67,.31),rust=std(0x865842,.65,.27),wire=std(0xbbbdb3,.57,.26),gold=std(0xa29368,.44,.49);
 function basis(ax,az,bx,bz,nx,nz){
  const L=Math.hypot(bx-ax,bz-az),u=(bx-ax)/L,v=(bz-az)/L;return {L,u,v,n:[nx,nz],a:(s,y,d=0)=>V(ax+s*u+d*nx,y,az+s*v+d*nz)};
 }
 const G=basis(-59.42,-171.21,-62.66,-171.49,.0861,-.99629),N=basis(-65.34,-169.14,-75.52,-169.14,0,-1),
 E=basis(-65.34,-169.14,-65.34,-160.24,1,0),B=basis(-60.03,-164.25,-62.87,-164.49,-.0846,.9964);
 function box(F,name,m,u,y,d,w,H,D){
  const g=new T.BoxGeometry(w,H,D),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(w+D)*.67+u*.36,uv.getY(i)*H*.71+y*.37);
  const a=new T.Mesh(g,m);a.name=name;a.position.copy(F.a(u,y,d));a.rotation.y=-Math.atan2(F.v,F.u);a.receiveShadow=true;root.add(a);return a;
 }
 function rod(name,m,a,b,r1,r2=r1,s=10){const d=b.clone().sub(a),o=new T.Mesh(new T.CylinderGeometry(r2,r1,d.length(),s),m);
  o.name=name;o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.receiveShadow=true;root.add(o);return o;}
 function beam(name,m,a,b,w,d){const t=b.clone().sub(a),o=new T.Mesh(new T.BoxGeometry(w,t.length(),d),m);
  o.name=name;o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),t.normalize());o.receiveShadow=true;root.add(o);return o;}
 function mesh(name,m,pts,uv){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(p=>p.toArray()),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 function face(F,name,m,out,holes=[],d=0){
  const shape=v=>v.map(q=>new T.Vector2(...q));
  const tr=T.ShapeUtils.triangulateShape(shape(out),holes.map(shape)).flat(),coords=[out,...holes].flat();
  const p=tr.map(i=>coords[i]);return mesh(name,m,p.map(q=>F.a(...q,d)),p.flatMap(([u,y])=>[u*.64,y*.64]));
 }
 const rect=(x,y,w,H)=>[[x-w/2,y],[x+w/2,y],[x+w/2,y+H],[x-w/2,y+H]];
 const softArch=(u,y,w,H)=>[[u-w*.5,y],[u+w*.5,y],[u+w*.5,y+H-.129],[u+w*.33,y+H-.047],[u,y+H],[u-w*.33,y+H-.047],[u-w*.5,y+H-.127]];
 const T0=G.a(G.L*.51,0,.03),door0=h(T0.x,T0.z)+.135,Y=door0,gw=2.31,GH=2.42,gu=G.L*.505;
 const slots=[[2.05,20.54,1.30,1.25,'upper'],[5.09,20.53,1.15,1.26,'tilted'],[8.33,20.50,1.12,1.22,'upper'],[2.26,17.92,1.29,1.27,'lower'],[5.35,17.36,1.04,2.18,'entry'],[8.20,17.92,1.04,1.11,'lower']];
 const side=[[2.15,19.37,1.00,1.22,'shut'],[5.10,19.29,.89,1.23,'shut'],[4.62,22.30,.72,1.13,'attic']];
 const refs=[];
 function shell(F,name,out,sl){
  face(F,name,wall,out,sl.map(s=>s[4]==='entry'?softArch(...s):rect(...s)));
  for(const [u,y,w,H,k] of sl){
   const dep=k==='entry'?-.22:-.181,shape=k==='entry'?softArch(u,y,w,H):rect(u,y,w,H);
   refs.push({name,k,p:F.a(u,y+H*.5).toArray(),normal:[F.n[0],0,F.n[1]]});
   for(let i=0;i<shape.length;i++){
    const a=shape[i],b=shape[(i+1)%shape.length],p=F.a(...a,0),q=F.a(...b,0),r=F.a(...b,dep),s=F.a(...a,dep);
    mesh('Putzlaibung · vertiefter Anschluss',wall,[p,q,r,p,r,s],[0,0,1,0,1,1,0,0,1,1,0,1]);
   }
   if(k==='entry'){
    face(F,'Hauseingang · graublaues Türblatt',wood2,softArch(u,y+.027,w-.072,H-.043),[],dep+.04);
    box(F,'Hauseingang · schmale senkrechte Füllung',dark,u+.202,y+H*.51,dep+.063,.045,H-.192,.055);
    box(F,'Hauseingang · hoher Metallgriff',zinc,u+w*.31,y+1.031,dep+.129,.034,.21,.076);
   }else if(k==='shed'){
    const n=28;
    for(let i=0;i<n;i++)box(F,'Doppeltor · einzeln modellierte Blaugraubohle',i%7===1||i%11===5?wood2:wood,u-w*.476+(i+.50)*w*.952/n,y+H*.5,dep+.065,w*.952/n-.009,H-.065,.094);
    for(const s of [-1,1]){
     box(F,'Doppeltor · beweglicher Flügelrahmen',wood2,u+s*(w/2-.055),y+H*.5,dep+.131,.070,H-.043,.054);
     for(const f of [.15,.84])box(F,'Doppeltor · sichtbares Scharnier',iron,u+s*(w/2-.018),y+H*f,dep+.149,.136,.045,.089);
    }
    box(F,'Doppeltor · mittlere Schlagleiste',wood2,u,y+H*.5,dep+.137,.038,H-.053,.041);
    box(F,'Doppeltor · Messingblech am Schloss',gold,u-.043,y+1.07,dep+.158,.058,.176,.027);
    box(F,'Doppeltor · knapper Messinggriff',gold,u-.052,y+1.092,dep+.206,.048,.045,.084);
   }else{
    box(F,'Fenster · dunkler Anschluss',dark,u,y+H*.5,dep,w-.024,H-.026,.055);
    box(F,k==='shut'?'Fenster · heruntergelassener heller Rollladen':'Fenster · tief liegendes Glas',k==='shut'?roller:glass,u,y+H*.50,dep+.052,w-.113,H-.113,.039);
    for(const L of [-.452,0,.452])box(F,'Fenster · senkrechter Weißrahmen',light,u+w*L,y+H*.5,dep+.093,.062,H-.047,.064);
    for(const L of [.042,.962])box(F,'Fenster · waagerechter Weißrahmen',light,u,y+H*L,dep+.101,w-.030,.051,.056);
    if(k==='tilted'){
     const a=F.a(u+w*.07,y+.066,dep+.102),b=F.a(u+w*.07,y+H-.069,dep+.225);
     beam('Oberfenster · leicht gekippter Flügel',light,a,b,.059,.127);
    }
    box(F,'Fenster · flache graue Sohlbank',old,u,y-.033,.023,w+.107,.057,.301);
    box(F,'Fenster · schmaler Rollladenkasten oben',old,u,y+H+.037,.026,w+.070,.107,.194);
   }
  }
 }
 const eave=Y+2.67,peak=eave+1.22;
 shell(G,'Garagenfront · weißer Giebel mit echter Toröffnung',[[0,Y-.13],[G.L,Y-.13],[G.L,eave],[gu,peak],[0,eave]],[[gu,Y,gw,GH,'shed']]);
 face(B,'Garage · Rückwand mit kleinem Giebel',wall,[[0,Y-.12],[B.L,Y-.12],[B.L,eave],[B.L*.51,peak],[0,eave]]);
 for(const [ax,az,bx,bz,nx,nz] of [[-59.42,-171.21,-60.03,-164.25,.9962,.0873],[-62.66,-171.49,-63.12,-166.06,-.9964,-.0844],[-63.12,-166.06,-62.74,-166.03,.0787,-.9969],[-62.74,-166.03,-62.87,-164.49,-.9964,-.0844]]){
  const F=basis(ax,az,bx,bz,nx,nz);
  face(F,'Garage · schlichte Seitenwand',wall,[[0,Y-.12],[F.L,Y-.12],[F.L,eave],[0,eave]]);
  box(F,'Garage · blaugrauer Sockelanstrich',old,F.L*.5,Y+.11,.012,F.L,.345,.056);
 }
 for(const s of [-1,1]){
  const lo=s<0?0:gu+gw/2+.011,hi=s<0?gu-gw/2-.011:G.L;
  box(G,'Garagenfront · Sockelfarbe bleibt neben dem Tor',old,(lo+hi)*.5,Y+.11,.013,hi-lo,.36,.061);
 }
 box(G,'Garage · schmales blaugraues Tropfbrett',wood2,gu,Y+GH+.053,.067,gw+.133,.090,.238);
 const A=G.a(-.114,eave-.02,.182),B0=G.a(G.L+.12,eave-.02,.182),C=G.a(gu,peak+.06,.195);
 const a=B.a(-.121,eave,.167),b=B.a(B.L+.137,eave,.167),c=B.a(B.L*.51,peak+.05,.177);
 const uv=[0,0,1,0,1,5,0,0,1,5,0,5];
 mesh('Garage · erste gemauerte geneigte Dachfläche',red,[A,C,c,A,c,a],uv);mesh('Garage · zweite geneigte Dachfläche',red,[C,B0,b,C,b,c],uv);
 for(const [L,R] of [[A,C],[C,B0],[a,c],[c,b]]){
  beam('Garage · helles Ortgangbrett',light,L.clone().add(V(0,-.076,0)),R.clone().add(V(0,-.076,0)),.102,.134);
  const n=13;
  for(let i=0;i<n;i++)beam('Garage · rote überlappende Ortgangziegel',ceramic,L.clone().lerp(R,i/n).add(V(0,.039,0)),L.clone().lerp(R,Math.min(1,(i+1.1)/n)).add(V(0,.039,0)),.091,.119);
 }
 rod('Garage · abgerundeter Endfirst',ceramic,C.clone().add(V(0,.045,0)),c.clone().add(V(0,.045,0)),.076,.071,11);
 // The photographed house has a white three-axis front and the east gable
 // has rolled shutters, not openings carried over from a generic asset.
 shell(N,'Wohnhaus · verputzte Straßenfront',[[0,16.58],[N.L,16.58],[N.L,22.76],[0,22.76]],slots);
 shell(E,'Wohnhaus · östlicher Giebel',[[0,16.58],[E.L,16.58],[E.L,22.88],[4.50,26.14],[0,22.76]],side);
 for(const [F,segs] of [[N,[[0,4.79],[5.91,N.L]]],[E,[[0,E.L]]]])for(const [lo,hi] of segs)box(F,'Wohnhaus · blaugrauer Sockel',old,(lo+hi)*.5,16.91,.013,hi-lo,.427,.088);
 for(const bi of [12,13]){
  const r=house[3][bi][1][0],p=[];for(let i=0;i<r.length;i+=3)p.push(V(r[i],r[i+1]+.045,r[i+2]));
  const tri=T.ShapeUtils.triangulateShape(p.map(v=>new T.Vector2(v.x,v.z)),[]),d=[];
  for(const [a,b,c] of tri){const ok=p[b].clone().sub(p[a]).cross(p[c].clone().sub(p[a])).y>0;d.push(p[a],p[ok?b:c],p[ok?c:b]);}
  mesh('Wohnhaus · rotbraune Dachfläche auf amtlichen Kanten',red,d,d.flatMap(v=>[v.x*.64,v.y*.51+v.z*.48]));
 }
 const tiles=new T.InstancedMesh(new T.CylinderGeometry(.050,.054,1,7,1),std(0xffffff,.88),1536),vTmp=new T.Object3D(),Y0=V(0,1,0),
 tones=[0x8e5846,0xa36751,0x9d6450,0xb27558,0x8d5b4a].map(q=>new T.Color(q));
 let tileId=0;
 for(let j=0;j<20;j++){
  const t=(j+.37)/20,zz=-169.14+t*4.50,yy=22.821+t*3.38;
  const dir=V(0,3.38,4.5).normalize();
  for(let i=0;i<61;i++){
   const k=(i+.45+(j%2)*.49)/61;if(k>=1)continue;
   vTmp.position.set(-65.34-k*10.18,yy,zz);vTmp.quaternion.setFromUnitVectors(Y0,dir);vTmp.scale.set(1,.314,1);vTmp.updateMatrix();
   tiles.setMatrixAt(tileId,vTmp.matrix);tiles.setColorAt(tileId,tones[(i*17+j*27+i*j)%tones.length]);tileId++;
  }
 }
 tiles.count=tileId;tiles.name='Wohnhaus · plastische Tonziegelreihen';tiles.receiveShadow=true;root.add(tiles);
 const cl=N.a(5.35,0,.12),gl=h(cl.x,cl.z);
 for(let i=0;i<3;i++)box(N,'Wohnhaustür · einzelne steinerne Stufe',mortar,5.35,17.36-.064-i*.141,.28+i*.321,1.69+i*.20,.177,.478);
 box(N,'Wohnhaustür · Außenleuchte',iron,4.63,19.56,.124,.091,.156,.176);
 const lamp=std(0xe1dfb8,.31);box(N,'Wohnhaustür · trübes Leuchtenglas',lamp,4.63,19.49,.218,.088,.147,.105);
 for(const u of [3.88,6.85]){
  const P=N.a(u,0,.43),Ground=h(P.x,P.z);
  rod('Blumentopf · Terrakottaform',ceramic,N.a(u,Ground+.029,.43),N.a(u,Ground+.243,.43),.111,.165,14);
  for(let i=0;i<7;i++){
   const a=i*2.3999,tip=V(P.x+Math.sin(a)*.143,Ground+.34+(i%3)*.06,P.z+Math.cos(a)*.144);
   rod('Topfpflanze · Blattstiel',green,N.a(u,Ground+.22,.43),tip,.011,.029,6);
  }
 }
 rod('Wohnhaus · Dachrinne entlang Straßenfront',iron,N.a(-.17,22.72,.206),N.a(N.L+.13,22.72,.215),.088);
 rod('Wohnhaus · Fallrohr am rechten Ende',iron,N.a(N.L-.08,22.73,.124),N.a(N.L-.08,16.89,.12),.046);
 box(N,'Wohnhaus · einfacher Kaminkörper',old,5.95,26.44,-4.58,.683,.924,.492);
 box(N,'Wohnhaus · Kaminhaube',dark,5.95,26.99,-4.58,.918,.146,.659);
 const tr=rims.fullSouth;
 const rim=x=>{
  let i=tr.findIndex(p=>p[0]>=x);i=i<0?tr.length-1:Math.max(1,i);const a=tr[i-1],b=tr[i];return T.MathUtils.lerp(a[1],b[1],(x-a[0])/(b[0]-a[0]));
 };
 function ground(name,poly,m,offset){
  const g=terrainCover(poly,offset,(x,z)=>[x*.73,-z*.73]),o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 const xx=[-76.08,-74.45,-72.5,-70.25,-67.35,-64.25,-61.18,-58.72,-55.28],front=xx.map(x=>[x,rim(x)+.040]);
 const yard=front.concat([[-55.28,-171.72],[-58.95,-171.08],[-59.47,-169.83],[-60.00,-164.80],[-65.16,-164.84],[-65.29,-169.02],[-76.06,-168.94]]);
 const gp=streetMaterial('gravel_58',1.27,.71,0xcec4af),pavers=streetMaterial('concrete_pavers',1.26,.59,0xaca89c);
 ground('Garage und Wohnhaus · bündig zusammenhängender kiesiger Vorplatz',yard,gp,.040);
 const lx=(x,z)=>[x,z],z0=rim(-70.8);
 ground('Wohnhaus · Pflasterweg und Eingangszone',[[-74.96,-169.07],[-65.26,-169.07],[-65.23,-170.65],[-69.73,-170.67],[-69.72,z0+.052],[-71.15,z0+.078],[-71.23,-170.78],[-75.01,-170.75]],pavers,.054);
 const gr=streetMaterial('grass_path_2',1.37,.53,0x9cab70);
 ground('Kleines Rasenfeld neben dem Eingang',[[-74.93,rim(-74.93)+.19],[-71.23,rim(-71.23)+.13],[-71.22,-170.84],[-74.83,-170.82]],gr,.052);
 ground('Kleines Rasenfeld vor dem Fenster',[[-69.72,rim(-69.72)+.135],[-66.13,rim(-66.13)+.30],[-66.21,-170.98],[-69.72,-170.72]],gr,.052);
 // Street-facing rusty rail frames and galvanized mesh are independent
 // geometry; sag under tension is restrained and differs for each panel.
 const posts=[-75.40,-72.68,-70.94,-68.07,-64.29,-58.91];
 const borderX=x=>[x,rim(x)+.323];
 for(const x of posts){
  const [a,z]=borderX(x),g=h(a,z),F=basis(x,z,x+1,z,0,-1);
  box(F,'Zaun · weißer gemauerter Pfeiler',wall,0,g+.304,.0,.53,.604,.48);
  box(F,'Zaun · dunkler Sockel am Pfeiler',mortar,0,g+.073,.009,.545,.158,.505);
  box(F,'Zaun · überstehende graue Steinabdeckung',old,0,g+.622,0,.619,.080,.568);
 }
 const segs=[];
 for(let i=1;i<posts.length;i++){
  const a=posts[i-1]+.26,b=posts[i]-.26,z0=borderX(a)[1],z1=borderX(b)[1],open=i===2;
  const f=basis(a,z0,b,z1+(open?.47:0),-.061,-.998),g0=h(a,z0),g1=h(b,z1);
  const height=open?.70:.575;
  const grade=u=>T.MathUtils.lerp(g0,g1,u/f.L);
  const low=(u)=>f.a(u,grade(u)+.109-.022*Math.sin(u/f.L*Math.PI));
  const high=(u)=>f.a(u,grade(u)+.109+height-.032*Math.sin(u/f.L*Math.PI));
  for(let k=0;k<10;k++){
   const l=k*f.L/10,r=(k+1)*f.L/10;
   rod('Zaun · rotbrauner oberer Rahmengurt',rust,high(l),high(r),.023,.023,8);
   rod('Zaun · unterer Rahmengurt',rust,low(l),low(r),.023,.023,8);
  }
  for(const u of [0,f.L])rod('Zaun · seitlicher Metallrahmen',rust,low(u),high(u),.022,.022,8);
  const n=Math.ceil(f.L/.072),segments=[];
  for(let j=1;j<n;j++){
   const u=j*f.L/n,l=low(u),r=high(u);
   segments.push(l.clone().lerp(r,.051),l.clone().lerp(r,.949));
  }
  for(let i=1;i<=9;i++)for(let j=0;j<12;j++){
   const a=j*f.L/12,b=(j+1)*f.L/12,k=i/10;
   segments.push(low(a).lerp(high(a),k),low(b).lerp(high(b),k));
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(segments.flatMap(v=>v.toArray()),3));
  const o=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xc2c0ab}));o.name='Originalform · leicht durchhängendes Drahtgitter';root.add(o);
  // Real radius as well as a crisp one-pixel wire at typical render scale.
  const cables=new T.InstancedMesh(new T.CylinderGeometry(.006,.006,1,6),wire,segments.length/2);
  for(let i=0;i<segments.length;i+=2){const a=segments[i],b=segments[i+1],d=b.clone().sub(a);
   vTmp.position.copy(a).lerp(b,.5);vTmp.quaternion.setFromUnitVectors(Y0,d.clone().normalize());vTmp.scale.set(1,d.length(),1);vTmp.updateMatrix();cables.setMatrixAt(i/2,vTmp.matrix);
  }
  cables.name='Zaun · galvanisierte Einzeldrähte';cables.receiveShadow=true;root.add(cables);
  segs.push({span:f.L,width:height,wireCount:segments.length/2});
 }
 // A fine closed foot at the sidewalk follows the real grade, not the top of
 // the slightly sagging fence.
 const till=basis(-75.4,rim(-75.4)+.29,-58.9,rim(-58.9)+.29,0,-1);
 for(let i=0;i<34;i++){
  const a=till.a(i*till.L/34,0),b=till.a((i+1)*till.L/34,0);
  beam('Zaunsockel · niedrige durchgehende Beton- und Steinkante',old,a.clone().setY(h(a.x,a.z)+.054),b.clone().setY(h(b.x,b.z)+.054),.134,.163);
 }
 root.userData.openings79=refs;root.userData.road79=front;root.userData.fence79=segs;
}

function breiteRearBarn78({T,scene,city,h,terrainCover,streetMaterial}){
 const row=city.find(o=>o[0]==='DEBW_001000c21qe');if(!row)return;
 const root=new T.Group();root.name='Breite Straße · hintere Hofscheune und Obstwiese';scene.add(root);
 const V=(x,y,z)=>new T.Vector3(x,y,z),std=(color,roughness=.82,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
 const boards=streetMaterial('wood_58',1.38,.67,0x897860),boardDark=streetMaterial('wood_58',1.31,.53,0x6d5f4c),lime=streetMaterial('plastered_wall',1.63,.69,0xbeb9a8),stone=streetMaterial('rock_wall_02',.74,.61,0x8b8274);
 const roof=streetMaterial('roof_tiles_14',1.93,.62,0x916350),dark=std(0x342d25),zinc=std(0x8b9086,.55,.31),metal=std(0x9b4838,.65,.25),joint=std(0x522f2b,.66,.28),rubber=std(0x292a25,.91),hub=std(0x958877,.66,.34);
 function basis(ax,az,bx,bz,nx,nz){
  const L=Math.hypot(bx-ax,bz-az),u=(bx-ax)/L,v=(bz-az)/L;
  return {L,u,v,a:(s,y,d=0)=>V(ax+s*u+d*nx,y,az+s*v+d*nz)};
 }
 const F=basis(-38.61,-158.42,-38.59,-150.99,-.999997,.00269),G=basis(-38.59,-150.99,-29.41,-151.01,.00218,.999997);
 function box(F,name,m,u,y,d,w,H,D){
  const g=new T.BoxGeometry(w,H,D),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(w+D)*.67+u*.36,uv.getY(i)*H*.71+y*.37);
  const a=new T.Mesh(g,m);a.name=name;a.position.copy(F.a(u,y,d));a.rotation.y=-Math.atan2(F.v,F.u);a.receiveShadow=true;root.add(a);return a;
 }
 function rod(name,m,a,b,r1,r2=r1,s=10){const d=b.clone().sub(a),o=new T.Mesh(new T.CylinderGeometry(r2,r1,d.length(),s),m);
  o.name=name;o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.receiveShadow=true;root.add(o);return o;}
 function beam(name,m,a,b,w,d){const t=b.clone().sub(a),o=new T.Mesh(new T.BoxGeometry(w,t.length(),d),m);
  o.name=name;o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),t.normalize());o.receiveShadow=true;root.add(o);return o;}
 function mesh(name,m,pts,uv){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(p=>p.toArray()),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 function face(F,name,m,out,d=0){
  const tr=T.ShapeUtils.triangulateShape(out.map(p=>new T.Vector2(...p)),[]).flat().map(i=>out[i]);
  return mesh(name,m,tr.map(p=>F.a(...p,d)),tr.flatMap(([u,y])=>[u*.64,y*.64]));
 }
 // The street panorama resolves a continuous upper band of vertical wood.
 // The lower area is obscured by the parked implements: do not infer gates.
 face(F,'Hintere Hofscheune · zurückhaltender massiver Unterbau',lime,[[0,16.58],[F.L,16.58],[F.L,18.79],[0,18.79]]);
 face(F,'Hintere Hofscheune · Holzschalung am oberen Hofgeschoss',boardDark,[[0,18.78],[F.L,18.78],[F.L,23.0],[0,23.0]]);
 const sillF=h(-39.01,-154.12)+.28;
 box(F,'Sockel · grober dunkler Naturstein',stone,F.L*.5,sillF,.013,F.L,.51,.107);
 const ns=51;
 for(let i=0;i<ns;i++){
  const u=(i+.5)*F.L/ns,pick=(i*17+2*i*i)%19;
  const length=4.18+.032*Math.sin(i*1.95),y0=18.792+Math.sin(i*2.7)*.014;
  box(F,'Hofseite · breite senkrechte verwitterte Bretter',pick<4?boardDark:boards,u,y0+length*.5,.030,F.L/ns-.013,length,.087);
  if(i%3!==1)box(F,'Hofseite · vorliegende Deckleiste',pick>14?boardDark:boards,u+F.L/(2*ns)-.004,(18.85+22.98)*.5,.080,.034,4.13,.061);
 }
 for(const u of [.064,F.L-.068])box(F,'Fassadenecke · massiver Holzständer',boardDark,u,20.86,.075,.121,4.30,.111);
 beam('Holzschalung · untere waagerechte Abtropfleiste',boards,F.a(-.033,18.78,.061),F.a(F.L+.025,18.78,.061),.086,.148);
 // Conservative reconstruction of the barely visible south return:
 // stay strictly inside the official LoD2 gable silhouette.
 face(G,'Rückgiebel · massive Putzfläche',lime,[[0,16.59],[G.L,16.59],[G.L,19.71],[0,19.71]]);
 face(G,'Rückgiebel · Holzfüllung innerhalb der LoD2-Kontur',boardDark,[[0,19.71],[G.L,19.71],[G.L,23.13],[4.65,28.14],[0,23.0]]);
 const gs=60;
 for(let i=0;i<gs;i++){
  const u=(i+.5)*G.L/gs,cap=u<4.65?23+u/4.65*5.14:23.13+(G.L-u)/(G.L-4.65)*5.01;
  const H=cap-19.76-.035;
  box(G,'Rückgiebel · einzelne stehende Schalungsbretter',i%9===4?boardDark:boards,u,19.76+H*.5,.023,G.L/gs-.019,H,.072);
 }
 const tileCols=[0x715249,0x825c50,0x79564b,0x946d5a,0x8a6254].map(v=>new T.Color(v));
 let seed=33979;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296;};
 const helper=new T.Object3D();
 for(const k of [7,8]){
  const r=row[3][k][1][0],p=[];for(let i=0;i<r.length;i+=3)p.push(V(r[i],r[i+1]+.052,r[i+2]));
  const tr=T.ShapeUtils.triangulateShape(p.map(v=>new T.Vector2(v.x,v.z)),[]),a=[];
  for(const [i,j,k] of tr){const ok=p[j].clone().sub(p[i]).cross(p[k].clone().sub(p[i])).y>0;a.push(p[i],p[ok?j:k],p[ok?k:j]);}
  mesh('Hintere Scheune · Dach auf amtlicher Neigung',roof,a,a.flatMap(v=>[v.z*.74,v.y*.54+v.x*.53]));
 }
 const tiles=new T.InstancedMesh(new T.BoxGeometry(1,1,1),std(0xffffff,.90),999);
 let iTile=0;
 for(let i=0;i<34;i++){
  const u=(i+.58)/34,x=T.MathUtils.lerp(-38.60,-33.95,u),y=T.MathUtils.lerp(23,28.14,u)+.079;
  for(let j=0;j<25;j++){
   const k=(j+.26+.49*(i%2))/25,z=T.MathUtils.lerp(-158.37,-151.04,k);
   helper.position.set(x,y,z);helper.rotation.set(0,0,.837);helper.scale.set(.281,.040,.281);helper.updateMatrix();tiles.setMatrixAt(iTile,helper.matrix);tiles.setColorAt(iTile,tileCols[Math.floor(random()*tileCols.length)]);iTile++;
  }
 }
 tiles.count=iTile;tiles.name='Hintere Scheune · Reihen einzeln geformter Dachziegel';tiles.receiveShadow=true;root.add(tiles);
 rod('Hofscheune · Zinkrinne entlang der Traufe',zinc,F.a(-.04,22.94,.213),F.a(F.L+.19,22.95,.216),.074);
 rod('Hofscheune · Fallrohr am rückwärtigen Ende',zinc,F.a(F.L-.071,22.91,.083),F.a(F.L-.071,16.95,.092),.038);
 for(let i=0;i<14;i++)box(F,'Hofscheune · kurzer sichtbarer Sparrenkopf',boards,(i+.50)*F.L/14,22.93,.147,.079,.102,.382);
 function ground(name,poly,m,offset){
  const g=terrainCover(poly,offset,(x,z)=>[x*.73,-z*.73]),o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 // Reuse the two south edges from the previous release as the apron seam,
 // with the same lift from terrain. No isolated floor patch behind the barn.
 const common=[[-38.67,-159.02],[-41.78,-157.53],[-47.56,-157.98],[-49.21,-163.91]];
 const apron=common.concat([[-52.05,-160.31],[-53.63,-154.27],[-52.16,-149.28],[-42.55,-147.44],[-38.65,-150.90]]);
 const gravel=streetMaterial('gravel_58',1.34,.73,0xddd4c6);
 ground('Hinterer Hof · durchgehende Kieszunge',apron,gravel,.037);
 const hall=city.find(o=>o[0]==='DEBW_001000c21qd');
 if(hall){
  const front=basis(-55.82,-140.55,-43.83,-140.51,.00334,-.99999),east=basis(-43.84,-140.0,-35.71,-139.96,.00492,-.99999);
  const slit=std(0x413b32),gray=std(0x706f65),tin=std(0x64666a,.69,.15);
  const bayLeft=.88,bayRight=8.91,he=20.04;
  // Only a broad shadowed machine bay is legible under the roof from the public street.
  face(front,'Hintere Maschinenhalle · tragende Stirnwand am offenen Feld',lime,[[0,16.58],[bayLeft,16.58],[bayLeft,he],[bayRight,he],[bayRight,16.58],[front.L,16.58],[front.L,23],[0,23]]);
  box(front,'Maschinenfeld · zurückgesetzte unbeleuchtete Rückwand',slit,4.87,18.42,-2.14,8.29,3.54,.12);
  for(const u of [bayLeft+.05,4.49,bayRight-.044])
   box(front,'Maschinenfeld · Holzpfosten',boardDark,u,18.36,.018,.21,3.55,.252);
  box(front,'Maschinenfeld · tragender Balken',boards,(bayLeft+bayRight)/2,20.088,.058,bayRight-bayLeft+.267,.278,.303);
  face(east,'Hintere Maschinenhalle · geschlossene Seitenfront',boardDark,[[0,16.59],[east.L,16.59],[east.L,25.29],[0,25.29]]);
  for(const [B,low,top,n] of [[front,20.23,22.91,64],[east,16.71,25.22,43]])
   for(let i=0;i<n;i++)box(B,'Maschinenhalle · vertikale Holzschalung',i%5===1?gray:boards,(i+.5)*B.L/n,(low+top)*.5,.035,B.L/n-.018,top-low,.078);
  const r=hall[3][32][1][0],p=[];for(let i=0;i<r.length;i+=3)p.push(V(r[i],r[i+1]+.044,r[i+2]));
  const tr=T.ShapeUtils.triangulateShape(p.map(v=>new T.Vector2(v.x,v.z)),[]),d=[];
  for(const [a,b,c] of tr){const ok=p[b].clone().sub(p[a]).cross(p[c].clone().sub(p[a])).y>0;d.push(p[a],p[ok?b:c],p[ok?c:b]);}
  mesh('Hintere Maschinenhalle · graues Profilblech',tin,d,d.flatMap(v=>[v.x*.53,v.z*.61]));
  const ribs=new T.InstancedMesh(new T.CylinderGeometry(.026,.026,1,6),std(0x7d7e7f,.63,.22),126),Y=V(0,1,0);
  for(let i=0;i<126;i++){
   const k=(i+.5)/126,x=T.MathUtils.lerp(-55.72,-43.05,k),u=T.MathUtils.clamp((x+55.86)/12.87,0,1);
   const A=V(x,25.35,T.MathUtils.lerp(-140.04,-139.988,k)),B=V(x,29.348,T.MathUtils.lerp(-132.8,-132.717,u));
   const delta=B.clone().sub(A);helper.position.copy(A).lerp(B,.50);helper.quaternion.setFromUnitVectors(Y,delta.clone().normalize());
   helper.scale.set(1,delta.length(),1);helper.updateMatrix();ribs.setMatrixAt(i,helper.matrix);
  }
  ribs.name='Maschinenhalle · einzeln geformte Sicken im Blechdach';ribs.receiveShadow=true;root.add(ribs);
  const connection=[[-52.16,-149.28],[-42.55,-147.44],[-38.65,-150.9],[-36.15,-147.50],[-35.85,-140.07],[-43.95,-140.22],[-54.49,-140.49],[-55.78,-143.61]];
  ground('Kiesanschluss bis vor die Maschinenhalle',connection,gravel,.037);
 }

 const gpoly=[[-54.98,-165.54],[-48.50,-164.37],[-49.12,-161.51],[-49.79,-159.93],[-52.03,-159.84],[-54.48,-160.12]];
 ground('Hinterer Obstgarten · weiche Rasenkante',gpoly,streetMaterial('grass_path_2',1.31,.44,0x9ba365),.043);
 // Second orchard tree, from the further-west panorama. Its sparse upright
 // crown differs from the broad first tree, with no shared sphere canopy.
 const tx=-53.08,tz=-172.08,ty=h(tx,tz),C=(x,y,z)=>V(tx+x,ty+y,tz+z);
 const sprigs=[[-1.88,3.98,.33],[-1.11,4.93,-.62],[.09,5.25,.25],[.79,4.71,.19],[1.53,4.31,-.34],[1.17,4.28,.97],[-1.38,4.17,1.14],[.22,5.52,-.72]];
 rod('Zweiter Obstbaum · leicht schiefer Stamm',boardDark,C(0,0,0),C(-.17,2.52,.11),.154,.093,10);
 rod('Zweiter Obstbaum · Mitteltrieb',boardDark,C(-.17,2.5,.11),C(.17,4.02,.08),.090,.048,8);
 for(const [i,[x,y,z]] of sprigs.entries()){
  rod('Zweiter Obstbaum · eigenständiger Leitast',boards,C(-.12,2.49+.18*i,.11),C(x*.70,y-.54,z*.72),.074,.042,8);
  rod('Zweiter Obstbaum · Zweigspitze',boards,C(x*.70,y-.54,z*.72),C(x,y,z),.041,.014,7);
 }
 const leavesGeo=new T.BufferGeometry();
 leavesGeo.setAttribute('position',new T.Float32BufferAttribute([-.52,0,0,0,.31,.06,.54,0,0,-.52,0,0,.54,0,0,0,-.28,.052],3));leavesGeo.computeVertexNormals();
 const colors=[0x446132,0x5c773d,0x78914c,0x627947,0x334a29,0x81965a].map(x=>new T.Color(x));
 const leaves=new T.InstancedMesh(leavesGeo,std(0xffffff,.93),4620);
 for(let i=0;i<leaves.count;i++){
  const [x,y,z]=sprigs[i%sprigs.length],a=random()*6.283,f=random()*2-1,w=Math.cbrt(random()),q=Math.sqrt(1-f*f)*w;
  const branch= .50 + .50*Math.pow(random(),.46);
  helper.position.copy(C(x*branch+Math.cos(a)*q*.97,2.76+(y-2.76)*branch+f*w*1.03,z*branch+Math.sin(a)*q*1.04));
  helper.rotation.set(a,random()*2.9,f);const r=.085+random()*.22;helper.scale.set(r,r*.85,r);
  helper.updateMatrix();leaves.setMatrixAt(i,helper.matrix);leaves.setColorAt(i,colors[i%colors.length]);
 }
 leaves.name='Zweiter Obstbaum · einzelne Blätter statt runder Krone';leaves.receiveShadow=true;root.add(leaves);
 // The wagon is a separate dated visual detail, not a building. Place it
 // well off the public road, using the visible red cage and green load.
 const wx=-43.55,wz=-165.10,wy=h(wx,wz),theta=-.37,c=Math.cos(theta),s=Math.sin(theta);
 const W=(x,y,z)=>V(wx+x*c-z*s,wy+y,wz+x*s+z*c);
 const wf=basis(wx,wz,wx+c,wz+s,s,-c);
 box(wf,'Hofwagen · rot lackierter Längsrahmen',metal,0,.484,0,3.66,.286,1.49);
 box(wf,'Hofwagen · hölzerner Ladeboden',boards,.063,.76,0,3.39,.103,1.68);
 for(const k of [-1,1]){
  const z=k*.87;
  for(let i=0;i<7;i++){
   const x=-1.67+i*.558;
   beam('Hofwagen · roter Rahmenpfosten',metal,W(x,.78,z),W(x+.115,1.96,z*1.14),.054,.064);
  }
  for(const y of [.83,.967,1.24,1.49,1.76,1.97]){
   const dz=z*(1+(y-.8)*.119);
   beam('Hofwagen · waagerechter Gitterstab',y<1?metal:joint,W(-1.72,y,dz),W(1.81,y,dz),y<1?.049:.023,y<1?.051:.022);
  }
  for(let i=0;i<28;i++){
   const x=-1.66+i*.126;
   rod('Hofwagen · feiner senkrechter Gitterdraht',joint,W(x,.832,z*1.03),W(x+.104,1.953,z*1.14),.0079,.0079,5);
  }
 }
 for(const x of [-1.63,1.65]){
  beam('Hofwagen · oberer Querbügel',metal,W(x,1.956,-.982),W(x,1.956,.982),.060,.057);
  for(const z of [-.54,-.27,0,.27,.54])rod('Hofwagen · Gitter an Stirnseite',joint,W(x,.8,z),W(x,1.95,z*1.118),.011,.011,5);
 }
 const fill=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),std(0xffffff,.91),75);
 for(let i=0;i<fill.count;i++){
  const x=-1.39+random()*2.85,z=-.73+random()*1.46,y=1.02+.46*(1-((x-.1)/1.62)**2)*(1-(z/.85)**2)+random()*.13;
  helper.position.copy(W(x,y,z));helper.rotation.set(random(),random()*3,random()*2);
  helper.scale.set(.22+random()*.225,.15+random()*.13,.19+random()*.20);helper.updateMatrix();fill.setMatrixAt(i,helper.matrix);fill.setColorAt(i,colors[(i+2)%colors.length]);
 }
 fill.name='Hofwagen · unregelmäßige grüne Ladung';fill.receiveShadow=true;root.add(fill);
 for(const x of [-.98,.65]){
  rod('Hofwagen · sichtbare Achse',hub,W(x,.434,-.85),W(x,.434,.85),.061);
  for(const k of [-1,1]){
   rod('Hofwagen · Reifen',rubber,W(x,.438,k*.737),W(x,.438,k*.995),.44,.44,18);
   rod('Hofwagen · tiefer Felgenring',hub,W(x,.438,k*.984),W(x,.438,k*1.009),.202,.202,14);
   rod('Hofwagen · Radnabe',joint,W(x,.438,k*.988),W(x,.438,k*1.04),.084);
   for(let i=0;i<19;i++){
    const a=6.283*i/19,O=W(x+.429*Math.cos(a),.438+.429*Math.sin(a),k*.86);
    const tread=new T.Mesh(new T.BoxGeometry(.091,.036,.204),rubber);
    tread.name='Hofwagen · einzelner Reifenstollen';tread.position.copy(O);tread.rotation.set(0,-theta,a-Math.PI/2,'YXZ');root.add(tread);
   }
  }
 }
 for(const k of [-1,1])beam('Hofwagen · dreieckige Zugdeichsel',metal,W(-1.66,.52,k*.53),W(-2.87,.463,0),.075,.071);
 box(wf,'Hofwagen · angeschraubte Deichselaufnahme',joint,-1.69,.537,0,.337,.181,1.21);
 rod('Hofwagen · Stützfuß',hub,W(-2.51,.48,.04),W(-2.51,.075,.04),.037,.040);
 root.userData.hof78={apron,seam:common,wagon:[wx,wy,wz],tree:[tx,ty,tz]};
}

function breiteFarm77({T,scene,city,h,terrainCover,streetMaterial,rims}){
 const row=city.find(b=>b[0]==='DEBW_001000c21qg');if(!row||!rims?.fullSouth)return;
 const root=new T.Group();root.name='Breite Straße · Ziergiebel und Hofzufahrt';scene.add(root);
 const V=(x,y,z)=>new T.Vector3(x,y,z),std=(color,roughness=.85,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
 const wall=streetMaterial('plastered_wall',1.73,.63,0xe5e0cf),sil=streetMaterial('plastered_wall',1.41,.57,0xbeaf90),ochre=streetMaterial('rock_wall_02',.97,.50,0x897656),bricks=streetMaterial('setts_61',1.16,.63,0x947761);
 const red=streetMaterial('wood_58',.92,.56,0x8b5a56),fade=streetMaterial('wood_58',.92,.54,0x9b655f),old=streetMaterial('wood_58',.92,.6,0x776a51),tile=streetMaterial('roof_tiles_14',1.80,.59,0x7d514d);
 const frameMat=std(0x756961),white=std(0xe4ded3),dark=std(0x343d3d),glass=std(0x5b6570,.25,.24),metal=std(0x777167,.53,.44),bronze=std(0x816960,.54,.27);
 function basis(A,B,n){
  const L=Math.hypot(B[0]-A[0],B[1]-A[1]),ux=(B[0]-A[0])/L,uz=(B[1]-A[1])/L;
  return {L,ux,uz,n,a:(u,y,p=0)=>V(A[0]+u*ux+p*n[0],y,A[1]+u*uz+p*n[1])};
 }
 const N=basis([-38.64,-172.76],[-29.43,-172.78],[-.00217,-.999997]),
 W=basis([-38.64,-172.76],[-38.61,-158.42],[-.999998,.00209]),
 E=basis([-29.43,-172.78],[-29.43,-166.01],[1,0]),
 A=basis([-29.43,-166.01],[-25.56,-166.01],[0,-1]);
 const box=(F,name,m,u,y,d,w,H,D)=>{
  const g=new T.BoxGeometry(w,H,D),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(w+D)*.72+u*.36,uv.getY(i)*H*.72+y*.28);
  const a=new T.Mesh(g,m);a.name=name;a.position.copy(F.a(u,y,d));a.rotation.y=-Math.atan2(F.uz,F.ux);a.receiveShadow=true;root.add(a);return a;
 };
 function rod(name,m,a,b,r1,r2=r1,s=10){const d=b.clone().sub(a),o=new T.Mesh(new T.CylinderGeometry(r2,r1,d.length(),s),m);
  o.name=name;o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.receiveShadow=true;root.add(o);return o;}
 function plane(F,name,m,out,holes=[],d=0){
  const vec2=a=>a.map(v=>new T.Vector2(...v)),pts=[out,...holes].flat(),data=T.ShapeUtils.triangulateShape(vec2(out),holes.map(vec2)).flat().map(i=>pts[i]);
  return mesh(name,m,data.map(a=>F.a(...a,d)),data.flatMap(([u,y])=>[u*.64,y*.64]));
 }
 function mesh(name,m,pts,uv){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(p=>p.toArray()),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 const rect=(x,y,w,H)=>[[x-w/2,y],[x+w/2,y],[x+w/2,y+H],[x-w/2,y+H]];
 const slots=[[1.19,16.63,.98,2.30,'kleine rote Stalltür'],[2.62,17.35,1.22,1.11,'Stallfenster'],[5.75,16.59,3.54,4.27,'rotes Doppeltor'],[8.66,17.62,.76,.76,'Kellerfenster'],[9.76,17.56,.36,.83,'Lüftungsöffnung'],[10.55,16.79,.86,1.98,'zweite rote Stalltür'],[11.51,16.88,.88,2.05,'Wohnhaustür'],[12.99,17.55,1.12,1.08,'Wohnstubenfenster'],[9.52,20.44,1.40,1.14,'großes Oberfenster'],[11.29,20.55,.68,1.08,'schmales Oberfenster'],[13.12,20.49,1.14,1.14,'Oberfenster mit Rollladen']];
 const wing=[[1.38,18.12,.54,.47,'Lüftungsöffnung'],[2.89,20.16,.61,.41,'Lüftungsöffnung']];
 const refs=[];
 function shell(F,name,out,sl){
  plane(F,name,wall,out,sl.map(s=>rect(...s)));
  for(const [u,y,w,H,k] of sl){
   const dep=k==='rotes Doppeltor'?-.24:-.18;refs.push({name,k,p:F.a(u,y+H*.5).toArray(),normal:[F.n[0],0,F.n[1]]});
   for(const s of [-1,1])box(F,'Echte Putzlaibung',wall,u+s*(w/2+.011),y+H*.50,dep*.5,.054,H,-dep+.014);
   for(const Y of [y-.012,y+H+.014])box(F,'Echte Putzlaibung',wall,u,Y,dep*.5,w,.051,-dep+.014);
   box(F,'Rahmen im Rücksprung',dark,u,y+H*.5,dep,w-.018,H-.018,.054);
   if(/rote|Doppeltor/.test(k)){
    const twin=k==='rotes Doppeltor',n=twin?40:11;
    for(let i=0;i<n;i++)box(F,twin?'Doppeltor · einzelne verwitterte Holzbohle':'Nebentür · Holzbohle',i%7===1||i%11===5?fade:red,u-w*.476+(i+.5)*w*.952/n,y+H*.5,dep+.063,w*.952/n-.009,H-.084,.063);
    for(const f of [.18,.52,.86])for(const s of twin?[-1,1]:[0])box(F,'Holztor · Querverbund und Eisenband',twin?red:metal,u+s*w*.243,y+H*f,dep+.109,twin?w*.471:w*.915,.073,.043);
    if(twin)box(F,'Doppeltor · senkrechte Anschlussfuge',dark,u,y+H*.5,dep+.101,.032,H-.05,.015);
    box(F,k+' · Torgriff',metal,u+w*.15,y+Math.min(H*.52,1.13),dep+.135,.114,.036,.065);
   }else if(k==='Lüftungsöffnung'){box(F,'Lüftungsloch · innerer dunkler Anschlag',dark,u,y+H*.50,dep-.07,w-.08,H-.08,.058);}
   else if(k==='Wohnhaustür'){
    box(F,'Wohnhaustür · blaugrauer Flügel',metal,u,y+H*.50,dep+.052,w-.074,H-.06,.048);
    box(F,'Wohnhaustür · Glas',glass,u,y+H*.67,dep+.086,w*.59,H*.43,.022);
   }else{
    const fc=k==='Stallfenster'||k==='Kellerfenster'?frameMat:white;
    box(F,'Innere Glasfläche',glass,u,y+H*.5,dep+.044,w-.092,H-.111,.023);
    for(const a of [-.451,0,.451])box(F,'Fenster · Vertikalprofil',fc,u+w*a,y+H*.5,dep+.086,.052,H-.044,.063);
    for(const a of [.04,.52,.96])box(F,'Fenster · Quersprosse',fc,u,y+H*a,dep+.083,w-.037,.050,.065);
    if(k.includes('Rollladen'))for(let i=0;i<17;i++)box(F,'Rollladen · einzelne Lamelle',white,u,y+H-.055-i*.049,dep+.108,w-.104,.043,.027);
    box(F,'Fensterbank · auskragender Naturstein',sil,u,y-.033,.024,w+.075,.054,.283);
   }
  }
 }
 shell(W,'Hofseite · Kalkputz mit Öffnungen',[[0,16.28],[W.L,16.28],[W.L,22.96],[0,22.95]],slots);
 plane(N,'Straßengiebel · geschlossene Kalkputzwand',wall,[[0,19.49],[N.L,19.49],[N.L,23.04],[4.58,28.11],[0,22.95]]);
 plane(N,'Straßengiebel · leicht abgedunkelter alter Kalkputz',streetMaterial('plastered_wall',1.73,.79,0xcbc8b9),[[0,16.27],[N.L,16.27],[N.L,19.49],[0,19.49]]);
 plane(E,'Östliche Seitenwand vor dem Anbau',wall,[[0,16.33],[E.L,16.33],[E.L,23.05],[0,23.04]]);
 shell(A,'Ostanbau · verputzte Wand',[[0,16.37],[A.L,16.37],[A.L,20.89],[1.94,25.01],[0,20.89]],wing);
 let seed=10589;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296;};
 const helper=new T.Object3D();
 for(const F of [N,E,W]){
  const segments=F===W?[[0,.67],[1.69,3.96],[7.54,10.10],[11.00,11.06],[11.97,W.L]]:[[0,F.L]];
  for(const [lo,hi] of segments)box(F,'Hofsockel · dunkler Naturstein',(ochre), (lo+hi)*.5,16.71,.017,hi-lo,.57,.078);
 }
 plane(W,'Stall · gemauerte Füllung neben dem Haupttor',bricks,[[7.555,16.68],[10.99,16.68],[10.99,19.13],[7.555,19.13]],slots.slice(3,6).map(k=>rect(...k)),.019);
 const molding=19.52;
 for(const [F,segs] of [[N,[[0,N.L]]],[E,[[0,E.L]]],[W,[[0,3.95],[7.55,10.96]]]]){
  for(const [lo,hi] of segs){
   box(F,'Horizontales Ziergesims · Hauptprofil',sil,(lo+hi)*.5,molding,.077,hi-lo,.151,.227);
   box(F,'Horizontales Ziergesims · obere Deckleiste',sil,(lo+hi)*.5,molding+.119,.088,hi-lo,.050,.257);
   box(F,'Horizontales Ziergesims · untere Leiste',sil,(lo+hi)*.5,molding-.135,.066,hi-lo,.051,.215);
   const count=Math.floor((hi-lo)/.141);
   for(let j=0;j<count;j++)box(F,'Horizontales Ziergesims · einzeln geformte Zahnung',sil,lo+(j+.50)*(hi-lo)/count,molding-.072,.169,.069,.083,.101);
  }
 }
 for(const u of [.212,N.L-.21]){
  box(N,'Straßengiebel · breite Putzlisene',sil,u,19.92,.023,.379,6.11,.102);
  for(const y of [16.994,17.21,19.16,19.52,19.76,22.95])box(N,'Lisene · abgesetzter Kragen',sil,u,y,.051,.473,.090,.142);
 }
 box(A,'Anbau · schmaler profilierter Putzstreifen',sil,A.L*.50,19.66,.043,A.L,.088,.128);
 // Both roof slopes stay on the official building corners. A short verge
 // overhang and its tongue-and-groove underside are modeled separately.
 for(const bi of [27,28]){
  const r=row[3][bi][1][0],p=[];for(let i=0;i<r.length;i+=3)p.push(V(r[i],r[i+1]+.055,r[i+2]));
  const tr=T.ShapeUtils.triangulateShape(p.map(v=>new T.Vector2(v.x,v.z)),[]),out=[];
  for(const [a,b,c] of tr){const k=p[b].clone().sub(p[a]).cross(p[c].clone().sub(p[a])).y>0;out.push(p[a],p[k?b:c],p[k?c:b]);}
  mesh('Hauptdach · matte rotbraune Ziegelflächen',tile,out,out.flatMap(a=>[a.z*.78,a.y*.56+a.x*.53]));
 }
 // Raised tile courses on the west slope, following the official plane.
 const rc=std(0xffffff,.90),tileColors=[0x67504b,0x795b54,0x715650,0x806057,0x6e5150].map(v=>new T.Color(v));
 const roofTiles=new T.InstancedMesh(new T.BoxGeometry(1,1,1),rc,42*49);let ti=0;
 for(let j=0;j<37;j++){
  const t=(j+.55)/37,x=T.MathUtils.lerp(-38.64,-34.06,t),y=T.MathUtils.lerp(22.95,28.11,t)+.081;
  for(let i=0;i<48;i++){
   const k=(i+.28+.46*(j%2))/48,z=T.MathUtils.lerp(-172.74,-158.44,k);
   helper.position.set(x,y,z);helper.rotation.set(0,0,.845);
   helper.scale.set(.259,.044,.293);helper.updateMatrix();roofTiles.setMatrixAt(ti,helper.matrix);roofTiles.setColorAt(ti,tileColors[Math.floor(random()*tileColors.length)]);ti++;
  }
 }
 roofTiles.count=ti;roofTiles.name='Hofseite · einzeln geformte Dachziegel';roofTiles.receiveShadow=true;root.add(roofTiles);
 for(const [u,y] of [[-.17,22.84],[N.L+.17,22.94]]){
  const rider=N.a(4.58,28.14,.55),tip=N.a(u,y,.55),back=N.a(u,y+.12,-.07);
  mesh('Ortgang · geschlossene hölzerne Untersicht',old,[back,tip,rider,back,rider,N.a(4.58,28.10,-.08)],[0,0,0,.5,4,.5,0,0,4,.5,4,0]);
  rod('Ortgang · witterungsgrauer Abschluss',old,tip,rider,.067,.067,8);
  const n=28;
  for(let i=0;i<n;i++){const t=(i+.5)/n,u1=T.MathUtils.lerp(u,4.58,t),y1=T.MathUtils.lerp(y,28.14,t)-.062;box(N,'Ortgang · sichtbares Nutbrett',old,u1,y1,.33,.148,.056,.522);}
 }
 for(const F of [W,E]){
  rod('Traufe · dunkle Rinne',bronze,F.a(-.28,23.015,.238),F.a(F.L+.18,22.984,.238),.079);
  rod('Knick am Fallrohr',bronze,F.a(.068,22.99,.235),F.a(.071,22.59,.094),.039);
  rod('Fallrohr · durchgehend bis zum Sockel',bronze,F.a(.071,22.61,.094),F.a(.089,16.74,.092),.038);
 }
 rod('Langer Ablauf am Ostgiebel',metal,E.a(.09,17.17,.094),V(-25.68,h(-25.68,-174.73)+.104,-174.73),.047);
 const cv=11.50,cy=19.15;
 const q0=W.a(cv-.82,cy,.024),q1=W.a(cv+.82,cy,.024),q2=W.a(cv+.82,cy-.065,.88),q3=W.a(cv-.82,cy-.065,.88),r0=W.a(cv,cy+.36,.02),r1=W.a(cv,cy+.34,.68);
 mesh('Wohnhaustür · kleines dunkles Vordach',dark,[q0,q3,r1,q0,r1,r0,r0,r1,q2,r0,q2,q1,q3,q2,r1],[0,0,0,1,1,1,0,0,1,1,1,0,1,0,1,1,2,1,1,0,2,1,2,0,0,1,2,1,1,0]);
 for(let i=0;i<3;i++)box(W,'Haustreppe · einzelne Betonkante',sil,cv,16.80-i*.129,.19+i*.29,1.21,.161,.44);
 for(const s of [-1,1]){
  const u=cv+s*.64;
  rod('Seiteneingang · grauer Handlauf',metal,W.a(u,17.78,.17),W.a(u,17.37,1.13),.022);
  rod('Seiteneingang · Geländerstütze',metal,W.a(u,16.52,.88),W.a(u,17.48,.88),.017);
 }
 const rim=x=>{
  const tr=rims.fullSouth;let i=tr.findIndex(p=>p[0]>=x);i=i<0?tr.length-1:Math.max(1,i);
  const a=tr[i-1],b=tr[i];return T.MathUtils.lerp(a[1],b[1],(x-a[0])/(b[0]-a[0]));
 };
 function ground(name,poly,m,offset){
  const g=terrainCover(poly,offset,(x,z)=>[x*.73,-z*.73]),o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 const driveXs=[-46.10,-44.3,-42.1,-40.0,-37.72],driveEdge=driveXs.map(x=>[x,rim(x)+.066]);
 const yard=driveEdge.concat([[-37.72,-172.82],[-38.67,-172.56],[-38.67,-159.02],[-41.78,-157.53],[-47.56,-157.98],[-49.21,-163.91],[-46.62,-167.87],[-46.15,-172.91]]);
 ground('Hofzufahrt · zusammenhängende Kiesfläche',yard,streetMaterial('gravel_58',1.34,.73,0xddd4c6),.037);
 const gpoly=[[-38.15,rim(-38.15)+.09],[-36.9,rim(-36.9)+.09],[-29.17,rim(-29.17)+.09],[-21.08,rim(-21.08)+.15],[-20.97,-165.0],[-25.54,-166.02],[-29.22,-165.96],[-29.43,-172.76],[-38.64,-172.75]];
 const grass=streetMaterial('grass_path_2',1.31,.42,0x9ba365);
 ground('Straßengiebel · durchgehender grüner Garten',gpoly,grass,.046);
 const lawn=[[-55.28,rim(-55.28)+.09],[-46.20,rim(-46.20)+.09],[-46.28,-172.88],[-46.88,-169.37],[-48.50,-164.37],[-54.98,-165.54]];
 ground('Hofseite · Rasen unter dem Obstbaum',lawn,grass,.042);
 const chip=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),std(0xffffff,.94),1250);
 let nr=0;
 for(let i=0;i<1250;i++){
  const x=-45.93+random()*7.68,z=rim(x)+.27+random()*4.37;
  if((x>-38.25&&z>-173.19)||(x< -45.92&&z>-173.12))continue;
  helper.position.set(x,h(x,z)+.043,z);helper.rotation.set(random(),random()*3,random());
  const r=.009+random()*.020;helper.scale.set(r,r*.59,r*(.75+random()*.4));
  helper.updateMatrix();chip.setMatrixAt(nr,helper.matrix);chip.setColorAt(nr,new T.Color(i%3===0?0xc2b7a3:i%3===1?0x918a7c:0xac9f8c));nr++;
 }
 chip.name='Zufahrt · helle und dunkle Kiesel';chip.count=nr;chip.receiveShadow=true;root.add(chip);
 // A strip of flush block stones marks the transition without obstructing the driveway.
 const bank=basis([-46.13,rim(-46.13)+.085],[-37.72,rim(-37.72)+.085],[.06,-.9982]);
 for(let i=0;i<38;i++){
  const u=(i+.5)*bank.L/38,p=bank.a(u,0);
  box(bank,'Einfahrt · bündige Randsteine',sil,u,h(p.x,p.z)+.037,0,bank.L/38-.016,.064,.223);
 }
 function fence(x0,x1,type){
  const f=basis([x0,rim(x0)+.41],[x1,rim(x1)+.41],[.051,-.999]),n=Math.ceil(f.L/.16);
  const slat=new T.InstancedMesh(new T.CylinderGeometry(.032,.046,.64,5),std(0xffffff,.94),n);
  const fs=[0x6a614d,0x89795e,0x6f6552,0x645944,0x938469].map(c=>new T.Color(c)),nV=V(0,1,0);
  for(let i=0;i<n;i++){
   const u=(i+.5)*f.L/n,p=f.a(u,0),g=h(p.x,p.z);
   helper.position.copy(f.a(u,g+.385,.028));helper.quaternion.setFromAxisAngle(V(0,0,1),.029*Math.sin(i*1.77));
   helper.scale.set(1,.93+(i%7)*.026,1);helper.updateMatrix();slat.setMatrixAt(i,helper.matrix);slat.setColorAt(i,fs[(i*3+i%9)%fs.length]);
   if(i%11===1)box(f,'Lattenzaun · kräftiger Pfosten',old,u,g+.402,-.01,.096,.76,.102);
  }
  slat.name=type;slat.receiveShadow=true;root.add(slat);
  for(let i=0;i<n;i+=5){
   const a=f.a(i*f.L/n,0),b=f.a(Math.min(i+5,n)*f.L/n,0);
   for(const lift of [.217,.491])rod('Lattenzaun · Querholm',old,a.clone().setY(h(a.x,a.z)+lift),b.clone().setY(h(b.x,b.z)+lift),.032,.032,5);
  }
 }
 fence(-37.7,-23.25,'Giebelgarten · einzelne verwitterte Zaunlatten');fence(-55.20,-46.92,'Obstbaumwiese · eigene Zaunlinie');
 function tree(tx,tz){
  const base=h(tx,tz),C=(x,y,z)=>V(tx+x,base+y,tz+z);
  rod('Obstbaum · geneigter Stamm',old,C(0,0,0),C(-.35,3.09,.24),.289,.178,10);
  const branch=[[-1.85,4.52,.46],[1.70,4.82,.20],[-1.02,5.61,-.77],[.54,5.42,1.61],[.95,4.09,-1.37],[-1.08,4.37,1.48]];
  for(const [i,[x,y,z]] of branch.entries()){
   rod('Obstbaum · Leitäste',old,C(-.30,2.60+.13*i,.19),C(x*.70,y-.43,z*.71),.128,.066,8);
   rod('Obstbaum · äußerer Ast',old,C(x*.70,y-.43,z*.71),C(x,y,z),.066,.028,7);
  }
  const leaves=new T.InstancedMesh(new T.SphereGeometry(1,8,6),std(0xffffff,.93),812),pal=[0x414f29,0x576530,0x6b7942,0x3f582b,0x757b3e].map(c=>new T.Color(c));
  for(let i=0;i<leaves.count;i++){
   const k=i%branch.length,[x,y,z]=branch[k],a=random()*Math.PI*2,f=random()*2-1,w=Math.cbrt(random()),q=Math.sqrt(1-f*f)*w;
   helper.position.copy(C(x+Math.cos(a)*q*1.55,y+f*w*1.33,z+Math.sin(a)*q*1.58));helper.rotation.set(a,q,f);
   helper.scale.set(.18+random()*.32,.12+random()*.23,.17+random()*.24);helper.updateMatrix();leaves.setMatrixAt(i,helper.matrix);leaves.setColorAt(i,pal[i%pal.length]);
  }
  leaves.name='Obstbaum · unregelmäßige Krone mit sechs Hauptästen';leaves.receiveShadow=true;root.add(leaves);
 }
 tree(-49.94,-173.22);
 // Freestanding cow statue; silhouette and piebald coloring reconstructed
 // from the dated street-level panorama, lettering not copied or invented.
 const cx=-48.87,cz=-174.95,by=h(cx,cz)+.028,ang=Math.PI+.23,c=Math.cos(ang),s=Math.sin(ang);
 const C=(x,y,z)=>V(cx+x*c-z*s,by+y,cz+x*s+z*c);
 const brown=std(0x885849),cream=std(0xe4ddd0),muzzle=std(0xa6746c),horn=std(0xb9ae8e),black=std(0x282321);
 function blob(name,m,x,y,z,rx,ry,rz,rot=0){
  const o=new T.Mesh(new T.SphereGeometry(1,30,18),m);
  o.position.copy(C(x,y,z));o.scale.set(rx,ry,rz);o.rotation.set(0,-ang,rot);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 const body=blob('Kuhfigur · Rumpf mit Farbflecken',brown,.04,1.152,0,1.015,.455,.374);
 const map=body.geometry.attributes.position,arr=[];
 for(let i=0;i<map.count;i++){
  const x=map.getX(i),y=map.getY(i),z=map.getZ(i),noise=.066*Math.sin(13*y+8*x)+.06*Math.sin(18*z+9*x);
  const paint=(x>.28+noise&&x<.58+.21*y+noise)||(y<-.55-.15*x+noise)||((z<-.5)&&(x<-.53&&x>-.82)&&y<-.27+noise);
  const col=new T.Color(paint?0xe0d5c6:0x885748);arr.push(col.r,col.g,col.b);
 }
 body.geometry.setAttribute('color',new T.Float32BufferAttribute(arr,3));body.material=std(0xffffff,.91);body.material.vertexColors=true;
 blob('Kuhfigur · Schulter',brown,-.675,1.12,0,.392,.413,.321,.09);
 blob('Kuhfigur · Hinterhand',brown,.65,1.15,0,.378,.415,.341,-.05);
 blob('Kuhfigur · geneigter Hals',brown,-.877,1.25,0,.359,.295,.242,-.32);
 blob('Kuhfigur · Kopf',brown,-1.159,1.239,-.008,.242,.212,.185,-.47);
 blob('Kuhfigur · helle Blesse',cream,-1.228,1.285,-.029,.141,.129,.135,-.46);
 blob('Kuhfigur · Flotzmaul',muzzle,-1.333,1.10,-.011,.150,.109,.137,-.28);
 for(const t of [-1,1]){
  blob('Kuhfigur · Nasenloch',black,-1.425,1.127,t*.072,.029,.017,.024,-.1);
  blob('Kuhfigur · Ohr',brown,-.992,1.407,t*.205,.117,.052,.109,t*.25);
  blob('Kuhfigur · Auge',black,-1.19,1.307,t*.143,.025,.023,.019);
  rod('Kuhfigur · Horn',horn,C(-1.005,1.42,t*.104),C(-1.052,1.555,t*.184),.038,.016,8);
  rod('Kuhfigur · Hornspitze',horn,C(-1.052,1.555,t*.184),C(-1.125,1.592,t*.208),.016,.005,8);
  for(const x of [-.64,.69]){
   const B=x<0?x-.042:x+.119,D=x<0?x-.077:x+.091,z=t*.237;
   rod('Kuhfigur · modellierter Oberschenkel',brown,C(x,1.02,z),C(B,.54,t*.196),x<0?.132:.167,.073,10);
   rod('Kuhfigur · weißer Lauf',cream,C(B,.57,t*.196),C(D,.104,t*.209),.074,.039,9);
   blob('Kuhfigur · Huf',black,D-.013,.054,t*.211,.073,.060,.060);
  }
 }
 rod('Kuhfigur · Schweif',brown,C(.984,1.34,.029),C(1.038,.695,.157),.047,.029,9);
 blob('Kuhfigur · Schweifquaste',brown,1.033,.65,.16,.069,.133,.058,-.1);
 root.userData.holes77=refs;root.userData.drive77=driveEdge;root.userData.cow77={x:cx,z:cz};
}

function breiteBarn76({T,scene,city,h,terrainCover,streetMaterial,rims}){
 const row=city.find(b=>b[0]==='DEBW_001000c21q8'),next=city.find(b=>b[0]==='DEBW_001000c21q9');if(!row||!next||!rims?.fullSouth)return;
 const root=new T.Group();root.name='Breite Straße · Scheune mit offenem Torflügel';scene.add(root);
 const V=(x,y,z)=>new T.Vector3(x,y,z),std=(color,roughness=.83,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
 const wall=streetMaterial('plastered_wall',2.08,.41,0xe7e3d4),up=streetMaterial('plastered_wall',2.63,.43,0xf2eee6);
 const old=streetMaterial('plastered_wall',1.50,.52,0xbdbaaa),red=streetMaterial('roof_tiles_14',1.53,.61,0x816258);
 const mahogany=streetMaterial('wood_58',1.15,.62,0x804d3f),oldwood=streetMaterial('wood_58',1.15,.61,0x705543);
 const deep=std(0x261e1b),timber=std(0x5c3a2f),far=std(0xefe9e1),glass=std(0x485a61,.22,.21),zinc=std(0xa6a39a,.54,.32),iron=std(0x4c4943,.64,.40);
 const bed=std(0xac927b),tileCols=[0xaf8d70,0xb79a80,0xc0a590,0xa27b63,0xbd9b80,0x947563].map(v=>new T.Color(v));
 function frame(a,b,normal){
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;
  return {L,ux,uz,nx:normal[0],nz:normal[1],a:(u,y,p=0)=>V(a[0]+u*ux+p*normal[0],y,a[1]+u*uz+p*normal[1])};
 }
 const F=frame([1.95,-172.99],[-11.08,-172.91],[-.006139,-.999981]);
 const N=frame([-11.08,-172.91],[-18.23,-172.87],[-.0056,-.99998]);
 const E=frame([1.95,-172.99],[2.04,-159.35],[.999978,-.006598]);
 const all=[];
 function rect(x,y,w,H){return [[x-w/2,y],[x+w/2,y],[x+w/2,y+H],[x-w/2,y+H]];}
 function geo(name,m,points,uv){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points.flatMap(p=>p.toArray()),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 function plane(B,name,m,outer,holes=[],dep=0){
  const tris=T.ShapeUtils.triangulateShape(outer.map(p=>new T.Vector2(...p)),holes.map(p=>p.map(a=>new T.Vector2(...a))));
  const q=[outer,...holes].flat(),a=tris.flat().map(i=>q[i]);
  return geo(name,m,a.map(p=>B.a(...p,dep)),a.flatMap(([x,y])=>[x*.66,y*.66]));
 }
 function box(B,name,m,u,y,dep,w,H,d){
  const g=new T.BoxGeometry(w,H,d),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(w+d)*.81+u*.44,uv.getY(i)*H*.73+y*.31);
  const o=new T.Mesh(g,m);o.name=name;o.position.copy(B.a(u,y,dep));o.rotation.y=-Math.atan2(B.uz,B.ux);o.receiveShadow=true;root.add(o);return o;
 }
 function rod(name,m,A,B,r){
  const delta=B.clone().sub(A),o=new T.Mesh(new T.CylinderGeometry(r,r,delta.length(),9),m);
  o.name=name;o.position.copy(A).lerp(B,.50);o.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());o.receiveShadow=true;root.add(o);return o;
 }
 function rail(name,m,A,B,w,d){
  const delta=B.clone().sub(A),o=new T.Mesh(new T.BoxGeometry(w,delta.length(),d),m);
  o.name=name;o.position.copy(A).lerp(B,.50);o.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());o.receiveShadow=true;root.add(o);return o;
 }
 const garageY=h(1.0,-172.45)+.134,gateY=h(-3.15,-172.68)+.135;
 const fSlots=[[1.66,garageY,2.38,2.68,'lowGate'],[5.72,gateY,3.54,4.52,'tallGate'],
  [8.78,17.29,1.10,1.21,'stable'],[11.53,16.06,.94,2.47,'tinyDoor']];
 const nSlots=[[1.31,16.46,.92,2.19,'entry'],[1.57,19.37,.96,1.19,'whiteWin'],[5.21,17.21,.93,1.24,'whiteWin'],[5.16,19.38,.99,1.20,'whiteWin']];
 function shell(B,name,m,Y,Z,slots){
  plane(B,name,m,[[0,Y],[B.L,Y],[B.L,Z],[0,Z]],slots.map(k=>rect(...k)));
  for(const [u,y,w,H,k] of slots){
   const dep=k==='tallGate'?-.43:-.202;all.push({name,type:k,p:B.a(u,y+H*.5).toArray(),normal:[B.nx,0,B.nz]});
   for(const s of [-1,1])box(B,'Gemauerte Laibung am Tor oder Fenster',m,u+s*(w/2+.011),y+H*.5,dep/2,.055,H,-dep+.012);
   for(const Y of [y-.015,y+H+.014])box(B,'Gemauerte Laibung am Tor oder Fenster',m,u,Y,dep/2,w,.047,-dep+.012);
   if(k==='tallGate')continue;
   box(B,'Anschluss im Rücksprung',deep,u,y+H*.50,dep,w-.024,H-.026,.055);
   if(['stable','whiteWin'].includes(k)){
    const fr=k==='stable'?timber:far;
    box(B,'Verglasung tief in der Laibung',glass,u,y+H*.5,dep+.049,w-.130,H-.138,.038);
    for(const a of [u-w*.455,u+w*.455,u,u-w*.227,u+w*.227])
     box(B,'Fenster · senkrechte Profile',fr,a,y+H*.5,dep+.085,a===u?.073:.040,H-.070,.064);
    for(const Y of [y+.031,y+H*.51,y+H-.039])
     box(B,'Fenster · horizontale Profile',fr,u,Y,dep+.080,w-.034,.049,.063);
    box(B,'Fensterbank',k==='stable'?old:far,u,y-.044,.034,w+.122,.063,.331);
   }else if(k==='entry'){
    box(B,'Nebeneingang · helle Tür',far,u,y+H*.5,dep+.059,w-.095,H-.081,.057);
    box(B,'Nebeneingang · schmales Lichtfeld',glass,u+w*.18,y+H*.67,dep+.093,.206,.82,.022);
    box(B,'Nebeneingang · Griff',iron,u+w*.22,y+1.01,dep+.113,.10,.040,.095);
   }else{
    const n=k==='lowGate'?16:7;
    for(let i=0;i<n;i++)box(B,k+' · einzelne senkrechte Dielen',mahogany,u-w*.47+(i+.5)*w*.94/n,y+H*.50,dep+.071,w*.94/n-.014,H-.087,.068);
    for(const s of [-1,1])box(B,'Kleines Tor · Holzpfosten',timber,u+s*(w/2-.044),y+H*.5,dep+.093,.079,H-.047,.097);
    box(B,'Kleines Tor · Riegel',iron,u+.09,y+1.04,dep+.134,.221,.053,.075);
   }
  }
 }
 shell(F,'Scheune · helle Nordwand mit Öffnungen',wall,15.24,21.54,fSlots);
 shell(N,'Direkt anschließender Wohnteil · Nordwand',up,15.41,21.51,nSlots);
 const ridgeE=4.09*E.L/13.64,changeE=ridgeE+(E.L-ridgeE)*(26.19-19.48)/(26.19-18.63);
 plane(E,'Ostgiebel · heller Kalkputz über Altputz',up,[[0,19.48],[changeE,19.48],[ridgeE,26.19],[0,21.54]],[],.0);
 plane(E,'Ostgiebel · dunklere Sockelzone',old,[[0,15.32],[E.L,15.32],[E.L,18.63],[changeE,19.48],[0,19.48]],[],.0);
 plane(E,'Ostgiebel · sichtbarer Ziegelsockel',bed,[[0,15.32],[E.L,15.32],[E.L,15.61],[0,15.87]],[],.012);
 const patch=[[7.52,16.02],[F.L,16.02],[F.L,19.23],[7.52,19.23]];
 plane(F,'Stallteil · sichtbare Ziegelausfachung',bed,patch,fSlots.slice(2).map(s=>rect(...s)),.013);
 const brick=new T.InstancedMesh(new T.BoxGeometry(1,1,1),std(0xffffff,.93),500),tmp=new T.Object3D();
 let count=0;
 for(let j=0;j<20;j++){
  const y=16.09+j*.154;
  for(let i=0;i<23;i++){
   const x=7.65+i*.25+(j%2)*.125;
   const hit=fSlots.slice(2).some(([u,b,w,H])=>Math.abs(x-u)<w*.5+.116&&y>b-.063&&y<b+H+.063);
   if(hit||x>F.L-.119)continue;
   tmp.position.copy(F.a(x,y,.031));tmp.rotation.set(0,-Math.atan2(F.uz,F.ux),0);tmp.scale.set(.238,.138,.046);tmp.updateMatrix();
   brick.setMatrixAt(count,tmp.matrix);brick.setColorAt(count,tileCols[(i*3+j*13+i*j)%tileCols.length]);count++;
  }
 }
 brick.count=count;brick.name='Stallteil · einzelnes Ziegelmauerwerk';brick.receiveShadow=true;root.add(brick);
 const [C,Y,W,H]=fSlots[1],hinge=C+W/2-.062;
 // The street-side left leaf and the lower-right panel are closed. The
 // upper-right leaf pivots out around its own jamb, leaving real open air.
 function planks(B,name,u,y,dep,w,H,n,m){
  for(let i=0;i<n;i++)box(B,name,m,u-w/2+(i+.5)*w/n,y+H*.5,dep,w/n-.013,H,.077);
 }
 planks(F,'Großes Tor · linker geschlossener Flügel',C-W*.25,Y+.041,-.128,W*.481,H-.094,16,mahogany);
 planks(F,'Großes Tor · geschlossene untere Hälfte',C+W*.25,Y+.042,-.13,W*.48,2.05,16,mahogany);
 box(F,'Großes Tor · Querholz auf der unteren Hälfte',mahogany,C+W*.25,Y+1.91,-.071,W*.485,.108,.094);
 const A=F.a(hinge,0,-.116),out=V(F.nx,0,F.nz),back=V(-F.ux,0,-F.uz);
 const direction=back.multiplyScalar(.47).add(out.multiplyScalar(.882)).normalize();
 const leafN=V(-direction.z,0,direction.x);
 const leaf=frame([A.x,A.z],[A.x+direction.x,A.z+direction.z],[leafN.x,leafN.z]);
 planks(leaf,'Großes Tor · aufgeschwenkter oberer Flügel',.848,Y+2.118,0,1.696,H-2.207,15,oldwood);
 for(const y of [Y+2.27,Y+3.26,Y+4.35]){
  box(leaf,'Offener Flügel · rückseitige Querleiste',timber,.851,y,-.069,1.59,.131,.083);
  rod('Offener Flügel · geschmiedeter Drehbolzen',iron,F.a(hinge,y-.11,-.10),F.a(hinge,y+.11,-.10),.038);
 }
 rail('Offener Flügel · Diagonalverband',oldwood,leaf.a(.15,Y+2.35,-.118),leaf.a(1.56,Y+4.25,-.118),.113,.092);
 box(F,'Großes Tor · zurückgesetzte innere Wand',deep,C+W*.22,Y+3.36,-1.37,W*.71,2.21,.073);
 rod('Traufe · dunkle Rinne',iron,F.a(-.145,21.51,.231),F.a(F.L+.092,21.51,.231),.091);
 rod('Ostseite · gebogenes Zinkfallrohr oben',zinc,F.a(.071,21.52,.219),F.a(.071,21.17,.090),.043);
 rod('Ostseite · Zinkfallrohr',zinc,F.a(.071,21.19,.090),F.a(.071,15.72,.089),.043);
 const badge=F.a(.40,17.67,.029),ring=new T.Mesh(new T.TorusGeometry(.221,.022,8,28),std(0x8e3727));ring.name='Kleines rotes Rundschild an der Hausecke';ring.position.copy(badge);ring.rotation.y=Math.atan2(F.nx,F.nz);root.add(ring);
 const roof8=row[3][8][1][0],verts8=[];
 for(let i=0;i<roof8.length;i+=3)verts8.push(V(roof8[i],roof8[i+1]+.065,roof8[i+2]));
 // Upward triangle winding keeps the actual north roof surface lit and
 // prevents the offline and live viewers from showing the back faces.
 const [a,b,c,d]=verts8;
 const roofPts=[a,b,c,a,c,d];for(let i=0;i<roofPts.length;i+=3){if(roofPts[i+1].clone().sub(roofPts[i]).cross(roofPts[i+2].clone().sub(roofPts[i])).y<0)[roofPts[i+1],roofPts[i+2]]=[roofPts[i+2],roofPts[i+1]];}
 geo('Scheune · braunrote Ziegel auf der amtlichen Norddachfläche',red,roofPts,roofPts.flatMap(q=>[q.x*.65,q.y*.45+q.z*.40]));
 // The shallow raised courses are geometry, not parallel black lines
 // baked into a roof image. Reuse one mesh and mildly vary tile shades.
 const clay=std(0xffffff,.90),colors=[0x554039,0x684d41,0x5b453f,0x715749,0x4c3a36,0x654e47].map(c=>new T.Color(c));
 const rows=21,cols=43,tiles=new T.InstancedMesh(new T.BoxGeometry(1,1,1),clay,rows*(cols+1));
 const pitch=Math.atan2(b.y-c.y,b.z-c.z);let tCount=0;
 for(let j=0;j<rows;j++){
  const t=(j+.55)/rows,l=d.clone().lerp(a,t),r=c.clone().lerp(b,t),D=l.distanceTo(r);
  for(let k=0;k<cols+1;k++){
   const from=Math.max(.007,(k-.5+((j%2)*.5))/cols),to=Math.min(.993,(k+.5+((j%2)*.5))/cols);
   if(to-from<.006)continue;
   tmp.position.copy(l).lerp(r,(from+to)/2).add(V(0,.039,-.026));tmp.rotation.set(-pitch,0,.001);
   tmp.scale.set((to-from)*D-.008,.040,.292);tmp.updateMatrix();
   tiles.setMatrixAt(tCount,tmp.matrix);tiles.setColorAt(tCount,colors[(k*7+j*3+k*j)%colors.length]);tCount++;
  }
 }
 tiles.count=tCount;tiles.name='Scheune · plastische Dachziegelreihen';tiles.receiveShadow=true;root.add(tiles);
 rail('Ostgiebel · Holzabschluss am Norddach',oldwood,b.clone().add(V(.111,0,0)),c.clone().add(V(.111,-.02,-.033)),.124,.142);
 const antenna=V(-5.84,25.39,-169.57);
 rod('Dach · Antennenmast',zinc,antenna,antenna.clone().add(V(0,2.17,0)),.019);
 const aa=antenna.clone().add(V(-1.04,2.02,.37)),bb=antenna.clone().add(V(1.08,2.09,-.34));
 rod('Dach · Antennenträger',zinc,aa,bb,.018);
 for(let i=0;i<9;i++){
  const q=aa.clone().lerp(bb,(i+.38)/9),s=.31-.015*i;
  rod('Dach · Antennenstab',zinc,q.clone().add(V(-.31*s,.05,-s)),q.clone().add(V(.31*s,-.068,s)),.010);
 }
 const tr=rims.fullSouth;
 const rim=x=>{
  let i=tr.findIndex(p=>p[0]>=x);i=i<0?tr.length-1:Math.max(1,i);
  const a=tr[i-1],b=tr[i];return T.MathUtils.lerp(a[1],b[1],(x-a[0])/(b[0]-a[0]));
 };
 const xs=[-18.2,-14.5,-11.08,-7.4,-3.3,1.94,3.36,4.91];
 const outer=xs.map(x=>[x,rim(x)+.056]);
 function ground(name,poly,m,up){
  const g=terrainCover(poly,up,(x,z)=>[x*.82,-z*.82]),o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 const apron=outer.concat([[4.91,-174.36],[4.05,-172.83],[1.94,-172.83],[-3.4,-172.80],[-11.08,-172.76],[-18.20,-172.74]]);
 const apronMat=streetMaterial('gravel_58',1.18,.63,0xf2e5d0);
 ground('Scheune · zusammenhängender Straßenrand aus feinem Kies',apron,apronMat,.041);
 ground('Anschluss zum Wohnhaus · durchgehende Kieszunge',[[3.71,-173.10],[4.91,rim(4.91)+.056],[5.16,rim(5.16)+.056],[5.56,-174.34],[5.52,-172.82]],apronMat,.047);

 const turf=[[-9.65,-173.06],[-1.28,-172.98],[1.92,-173.07],[2.59,-176.74],[-1.0,-177.57],[-5.74,-177.23],[-8.37,-176.33]];
 ground('Scheune · Grasinsel zwischen den Zufahrten',turf,streetMaterial('grass_path_2',1.74,.44,0x8d9c61),.051);
 const toe=std(0xb4a489);
 for(let i=0;i<xs.length-1;i++){
  const l=xs[i],b=xs[i+1],n=Math.ceil((b-l)/.66);
  const point=x=>{const z=rim(x)+.053;return V(x,h(x,z)+.064,z);};
  for(let j=0;j<n;j++)rail('Straßenrand · niedriger Betonbord',toe,point(T.MathUtils.lerp(l,b,j/n)),point(T.MathUtils.lerp(l,b,(j+1)/n)),.088,.097);
 }
 const D=frame([3.70,rim(3.7)+.63],[4.27,rim(4.27)+.56],[-.13,-.99]),Dp=D.a(.29,0),dh=h(Dp.x,Dp.z)+.051;
 box(D,'Seitlicher Gully · flacher Rahmen',iron,.29,dh,.021,.628,.039,.309);
 for(let i=0;i<12;i++)box(D,'Seitlicher Gully · rostiger Gittersteg',std(0x835b40),.030+i*.047,dh+.024,.022,.023,.023,.271);
 const B=frame([3.22,-174.8],[4.22,-174.77],[.03,-.99]);
 for(const x of [.16,.88]){
  const p=B.a(x,0),y=h(p.x,p.z);
  box(B,'Einfahrt · grauer Pfosten mit Sockel',zinc,x,y+.31,0,.068,.59,.071);
  box(B,'Einfahrt · Betonsockel',toe,x,y+.052,0,.332,.119,.306);
 }
 root.userData.holes76=all;
 const opening=F.a(C+W*.126,Y+3.37);
 root.userData.clear76={p:opening.toArray(),normal:[F.nx,0,F.nz]};
 root.userData.apron76={rim:outer,yGut:dh};
}

function breitePassage75({T,scene,city,h,terrainCover,streetMaterial}){
 const host=city.find(o=>o[0]==='DEBW_001000c21q6'),garage=city.find(o=>o[0]==='DEBW_001000c21o9');if(!host||!garage)return;
 const root=new T.Group();root.name='Breite Straße · weißer Giebel mit Durchgang';scene.add(root);
 const V=(x,y,z)=>new T.Vector3(x,y,z),std=(color,roughness=.74,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
 const white=streetMaterial('plastered_wall',2.30,.42,0xf5f2e7),plinth=streetMaterial('plastered_wall',1.31,.43,0x646661);
 const mortar=streetMaterial('plastered_wall',1.41,.63,0xe5e4d7),tile=streetMaterial('roof_tiles_14',1.96,.68,0x9b6453),tileEdge=std(0x5c2a22);
 const light=std(0xe0e1db),silver=std(0x8293a1,.49,.43),deep=std(0x333f48),zinc=std(0x88877b,.62,.22),mah=streetMaterial('wood_58',1.10,.53,0x756657);
 const glass=new T.MeshPhysicalMaterial({color:0x516c78,roughness:.27,metalness:.20,clearcoat:.70,side:T.DoubleSide});
 function basis(ax,az,bx,bz){
  const L=Math.hypot(bx-ax,bz-az),u=(bx-ax)/L,v=(bz-az)/L;
  return {L,u,v,nx:v,nz:-u,a:(q,y,d=0)=>V(ax+q*u+d*v,y,az+q*v-d*u),q:(x,z)=>(x-ax)*u+(z-az)*v};
 }
 const F=basis(23.99,-167.22,33.19,-166.40),G=basis(30.93,-169.36,31.25,-172.98),W=basis(23.70,-163.99,23.99,-167.22);
 const ridge=F.q(28.59,-166.81),joint=F.q(30.69,-166.62);
 const rect=(u,y,w,H)=>[[u-w/2,y],[u+w/2,y],[u+w/2,y+H],[u-w/2,y+H]];
 function mesh(name,m,ps,uv){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ps.flatMap(p=>p.toArray()),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 function surface(F,name,vertices,holes,m,d=0){
  const trim=q=>q.map(v=>new T.Vector2(...v)),indices=T.ShapeUtils.triangulateShape(trim(vertices),holes.map(trim)),all=[vertices,...holes].flat(),vs=indices.flat().map(i=>all[i]);
  return mesh(name,m,vs.map(p=>F.a(...p,d)),vs.flatMap(([u,y])=>[u/1.76,y/1.76]));
 }
 function box(F,name,u,y,d,w,H,D,m){const b=new T.Mesh(new T.BoxGeometry(w,H,D),m);
  b.name=name;b.position.copy(F.a(u,y,d));b.rotation.y=-Math.atan2(F.v,F.u);b.receiveShadow=true;root.add(b);return b;}
 function beam(name,A,B,w,d,m){const v=B.clone().sub(A),n=new T.Mesh(new T.BoxGeometry(w,v.length(),d),m);
  n.name=name;n.position.copy(A).lerp(B,.50);n.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());n.receiveShadow=true;root.add(n);return n;}
 const openings=[];
 function cut(B,name,vertices,slots,m){
  surface(B,name,vertices,slots.map(s=>rect(...s)),m);
  for(const [u,y,w,H,type] of slots){
   const dep=-.19;openings.push({name,type,p:B.a(u,y+H*.5).toArray(),normal:[B.nx,0,B.nz]});
   for(const s of [-1,1])box(B,'Putzlaibung',u+s*(w/2+.011),y+H*.50,dep/2,.055,H,.206,m);
   for(const Y of [y-.014,y+H+.014])box(B,'Putzlaibung',u,Y,dep/2,w,.052,.206,m);
   box(B,'Rahmen im Rücksprung',u,y+H*.5,dep,w-.018,H-.018,.056,deep);
   if(type==='whiteGarage'){
    box(B,'Garage · weißes Torblatt',u,y+H*.5,dep+.028,w-.076,H-.071,.045,light);
    for(let i=1;i<30;i++)box(B,'Garage · senkrechte Torfuge',u-w*.47+i*w*.94/30,y+H*.5,dep+.053,.009,H-.081,.015,zinc);
    box(B,'Garage · blaugraues Querband',u,y+.68,dep+.062,w-.078,.258,.019,silver);
    box(B,'Garage · mittiger Griff',u,y+.52,dep+.083,.102,.049,.048,deep);
   }else if(type==='sideDoor'){
    box(B,'Seitentür',u,y+H*.5,dep+.043,w-.071,H-.07,.055,deep);
    box(B,'Seitentür · Lichtausschnitt',u,y+H*.68,dep+.075,w*.61,H*.39,.024,glass);
   }else{
    box(B,'Vertieftes Fensterglas',u,y+H*.5,dep+.048,w-.101,H-.109,.032,glass);
    if(type==='double')box(B,'Erdgeschoss · mittiger Fensterpfosten',u,y+H*.5,dep+.081,.073,H-.092,.05,light);
    if(type==='rolled'){
     box(B,'Geschlossener weißer Rollladen',u,y+H*.5,dep+.072,w-.097,H-.092,.041,light);
     const n=Math.floor((H-.08)/.047);for(let i=1;i<n;i++)box(B,'Rollladen · Lamellenfuge',u,y+.036+i*.047,dep+.096,w-.102,.007,.011,zinc);
    }
    if(type==='bars')for(let i=-1;i<=1;i++)box(B,'Schmales Fenster · senkrechter Stab',u+i*.15,y+H*.48,-.070,.026,H*.79,.025,silver);
    box(B,'Blaugraue Fensterbank',u,y-.027,.025,w+.081,.053,.286,silver);
    if(['double','bars','rolled'].includes(type))box(B,'Blaugraue Wetterschiene',u,y+H+.047,.064,w+.117,.076,.178,silver);
   }
  }
 }
 const slots=[[2.43,16.18,1.43,1.03,'double'],[4.11,16.18,.68,1.05,'bars'],[2.26,18.12,1.34,1.96,'rolled'],[4.03,21.64,.52,.56,'attic']];
 // Actual entrance is left in the Street View image (east in model); this is
 // a recessed open void, not a dark rectangle occupying the passage.
 const South=[[0,15.20],[5.00,15.20],[5.00,17.92],[joint,17.92],[joint,21.55],[ridge,23.13],[0,19.56]];
 cut(F,'Weißer Giebel · Putzfront mit offenem Zugang',South,slots,white);
 // This bay is behind the viewing plane. Leave the left flank open from the
 // paving and cut an actual slot in the recessed upper return.
 const P=basis(28.56,-165.69,30.77,-165.49);
 cut(P,'Überdachter Zugang · zurückgesetzte obere Wand',[[0,18.39],[P.L,18.39],[P.L,21.35],[0,22.26]],[[.67,18.89,.57,1.34,'upper']],white);
 surface(F,'Überdachter Zugang · seitliche geschlossene Wand',[[5.0,17.92],[joint,17.92],[joint,18.48],[5.0,18.48]],[],white,0);
 surface(F,'Überdachter Zugang · Rückwand mit Haustür',[[5.00,15.16],[joint,15.16],[joint,18.39],[5.00,18.39]],[],white,-2.16);
 box(F,'Überdachter Zugang · Türblatt hinten',6.06,16.58,-2.105,1.49,2.14,.056,light);
 box(F,'Überdachter Zugang · Briefkasten an der Rückwand',6.46,16.97,-2.022,.294,.237,.104,deep);
 box(F,'Überdachter Zugang · schmaler Umfassungssturz',5.82,17.97,-.16,1.64,.119,.45,white);
 box(F,'Unter der Öffnung · niedrige Eingangsstufe',5.89,15.39,-1.47,1.74,.146,.72,plinth);
 cut(W,'Westlicher Rücksprung · weiße Wand',[[0,15.20],[W.L,15.20],[W.L,19.56],[0,19.56]],[[1.42,15.64,.87,2.22,'sideDoor']],white);
 box(F,'Durchgehender grauer Haussockel',2.49,15.43,.018,4.96,.301,.076,plinth);
 // The garage gate faces west, under the eave rather than the north gable.
 cut(G,'Garage · Westwand mit ausgespartem Tor',[[0,15.00],[G.L,15.00],[G.L,18.45],[0,18.45]],[[1.78,15.38,2.74,2.58,'whiteGarage']],white);
 surface(G,'Garage · niedriger Putzsockel südlich',[[0,15.02],[.37,15.02],[.37,15.31],[0,15.31]],[],plinth,.009);
 const roofVerts=(a,b,c,d)=>[a,b,c,a,c,d],roofUV=[0,0,2,0,2,2,0,0,2,2,0,2];
 // Use official polygons lifted millimetres over the original roof skin,
 // extending and closing the overhang as distinct surfaces at the north verge.
 function officialRoof(row,inds){
  for(const i of inds){
   const f=row[3][i][1][0],p=[];for(let j=0;j<f.length;j+=3)p.push(V(f[j],f[j+1]+.049,f[j+2]));
   const tris=T.ShapeUtils.triangulateShape(p.map(v=>new T.Vector2(v.x,v.z)),[]),a=tris.flat().map(i=>p[i]);
   mesh('Rotes Ziegeldach · amtliche Dachfläche',tile,a,a.flatMap(q=>[q.x*.54,q.z*.42+q.y*.20]));
  }
 }
 officialRoof(host,[14,15]);officialRoof(garage,[6,7]);
 const connector=city.find(o=>o[0]==='DEBW_001000c21RX');if(connector)officialRoof(connector,[8,9]);
 function verge(B,name,A,X,r,edge=.39){
  for(const s of [-1,1]){
   const [u,y]=s<0?A:X;
   const p=B.a(u,y+.045,-.065),q=B.a(r[0],r[1]+.045,-.065),a=B.a(u+(s*.18),y-.09,edge),b=B.a(r[0],r[1]+.075,edge);
   mesh(name+' · geschlossener Überstand',tile,roofVerts(p,q,b,a),roofUV);
   beam(name+' · helles Ortgangbrett',a.clone().add(V(0,-.071,0)),b.clone().add(V(0,-.071,0)),.119,.185,light);
   beam(name+' · roter Ortgangziegel',a.clone().add(V(0,.026,0)),b.clone().add(V(0,.026,0)),.093,.130,tileEdge);
  }
 }
 verge(F,'Hausgiebel',[0,19.56],[F.L,19.68],[ridge,23.13],.46);
 const GN=basis(31.25,-172.98,37.47,-172.41);
 verge(GN,'Garagengiebel',[0,18.45],[GN.L,18.46],[GN.L*.5,20.86],.26);
 // Overhead rafters stay well above head height along the open passage.
 for(const u of [5.06,5.45,5.84,6.23,6.56]){
  const y=23.13-(u-ridge)*.753-.192;
  beam('Durchgang · sichtbarer Dachsparren',F.a(u,y,.44),F.a(u,y,-1.15),.104,.126,light);
 }
 beam('Helle Strebe im offenen Giebel',F.a(5.1,21.43,.19),F.a(6.54,20.57,-.78),.158,.183,light);
 beam('Garage · Zinkdachrinne',G.a(-.29,18.37,.199),G.a(G.L+.29,18.38,.200),.092,.107,zinc);
 beam('Garage · Fallrohr am rechten Torpfeiler',G.a(.19,18.34,.116),G.a(.19,15.41,.116),.071,.079,zinc);
 beam('Haus · Fallrohr am Westgiebel',W.a(3.12,19.45,.107),W.a(3.12,15.59,.102),.073,.079,zinc);
 const apron=[[23.52,-172.07],[25.17,-175.18],[27.54,-179.38],[30.32,-179.06],[31.27,-175.05],[31.56,-173.21],[31.00,-169.43],[30.51,-166.22],[27.58,-166.33],[24.03,-166.66]];
 function ground(name,pts,texture,offset){
  const g=terrainCover(pts,offset,(x,z)=>[x*.86,-z*.86]),o=new T.Mesh(g,texture);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 const entry=ground('Hofzunge · Pflaster vom Kies bis in den Durchgang',apron,streetMaterial('concrete_pavers',1.16,.63,0x948b81),.046);
 // Offset paving courses across the apron; near-boundary stones remain
 // flush so neither the tires nor the footsteps need to cross a ridge.
 const unit=new T.InstancedMesh(new T.BoxGeometry(.196,.025,.298),std(0xffffff,.90),3000);
 const shadeSet=[0x8c8173,0x9a8d7e,0x908679,0xa0988c,0x877e71,0x998e7c].map(c=>new T.Color(c));
 const helper=new T.Object3D();
 const inside=(x,z)=>{let ok=false;for(let i=0,j=apron.length-1;i<apron.length;j=i++){const [a,b]=apron[i],[c,d]=apron[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)ok=!ok;}return ok;};
 let k=0;
 for(let row=0;row<32;row++)for(let col=0;col<37;col++){
  const z=-175.57+row*.315,x=23.57+col*.207+(row%2)*.1035;
  if(z>-166.36||x>31.24||![[.112,.160],[-.112,.160],[.112,-.160],[-.112,-.160]].every(([dx,dz])=>inside(x+dx,z+dz)))continue;
  if((x>30.91&&z>-173.0&&z<-169.25)||(x<29.0&&z>-166.84))continue;
  const angX=Math.atan2(h(x,z+.15)-h(x,z-.15),.30),angZ=Math.atan2(h(x+.10,z)-h(x-.10,z),.20);
  helper.position.set(x,h(x,z)+.041,z);helper.rotation.set(-angX,0,angZ);helper.updateMatrix();unit.setMatrixAt(k,helper.matrix);unit.setColorAt(k,shadeSet[(row*7+col*13+row*col)%shadeSet.length]);k++;
 }
 unit.count=k;unit.name='Hofzunge · versetzte Pflastersteine';unit.receiveShadow=true;root.add(unit);
 const rim=std(0x7f7a6e);
 for(const [A,B] of [[apron[1],apron[2]],[apron[2],apron[3]],[apron[3],apron[4]]]){
  const n=Math.ceil(Math.hypot(A[0]-B[0],A[1]-B[1])/.55);
  const a=t=>{const x=T.MathUtils.lerp(A[0],B[0],t),z=T.MathUtils.lerp(A[1],B[1],t);return V(x,h(x,z)+.060,z);};
  for(let i=0;i<n;i++)beam('Hofzunge · flacher Steinrand',a(i/n),a((i+1)/n),.076,.084,rim);
 }
 const fence=basis(20.24,-167.05,23.78,-166.71);
 for(let i=0;i<33;i++){
  const u=(i+.5)*fence.L/33,v=fence.a(u,0),H=.93+.045*Math.sin(i*1.41);
  box(fence,'Westlich des Giebels · einzelnes Zaunbrett',u,h(v.x,v.z)+H*.5,0,.097,H,.041,mah);
 }
 for(const u of [.071,fence.L*.5,fence.L-.085]){
  const v=fence.a(u,0);box(fence,'Holzzaun · tragender Pfosten',u,h(v.x,v.z)+.49,-.048,.116,1.01,.108,mah);
 }
 const leaves=[0x3e5729,0x5d713d,0x536d35,0x496635].map(x=>new T.Color(x));
 const plant=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),std(0xffffff,.91),112),o=new T.Object3D();
 const gx=22.21,gz=-166.59,gy=h(gx,gz);
 for(let i=0;i<112;i++){
  const f=(i+.5)/112,r=Math.sqrt(1-(2*f-1)**2),a=i*2.399963;
  o.position.set(gx+Math.cos(a)*r*.69,gy+1.67+(2*f-1)*.84,gz+Math.sin(a)*r*.49);
  o.scale.set(.18+.05*Math.sin(i),.19+.06*Math.cos(i),.21);o.rotation.set(a,.13*i,.31);o.updateMatrix();plant.setMatrixAt(i,o.matrix);plant.setColorAt(i,leaves[i%4]);
 }
 plant.name='Kugelig geschnittener Strauch am Durchgang';plant.receiveShadow=true;root.add(plant);
 beam('Strauch · Stamm',V(gx,gy+.13,gz),V(gx,gy+1.58,gz),.087,.097,mah);
 const hosta=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),std(0xffffff,.93),46);
 for(let i=0;i<46;i++){
  const a=i*2.399963,f=(i+.5)/46,r=Math.sqrt(f),x=gx+Math.cos(a)*r*.91,z=gz-.34+Math.sin(a)*r*.59;
  o.position.set(x,h(x,z)+.16+(1-f)*.097,z);o.rotation.set(.19,a,.30+f*.23);o.scale.set(.15+f*.12,.063,.17);o.updateMatrix();
  hosta.setMatrixAt(i,o.matrix);hosta.setColorAt(i,leaves[(i+2)%leaves.length]);
 }
 hosta.name='Niedrige Blattpflanzen vor dem Holzzaun';hosta.receiveShadow=true;root.add(hosta);

 root.userData.openings75=openings;root.userData.passage75={p:F.a(5.76,16.59).toArray(),d:[F.nx,0,F.nz]};root.userData.apron75=apron;
}

function breiteGravelHouse74({T,scene,city,h,terrainCover,streetMaterial,rims}){
 const row=city.find(b=>b[0]==='DEBW_001000pJAZX');if(!row||!rims)return;
 const root=new T.Group();root.name='Breite Straße · Holzgiebel und Kieshof';scene.add(root);
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 function frame(ax,az,bx,bz){
  const L=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/L,uz=(bz-az)/L,nx=uz,nz=-ux;
  return {L,nx,nz,ux,uz,a:(u,y,d=0)=>V(ax+ux*u+nx*d,y,az+uz*u+nz*d)};
 }
 const N=frame(5.83,-174.41,15.08,-174.23),E=frame(15.08,-174.23,14.76,-157.92);
 const mat=(color,roughness=.72,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
 const stucco=streetMaterial('plastered_wall',2.45,.31,0xf5f2e9),wood=streetMaterial('wood_58',1.22,.47,0x64564d);
 const shade=mat(0x302d28),slate=mat(0x303c43),sill=mat(0x242d32),blind=mat(0xc5c8c8),gutter=mat(0x757770,.46,.54);
 const cement=streetMaterial('plastered_wall',1.17,.43,0xbbbbb2),roof=streetMaterial('roof_tiles_14',1.47,.5,0x555459);
 const glass=new T.MeshPhysicalMaterial({color:0x536a78,metalness:.18,roughness:.24,clearcoat:.65,side:T.DoubleSide});
 const balGlass=new T.MeshPhysicalMaterial({color:0xbfcfcb,transparent:true,opacity:.63,roughness:.21,metalness:.13,side:T.DoubleSide,depthWrite:false});
 function face(F,name,q,holes,m,d=0){
  const tris=T.ShapeUtils.triangulateShape(q.map(v=>new T.Vector2(...v)),holes.map(r=>r.map(v=>new T.Vector2(...v)))),v=[q,...holes].flat(),pos=[],uv=[];
  for(const tri of tris)for(const i of tri){pos.push(...F.a(...v[i],d).toArray());uv.push(v[i][0]/2.45,v[i][1]/2.45);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 function box(F,name,u,y,d,w,H,D,m){const o=new T.Mesh(new T.BoxGeometry(w,H,D),m);
  o.position.copy(F.a(u,y,d));o.rotation.y=-Math.atan2(F.uz,F.ux);o.name=name;o.receiveShadow=true;root.add(o);return o;}
 function beam(name,A,B,w,d,m){const u=B.clone().sub(A),o=new T.Mesh(new T.BoxGeometry(w,u.length(),d),m);
  o.position.copy(A).lerp(B,.5);o.quaternion.setFromUnitVectors(V(0,1,0),u.normalize());o.name=name;o.receiveShadow=true;root.add(o);return o;}
 const rect=(u,y,w,H)=>[[u-w/2,y],[u+w/2,y],[u+w/2,y+H],[u-w/2,y+H]];
 const north=[[1.78,15.57,1.58,2.13,'gate'],[4.24,16.35,1.10,1.18,'glass'],[7.93,16.27,1.38,1.31,'glass'],
  [1.01,19.24,.74,1.23,'glass'],[2.28,19.72,.87,.82,'glass'],[4.23,18.86,1.08,1.75,'shut'],[7.74,19.24,1.19,1.39,'half']];
 const side=[[1.52,15.63,.98,2.02,'entry'],[3.00,15.63,1.57,2.03,'gate'],[6.39,15.63,1.07,2.06,'entry'],
  [11.77,15.63,1.57,2.09,'gate'],[14.21,15.63,1.19,2.05,'glass'],[1.90,18.20,1.28,2.03,'half'],
  [4.05,18.20,1.36,2.03,'shut'],[6.45,18.20,1.46,2.03,'shut'],[11.08,18.20,1.29,2.02,'glass'],[14.15,18.20,1.59,2.01,'half']];
 const A=N.L*.504,top=[[A+.02,21.99,1.10,1.97,'shut']],refs=[];
 function shell(F,name,out,slots,m){
  face(F,name,out,slots.map(s=>rect(...s)),m);
  for(const [u,y,w,H,k] of slots){
   const dep=-.19;
   refs.push({name,k,p:F.a(u,y+H*.5).toArray(),normal:[F.nx,0,F.nz]});
   for(const s of [-1,1])box(F,'Laibung',u+s*(w/2+.011),y+H*.5,dep/2,.055,H,.206,m);
   for(const Y of [y-.012,y+H+.011])box(F,'Laibung',u,Y,dep/2,w,.053,.206,m);
   box(F,'Rahmen im Rücksprung',u,y+H*.5,dep,w-.018,H-.018,.056,slate);
   if(k==='gate'||k==='entry'){
    box(F,k==='gate'?'Anthrazitgraues Tor':'Seitliche Eingangstür',u,y+H*.50,dep+.032,w-.077,H-.07,.043,slate);
    if(k==='entry'){
     for(let i=1;i<5;i++)box(F,'Eingang · waagerechtes Metallprofil',u,y+i*H/5,dep+.058,w-.152,.015,.022,gutter);
     box(F,'Eingang · Griff',u+w*.30,y+1.01,dep+.099,.034,.260,.064,gutter);
    }
   }else{
    box(F,'Fenster · Glas',u,y+H*.50,dep+.044,w-.108,H-.129,.032,glass);
    if(k!=='glass'){
     const end=k==='half'?.64:.975;
     box(F,'Rollladen · Behang',u,y+H*(1-end/2)-.024,dep+.072,w-.102,H*end-.065,.031,blind);
     const n=Math.floor((H*end-.08)/.047);
     for(let i=1;i<n;i++)box(F,'Rollladen · Lamellenfuge',u,y+H-.053-i*.047,dep+.092,w-.116,.0065,.012,gutter);
    }
    box(F,'Auskragende dunkle Fensterbank',u,y-.027,.019,w+.084,.052,.283,sill);
   }
  }
 }
 shell(N,'Straßengiebel · weißer Putz',[[0,15.18],[N.L,15.18],[N.L,21.67],[0,21.66]],north,stucco);
 shell(E,'Hofseite · weißer Putz',[[0,15.18],[E.L,15.18],[E.L,21.66],[0,21.67]],side,stucco);
 const slope=u=>21.66+3.25*Math.min(u/A,(N.L-u)/(N.L-A));
 shell(N,'Straßengiebel · Holz',[[0,21.66],[N.L,21.66],[A,24.91]],top,wood);
 for(let y=21.72;y<24.85;y+=.136){
  const f=(y-21.66)/3.25,lo=A*f,hi=N.L-(N.L-A)*f;
  const [u,Y,w,H]=top[0],parts=y>Y-.07&&y<Y+H+.05?[[lo,u-w/2],[u+w/2,hi]]:[[lo,hi]];
  for(const [a,b] of parts)if(b-a>.045)box(N,'Holzgiebel · horizontale Stülpschalung',(a+b)/2,y,.035,b-a,.118,.083,wood);
 }
 for(const i of [-1,1]){
  const X=i<0?-.265:N.L+.265,Y=slope(i<0?0:N.L)-.155;
  beam('Giebel · helles Ortgangbrett',N.a(X,Y,.306),N.a(A,25.00,.306),.17,.19,cement);
  beam('Giebel · obere Abdeckung',N.a(X,Y+.135,.306),N.a(A,25.13,.306),.137,.22,roof);
  const x0=i<0?0:N.L,points=[[x0,21.68,-.10],[A,24.94,-.10],[A,25.12,.40],[X,Y+.20,.40]];
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute([0,1,2,0,2,3].flatMap(k=>N.a(...points[k]).toArray()),3));geo.setAttribute('uv',new T.Float32BufferAttribute([0,0,3,0,3,.3,0,0,3,.3,0,.3],2));geo.computeVertexNormals();
  const lip=new T.Mesh(geo,cement);lip.name='Giebel · geschlossene Ortganguntersicht';lip.receiveShadow=true;root.add(lip);
 }
 beam('Hofseite · Zinkdachrinne',E.a(-.28,21.56,.36),E.a(E.L+.23,21.51,.36),.105,.121,gutter);
 for(let u=.16;u<E.L;u+=.59)box(E,'Traufe · sichtbarer Sparrenkopf',u,21.49,.18,.082,.107,.41,cement);
 for(const u of [.22,16.02]){
  beam('Zinkfallrohr',E.a(u,21.49,.103),E.a(u,15.79,.103),.089,.094,gutter);
  box(E,'Fallrohr · unterer Bogen',u,15.78,.185,.092,.097,.215,gutter);
 }
 // The photo shows two glass balconies, not a single band across the wall.
 function balcony(lo,hi,depth){
  box(E,'Glasbalkon · Betonplatte',(lo+hi)/2,18.13,depth/2,hi-lo,.149,depth,cement);
  const W=hi-lo,N=Math.ceil(W/1.26),bottom=18.433,H=.73;
  for(let i=0;i<N;i++){const u=lo+W*i/N,v=lo+W*(i+1)/N;
   box(E,'Glasbalkon · Frontscheibe',(u+v)/2,bottom+H/2,depth-.057,v-u-.064,H,.020,balGlass);}
  for(let i=0;i<=N;i++)box(E,'Glasbalkon · Edelstahlpfosten',lo+W*i/N,18.74,depth-.056,.046,1.08,.046,gutter);
  for(const u of [lo+.024,hi-.024]){
   box(E,'Glasbalkon · seitliche Scheibe',u,bottom+H/2,depth/2,.021,H,depth-.17,balGlass);
   box(E,'Glasbalkon · seitlicher Handlauf',u,19.269,depth/2,.059,.054,depth,gutter);}
  box(E,'Glasbalkon · vorderer Handlauf',(lo+hi)/2,19.269,depth-.056,W,.052,.054,gutter);
  for(const u of [lo+.12,hi-.12])box(E,'Glasbalkon · tragende Stütze',u,16.78,depth-.15,.165,2.62,.171,cement);
 }
 balcony(.81,7.44,1.46);balcony(10.03,15.19,1.19);
 const dk=-1.047;
 box(E,'Lange Schleppgaube · Metallfront',7.18,22.72,dk,10.96,1.31,.15,slate);
 for(let i=0;i<7;i++){
  const u=2.62+i*1.52;
  box(E,'Schleppgaube · vertieftes Fensterfeld',u,22.80,dk+.09,1.29,.99,.085,sill);
  box(E,'Schleppgaube · Glas',u,22.79,dk+.142,1.14,.86,.036,glass);
  if(i===2||i===5)box(E,'Schleppgaube · geschlossener Behang',u,22.86,dk+.18,1.10,.74,.032,blind);
  box(E,'Schleppgaube · äußere Sohlbank',u,22.277,dk+.126,1.34,.054,.271,gutter);
 }
 const rA=1.55,rB=12.80,y0=23.40,y1=24.715,d0=-.87,d1=-4.4;
 const roofG=new T.BufferGeometry(),pts=[[rA,y0,d0],[rB,y0,d0],[rB,y1,d1],[rA,y1,d1]];
 roofG.setAttribute('position',new T.Float32BufferAttribute([0,1,2,0,2,3].flatMap(i=>E.a(...pts[i]).toArray()),3));roofG.setAttribute('uv',new T.Float32BufferAttribute([0,0,4,0,4,2,0,0,4,2,0,2],2));roofG.computeVertexNormals();
 const dormer=new T.Mesh(roofG,roof);dormer.name='Lange Schleppgaube · Dach';dormer.receiveShadow=true;root.add(dormer);
 for(const u of [rA+.11,rB-.11])for(let i=0;i<12;i++){
  const t=(i+.5)/12,D=T.MathUtils.lerp(d0,d1,t),yTop=T.MathUtils.lerp(y0,y1,t);
  const yBase=21.67+(-D)*.70-.04;
  if(yTop-yBase>.01)box(E,'Schleppgaube · seitliche Metallwange',u,(yBase+yTop)/2,D,.145,yTop-yBase,.31,slate);
 }
 beam('Schleppgaube · Traufprofil',E.a(rA,y0,d0),E.a(rB,y0,d0),.107,.11,gutter);
 const rim=x=>{
  const tr=rims.south, i=Math.max(1,tr.findIndex(p=>p[0]>=x)),a=tr[i-1],b=tr[i];
  return T.MathUtils.lerp(a[1],b[1],(x-a[0])/(b[0]-a[0]));
 };
 const xs=[4.91,8.0,12.0,15.1,18.5,23,27,30.32],border=xs.map(x=>[x,rim(x)+.056]);
 const poly=border.concat([[30.32,-182.22],[27.54,-179.38],[23.52,-172.07],[22.21,-165.0],[15.20,-164.82],[15.09,-174.15],[5.52,-174.34]]);
 const gm=streetMaterial('gravel_58',1.04,.62,0xf7e6cc),gr=new T.Mesh(terrainCover(poly,.044,(x,z)=>[x/1.36,-z/1.36]),gm);
 gr.name='Breite Straße · zusammenhängender Kieshof';gr.receiveShadow=true;root.add(gr);
 // Visible near-field aggregate is actual 3D geometry, kept to one batch.
 const speck=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),mat(0xffffff,.93),1700);
 const colors=[0xbab3a4,0xa69b8a,0xd4cbbc,0xe3dbc9,0x80776a,0xc3b9ab].map(c=>new T.Color(c));
 let state=53811;const rnd=()=>{state=(Math.imul(state,1664525)+1013904223)|0;return (state>>>0)/4294967296;};
 let nStone=0;const tmp=new T.Object3D();
 for(let i=0;i<2450&&nStone<speck.count;i++){
  const x=6+rnd()*23.4,z=rim(x)+.17+rnd()*6.0;
  if((x<15.13&&z>-174.23)||z>-176.8)continue;
  const r=.009+rnd()*.021;
  tmp.position.set(x,h(x,z)+.047,z);tmp.rotation.set(rnd()*2.2,rnd()*6.28,rnd()*1.7);
  tmp.scale.set(r*(.8+rnd()),r*.57,r*(.66+rnd()*.39));tmp.updateMatrix();
  speck.setMatrixAt(nStone,tmp.matrix);speck.setColorAt(nStone,colors[Math.floor(rnd()*colors.length)]);nStone++;
 }
 speck.count=nStone;speck.name='Kieshof · einzelne helle und dunkle Kiesel';speck.receiveShadow=true;root.add(speck);
 for(let i=0;i<xs.length-1;i++){
  const a=xs[i],b=xs[i+1],n=Math.ceil((b-a)/.76);
  for(let j=0;j<n;j++){
   const x0=T.MathUtils.lerp(a,b,j/n),x1=T.MathUtils.lerp(a,b,(j+1)/n),z0=rim(x0)+.051,z1=rim(x1)+.051;
   beam('Kieshof · niedriger Betonrand',V(x0,h(x0,z0)+.063,z0),V(x1,h(x1,z1)+.063,z1),.093,.096,cement);
  }
 }
 for(const u of [1.52,6.39]){
  const X=E.a(u,0,.49),b=h(X.x,X.z),y=15.63;
  box(E,'Seiteneingang · Betonpodest',u,y-.069,.235,1.31,Math.max(.135,y-b+.03),.61,cement);
  box(E,'Seiteneingang · Vorderstufe',u,b+.043,.65,1.34,.111,.34,cement);
 }
 root.userData.openings74=refs;root.userData.gravel74={rims:border};
}

function breiteRow73({T,scene,city,h,terrainCover,streetMaterial,rims}){
 if(!rims)return;
 const row=city.find(b=>b[0]==='DEBW_001000c21pY');if(!row)return;
 const root=new T.Group();root.name='Breite Straße · weißes Haus und blaue Häuserfront';scene.add(root);
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 function get(k,inside){
  const raw=row[3][k][1][0],ps=[];
  for(let i=0;i<raw.length;i+=3)ps.push(raw.slice(i,i+3));
  const A=ps[0],B=ps[1],L=Math.hypot(B[0]-A[0],B[2]-A[2]),ux=(B[0]-A[0])/L,uz=(B[2]-A[2])/L;
  let nx=uz,nz=-ux;if(nx*(inside[0]-A[0])+nz*(inside[1]-A[2])>0){nx=-nx;nz=-nz;}
  const at=(u,y,v)=>V(A[0]+u*ux+v*nx,y,A[2]+u*uz+v*nz);
  return {at,ux,uz,nx,nz,L,ps,A,B,u:(x,z)=>(x-A[0])*ux+(z-A[2])*uz};
 }
 const rect=(x,y,w,H)=>[[x-w/2,y],[x+w/2,y],[x+w/2,y+H],[x-w/2,y+H]];
 function tri(f,name,out,holes,depth,mat){
  const tris=T.ShapeUtils.triangulateShape(out.map(p=>new T.Vector2(...p)),holes.map(p=>p.map(q=>new T.Vector2(...q)))),all=[out,...holes].flat();
  const pos=[],uv=[];
  for(const [a,b,c] of tris)for(const i of [a,b,c]){
   const [u,y]=all[i];pos.push(...f.at(u,y,depth).toArray());uv.push(u/2.24,y/2.24);
  }
  geom(name,pos,uv,mat);
 }
 function geom(name,pos,uv,mat){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,mat);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 function quad(f,name,p,mat){
  const pos=[],uv=[];for(const i of [0,1,2,0,2,3]){
   const [x,y,z]=p[i];pos.push(...f.at(x,y,z).toArray());uv.push(x/1.26,(y+z*.44)/1.26);
  }
  geom(name,pos,uv,mat);
 }
 function depth(f,name,r,from,to,mat){
  for(let i=0;i<4;i++){const [x,y]=r[i],[X,Y]=r[(i+1)%4];quad(f,name,[[x,y,from],[X,Y,from],[X,Y,to],[x,y,to]],mat);}
 }
 function box(f,name,x,y,z,w,H,d,mat){
  const g=new T.BoxGeometry(w,H,d),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w*.78+x*.41,uv.getY(i)*H*.78+y*.39);
  const o=new T.Mesh(g,mat);o.name=name;o.position.copy(f.at(x,y,z));o.rotation.y=-Math.atan2(f.uz,f.ux);o.receiveShadow=true;root.add(o);return o;
 }
 const eastToWest=F=>({...F,A:F.B,B:F.A,ux:-F.ux,uz:-F.uz,
  at:(u,y,v)=>F.at(F.L-u,y,v),u:(x,z)=>F.L-F.u(x,z)});
 const white=eastToWest(get(0,[44,-178])),blue=eastToWest(get(8,[34,-178]));
 const facadeWhite=streetMaterial('plastered_wall',2.24,.49,0xf0ebdf);
 const facadeBlue=streetMaterial('plastered_wall',2.15,.42,0x596984);
 const lower=streetMaterial('plastered_wall',1.31,.45,0xa59a8a);
 const edgeStone=streetMaterial('rock_wall_02',.93,.53,0x797468);
 const slate=streetMaterial('roof_tiles_14',1.55,.47,0x796c6b);
 const oak=streetMaterial('wood_58',.92,.58,0x75503d);
 const border=streetMaterial('plastered_wall',1.18,.38,0xc0ad99);
 const M=(color,roughness=.70,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
 const glass=new T.MeshPhysicalMaterial({color:0x798795,roughness:.27,metalness:.19,clearcoat:.65,side:T.DoubleSide});
 const whiteFrame=M(0xe4e1d6),gray=M(0x9b9f9e),dark=M(0x484951),darkBlue=M(0x36505e),zinc=M(0x8c918d,.50,.40);
 const roller=M(0xb7b5af),darkWood=M(0x49332b),iron=M(0x4c4946,.52,.45);
 const u=4.88,lerp=T.MathUtils.lerp,step=T.MathUtils.smoothstep;
 const nearDoor=white.at(u,0,.02);
 function rim(x){
  const trace=rims.south;
  let i=trace.findIndex(p=>p[0]>=x);i=i<0?trace.length-1:Math.max(1,i);
  const a=trace[i-1],b=trace[i];return lerp(a[1],b[1],(x-a[0])/(b[0]-a[0]));
 }
 const drape=(x,z)=>h(x,z);
 const lift=x=>.061+.277*step(x,37.4,43.2)*(1-.18*step(x,45.1,46.6));
 const base=(f,q)=>{const a=f.at(q,0,.08);return Math.max(14.86,h(a.x,a.z)+lift(a.x)+.041);};
 const Y=base(white,u)+.298;
 const slotsWhite=[
  [1.73,17.92,.87,1.30,'double'],[4.73,17.94,1.15,1.29,'double'],[8.75,17.89,1.64,1.30,'double'],
  [1.89,base(white,1.89)+.57,.79,1.03,'single'],[8.71,base(white,8.71)+.64,1.20,1.20,'raw'],
  [u,Y,1.09,2.14,'ornateDoor']
 ];
 const slotsBlue=[
  [1.52,17.90,1.48,1.18,'blueDouble'],[4.97,17.91,1.25,1.19,'blueBlind'],
  [1.64,base(blue,1.64)+.73,1.30,.66,'blueDouble'],[3.20,base(blue,3.20),.93,2.08,'blueDoor'],
  [7.03,base(blue,7.03),2.22,2.09,'blueGate']
 ];
 const refs=[];
 function shell(F,slots,mat,name){
  tri(F,name,F.ps.slice(0,4).map(([x,y,z])=>[F.u(x,z),y]),slots.map(q=>rect(...q)),0,mat);
  for(const [x,y,w,H,kind] of slots){
   const dep=kind==='blueGate'?-.237:-.190;
   depth(F,name+' · gemauerte Laibung',rect(x,y,w,H),.004,dep,mat);
   refs.push({name,kind,p:F.at(x,y+H*.5,0).toArray(),normal:[F.nx,0,F.nz]});
   box(F,kind+' · dunkler Anschluss',x,y+H*.5,dep-.032,w-.023,H-.020,.050,dark);
   if(kind==='ornateDoor'){
    box(F,'Holztür · massiver Türflügel',x,y+H*.5,-.177,w-.058,H-.046,.080,oak);
    for(let i=0;i<5;i++)for(let j=0;j<3;j++){
     const X=x+(j-1)*.243,YY=y+.34+i*.331;
     box(F,'Holztür · vertiefte Kassette',X,YY,-.125,.205,.251,.023,darkWood);
     box(F,'Holztür · gefrästes Holzfeld',X,YY,-.108,.163,.203,.028,oak);
    }
    box(F,'Holztür · Eisenknauf',x+w*.37,y+.93,-.083,.049,.043,.041,iron);
   }else if(kind==='blueDoor'||kind==='blueGate'){
    const gate=kind==='blueGate';
    box(F,gate?'Anthrazitgraues Sektionaltor':'Anthrazitgraue Eingangstür',x,y+H*.5,dep+.025,w-.070,H-.071,.036,darkBlue);
    if(gate)for(let k=1;k<7;k++)box(F,'Dunkles Tor · horizontale Segmentfuge',x,y+H*k/7,dep+.044,w-.087,.014,.025,dark);
    box(F,kind+' · Türgriff',x+(gate?0:w*.348),y+(gate?.71:1.04),dep+.079,.082,.026,.057,silverColor());
   }else{
    box(F,'Fenster · vertieftes Glas',x,y+H*.50,dep+.016,w-.121,H-.139,.021,glass);
    for(const X of [x-w*.5+.044,x+w*.5-.044])box(F,'Fenster · weißer Rahmen',X,y+H*.5,dep+.048,.052,H-.030,.072,whiteFrame);
    for(const YY of [y+.031,y+H-.041])box(F,'Fenster · Querrahmen',x,YY,dep+.039,w-.041,.051,.073,whiteFrame);
    if(kind.includes('ouble')||kind==='blueBlind')box(F,'Fenster · Mittelpfosten',x+.019,y+H*.5,dep+.061,.059,H-.066,.061,whiteFrame);
    if(kind==='blueBlind'){
     box(F,'Blaues Haus · teilweise geschlossener Rollladen',x+w*.245,y+H*.60,dep+.053,w*.409,H*.66,.031,roller);
     for(let j=1;j<=16;j++)box(F,'Blaues Haus · Rollladenlamelle',x+w*.245,y+H*(.278+j*.0390),dep+.072,w*.417,.008,.015,gray);
    }
    if(F===white){
     box(F,'Weißes Haus · ungestrichene Laibungskante',x,y+H+.051,.008,w+.124,.104,.063,kind==='raw'?gray:border);
     if(kind==='raw')for(const s of [-1,1])box(F,'Fenster · sichtbarer Putzrand',x+s*(w*.5+.026),y+H*.47,.009,.067,H*.89,.048,gray);
    }
    box(F,'Fensterbank · leicht auskragend',x,y-.025,.024,w+.096,.064,.209,border);
   }
  }
 }
 function silverColor(){return zinc;}
 shell(white,slotsWhite,facadeWhite,'Weißer Putz · sechs echte Wandöffnungen');
 shell(blue,slotsBlue,facadeBlue,'Blauer Putz · Fenster, Haustür und Tor');
 const whiteOutline=white.ps.slice(0,4);
 for(const F of [white,blue]){
  const t=F===white?[u-0.59,u+0.59]:[2.71,3.69,5.87,8.18];
  const ranges=t.length===2?[[0,t[0]],[t[1],F.L]]:[[0,t[0]],[t[1],t[2]],[t[3],F.L]];
  for(const [lo,hi] of ranges)if(hi-lo>.03){const a=base(F,lo)-.04,b=base(F,hi)-.04;
   quad(F,'Fassadensockel · dunkler Putzstreifen',[[lo,a,.014],[hi,b,.014],[hi,b+.207,.014],[lo,a+.207,.014]],lower);
  }
 }
 const porchU=u-.083,PorchY=Y+2.18;
 function rod(name,A,B,r,m){
  const d=B.clone().sub(A),o=new T.Mesh(new T.CylinderGeometry(r,r,d.length(),9),m);o.name=name;
  o.position.copy(A).lerp(B,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.receiveShadow=true;root.add(o);
 }
 function beam(name,A,B,w,d,m){
  const v=B.clone().sub(A),o=new T.Mesh(new T.BoxGeometry(w,v.length(),d),m);
  o.name=name;o.position.copy(A).lerp(B,.5);o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());o.castShadow=true;root.add(o);
 }
 const at=(x,y,d)=>white.at(x,y,d);
 function panel(name,arr,mat){
  const pos=[],uv=[];
  for(const i of arr.length===3?[0,1,2]:[0,1,2,0,2,3]){
   const p=arr[i];pos.push(...p.toArray());uv.push(white.u(p.x,p.z)/1.29,(p.z*.72+p.y*.63)/1.29);
  }
  return geom(name,pos,uv,mat);
 }
 const A=at(porchU-1.10,PorchY,.034),B=at(porchU+1.10,PorchY,.034),
       C=at(porchU+1.10,PorchY-.099,1.47),D=at(porchU-1.10,PorchY-.099,1.47),
       crown1=at(porchU-.042,PorchY+.581,.065),crown2=at(porchU+.030,PorchY+.565,.621);
 panel('Holzvordach · dunkle Ziegel links',[A,D,crown2,crown1],slate).castShadow=true;
 panel('Holzvordach · dunkle Ziegel vorne',[D,C,crown2],slate).castShadow=true;
 panel('Holzvordach · dunkle Ziegel rechts',[C,B,crown1,crown2],slate).castShadow=true;
 for(const [P,Q] of [[A,D],[D,C],[C,B],[D,crown2],[C,crown2],[crown2,crown1]])beam('Holzvordach · Traufbrett und First',P,Q,.102,.136,oak);
 const cols=[porchU-.790,porchU+.792],rise=1.085;
 for(const q of cols){
  const P=at(q,0,rise),bottom=h(P.x,P.z)+lift(P.x)+.030,H=PorchY-.158-bottom;
  const stem=[];
  for(let i=0;i<=31;i++){
   const t=i/31;
   stem.push(new T.Vector2(.055+.011*Math.sin(t*35),H*t));
  }
  const geo=new T.LatheGeometry(stem,10),o=new T.Mesh(geo,oak);
  o.name='Holzvordach · gedrechselter Pfosten';o.position.copy(at(q,bottom,rise));o.castShadow=true;root.add(o);
  for(let i=0;i<25;i++){
   const t=i/25,phase=2.8*i,v=phase+2.8;
   rod('Holzvordach · eingedrehter Steg',at(q+.059*Math.cos(phase),bottom+H*t,rise+.059*Math.sin(phase)),
       at(q+.059*Math.cos(v),bottom+H*(i+1)/25,rise+.059*Math.sin(v)),.0078,darkWood);
  }
  beam('Holzvordach · geschwungener Kopfverbinder',at(q,PorchY-.678,rise),at(q+(q<porchU?.43:-.43),PorchY-.17,rise),.096,.113,oak);
  beam('Holzvordach · seitlicher Wandanschluss',at(q,PorchY-.595,rise),at(q,PorchY-.145,.29),.088,.102,oak);
 }
 for(let i=0;i<2;i++){
  const d=.24+i*.30;
  box(white,'Zugang unter Vordach · Betonstufe',u,Y-.088-i*.151,d,1.61-i*.07,.173,.416,edgeStone);
 }
 for(const s of [-1,1]){
  rod('Eingang · Wandhandlauf',at(u+s*.67,Y+.91,.041),at(u+s*.84,Y+.65,.63),.021,iron);
  rod('Eingang · Handlaufwandriemen',at(u+s*.73,Y+.80,.039),at(u+s*.76,Y+.79,.365),.018,iron);
 }
 for(const F of [white,blue]){
  rod('Häuserzeile · Zinkrinne',F.at(-.10,20.411,.228),F.at(F.L+.10,20.407,.228),.072,zinc);
  const n=Math.floor(F.L/.58);
  for(let i=0;i<n;i++)box(F,'Häuserzeile · sichtbarer Sparrenkopf',(i+.43)*F.L/n,20.329,.158,.092,.116,.338,oak);
 }
 rod('Häuserzeile · Fallrohr am Farbwechsel',blue.at(.07,20.38,.112),blue.at(.07,base(blue,.07)+.066,.112),.047,zinc);
 box(blue,'Flacher Wetterschutz vor dem dunklen Tor',7.05,base(blue,7.03)+2.25,.126,2.35,.098,.255,darkBlue);
 // Interlocking paving and two distinct stair systems. Share the actual
 // road edge and cut a small notch for the two curb steps.
 const rm=streetMaterial('setts_61',1.17,.54,0x938e83);
 const L0=30.32,L1=46.55;
 const q0=nearDoor.x-.64,q1=nearDoor.x+.64;
 const borderLine=[L0,32.8,36.4,39.8,42.5,q0,q1,L1].sort((a,b)=>a-b);
 const ob=(x)=>[x,rim(x)+.23];
 const rimPts=borderLine.map(x=>ob(x));
 function grade(x,z){return lift(x);}
 function ground(name,poly,mat,liftAt){
  const g=terrainCover(poly,.032,(x,z)=>[x/1.17,-z/1.17]),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i);p.setY(i,h(x,z)+liftAt(x,z));
  }
  g.computeVertexNormals();g.computeBoundingSphere();
  const o=new T.Mesh(g,mat);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 const inner=[
  [46.55,-184.04],[42.85,-183.66],[38.58,-183.065],[38.55,-183.105],[34.0,-182.64],[30.32,-182.22]
 ];
 const polygon=[];
 for(const a of rimPts){
  if(Math.abs(a[0]-q0)<.00001)polygon.push(a,[q0,rim(q0)+.76]);
  else if(Math.abs(a[0]-q1)<.00001)polygon.push([q1,rim(q1)+.76],a);
  else polygon.push(a);
 }
 const pathpoly=polygon.concat(inner);
 ground('Häuserzeile · durchgehender Pflasterstreifen',pathpoly,rm,grade);
 function inside73(x,z){
  let odd=false;
  for(let i=0,j=pathpoly.length-1;i<pathpoly.length;j=i++){
   const a=pathpoly[i],b=pathpoly[j];
   if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])odd=!odd;
  }
  return odd;
 }
 const drainP=white.at(u+1.12,0,.49),lidP=blue.at(1.38,0,.71);
 const R=.092,a=R*1.5,b=R*Math.sqrt(3),ts=[];
 for(const [left,right] of [[35.15,38.52],[42.30,46.47]]){
  for(let i=0;i<Math.floor((right-left)/a);i++){
   const x=left+i*a;
   for(let j=0;j<36;j++){
    const z=rim(x)+.29+j*b+(i%2)*b*.5;
    if(Math.hypot(x-lidP.x,z-lidP.z)<.34||Math.abs(x-drainP.x)<.17&&Math.abs(z-drainP.z)<.16)continue;
    if(Array.from({length:6},(_,k)=>k*Math.PI/3).every(t=>inside73(x+(R+.009)*Math.cos(t),z+(R+.009)*Math.sin(t))))ts.push([x,z,i,j]);
   }
  }
 }
 const setts=new T.InstancedMesh(new T.CylinderGeometry(R*.94,R*.99,.041,6),M(0xffffff,.91),ts.length),chip=new T.Object3D();
 for(const [i,[x,z,j,k]] of ts.entries()){
  chip.position.set(x,h(x,z)+lift(x)-.006,z);chip.rotation.y=Math.PI/6;chip.updateMatrix();setts.setMatrixAt(i,chip.matrix);
  setts.setColorAt(i,new T.Color([0x8e8477,0x928779,0x9b9080,0x847b71,0x8b8178][(j*13+k*7)%5]));
 }
 setts.name='Vordach und Eingang · hexagonale Einzelpflastersteine';setts.computeBoundingSphere();setts.receiveShadow=true;root.add(setts);
 const lid=new T.Mesh(new T.CylinderGeometry(.276,.290,.031,24),iron);
 lid.name='Blaues Haus · runder bündiger Gussdeckel';lid.position.set(lidP.x,h(lidP.x,lidP.z)+lift(lidP.x)+.011,lidP.z);root.add(lid);
 const rimLid=new T.Mesh(new T.RingGeometry(.265,.302,24),zinc);
 rimLid.name='Blaues Haus · Randring des Gussdeckels';rimLid.rotation.x=-Math.PI*.5;rimLid.position.copy(lid.position).add(V(0,.019,0));root.add(rimLid);
 const Gr=h(drainP.x,drainP.z)+lift(drainP.x)+.013;
 box(white,'Holzvordach · eckiger Einlaufrahmen',u+1.12,Gr,.49,.30,.027,.29,iron);
 for(let i=0;i<7;i++)box(white,'Holzvordach · einzelne Einlaufstrebe',u+1.12+(i-3)*.035,Gr+.016,.49,.010,.013,.252,zinc);
 const streetSide=(x)=>rim(x)+.006;
 ground('Häuserzeile · schmaler Ablauf am Asphalt',[...borderLine.map(x=>[x,streetSide(x)]),...rimPts.slice().reverse()],edgeStone,(x,z)=>.035+.007*step(z-rim(x),0,.23));
 const stairPolys=[
  [q0,q1,.24,.50,.112,'Straßenaufgang · erste niedrige Stufe'],
  [q0,q1,.50,.77,.226,'Straßenaufgang · zweite niedrige Stufe']
 ];
 for(const [a,b,d,e,H,name] of stairPolys){
  ground(name,[[a,rim(a)+d],[b,rim(b)+d],[b,rim(b)+e],[a,rim(a)+e]],rm,()=>H);
  const A=V(a,h(a,rim(a)+d)+H*.57,rim(a)+d),B=V(b,h(b,rim(b)+d)+H*.57,rim(b)+d);
  beam(name+' · geschlossener Setzstein',A,B,.072,H*.90,edgeStone);
 }
 for(let i=1;i<borderLine.length;i++){
  const a=borderLine[i-1],b=borderLine[i];if(a>=q0-.0001&&b<=q1+.0001)continue;
  const N=Math.ceil((b-a)/.35);
  for(let j=0;j<N;j++){
   const x=lerp(a,b,j/N),X=lerp(a,b,(j+1)/N),z=rim(x)+.209,Z=rim(X)+.209;
   const o=new T.Mesh(new T.BoxGeometry(Math.hypot(X-x,Z-z)-.003,Math.max(.058,lift((x+X)*.5)-.032),.081),edgeStone);
   o.name='Häuserzeile · einzelne Bordsteine';o.position.set((x+X)*.5,(h(x,z)+h(X,Z))*.5+(lift((x+X)*.5)+.028)*.5,(z+Z)*.5);
   o.rotation.y=-Math.atan2(Z-z,X-x);root.add(o);
  }
 }
 root.userData.openings73=refs;root.userData.stairs73=stairPolys;
}

function breiteMouth64({T,scene,h,terrainCover,streetMaterial}){
 const G=new T.Group();G.name='Breite Straße · Einmündung und Gartenmauer';scene.add(G);
 const stone=streetMaterial('rock_wall_02',1.45,.64,0xa69b85),cap=streetMaterial('plastered_wall',1.33,.45,0xa49d90);
 const cobble=streetMaterial('setts_61',1.13,.53,0xd4cbb9),walk=streetMaterial('asphalt_04',2.45,.47,0xa9a397);
 const grass=streetMaterial('grass_path_2',2.03,.47,0x829859);
 const metal=new T.MeshStandardMaterial({color:0xc2c4bd,roughness:.59,metalness:.27,side:T.DoubleSide});
 const iron=new T.MeshStandardMaterial({color:0x5e544c,roughness:.68,metalness:.26,side:T.DoubleSide});
 const grey=new T.MeshStandardMaterial({color:0x77756c,roughness:.68,metalness:.26,side:T.DoubleSide});
 const V=(x,y,z)=>new T.Vector3(x,y,z),lerp=T.MathUtils.lerp;
 const verge=[[115.70,-213.86],[119.0,-213.45],[122.3,-213.50],[125.07,-213.75],[126.04,-214.30],
  [126.64,-215.36],[126.77,-216.88],[126.52,-219.28],[125.85,-224.62],[124.84,-229.10]];
 const sideY=(x,z)=>h(x,z)+.107;
 function surface(name,poly,mat,lift,convert=null){
  const u=mat.userData.meters??1,geo=terrainCover(poly,lift,(x,z)=>[x/u,-z/u]),p=geo.attributes.position;
  if(convert)for(let i=0;i<p.count;i++)p.setY(i,convert(p.getX(i),p.getZ(i)));
  geo.computeVertexNormals();geo.computeBoundingSphere();
  const o=new T.Mesh(geo,mat);o.name=name;o.receiveShadow=true;G.add(o);return o;
 }
 const footRoad=[[115.70,-211.13],[119.95,-211.15],[123.70,-211.14],[127.73979696,-211.03398383],[128.38,-211.27],[128.77,-211.57],[128.95363008,-211.75],[128.78,-213.80],[128.50,-217.11],[128.35625376,-218.81000947],[128.01,-221.43],[127.65,-224.48],[127.10,-229.02]];
 const paveEdge=[[115.7,-211.68],[119.95,-211.70],[123.70,-211.69],[127.58,-211.56],[127.95,-211.87],[128.15,-212.29],[128.16,-213.90],[127.90,-217.16],[127.78,-218.87],[127.43,-221.49],[127.05,-224.55],[126.55,-229.03]];
 function distance(x,z,points){
  let ans=Infinity;
  for(let i=1;i<points.length;i++){
   const [a,b]=points[i-1],[c,d]=points[i],dx=c-a,dz=d-b,t=T.MathUtils.clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);
   ans=Math.min(ans,Math.hypot(x-a-dx*t,z-b-dz*t));
  }
  return ans;
 }
 const rill=(x,z)=>h(x,z)+lerp(.035,.107,T.MathUtils.smoothstep(distance(x,z,footRoad),0,.68));
 surface('Breite Straße · durchgehende Pflasterrinne',[...footRoad,...paveEdge.slice().reverse()],cobble,.038,rill);
 surface('Breite Straße · Gehweg an der gerundeten Ecke',[...paveEdge,...verge.slice().reverse()],walk,.107,(x,z)=>h(x,z)+lerp(.087,.107,T.MathUtils.smoothstep(distance(x,z,paveEdge),0,.27)));
 const bed=[[115.70,-213.86],[119.0,-213.45],[122.3,-213.50],[125.07,-213.75],[126.04,-214.30],
  [126.64,-215.36],[126.77,-216.88],[126.52,-219.28],[125.85,-224.62],[124.84,-229.10],[120.7,-229.15],[117.35,-227.60],[116.4,-223.78],[115.7,-219.45]];
 const garden=surface('Breite Straße · Grünfläche hinter der Gartenmauer',bed,grass,.063);
 garden.material.vertexColors=true;
 const pGrass=garden.geometry.attributes.position,arr=[];
 for(let i=0;i<pGrass.count;i++){const x=pGrass.getX(i),z=pGrass.getZ(i),f=.88+.12*Math.sin(x*1.13+z*.87)**2;arr.push(f,f,f*.94);}
 garden.geometry.setAttribute('color',new T.Float32BufferAttribute(arr,3));
 const mids=verge.map(([x,z],i)=>{
  const [a,b]=verge[Math.max(0,i-1)],[c,d]=verge[Math.min(verge.length-1,i+1)],len=Math.hypot(c-a,d-b);
  return [x,z,-(d-b)/len,(c-a)/len];
 });
 const sections=[];
 for(let i=1;i<mids.length;i++){
  const A=mids[i-1],B=mids[i],L=Math.hypot(B[0]-A[0],B[1]-A[1]),s=Math.ceil(L/.24);
  for(let j=i===1?0:1;j<=s;j++){
   const t=j/s,x=lerp(A[0],B[0],t),z=lerp(A[1],B[1],t),nx=lerp(A[2],B[2],t),nz=lerp(A[3],B[3],t);
   const Y=sideY(x,z)+.42+.064*Math.sin(z*.63+x*.63);
   sections.push({x,z,nx,nz,Y,f:Math.min(h(x,z),h(x+nx*.27,z+nz*.27))-.11});
  }
 }
 const bpos=[],cpos=[],buv=[],cuv=[];
 function quad(pos,uv,a,b,c,d,base,len){
  const values=[a,b,c,a,c,d];for(let i=0;i<values.length;i++){
   const p=values[i];pos.push(...p.toArray());uv.push((base+([1,2,4].includes(i)?len:0))/1.45,p.y/1.35);
  }
 }
 const at=(s,v,y)=>V(s.x+s.nx*v,y,s.z+s.nz*v);
 let dist=0;
 for(let i=1;i<sections.length;i++){
  const a=sections[i-1],b=sections[i],L=Math.hypot(b.x-a.x,b.z-a.z);
  quad(bpos,buv,at(a,0,a.f),at(b,0,b.f),at(b,0,b.Y-.07),at(a,0,a.Y-.07),dist,L);
  quad(bpos,buv,at(b,.26,b.f),at(a,.26,a.f),at(a,.26,a.Y-.07),at(b,.26,b.Y-.07),dist,L);
  quad(cpos,cuv,at(a,-.008,a.Y-.07),at(b,-.008,b.Y-.07),at(b,.031,b.Y),at(a,.031,a.Y),dist,L);
  quad(cpos,cuv,at(a,.031,a.Y),at(b,.031,b.Y),at(b,.261,b.Y),at(a,.261,a.Y),dist,L);
  dist+=L;
 }
 function body(name,verts,uv,mat){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,mat);o.name=name;o.receiveShadow=true;G.add(o);
 }
 body('Gerundete Gartenmauer · Steinbau',bpos,buv,stone);
 body('Gerundete Gartenmauer · Deckschicht',cpos,cuv,cap);
 const railing=[];
 for(let i=1;i<sections.length;i++){
  const a=sections[i-1],b=sections[i];
  for(const ht of [.20,.45])railing.push([at(a,.084,a.Y+ht),at(b,.084,b.Y+ht),.028]);
  if(i%6===1||i===sections.length-1)railing.push([at(b,.084,b.Y-.041),at(b,.084,b.Y+.482),.037]);
 }
 const railMesh=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,8),metal,railing.length),tmp=new T.Object3D();
 for(const [i,[a,b,r]] of railing.entries()){
  const d=b.clone().sub(a);tmp.position.copy(a).lerp(b,.5);tmp.quaternion.setFromUnitVectors(V(0,1,0),d.clone().normalize());tmp.scale.set(r,d.length()+.017,r);tmp.updateMatrix();railMesh.setMatrixAt(i,tmp.matrix);
 }
 railMesh.name='Weißes Rohrgeländer mit zwei Holmen';railMesh.computeBoundingSphere();railMesh.receiveShadow=true;G.add(railMesh);
 function furniture(name,geo,mat,x,y,z,parent=G){
  const m=new T.Mesh(geo,mat);m.name=name;m.position.set(x,y,z);m.receiveShadow=true;parent.add(m);return m;
 }
 const drain=new T.Group();drain.name='Gusseiserner Einlauf in der Eckrinne';G.add(drain);
 const ex=124.45,ez=-211.63,ey=rill(ex,ez);
 drain.position.set(ex,ey+.016,ez);drain.rotation.y=-.12;
 furniture('Einlaufkasten',new T.BoxGeometry(.52,.026,.354),iron,0,0,0,drain);
 for(let i=-5;i<=5;i++)furniture('Einlaufsteg',new T.BoxGeometry(.019,.017,.302),grey,i*.038,.017,0,drain);
 const lidX=132.05,lidZ=-209.28,L=h(lidX,lidZ)+.049;
 furniture('Runder Straßenablauf',new T.CylinderGeometry(.343,.343,.023,38),iron,lidX,L,lidZ);
 for(let j=-5;j<=5;j++){
  const a=j*.050,w=Math.sqrt(.30**2-a*a)*2;
  furniture('Straßenablauf · Querstab',new T.BoxGeometry(w,.009,.016),grey,lidX,L+.015,lidZ+a);
 }
 // Three short guide markings visible on the main carriageway in the panorama.
 const paint=new T.MeshStandardMaterial({color:0xe9e5d7,roughness:.88,side:T.DoubleSide});
 for(const [x,z,dx,dz] of [[131.38,-205.32,.081,-1],[131.64,-208.13,.098,-1],[131.52,-211.13,-.086,-1]]){
  const u=Math.hypot(dx,dz),ax=dx/u,az=dz/u;
  const outline=[[-.62,-.092],[.62,-.092],[.62,.092],[-.62,.092]].map(([t,n])=>[x+t*ax-n*az,z+t*az+n*ax]);
  surface('Kurzer Leitstrich auf der Hauptstraße',outline,paint,.043);
 }
 // Short pale cobbled walk on the opposite side, ending at the paved mouth.
 const southRim=[[108.7,-204.283],[120.75995732,-206.24034486],[127.59020244,-206.03622217],
  [128.24,-205.78],[128.63,-205.42],[128.84658878,-205.15]];
 const south=[...southRim,[128.32,-203.70],[126.55,-202.62],[124.62,-202.08],
  [121.86,-201.48],[118.35,-201.72],[113.86,-201.90],[108.70,-202.64]];
 surface('Breite Straße · heller Gehweg an der Südseite',south,cobble,.067,
  (x,z)=>h(x,z)+lerp(.035,.078,T.MathUtils.smoothstep(distance(x,z,southRim),0,.65)));
 return G;
}

function apronLane63({T,scene,h,terrainCover,streetMaterial}){
 const root=new T.Group();root.name='Hofweg westlich des Gaubenhauses';scene.add(root);
 const grass=streetMaterial('grass_path_2',2.08,.41,0x829169),asphalt=streetMaterial('asphalt_04',2.87,.52,0xa9a7a0),
  timber=streetMaterial('wood_58',1.22,.31,0x7d6953),concrete=streetMaterial('plastered_wall',1.54,.38,0xc0baac),paving=streetMaterial('setts_61',1.13,.53,0xd0cec5);
 const join=[[69.6,-117.8],[72.7,-113.9],[73.0,-106.5]];
 const lane=[[73.0,-106.5],[74.12,-109.6],[74.12,-113.0],[74.0,-115.3],[73.52,-116.6],[72.10,-118.4],[70.83,-119.27],
  [70.57,-120.03],[69.10,-122.35],[66.15,-123.55],[65.05,-122.25],[67.42,-120.65],...join];
 const D=(x,z,path)=>{
  let d=Infinity;
  for(let i=1;i<path.length;i++){
   const [a,b]=path[i-1],[c,e]=path[i],dx=c-a,dz=e-b,t=T.MathUtils.clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);
   d=Math.min(d,Math.hypot(x-a-dx*t,z-b-dz*t));
  }
  return d;
 };
 const grade=(x,z)=>h(x,z)+T.MathUtils.lerp(.036,.073,T.MathUtils.smoothstep(D(x,z,join),0,.68));
 function surface(name,poly,mat,lift,adjust=null){
  const u=mat.userData.meters||1,g=terrainCover(poly,lift,(x,z)=>[x/u,-z/u]),p=g.attributes.position;
  if(adjust)for(let i=0;i<p.count;i++)p.setY(i,adjust(p.getX(i),p.getZ(i)));
  g.computeVertexNormals();g.computeBoundingSphere();
  const o=new T.Mesh(g,mat);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 const way=surface('Hofweg · an das Gelände angepasste Fahrfläche',lane,asphalt,.073,grade);
 way.userData.gravelSeam63=join;
 // The crop shows a separate light strip in front of the smaller house wing.
 // Shape joins the darker yard route and existing forecourt without a raised plate.
 const towardWing=[[74.12,-111.12],[74.12,-113.0],[74.0,-115.3],[73.52,-116.6],[74.32,-116.11],
   [82.69,-114.8],[84.25,-114.55],[86.0,-111.1],[84.04,-109.92],[80.78,-109.63],[77.84,-109.54],[74.12,-109.6]];
 const wingEdge=[[74.12,-109.6],[74.12,-113.0],[74.0,-115.3],[73.52,-116.6]];
 surface('Hofweg · Pflasterband zum verglasten Flügel',towardWing,paving,.064,(x,z)=>
  T.MathUtils.lerp(grade(x,z),h(x,z)+.067,T.MathUtils.smoothstep(D(x,z,wingEdge),0,.75)));
 const grassySides=[
  [[61.52,-116.20],[69.6,-117.8],[67.42,-120.65],[65.05,-122.25],[66.15,-123.55],[64.2,-124.19],[62.7,-124.13],[58.95,-121.35],[59.04,-119.41]],
  [[74.13,-109.58],[77.84,-109.54],[80.78,-109.63],[83.42,-109.84],[84.54,-109.18],[83.49,-107.67],[78.53,-107.31],[75.53,-107.74],[74.0,-108.92]],
 ];
 for(const [i,p] of grassySides.entries()){
  const m=grass.clone();m.vertexColors=true;
  const o=surface('Hofweg · begrünte Wegflanke '+(i+1),p,m,.026),q=o.geometry.attributes.position,arr=[];
  for(let j=0;j<q.count;j++){
   const s=.80+.11*Math.sin(q.getX(j)*1.3+q.getZ(j)*.41)+.073*Math.cos(q.getZ(j)*1.9);
   arr.push(s*1.04,s,s*.94);
  }
  o.geometry.setAttribute('color',new T.Float32BufferAttribute(arr,3));
 }
 const vp=new T.Object3D(),stoneEdges=[],leaf=[],bark=[];
 // DOP and the street-level photograph show a narrow edge at the meeting of
 // the planted side and the lane. Model individual blocks that follow terrain.
 const ver=[[70.58,-120.04],[69.12,-122.37],[66.16,-123.57]];
 for(let i=1;i<ver.length;i++){
  const [a,b]=ver[i-1],[c,d]=ver[i],L=Math.hypot(c-a,d-b),n=Math.ceil(L/.33),angle=-Math.atan2(d-b,c-a);
  for(let j=0;j<n;j++){
   const t=(j+.5)/n,x=a+(c-a)*t,z=b+(d-b)*t;
   stoneEdges.push([x,grade(x,z)+.014,z,L/n-.013,.082,.107,angle,new T.Color(0xa6a198).multiplyScalar(.82+.21*Math.sin((j+2)*2.1)**2)]);
  }
 }
 const clipStrip=[[62.95,-119.75],[64.66,-120.11],[66.25,-120.91]];
 for(let s=1;s<clipStrip.length;s++){
  const [a,b]=clipStrip[s-1],[c,d]=clipStrip[s],dx=c-a,dz=d-b,L=Math.hypot(dx,dz),n=Math.ceil(L/.16);
  for(let j=0;j<n;j++)for(let k=0;k<8;k++){
   const u=(j+.5)/n,A=a+dx*u,B=b+dz*u,v=(k%3-1)*.178,w=k*.33,level=.72+(s-1)*.11+.065*u;
   const x=A-dz/L*v,z=B+dx/L*v,Y=h(x,z)+.15+level*(.37+(k%4)*.154)+.027*Math.sin(j*4.4+k);
   leaf.push([x,Y,z,.18+.037*Math.sin(k+w)**2,.16+.05*(k%2),.16+.037*Math.cos(j+k),w,new T.Color(0x567743).multiplyScalar(.67+.34*Math.sin(j*11+k)**2)]);
  }
 }
 const treeX=64.98,treeZ=-122.42,ground=h(treeX,treeZ)+.025;
 bark.push([treeX,ground+.60,treeZ,.117,1.30,.111,.16,new T.Color(0x887459)]);
 for(let i=0;i<164;i++){
  const t=(i+.5)/164,phi=Math.acos(1-2*t),theta=i*2.399963,dr=.69+.20*Math.sin(i*97.6)**2;
  const x=treeX+.98*dr*Math.sin(phi)*Math.cos(theta),z=treeZ+.87*dr*Math.sin(phi)*Math.sin(theta),Y=ground+1.51+dr*.79*Math.cos(phi);
  leaf.push([x,Y,z,.14+.086*Math.sin(i)**2,.13+.075*Math.cos(theta)**2,.15+.090*Math.sin(i*5)**2,theta,new T.Color(0x5d8042).multiplyScalar(.71+.30*Math.sin(theta*9.5)**2)]);
 }
 function instances(name,list,geo,mat){
  const m=new T.InstancedMesh(geo,mat,list.length);
  for(const [i,[x,y,z,dx,dy,dz,r,c]] of list.entries()){
   vp.position.set(x,y,z);vp.rotation.set(0,r,0);vp.scale.set(dx,dy,dz);vp.updateMatrix();m.setMatrixAt(i,vp.matrix);m.setColorAt(i,c);
  }
  m.name=name;m.computeBoundingSphere();m.receiveShadow=true;root.add(m);return m;
 }
 instances('Hofweg · niedrige Bordsteine',stoneEdges,new T.BoxGeometry(1,1,1),concrete);
 instances('Hofweg · Stamm des rund geschnittenen Gehölzes',bark,new T.CylinderGeometry(.38,.57,1,9),timber);
 instances('Hofweg · Formschnitt und Hecke',leaf,new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:.94}));
 return root;
}

function apronHouse62({T,scene,city,h,terrainCover,streetMaterial}){
 const row=city.find(b=>b[0]==='DEBW_001000c21ql');if(!row)return;
 const root=new T.Group();root.name='Hauptstraße · Gaubenhaus und Terrasse am Vorplatz';scene.add(root);
 const V=(x,y,z)=>new T.Vector3(x,y,z),steel=new T.MeshStandardMaterial({color:0x454947,roughness:.72,metalness:.40,side:T.DoubleSide});
 const paleSteel=new T.MeshStandardMaterial({color:0x9c9b8f,roughness:.74,metalness:.29,side:T.DoubleSide});
 const shade=streetMaterial('wood_58',1.2,.40,0x80695a);
 const edge=streetMaterial('wood_58',1.3,.28,0x63554a);
 const tile=streetMaterial('roof_tiles_14',1.7,.58,0x775950);
 const white=streetMaterial('plastered_wall',1.31,.25,0xece9df);
 const stone=streetMaterial('rock_wall_02',1.44,.59,0x7d7e76);
 const cement=streetMaterial('plastered_wall',1.9,.45,0xa9a393);
 const glaze=new T.MeshStandardMaterial({color:0x5e7180,roughness:.31,metalness:.19,side:T.DoubleSide});
 const roof=row[3][6][1][0],v=Array.from({length:roof.length/3},(_,i)=>V(...roof.slice(i*3,i*3+3)));
 const A=v[1],B=v[0],rimA=v[2],rimB=v[3];
 const L=Math.hypot(B.x-A.x,B.z-A.z),u=V((B.x-A.x)/L,0,(B.z-A.z)/L),n=V(u.z,0,-u.x);
 const point=(x,Y,s)=>A.clone().addScaledVector(u,x).addScaledVector(n,s).setY(Y);
 const slope=(x,t)=>A.clone().lerp(B,x/L).lerp(rimA.clone().lerp(rimB,x/L),t);
 function mesh(parent,name,geom,mat,center=null){
  const o=new T.Mesh(geom,mat);o.name=name;if(center)o.position.copy(center);o.receiveShadow=true;parent.add(o);return o;
 }
 function quad(parent,name,a,b,c,d,mat,meters=1.6){
  const g=new T.BufferGeometry(),verts=[a,b,c,a,c,d],uv=[];
  for(const p of verts)uv.push((p.x*u.x+p.z*u.z)/meters,(p.y+(p.x*n.x+p.z*n.z)*.51)/meters);
  g.setAttribute('position',new T.Float32BufferAttribute(verts.flatMap(p=>p.toArray()),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  return mesh(parent,name,g,mat);
 }
 function bar(parent,name,a,b,w,d,mat){
  const delta=b.clone().sub(a);if(delta.lengthSq()<1e-8)return;
  const o=mesh(parent,name,new T.BoxGeometry(w,delta.length(),d),mat,a.clone().addScaledVector(delta,.5));
  o.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());return o;
 }
 for(const [x,t,w,H] of [[2.28,.19,1.52,1.40],[5.60,.19,1.42,1.32],[8.95,.19,1.36,1.27],[12.12,.19,1.26,1.18],[15.11,.19,1.19,1.13],
                       [2.28,.53,1.42,1.26],[5.62,.53,1.31,1.19],[8.95,.53,1.18,1.13]]){
  const D=new T.Group();D.name='Schleppgaube · Holz und versetztes Glas';root.add(D);
  const a=slope(x-w/2,t),b=slope(x+w/2,t),y=(a.y+b.y)*.5;
  const depth=H/6.92+.037,c=slope(x-w/2,t+depth),d=slope(x+w/2,t+depth);
  const top=(p,Y)=>p.clone().setY(Y),T0=y+H,T1=T0+.37;
  const P=(q,Y)=>a.clone().addScaledVector(b.clone().sub(a),q).setY(Y);
  const bottom=y+.26,upper=y+H*.79;
  quad(D,'Gaubenfront · unter der Öffnung',a,b,P(1,bottom),P(0,bottom),shade);
  quad(D,'Gaubenfront · über der Öffnung',P(0,upper),P(1,upper),P(1,T0),P(0,T0),shade);
  quad(D,'Gaubenfront · linke Wange',P(0,bottom),P(.19,bottom),P(.19,upper),P(0,upper),shade);
  quad(D,'Gaubenfront · rechte Wange',P(.81,bottom),P(1,bottom),P(1,upper),P(.81,upper),shade);
  quad(D,'Gaube · holzverkleidete Wange',a,c,top(c,T1),top(a,T0),shade);
  quad(D,'Gaube · holzverkleidete Wange',b,top(b,T0),top(d,T1),d,shade);
  const pane=(q,Y)=>P(q,Y).addScaledVector(n,-.118);
  quad(D,'Gaube · zurückgesetzte Verglasung',pane(.19,bottom),pane(.81,bottom),pane(.81,upper),pane(.19,upper),glaze);
  for(const q of [.20,.80])bar(D,'Gaube · Fensterrahmen',P(q,bottom),P(q,upper),.048,.060,white);
  for(const Y of [bottom,upper])bar(D,'Gaube · Fensterrahmen',P(.19,Y),P(.81,Y),.050,.064,white);
  bar(D,'Gaube · Fensterteilung',pane(.50,bottom),pane(.50,upper),.031,.034,white);
  const AA=top(a,T0+.07).addScaledVector(n,.13).addScaledVector(u,-.08),BB=top(b,T0+.07).addScaledVector(n,.13).addScaledVector(u,.08);
  const CC=top(c,T1+.065).addScaledVector(u,-.08),DD=top(d,T1+.065).addScaledVector(u,.08);
  quad(D,'Schleppgaube · Dachhaut',AA,BB,DD,CC,tile);
  quad(D,'Schleppgaube · Stirnbrett',AA,BB,BB.clone().add(V(0,-.116,0)),AA.clone().add(V(0,-.116,0)),edge);
 }
 const court=[ [86,-111.1],[87,-110.70],[91,-110.90],[94.8,-108.7],[96.3,-107.03],[96.43,-105.56],[96.72,-106.98],[97.65,-108.70],[98.85,-110.78],[99.80,-112.11],[91.3,-113.43],[84.25,-114.55] ];
 const geo=terrainCover(court,.070,(x,z)=>[(x*.91-z*.415)/1.13,(-z*.91-x*.415)/1.13]);
 mesh(root,'Pflaster bis an den Haussockel',geo,streetMaterial('setts_61',1.13,.53,0xdedbd4));
 // A freestanding awning is clearly visible above the terrace. Keep it
 // open below the fascia, not a second storey or opaque wall.
 const roofCanopy=new T.Group();roofCanopy.name='Terrasse · Glasvordach auf Metallstützen';root.add(roofCanopy);
 const canopyA=2.15,canopyB=11.70,Hcan=14.66;
 const glass=new T.MeshPhysicalMaterial({color:0x89969a,transparent:true,opacity:.44,roughness:.27,metalness:.13,side:T.DoubleSide,depthWrite:false});
 for(let i=0;i<6;i++){
  const a=canopyA+(canopyB-canopyA)*i/6,b=canopyA+(canopyB-canopyA)*(i+1)/6;
  quad(roofCanopy,'Vordach · einzelne Glasfelder',point(a,Hcan+.28,.068),point(b,Hcan+.28,.068),point(b,Hcan,1.97),point(a,Hcan,1.97),glass);
  bar(roofCanopy,'Vordach · Glasprofil',point(a,Hcan+.29,.04),point(a,Hcan-.009,2.01),.050,.058,steel);
 }
 bar(roofCanopy,'Vordach · vorderer Querträger',point(canopyA,Hcan-.10,2.01),point(canopyB,Hcan-.10,2.01),.135,.145,steel);
 for(const x of [canopyA+.24,5.12,8.34,canopyB-.21]){
  const p=point(x,0,1.92),bottom=h(p.x,p.z)+.058;
  bar(roofCanopy,'Terrasse · schlanke Vordachstütze',point(x,bottom,1.92),point(x,Hcan-.118,1.92),.093,.096,steel);
 }
 const gab=new T.Group();gab.name='Terrasse · Gabionen mit hellen Zwischenpfeilern';root.add(gab);
 const beg=.96,end=9.76,reach=2.92,sections=4,trough=[];
 for(let j=0;j<=sections;j++){
  const x=beg+(end-beg)*j/sections,P=point(x,0,reach),y=h(P.x,P.z);
  trough.push({x,y});
  for(const [a,b,w,mat] of [[y-.07,y+1.12,.25,cement],[y+1.12,y+1.19,.28,cement]]){
   const o=mesh(gab,'Heller Pfeiler und Kappe',new T.BoxGeometry(w,b-a,.40),mat,point(x,(a+b)*.5,reach));o.rotation.y=-Math.atan2(u.z,u.x);
  }
 }
 const simpleWire=new T.InstancedMesh(new T.BoxGeometry(1,1,1),steel,1000),temp=new T.Object3D();let num=0;
 function wire(x,Y,s,dx,dy,dz){
  temp.position.copy(point(x,Y,s));temp.rotation.set(0,-Math.atan2(u.z,u.x),0);temp.scale.set(dx,dy,dz);temp.updateMatrix();simpleWire.setMatrixAt(num++,temp.matrix);
 }
 for(let i=1;i<trough.length;i++){
  const [a,b]=trough.slice(i-1,i+1),U=a.x+.133,W=b.x-.133,l=W-U;
  for(const s of [reach-.171,reach+.171]){
   quad(gab,'Gabione · dunkle Steinfüllung',point(U,a.y-.06,s),point(W,b.y-.06,s),point(W,b.y+1.028,s),point(U,a.y+1.028,s),stone,1.37);
   const vCount=Math.ceil(l/.089);
   for(let j=0;j<=vCount;j++){
    const t=j/vCount,x=U+t*l,Y=T.MathUtils.lerp(a.y,b.y,t);
    wire(x,Y+.51,s+(s>reach?.006:-.006),.013,1.048,.013);
   }
   for(let j=0;j<=11;j++){
    const Y=(a.y+b.y)*.5+j*.092;
    wire((U+W)/2,Y,s+(s>reach?.009:-.009),l,.012,.014);
   }
  }
  quad(gab,'Gabione · sichtbare Steinoberseite',point(U,a.y+1.018,reach-.171),point(W,b.y+1.018,reach-.171),point(W,b.y+1.018,reach+.171),point(U,a.y+1.018,reach+.171),stone);
 }
 simpleWire.count=num;simpleWire.name='Drahtgitter vor der Steinfüllung';simpleWire.computeBoundingSphere();gab.add(simpleWire);
 const soilAt=(x,s)=>{const a=point(x,0,s);return [a.x,a.z];};
 const border=[[beg-.26,reach-.12],[end+.30,reach-.08],[end+.48,reach+.81],[end+.12,reach+1.12],[beg-.22,reach+.96],[beg-.48,reach+.60]];
 const bed=terrainCover(border.map(([x,s])=>soilAt(x,s)),.071,(x,z)=>[x*.61,z*.61]);
 mesh(gab,'Breites Pflanzbeet vor der Terrasse',bed,streetMaterial('grass_path_2',1.64,.32,0x77765d));
 for(let j=2;j<border.length;j++){
  const [x,t]=border[j-1],[X,T0]=border[j],A=point(x,0,t),B=point(X,0,T0);
  A.y=h(A.x,A.z)+.11;B.y=h(B.x,B.z)+.11;
  bar(gab,'Betoneinfassung am Pflanzbeet',A,B,.16,.22,cement);
 }
 const shrubs=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:.94}),147);
 const list=[[1.35,.93,.47],[2.35,.58,.45],[3.3,.79,.51],[4.3,.52,.45],[5.4,.62,.40],[6.58,.78,.39],[8.4,.58,.50]];
 for(const [j,[x,H,R]] of list.entries())for(let i=0;i<21;i++){
  const q=(i+.5)/21,a=i*2.399963+j,rad=Math.sqrt(q)*R*.77,p=point(x+Math.cos(a)*rad,0,reach+.56+Math.sin(a)*rad*.73);
  p.y=h(p.x,p.z)+.10+H*(.24+.54*(1-q*.62));
  temp.position.copy(p);temp.rotation.set(.16,a,.24);temp.scale.set(.12+R*.38,.10+H*.24,.12+R*.35);temp.updateMatrix();
  const k=j*21+i;shrubs.setMatrixAt(k,temp.matrix);shrubs.setColorAt(k,new T.Color(j%2?0x3e6339:0x587740).multiplyScalar(.69+.35*Math.sin(a*4.1)**2));
 }
 shrubs.name='Individuelle geschnittene Sträucher an der Terrasse';shrubs.computeBoundingSphere();gab.add(shrubs);
 return root;
}

function eastEaves58({T,scene,city,streetMaterial}){
 const row=city.find(b=>b[0]==='DEBW_001000c21so');if(!row)return;
 const root=new T.Group();root.name='c21so · tiefe Dachüberstände über dem Garten';scene.add(root);
 const make=(key,meter,normal,color)=>{const m=streetMaterial(key,meter,normal,color).clone();m.side=T.DoubleSide;return m;};
 const tile=make('roof_tiles_14',2.45,.42,0x806058),timber=make('wood_58',1.50,.24,0x5d4338),lip=make('wood_58',1.50,.22,0x846455);
 for(const [roofId,side,proj,maxReturn] of [[17,1,.43,.60],[18,-1,.46,1.30]]){
  const ring=row[3][roofId][1][0],p=[];
  for(let i=0;i<ring.length;i+=3)p.push(new T.Vector3(...ring.slice(i,i+3)));
  const len=p.length;let area=0;const planeN=new T.Vector3();
  for(let i=0;i<len;i++){const a=p[i],b=p[(i+1)%len];area+=a.x*b.z-b.x*a.z;}
  for(let i=1;i<len-1;i++)planeN.add(p[i].clone().sub(p[0]).cross(p[i+1].clone().sub(p[0])));
  const a=p[2],b=p[3],corner=side>0?b:a,adj=side>0?p[4]:p[1],width=proj;
  function normal(P,Q){const dx=Q.x-P.x,dz=Q.z-P.z,l=Math.hypot(dx,dz),sign=Math.sign(area);return new T.Vector3(sign*dz/l,0,-sign*dx/l);}
  const n=normal(a,b),nr=side>0?normal(b,adj):normal(adj,a);
  const mit=n.clone().add(nr).multiplyScalar(width/(1+n.dot(nr)));
  const rd=adj.clone().sub(corner);rd.y=0;const length=Math.min(maxReturn,rd.length()*.87);rd.normalize();
  const ret=corner.clone().addScaledVector(rd,length),retFull=corner.clone().addScaledVector(rd,length*.72).addScaledVector(nr,width);
  const ag=a.clone().addScaledVector(n,width),bg=b.clone().addScaledVector(n,width);
  const aOuter=side<0?a.clone().add(mit):ag,bOuter=side>0?b.clone().add(mit):bg;
  const innerA=a.clone().addScaledVector(n,-.027),innerB=b.clone().addScaledVector(n,-.027);
  const ys=P=>p[0].y-(planeN.x*(P.x-p[0].x)+planeN.z*(P.z-p[0].z))/planeN.y;
  const top=P=>[P.x,ys(P)+.013,P.z],back=P=>[P.x,ys(P)-.113,P.z];
  const nose=P=>[P.x,ys(P)-.172,P.z],bevel=(P,N)=>[P.x-N.x*.026,ys(P)-.209,P.z-N.z*.026];
  const buf=[[],[],[]],uv=[[],[],[]],axis=b.clone().sub(a);axis.y=0;axis.normalize();
  const V=new T.Vector3(n.x,-(planeN.x*n.x+planeN.z*n.z)/planeN.y,n.z).normalize();
  function quad(i,q,r,s,t){for(const [x,y,z] of [q,r,s,q,s,t]){buf[i].push(x,y,z);uv[i].push(((x-a.x)*axis.x+(z-a.z)*axis.z)/2.45,((x-a.x)*V.x+(y-a.y)*V.y+(z-a.z)*V.z)/2.45);}}
  function strip(i,j,k,l,N){
   quad(0,top(i),top(j),top(l),top(k));
   quad(1,back(i),bevel(k,N),bevel(l,N),back(j));
   quad(2,top(k),top(l),nose(l),nose(k));
   quad(2,nose(k),nose(l),bevel(l,N),bevel(k,N));
  }
  strip(innerA,innerB,aOuter,bOuter,n);
  const n0=side>0?n:nr,n1=side>0?nr:n;
  const ci=corner.clone().addScaledVector(nr,-.025),early=corner.clone().addScaledVector(rd,length*.72).addScaledVector(nr,-.025);
  strip(ci,early,side>0?bOuter:aOuter,retFull,nr);
  strip(early,ret.clone().addScaledVector(nr,-.027),retFull,ret,nr);
  const end=side>0?a:b,endT=side>0?aOuter:bOuter;
  quad(2,top(end),top(endT),bevel(endT,n),back(end));
  const m=side>0?bOuter:aOuter;
  quad(2,nose(m),bevel(m,n0),bevel(m,n1),back(m));
  for(const [i,name,mat] of [[0,'Ziegeloberseite',tile],[1,'Dunkle Dachuntersicht',timber],[2,'Gefaste Ortgangkante',lip]]){
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(buf[i],3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv[i],2));
   geo.computeVertexNormals();geo.computeBoundingSphere();const mesh=new T.Mesh(geo,mat);mesh.name='c21so · '+name+' LoD2 '+roofId;
   mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);
  }
  root.userData['roof'+roofId]={projection:proj,returnLength:length};
 }
 return root;
}

function eastBackdrop57({T,scene,city,streetMaterial}){
 const row=city.find(b=>b[0]==='DEBW_001000c21so');if(!row)return;
 const G=new T.Group();G.name='c21so · Giebel hinter der Gartentreppe';scene.add(G);
 const wall=streetMaterial('plastered_wall',2.2,.34,0xe9e5db).clone();wall.side=T.DoubleSide;
 const stone=streetMaterial('plastered_wall',1.45,.32,0xc0b8a9).clone();stone.side=T.DoubleSide;
 const brown=new T.MeshStandardMaterial({color:0x5c4235,roughness:.86,side:T.DoubleSide});
 const pane=new T.MeshStandardMaterial({color:0x48585c,roughness:.31,metalness:.18,side:T.DoubleSide});
 const dark=new T.MeshStandardMaterial({color:0x302a25,roughness:.91,side:T.DoubleSide});
 const fabric={10:[
  {u:1.04,y:26.65,w:.65,h:.63,n:1,m:1},{u:1.04,y:25.04,w:.85,h:.79,n:1,m:1},
  {u:3.64,y:25.63,w:1.37,h:3.39,n:3,m:5},{u:5.68,y:23.39,w:1.20,h:1.36,arch:true}
 ],11:[
  {u:4.09,y:27.13,w:1.30,h:.82,n:2,m:1},{u:3.84,y:24.48,w:1.40,h:.55,n:1,m:1}
 ]};
 const cube=new T.BoxGeometry();
 for(const k of [10,11]){
  const list=row[3][k][1][0],ps=[];
  for(let i=0;i<list.length;i+=3)ps.push(list.slice(i,i+3));
  const [A,B]=ps,D=Math.hypot(B[0]-A[0],B[2]-A[2]),ux=(B[0]-A[0])/D,uz=(B[2]-A[2])/D;
  let nx=uz,nz=-ux;if(nx*(294-A[0])+nz*(-90-A[2])>0){nx=-nx;nz=-nz;}
  const at=(u,y,v)=>[A[0]+u*ux+v*nx,y,A[2]+u*uz+v*nz];
  function poly(name,coords,holes,v,material){
   const pts=[coords,...holes].flat(),pos=[],uv=[];
   const tris=T.ShapeUtils.triangulateShape(coords.map(p=>new T.Vector2(...p)),holes.map(p=>p.map(q=>new T.Vector2(...q))));
   for(const tri of tris)for(const i of tri){const [u,y]=pts[i];pos.push(...at(u,y,v));uv.push(u/2.2,y/2.2);}
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
   const obj=new T.Mesh(geo,material);obj.name=name;obj.receiveShadow=true;G.add(obj);
  }
  function box(name,u,y,v,w,H,d,material){
   const mesh=new T.Mesh(cube,material);mesh.position.set(...at(u,y,v));mesh.rotation.y=-Math.atan2(uz,ux);
   mesh.scale.set(w,H,d);mesh.receiveShadow=true;mesh.name=name;G.add(mesh);
  }
  function link(name,a,b,v,height,depth,material){
   const v1=new T.Vector3(...at(...a,v)),v2=new T.Vector3(...at(...b,v)),delta=v2.clone().sub(v1);
   const mesh=new T.Mesh(cube,material);mesh.position.copy(v1).addScaledVector(delta,.5);
   const x=delta.clone().normalize(),z=new T.Vector3(nx,0,nz),y=z.clone().cross(x);
   mesh.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));mesh.scale.set(delta.length(),height,depth);
   mesh.name=name;mesh.receiveShadow=true;G.add(mesh);
  }
  const holes=fabric[k].map(({u,y,w,h,arch})=>{
   const l=u-w/2,r=u+w/2,b=y-h/2,t=y+h/2;
   if(!arch)return [[l,b],[r,b],[r,t],[l,t]];
   const spring=t-w/2,ring=[[l,b],[r,b]];
   for(let j=0;j<=12;j++){const rad=j*Math.PI/12;ring.push([u+Math.cos(rad)*w/2,spring+Math.sin(rad)*w/2]);}
   return ring;
  });
  const outline=ps.map(([x,y,z])=>[(x-A[0])*ux+(z-A[2])*uz,y]);
  poly('c21so · Putz mit ausgeschnittenen Öffnungen '+k,outline,holes,.013,wall);
  fabric[k].forEach(({u,y,w,h,arch,n,m},i)=>{
   const ring=holes[i],v=.017;
   poly(arch?'c21so · zurückgesetzte dunkle Bogenöffnung':'c21so · zurückgesetzte Verglasung',ring,[],-.135,arch?dark:pane);
   for(let j=0;j<ring.length;j++){
    const a=ring[j],b=ring[(j+1)%ring.length];
    link(arch?'c21so · Bogenlaibung':'c21so · Fensterlaibung',a,b,-.058,.064,.148,arch?stone:brown);
   }
   if(!arch){
    const b=y-h/2;
    for(let j=1;j<n;j++)box('c21so · senkrechte Holzsprosse',u-w/2+w*j/n,y,-.089,.041,h-.06,.039,brown);
    for(let j=1;j<m;j++)box('c21so · waagrechte Holzsprosse',u,b+h*j/m,-.089,w-.06,.039,.037,brown);
    box('c21so · Fensterbank',u,b-.021,v,w+.096,.05,.106,stone);
   }
  });
 }
 return G;
}

function eastShed57({T,scene,city,h,terrainCover,streetMaterial}){
 const row=city.find(b=>b[0]==='DEBW_001000i6yzN');
 if(!row)return;
 const root=new T.Group();root.name='Hintere Straße · Holzschuppen und Kieshof';scene.add(root);
 const P=(x,y,z)=>new T.Vector3(x,y,z);
 const m=(c,r=.85,k=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:k});
 const timber=[0x67513a,0x715741,0x65513f,0x786447,0x665643,0x5d4938].map(c=>streetMaterial('wood_58',1.14,.31,new T.Color(c).multiplyScalar(1.48).getHex()));
 const aged=[0x4e4b46,0x544e42,0x64605a,0x5b5750,0x5d5547,0x696257].map(c=>streetMaterial('wood_58',1.14,.34,new T.Color(c).multiplyScalar(1.52).getHex()));
 const lime=streetMaterial('plastered_wall',1.62,.50,0xe8e5da),iron=m(0x474542,.53,.45),zinc=m(0x626765,.42,.49),stone=streetMaterial('plastered_wall',1.62,.45,0xa6a39a);
 function piece(n,g,mat,x,y,z,parent=root){
  const o=new T.Mesh(g,mat);o.name=n;o.position.set(x,y,z);o.receiveShadow=true;parent.add(o);return o;
 }
 function box(n,parent,x,y,z,w,H,d,mat){
  const g=new T.BoxGeometry(w,H,d),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w*.77+x*.421,uv.getY(i)*H*.77+y*.33);
  return piece(n,g,mat,x,y,z,parent);
 }
 function pipe(n,a,b,r,mat,s=10){
  const u=b.clone().sub(a);if(u.lengthSq()<1e-8)return;
  const mid=a.clone().addScaledVector(u,.5);
  const o=piece(n,new T.CylinderGeometry(r,r,u.length(),s),mat,...mid.toArray());
  o.quaternion.setFromUnitVectors(P(0,1,0),u.normalize());
 }
 function basis(face,out){
  const p=row[3][face][1][0],ax=p[0],az=p[2],bx=p[3],bz=p[5],L=Math.hypot(bx-ax,bz-az),u=P((bx-ax)/L,0,(bz-az)/L),v=P(-u.z,0,u.x);
  const group=new T.Group();group.position.set(ax,0,az);group.rotation.y=-Math.atan2(u.z,u.x);root.add(group);
  return {group,L,top:t=>p[1]+(p[4]-p[1])*t/L,at:(t,y,q)=>P(ax,y,az).addScaledVector(u,t).addScaledVector(v,q*out),sign:out};
 }
 // The low block retains its cadastral roof line. Only the two photographed
 // sides are refinished; boards and the door are solids, not image overlays.
 const e=basis(1,-1),n=basis(0,-1);
 for(const F of [e,n]){
  const p=[F.at(0,17.90,.018),F.at(F.L,17.90,.018),F.at(F.L,F.top(F.L),.018),F.at(0,F.top(0),.018)];
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,1,2,0,2,3].flatMap(i=>p[i].toArray()),3));g.setAttribute('uv',new T.Float32BufferAttribute([0,1,2,0,2,3].flatMap(i=>[(i===1||i===2?F.L:0)/1.62,(p[i].y-17.90)/1.62]),2));g.computeVertexNormals();
  const mat=lime.clone();mat.side=T.DoubleSide;piece('Kalkputz der fotografierten Wand',g,mat,0,0,0);
 }
 const claddingBottom=22.36,N=39;
 for(let i=0;i<N;i++){
  const w=n.L/N,x=(i+.5)*w,H=n.top(x)-claddingBottom-.018;
  box('Senkrechtes gealtertes Schalbrett',n.group,x,claddingBottom+H/2,n.sign*.054,w-.010,H,.061,aged[(i*13+i%4)%aged.length]);
 }
 box('Unterkante der Holzschalung',n.group,n.L/2,claddingBottom-.059,n.sign*.061,n.L,.10,.079,aged[0]);
 const d=1.77,W=1.93,doorGround=e.at(d,0,.21),doorBase=h(doorGround.x,doorGround.z)+.105,doorTop=Math.min(e.top(d+W/2)-.28,doorBase+2.10),H=doorTop-doorBase;
 if(H>.65){
  box('Dunkler Torfalz',e.group,d,doorBase+H/2,e.sign*.041,W+.16,H+.12,.075,iron);
  for(let i=0;i<18;i++){
   const w=W/18,x=d-W/2+(i+.5)*w;
   box('Torbrett',e.group,x,doorBase+H/2,e.sign*.095,w-.009-(i===8?.019:0),H,.082,timber[(i*7+i%3)%timber.length]);
  }
  for(const a of [-1,1])for(const t of [.22,.74]){
   box('Geschmiedetes Torband',e.group,d+a*.59,doorBase+H*t,e.sign*.151,.66,.050,.023,iron);
   box('Torbandangel',e.group,d+a*.986,doorBase+H*t,e.sign*.158,.054,.11,.056,iron);
  }
  box('Griffplatte am Tor',e.group,d+.091,doorBase+.53*H,e.sign*.165,.077,.19,.035,iron);
  box('Steinerne Torschwelle',e.group,d,doorBase-.043,e.sign*.153,W+.25,.11,.45,stone);
 }
 pipe('Zinkrinne entlang der Traufe',e.at(-.08,e.top(0)-.12,.16),e.at(e.L+.06,e.top(e.L)-.12,.16),.071,zinc,12);
 const g=e.at(.31,0,.11),gY=h(g.x,g.z);
 const chain=[e.at(.17,e.top(.17)-.16,.16),e.at(.17,e.top(.17)-.40,.15),e.at(.31,e.top(.31)-.62,.106),e.at(.31,gY+.25,.106),e.at(.31,gY+.11,.22)];
 for(let i=1;i<chain.length;i++)pipe('Fallrohr mit Versatz am Schuppeneck',chain[i-1],chain[i],.051,zinc);
 // Mapped courtyard surface stops outside the shed, stair cheeks and street.
 const gp=[[285.65,-115.20],[290.50,-113.76],[292.44,-110.77],[292.70,-110.37],[292.81,-109.53],[292.38,-107.38],[291.95,-106.14],[291.47,-104.3],[288.04,-103.01],[288.18,-99.83],[287.84,-99.08],[286.10,-104.18],[284.80,-106.63],[283.78,-110.19],[283.35,-113.00]];
 const geo=terrainCover(gp,.020,(x,z)=>[x/1.61,z/1.61]),p=new T.Mesh(geo,streetMaterial('gravel_58',1.61,.64,0xd4cdc1));p.name='Durchgehender Kieshof bis zum Schuppen';p.receiveShadow=true;root.add(p);
 const bed=[[288.04,-103.01],[289.18,-104.65],[291.04,-105.69],[292.16,-105.25],[293.83,-102.01],[295.10,-101.94],[295.43,-99.58],[292.60,-97.59],[291.15,-96.21],[289.33,-95.31],[287.77,-94.62],[287.28,-96.25],[288.13,-97.66],[288.18,-99.83]];
 const soil=new T.Mesh(terrainCover(bed,.019,(x,z)=>[x/2.1,z/2.1]),streetMaterial('grass_path_2',2.1,.37,0x748258));
 soil.name='Gartenboden unter dem Giebel';soil.receiveShadow=true;root.add(soil);
 const x=288.44,z=-113.12,y=h(x,z)+.068;
 piece('Gusseiserner Hofdeckel',new T.CylinderGeometry(.255,.255,.03,32),iron,x,y,z);
 const ring=piece('Sichtbarer Rahmen des Hofdeckels',new T.TorusGeometry(.244,.019,6,32),zinc,x,y+.015,z);ring.rotation.x=-Math.PI*.5;
 for(let i=-3;i<=3;i++)box('Profil des Gussdeckels',root,x,y+.019,z+i*.051,Math.sqrt(.217**2-(i*.051)**2)*1.76,.008,.014,iron);
 // An upright conifer is visible in front of the offset of the right-hand window group.
 // Its shape is reconstructed; its height is not a survey measurement.
 const tx=289.40,tz=-98.42,ground=h(tx,tz),height=6.7;
 pipe('Stamm des Nadelbaums vor dem Giebel',P(tx,ground-.02,tz),P(tx+.075,ground+height,tz-.055),.091,timber[5],9);
 const needles=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),m(0xffffff),19*13),tmp=new T.Object3D();
 for(let j=0;j<19;j++)for(let k=0;k<13;k++){
  const t=(j+.8)/19,a=k*2.399963+j*.92,r=(1-t)*1.53*(.64+.30*Math.sin(k*18.7+j*3)**2),i=j*13+k;
  tmp.position.set(tx+Math.cos(a)*r*.77+t*.075,ground+.61+t*(height-.60)+.155*Math.sin(k*3.1+j),tz+Math.sin(a)*r*.77-t*.055);
  tmp.rotation.set(.16*Math.sin(a),-a,.18+.18*Math.sin(k));tmp.scale.set(r*.58+.09,.16+r*.15,r*.27+.07);tmp.updateMatrix();
  needles.setMatrixAt(i,tmp.matrix);needles.setColorAt(i,new T.Color(0x41593d).multiplyScalar(.64+.32*Math.sin(i*12.89)**2));
 }
 needles.name='Einzeln gestufte Äste des Nadelbaums';needles.computeBoundingSphere();needles.receiveShadow=true;root.add(needles);

}

function eastStair56({T,scene,h,terrainCover,streetMaterial}){
 const G=new T.Group();G.name='Hintere Straße · Gartenaufgang mit Metallgeländer';scene.add(G);
 const A=[292.94,-111.46],B=[293.88,-106.74],dx=B[0]-A[0],dz=B[1]-A[1],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L;
 const nx=uz,nz=-ux,at=(u,y,v)=>[A[0]+u*ux+v*nx,y,A[1]+u*uz+v*nz];
 const world=(u,v)=>{const [x,,z]=at(u,0,v);return [x,z];};
 const height=(u,v=0)=>h(...world(u,v));
 const N=6,run=.386,start=L-run*N,half=.61;
 const lo=Math.max(height(start,-half),height(start),height(start,half))+.070,hi=Math.max(height(L)+.065,lo+.84),rise=hi-lo;
 const treadMat=streetMaterial('plastered_wall',1.62,.31,0xcac9be);
 const sideMat=streetMaterial('rock_wall_02',1.5,.36,0x999382);
 const flag=streetMaterial('concrete_pavers',1.61,.39,0xbab9ad);
 const gravel=streetMaterial('gravel_58',1.61,.64,0xd4cdc1);
 const metal=new T.MeshStandardMaterial({color:0x5e625e,metalness:.50,roughness:.55});
 
 const arr=[],face=[],edges=[];
 function quad(list,a,b,c,d){for(const p of [a,b,c,a,c,d])list.push(...p);}
 function shell(name,list,material){
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(list,3));
  geom.setAttribute('uv',new T.Float32BufferAttribute(list.flatMap((v,i)=>i%3===0?[v/1.53,(list[i+2]+list[i+1]*.328)/1.53]:[]),2));
  geom.computeVertexNormals();geom.computeBoundingSphere();const m=material.clone();m.side=T.DoubleSide;
  const mesh=new T.Mesh(geom,m);mesh.name=name;mesh.receiveShadow=true;G.add(mesh);return mesh;
 }

 // Stair nose thickness, real vertical risers and retaining side cheek.
 for(let i=0;i<N;i++){
  const u=start+i*run,v=u+run,y=lo+rise*(i+1)/N,y0=lo+rise*i/N;
  quad(arr,at(u,y,-half),at(v,y,-half),at(v,y,half),at(u,y,half));
  quad(face,at(u,y0,-half),at(u,y,-half),at(u,y,half),at(u,y0,half));
  quad(arr,at(u-.028,y,-half),at(u,y,-half),at(u,y,half),at(u-.028,y,half));
  for(const s of [-1,1]){
   const w=s*(half+.13),yy0=Math.min(y-.08,height(u,w)-.14),yy1=Math.min(y-.08,height(v,w)-.14);
   quad(face,at(u,yy0,s*half),at(v,yy1,s*half),at(v,y,s*half),at(u,y,s*half));
   quad(edges,at(u,yy0,w),at(u,y+.076,w),at(v,y+.076,w),at(v,yy1,w));
   quad(arr,at(u,y+.076,w),at(u,y+.076,s*half),at(v,y+.076,s*half),at(v,y+.076,w));
   if(i===0)quad(edges,at(u,yy0,w),at(u,yy0,s*half),at(u,y+.076,s*half),at(u,y+.076,w));
  }
 }
 shell('Gestufte Betonauftritte und Abdeckungen',arr,treadMat);
 shell('Sechs aufeinander anschließende Setzstufen',face,treadMat);
 shell('Tiefer gesetzte seitliche Steinwangen',edges,sideMat);

 // Terrain-following extensions meet the two elevations and continue the
 // route beyond the modeled flight. Lower mesh uses the same gravel as 0.54.
 function paved(name,outline,material,ramp){
  const geom=terrainCover(outline.map(([u,v])=>world(u,v)),.064,(x,z)=>[x/1.61,z/1.61]),p=geom.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),u=(x-A[0])*ux+(z-A[1])*uz;
   p.setY(i,ramp(u,p.getY(i)));
  }
  geom.computeVertexNormals();const m=new T.Mesh(geom,material);m.name=name;m.receiveShadow=true;G.add(m);return m;
 }
 const rampY=(u,y)=>T.MathUtils.lerp(y,lo,T.MathUtils.smoothstep(u,.14,start-.015));
 paved('Unteres Podest schließt an den Kiesvorplatz an',[[-.21,-.74],[start+.019,-.74],[start+.019,.74],[-.21,.74]],gravel,rampY);
 const skirt=[],sCount=Math.ceil((start+.229)/.16);
 for(const side of [-.74,.74])for(let i=0;i<sCount;i++){
  const u=-.21+(start+.229)*i/sCount,v=-.21+(start+.229)*(i+1)/sCount;
  const a=height(u,side),b=height(v,side),A=rampY(u,a+.064),B=rampY(v,b+.064);
  quad(skirt,at(u,Math.min(A-.026,a-.029),side),at(v,Math.min(B-.026,b-.029),side),at(v,B-.003,side),at(u,A-.003,side));
 }
 shell('Seitlicher Abschluss unter der unteren Rampe',skirt,gravel);
 const deckShape=[[L-.026,-.73],[L+1.04,-.73],[L+2.16,-.54],[L+2.58,-.91],[L+3.46,-1.27],[L+4.05,-1.15],[L+4.07,.01],[L+3.20,.35],[L+2.40,.63],[L+1.12,.73],[L-.026,.73]];
 const landingFloor=(u,y)=>T.MathUtils.lerp(hi,y,T.MathUtils.smoothstep(u,L+.36,L+2.78));
 paved('Oberes Podest mit anschließendem Gartenweg',deckShape,flag,landingFloor);
 const support=[];
 for(let i=0;i<deckShape.length-1;i++){
  const [u,v]=deckShape[i],[U,V]=deckShape[i+1],n=Math.ceil(Math.hypot(U-u,V-v)/.24);
  for(let k=0;k<n;k++){
   const t=k/n,j=(k+1)/n,a=u+(U-u)*t,b=v+(V-v)*t,c=u+(U-u)*j,d=v+(V-v)*j;
   const ha=height(a,b),hc=height(c,d),topA=landingFloor(a,ha+.064),topC=landingFloor(c,hc+.064);
   if(topA<ha+.02&&topC<hc+.02)continue;
   quad(support,at(a,ha-.085,b),at(c,hc-.085,d),at(c,topC,d),at(a,topA,b));
  }
 }
 shell('Oberes Podest · Mauerwerk unter der Stellfläche',support,sideMat);

 const turf=streetMaterial('grass_path_2',2.2,.39,0x829268);
 const west=[[.2,-4.13],[start+.2,-5.30],[L+3.8,-5.15],[L+4.85,-3.78],[L+4.27,-1.37],[L+3.46,-1.27],[L+2.58,-.91],[L+2.16,-.54],[L+1.04,-.73],[L-.03,-.74],[start,-.76],[.84,-.81]];
 const east=[[-.29,.67],[start,.69],[L-.03,.67],[L+1.16,.68],[L+2.39,.61],[L+3.22,.33],[L+4.35,.04],[L+5.0,.39],[L+4.69,2.64],[L+2.45,3.65],[start,3.38],[.35,2.89],[-.38,1.76]];
 for(const [name,shape] of [['Bodendecker links vom Gartenaufgang',west],['Grünfläche rechts vom Gartenweg',east]]){
  const geom=terrainCover(shape.map(([u,v])=>world(u,v)),.028,(x,z)=>[x/2.1,z/2.1]);
  const m=new T.Mesh(geom,turf);m.name=name;m.receiveShadow=true;G.add(m);
 }
 const colors=[],branches=[],temp=new T.Object3D();
 for(const [u,v,R,H,col] of [[start+.18,-1.29,.57,.53,0x697b43],[start+1.02,-1.54,.70,.73,0x596f41],[L+.75,-1.44,.64,.76,0x60774a],[L+2.12,-1.27,.55,.59,0x6a764f],
 [start-.48,1.26,.48,.51,0x677d48],[start+.26,1.62,.65,.71,0x557043],[L+.31,1.49,.62,.75,0x536d46],[L+1.65,1.98,.70,.91,0x647649],[L+2.79,1.25,.78,.85,0x4f673e]]){
  for(let i=0;i<21;i++){
   const q=i*2.399963,dr=Math.sqrt((i+.5)/21)*R*.82,a=u+Math.sin(q)*dr,b=v+Math.cos(q)*dr;
   temp.position.set(...at(a,height(a,b)+H*(.28+.32*(1-dr/R)),b));temp.rotation.set(.15,q,.26);temp.scale.set(R*.36,H*.38,R*.37);temp.updateMatrix();
   branches.push(temp.matrix.clone());colors.push(new T.Color(col).multiplyScalar(.8+.23*(i%13)/12));
  }
 }
 const shrubs=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:.96}),branches.length);
 for(let i=0;i<branches.length;i++){shrubs.setMatrixAt(i,branches[i]);shrubs.setColorAt(i,colors[i]);}
 shrubs.name='Stauden und Sträucher an der Gartentreppe';shrubs.computeBoundingSphere();shrubs.receiveShadow=true;G.add(shrubs);
 function pipe(name,a,b,r,material=metal){
  const V=new T.Vector3(...a),W=new T.Vector3(...b),dir=W.clone().sub(V);
  const m=new T.Mesh(new T.CylinderGeometry(r,r,dir.length(),8),material);
  m.position.copy(V).addScaledVector(dir,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());m.name=name;m.receiveShadow=true;G.add(m);
 }
 function grade(u){return lo+T.MathUtils.clamp((u-start)/(L-start),0,1)*rise;}
 for(const s of [-1,1]){
  const v=s*(half+.069),low=grade(start),end=grade(L);
  pipe('Geneigter Handlauf',at(start-.16,low+.97,v),at(L+.14,end+.97,v),.023);
  pipe('Oberer Handlaufabschluss',at(L+.13,end+.97,v),at(L+.81,end+.965,v),.022);
  for(const u of [start+.08,start+run*2.35,start+run*4.68,L-.042,L+.71]){
   const c=Math.min(N-1,Math.max(0,Math.floor((u-start)/run))),y=u>=L?hi:lo+rise*(c+1)/N;
   pipe('Geländerpfosten mit Fuß',at(u,y+.032,v),at(u,grade(u)+.97,v),.019);
   const p=at(u,y+.047,v),m=new T.Mesh(new T.CylinderGeometry(.050,.050,.054,10),metal);
   m.name='Runder Pfostenfuß';m.position.set(...p);G.add(m);
  }
  for(const k of [.43,.68])pipe('Parallele Stahlstrebe',at(start+.08,low+k,v),at(L-.065,end+k,v),.010);
 }
 G.userData.layout56={A,B,start,L,lo,hi,rise,half,N,run};
 return G;
}

function eastHouses54({T,scene,city,h,xy,roads,terrainCover,streetMaterial}){
 const G=new T.Group();G.name='Hintere Straße · Häuserzeile oberhalb des Holzgiebelhauses';scene.add(G);
 const row=id=>city.find(b=>b[0]==='DEBW_001000'+id);
 const geoUnit=new T.BoxGeometry(1,1,1),stack=new Map(),tmp=new T.Object3D();
 const pale=streetMaterial('plastered_wall',2.22,.31,0xe8e3d9),warm=streetMaterial('plastered_wall',2.16,.33,0xe4ddca);
 const skirting=streetMaterial('plastered_wall',1.72,.35,0xaaa79c),concrete=streetMaterial('rock_wall_02',1.7,.32,0xc0bcb2);
 const trim=new T.MeshStandardMaterial({color:0xe9e9df,roughness:.72}),sill=new T.MeshStandardMaterial({color:0xa7a7a0,roughness:.84});
 const glass=new T.MeshStandardMaterial({color:0x4e606e,roughness:.28,metalness:.20}),shade=new T.MeshStandardMaterial({color:0x333733,roughness:.87});
 const blind=new T.MeshStandardMaterial({color:0xc2c3bd,roughness:.93}),seam=new T.MeshStandardMaterial({color:0x959b99,roughness:.94});
 const whiteDoor=new T.MeshStandardMaterial({color:0xd9dcd5,roughness:.71}),brownDoor=new T.MeshStandardMaterial({color:0x655248,roughness:.88});
 const metal=new T.MeshStandardMaterial({color:0x656963,roughness:.78,metalness:.28}),wood=new T.MeshStandardMaterial({color:0x74675b,roughness:.97});
 const leaf=new T.MeshStandardMaterial({roughness:.97});
 function basis(id,n,want){
  const ring=row(id)?.[3]?.[n]?.[1]?.[0];if(!ring)return;
  const [x,y,z,X,Y,Z]=ring,d=Math.hypot(X-x,Z-z),a=(X-x)/d,b=(Z-z)/d;
  const sign=(b*want[0]-a*want[1])>=0?1:-1,nx=sign*b,nz=-sign*a;
  return {id,n,d,top0:y,top1:Y,x,z,a,b,nx,nz,at:(u,y,v)=>[x+a*u+nx*v,y,z+b*u+nz*v]};
 }
 const si=basis('c21si',3,[0,-1]),su=basis('c21su',3,[0,-1]);
 const gableSi=basis('c21si',5,[-1,0]),gableSu=basis('c21su',1,[-1,0]);
 if(!si||!su||!gableSi||!gableSu)return;
 function ground(f,u,v=0){const [x,,z]=f.at(u,0,v);return h(x,z);}
 function part(f,name,mat,u,y,v,w,H,d,yaw=0){
  const key=f.id+'|'+name+'|'+mat.uuid;
  if(!stack.has(key))stack.set(key,{name:f.id+' · '+name,mat,items:[]});
  tmp.position.set(...f.at(u,y,v));tmp.rotation.set(0,-Math.atan2(f.b,f.a)+yaw,0);tmp.scale.set(w,H,d);tmp.updateMatrix();
  stack.get(key).items.push(tmp.matrix.clone());
 }
 function solid(f,name,mat,polygon,holes=[],offset=.021,depth=.115){
  const s=new T.Shape();s.moveTo(...polygon[0]);for(const p of polygon.slice(1))s.lineTo(...p);s.closePath();
  for(const [u,y,w,H] of holes){
   const p=new T.Path();p.moveTo(u-w/2,y);p.lineTo(u-w/2,y+H);p.lineTo(u+w/2,y+H);p.lineTo(u+w/2,y);p.closePath();s.holes.push(p);
  }
  const geom=new T.ExtrudeGeometry(s,{depth,bevelEnabled:false});
  const a=geom.attributes.position,uv=[];
  for(let i=0;i<a.count;i++){const u=a.getX(i),y=a.getY(i),v=a.getZ(i);uv.push(u/1.82,y/1.82);a.setXYZ(i,...f.at(u,y,v+offset));}
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.computeVertexNormals();geom.computeBoundingSphere();
  const m=mat.clone();m.side=T.DoubleSide;
  const mesh=new T.Mesh(geom,m);mesh.name=f.id+' · '+name;mesh.receiveShadow=true;G.add(mesh);
 }
 function window(f,u,y,w,H,shutter=0){
  part(f,'Fensterlaibungen',shade,u,y+H/2,.016,w,H,.033);
  part(f,'Verglasung',glass,u,y+H/2,.046,w-.12,H-.14,.035);
  for(const sign of [-1,1]){
   part(f,'Fensterrahmen',trim,u+sign*(w/2-.038),y+H/2,.119,.076,H,.077);
   part(f,'Fensterrahmen',trim,u,y+(sign>0?H-.036:.038),.119,w,.074,.077);
  }
  part(f,'Fensterrahmen',trim,u,y+H/2,.089,.047,H-.11,.048);
  part(f,'Fensterbänke',sill,u,y-.045,.135,w+.145,.075,.216);
  if(shutter){
   const cover=(H-.108)*shutter,base=y+H-.053-cover;
   part(f,'Teilweise geschlossene Rollläden',blind,u,base+cover/2,.105,w-.14,cover,.043);
   for(let j=1;j<Math.floor(cover/.079);j++)part(f,'Rollladenfugen',seam,u,base+j*.079,.130,w-.16,.008,.01);
   part(f,'Rollladenkästen',trim,u,y+H+.064,.103,w+.086,.11,.115);
  }
 }
 function gate(f,u,y,w,H,mat){
  part(f,'Torlaibung',shade,u,y+H/2,.012,w+.02,H,.069);
  part(f,'Tor zurückgesetzt',mat,u,y+H/2,.059,w-.095,H-.055,.043);
  for(const q of [-1,1])part(f,'Torzargen',trim,u+q*(w/2-.038),y+H/2,.113,.082,H,.079);
  part(f,'Torzargen',trim,u,y+H-.037,.112,w,.079,.081);
  for(let k=1;k<=5;k++)part(f,'Torfugen',seam,u,y+k*H/6,.086,w-.155,.008,.011);
  part(f,'Torbeschläge',metal,u-.18,y+.87,.093,.122,.036,.027);
 }
 function front(f,mat,split,up,down,gates){
  const D=f.d;const base=Math.min(ground(f,0),ground(f,D))-.20;
  solid(f,'Verputztes Obergeschoss mit echten Fensteröffnungen',mat,[[0,split],[D,split],[D,f.top1-.04],[0,f.top0-.04]],up);
  solid(f,'Grauer Sockel mit Tor- und Kelleröffnungen',skirting,[[0,base],[D,base],[D,split],[0,split]],[...down,...gates.map(g=>g.slice(0,4))]);
  for(const a of [...up,...down])window(f,...a);
  for(const a of gates)gate(f,...a);
  part(f,'Dunkle Traufkante',wood,D/2,(f.top0+f.top1)/2-.025,.083,D+.07,.102,.22);
  for(const u of [.09,D-.085]){
   const y=ground(f,u),extent=(f.top0+f.top1)/2-y-.18;
   part(f,'Seitliche Fallrohre',metal,u,y+extent/2,.115,.074,extent,.074);
  }
 }
 const siUp=[
  [1.66,23.36,1.16,1.18,.27],[4.70,23.42,1.04,1.13,0],[7.56,23.48,.96,1.10,.33],[10.45,23.58,.70,1.04,0],
  [1.66,26.24,1.12,1.14,.72],[4.70,26.28,1.04,1.10,0],[7.56,26.35,.96,1.08,.22],[10.45,26.40,.70,1.01,0]];
 const siDown=[[4.10,21.10,.78,.70,0],[6.68,21.34,.73,.68,0],[9.18,21.56,.66,.65,0]];
 const siGateY=Math.max(ground(si,1.70,.22)+.078,20.28);
 front(si,warm,22.94,siUp,siDown,[[1.65,siGateY,2.52,2.1,whiteDoor]]);
 const suUp=[[2.05,25.39,1.10,1.17,.37],[5.49,25.47,1.04,1.19,0],[9.03,25.60,1.17,1.18,.52],
  [2.05,28.00,1.11,1.18,.87],[5.49,28.03,1.03,1.15,.22],[9.03,28.13,1.11,1.14,0]];
 front(su,pale,24.83,suUp,[[4.99,23.40,.64,.59,0],[8.34,23.62,.75,.66,0]],
  [[1.82,ground(su,1.82,.33)+.069,2.43,1.86,brownDoor]]);
 function balcony(f,u,y,w,d,upper){
  part(f,'Balkonplatte',concrete,u,y-.079,d*.49,w+.14,.158,d);
  const height=upper?.93:.79;
  part(f,'Balkonhandlauf',upper?metal:wood,u,y+height,d,w+.065,.057,.063);
  for(const q of [-1,1]){
   part(f,'Seitlicher Balkonhandlauf',upper?metal:wood,u+q*w/2,y+height,d/2,d,.053,.064,Math.PI/2);
   for(const v of [.17,d*.49,d-.10])part(f,'Seitliche Balkonstäbe',upper?metal:wood,u+q*w/2,y+height/2,v,.042,height,.047);
  }
  for(let i=0;i<=Math.ceil(w/.15);i++){const x=u-w/2+w*i/Math.ceil(w/.15);part(f,'Balkonstäbe',upper?metal:wood,x,y+height/2,d,.033,height,.042);}
  if(!upper)for(let k=0;k<4;k++)part(f,'Holzbretter am unteren Balkon',wood,u,y+.19+k*.134,d+.038,w,.115,.048);
 }
 // West gable facade of the nearer house: staggered windows and two balconies.
 const g0=gableSi, gw=[
  [g0.d*.21,24.03,1.15,1.27,0],[g0.d*.24,26.69,1.02,1.23,.16],
  [g0.d*.69,23.15,1.03,2.04,0],[g0.d*.70,25.80,1.02,2.12,0]];
 const qr=[[g0.d*.5,28.84,.77,1.01,0]];
 const gbase=Math.min(ground(g0,0),ground(g0,g0.d))-.24;
 solid(g0,'Westgiebel mit Balkonöffnungen und Dachfenster',warm,[[0,gbase],[g0.d,gbase],[g0.d,28.29],[g0.d/2,31.065],[0,28.30]],[...gw,...qr]);
 for(const a of [...gw,...qr])window(g0,...a);
 balcony(g0,g0.d*.71,23.14,3.2,1.30,false);
 balcony(g0,g0.d*.73,25.79,3.05,1.31,true);
 const g1=gableSu, gg=[[g1.d*.59,25.32,1.18,1.23,.48],[g1.d*.70,28.12,.93,1.19,.67],[g1.d*.48,30.23,.70,.97,0]];
 solid(g1,'Heller Nachbargiebel mit drei Öffnungen',pale,[[0,21.82],[g1.d,21.82],[g1.d,29.8],[g1.d/2,32.71],[0,29.81]],gg);
 for(const a of gg)window(g1,...a);

 // Two low intermediate geometries and the light horizontal privacy screen.
 for(const [id,n,c,H] of [['c21sh',2,brownDoor,1.68],['c21sv',3,whiteDoor,1.63]]){
  const line=basis(id,n,[0,-1]);if(!line)continue;
  const u=line.d/2,w=line.d-.32,y=Math.min(ground(line,u,.18)+.067,line.top0-H-.085);
  solid(line,'Verbindungsbau mit Tor',concrete,[[0,y-.16],[line.d,y-.16],[line.d,line.top1],[0,line.top0]],[[u,y,w,H]]);
  gate(line,u,y,w,H,c);
  if(id==='c21sv'){
   for(let i=0;i<18;i++)part(line,'Waagerechter Lamellensichtschutz',wood,u,line.top0+.127+i*.057,-.060,line.d-.14,.045,.048);
   for(const q of [.08,line.d/2,line.d-.08])part(line,'Sichtschutzpfosten',metal,q,line.top0+.548,-.035,.059,1.118,.067);
  }
 }
 for(const {name,mat,items} of stack.values()){
  const m=new T.InstancedMesh(geoUnit,mat,items.length);m.name=name;
  for(let i=0;i<items.length;i++)m.setMatrixAt(i,items[i]);m.computeBoundingSphere();m.receiveShadow=true;G.add(m);
 }
 const route=roads[189],points=route.points.slice(3,7).map(xy);
 function edge(x){
  const widths=(route.width??5)*.5;
  for(let k=1;k<points.length-1;k++){
   const [a,b,c]=points.slice(k-1,k+2),s=(b[1]-a[1])/(b[0]-a[0]),t=(c[1]-b[1])/(c[0]-b[0]);
   const left=widths*Math.hypot(1,s),right=widths*Math.hypot(1,t),m=b[0]+(right-left)/(s-t);
   if(x<=m)return b[1]+(x-b[0])*s+left;
   if(k===points.length-2)return b[1]+(x-b[0])*t+right;
  }
 }
 function skin(name,shape,mat,seam=false,tint=1){
  const geometry=terrainCover(shape,.065,(x,z)=>[x/1.61,z/1.61]),p=geometry.attributes.position;
  if(seam)for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),w=edge(x);p.setY(i,h(x,z)+T.MathUtils.lerp(.036,.065,T.MathUtils.smoothstep(z-w,.010,.47)));
  }
  geometry.computeVertexNormals();
  const o=new T.Mesh(geometry,mat);o.name=name;o.receiveShadow=true;G.add(o);return o;
 }
 const joinX=293.10,joinRoad=[joinX,edge(joinX)+.009],joinBack=[294.50,-115.62];
 const forecourt=[[284.9,edge(284.9)+.88],[286.0,edge(286.0)+.72],[287.35,edge(287.35)+.009],[290.05,edge(290.05)+.009],
 [290.93182235065,edge(290.93182235065)+.009],joinRoad,joinBack,[295.37,-112.86],[293.82,-111.12],[288.08,-111.21],
 [285.48,-109.38],[285.06,-110.00],[284.28,-112.40],[284.04,-114.27]];
 const farCourt=[joinRoad,[295.10,edge(295.10)+.009],[306.2,edge(306.2)+.009],[320.6,edge(320.6)+.06],
 [324.2,edge(324.2)+1.08],[322.43,-129.02],[312.02,-123.46],[307.03,-120.88],[295.14,-115.58],joinBack];
 const paving=streetMaterial('concrete_pavers',1.61,.39,0xb6b5ad),gray=streetMaterial('gravel_58',1.61,.64,0xd4cdc1);
 skin('Kiesiger Vorplatz nach dem Holzgiebel',forecourt,gray,true);
 const court=skin('Pflaster entlang der östlichen Garagentore',farCourt,paving,true);
 const cp=court.geometry.attributes.position;
 const [gx,,gz]=si.at(1.65,0,.03);
 for(let i=0;i<cp.count;i++){
  const x=cp.getX(i),z=cp.getZ(i),dist=Math.hypot(x-gx,z-gz);
  if(dist<2.6){const dx=joinBack[0]-joinRoad[0],dz=joinBack[1]-joinRoad[1];
   const f=T.MathUtils.clamp(((x-joinRoad[0])*dx+(z-joinRoad[1])*dz)/(dx*dx+dz*dz),0,1);
   const seam=Math.hypot(x-joinRoad[0]-dx*f,z-joinRoad[1]-dz*f);
   const t=(1-T.MathUtils.smoothstep(dist,1.25,2.6))*T.MathUtils.smoothstep(seam,0,.50);cp.setY(i,T.MathUtils.lerp(cp.getY(i),siGateY,t));}
 }
 court.geometry.computeVertexNormals();
 skin('Niedriger Grünstreifen am Straßenknick',[[284.9,edge(284.9)+.15],[287.28,edge(287.28)+.15],[287.15,edge(287.15)+.37],[285.1,edge(285.1)+.93]],
 streetMaterial('grass_path_2',1.61,.34,0x829265),false);
 // The observed cover is reconstructed only once, in eastShed57.
 function verge(f,joints){
  const pos=[],uv=[];
  const strip=(a,b,c,e)=>{for(const P of [a,b,c,a,c,e]){pos.push(...P);uv.push(P[0]/1.72,P[2]/1.72);}};
  for(let k=0;k<joints.length-1;k++){
   const [u,y]=joints[k],[v,Y]=joints[k+1],A=f.at(u,y+.045,-.06),B=f.at(v,Y+.045,-.06),C=f.at(v,Y+.045,.265),D=f.at(u,y+.045,.265);
   strip(A,B,C,D);strip(D,C,f.at(v,Y-.10,.265),f.at(u,y-.10,.265));
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  const m=streetMaterial('roof_tiles_14',1.72,.44,0x806051).clone();m.side=T.DoubleSide;
  const o=new T.Mesh(geo,m);o.name=f.id+' · Schräger Ortgang mit Überstand';o.receiveShadow=true;G.add(o);
 }
 verge(g0,[[0,28.29],[g0.d/2,31.07],[g0.d,28.31]]);
 verge(g1,[[0,29.81],[g1.d/2,32.71],[g1.d,29.80]]);
 const bank=[[293.05,-113.76],[294.02,-114.23],[294.86,-114.23],[295.15,-112.74],[295.64,-110.02],[295.05,-109.38],[293.55,-110.44]];
 skin('Grüner Giebelgarten über dem Kiesvorplatz',bank,streetMaterial('grass_path_2',1.62,.36,0x7d895e));
 const lip=[[293.05,-113.76],[294.02,-114.23],[294.86,-114.23],[295.1,-113.56]],stones=[],oTmp=new T.Object3D();
 for(let i=1;i<lip.length;i++){
  const [a,b]=lip[i-1],[c,d]=lip[i],length=Math.hypot(c-a,d-b),n=Math.ceil(length/.33);
  for(let k=0;k<n;k++){
   const t=(k+.5)/n,x=a+(c-a)*t,z=b+(d-b)*t;
   for(let j=0;j<2;j++){oTmp.position.set(x,h(x,z)+.11+j*.19,z);oTmp.scale.set(length/n-.012,.182,.25);oTmp.rotation.set(0,-Math.atan2(d-b,c-a),0);oTmp.updateMatrix();stones.push(oTmp.matrix.clone());}
  }
 }
 const blocks=new T.InstancedMesh(geoUnit,new T.MeshStandardMaterial({color:0xaa9076,roughness:.98}),stones.length);
 stones.forEach((v,i)=>{blocks.setMatrixAt(i,v);blocks.setColorAt(i,new T.Color().setScalar(.85+.13*((i*17)%19)/18));});blocks.computeBoundingSphere();blocks.receiveShadow=true;blocks.name='Zweireihige Pflanzsteinfassung am Giebel';G.add(blocks);
 const stems=[],colors=[];
 for(const [x,z,r,H,c] of [[294.22,-113.23,.51,.73,0x6a7448],[294.84,-112.26,.66,.92,0x54663f],[295.19,-111.19,.53,.74,0x626744],[294.00,-111.36,.40,.48,0x7e8652],[293.73,-112.49,.37,.46,0x65724c]]){
  for(let i=0;i<22;i++){
   const a=i*2.399963,dr=Math.sqrt((i+.5)/22)*.86*r,X=x+Math.sin(a)*dr,Z=z+Math.cos(a)*dr;
   oTmp.position.set(X,h(X,Z)+H*(.24+.32*(1-dr/r))+.13,Z);oTmp.rotation.set(.16,a,.24);oTmp.scale.set(r*.35,H*.38,r*.36);oTmp.updateMatrix();
   stems.push(oTmp.matrix.clone());colors.push(new T.Color(c).multiplyScalar(.82+.23*(i%9)/8));
  }
 }
 const foliage=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),leaf,stems.length);
 stems.forEach((v,i)=>{foliage.setMatrixAt(i,v);foliage.setColorAt(i,colors[i]);});foliage.computeBoundingSphere();foliage.receiveShadow=true;foliage.name='Unterschiedliche Sträucher im erhöhten Beet';G.add(foliage);
 return G;
}

function garden53({T,scene,h,terrainCover,streetMaterial}){
 const G=new T.Group();G.name='Hintere Straße · Gartenhang zwischen Garage und Westportal';scene.add(G);
 const plaster=streetMaterial('plastered_wall',1.72,.31,0xcac1ab);

 const grass=streetMaterial('grass_path_2',2.45,.42,0x819366);

 const cap=new T.MeshStandardMaterial({color:0x848582,roughness:.89});
 const metal=new T.MeshStandardMaterial({color:0x565956,roughness:.75,metalness:.25});
 const screen=new T.MeshStandardMaterial({color:0xc2c1b6,roughness:.85});
 const soil=new T.MeshStandardMaterial({color:0x655747,roughness:1,side:T.DoubleSide});
 const greens=[0x597946,0x44633b,0x70834a,0x485d30,0x786856,0x6a764a].map(x=>new T.Color(x));
 function skin(name,poly,mat,lift,repeat){
  const g=terrainCover(poly,lift,(x,z)=>[x/repeat,z/repeat]);
  const m=new T.Mesh(g,mat);m.name=name;m.receiveShadow=true;G.add(m);return m;
 }
 const westBed=[[256.18,-99.7],[257.42,-101.04],[258.54,-100.75],[259.63,-101.40],[260.03,-100.80],[261.05,-98.32],[262.23,-97.42],[261.63,-95.48],[257.16,-95.52]];
 const backBed=[[248.26,-90.62],[255.48,-90.35],[256.36,-91.52],[255.91,-93.14],[257.16,-95.52],[261.63,-95.48],[262.45,-93.34],[261.36,-89.04],[256.15,-87.52],[252.1,-88.50],[248.1,-89.70]];
 // Underlay covers the narrow transition strips without covering paving,
 // alley drainage or exposed aggregate; the court surface sits above it.
 skin('Zusammenhängende Grasdecke am unteren Hang',[[256.15,-104.10],[260.17,-104.38],[261.23,-103.08],[262.46,-100.37],[263.13,-97.58],[262.36,-94.5],[262.19,-89.43],[260.51,-86.70],[253.20,-86.67],[248.0,-89.10],[248.0,-90.62],[255.48,-90.35],[255.77,-94.00],[256.55,-95.48],[256.01,-98.46]],grass,.022,2.76);
 skin('Rasen am geneigten Westgarten',westBed,grass,.046,2.1);
 skin('Bodendecker-Hang hinter der Garage',backBed,grass,.043,2.4);
 skin('Mulchsaum an der Gartenkante',[[256.83,-99.81],[257.67,-100.58],[258.32,-100.42],[259.08,-99.17],[259.47,-98.2],[257.87,-97.05],[257.16,-95.72],[256.66,-95.74]],soil,.073,1.4);
 const line=[[256.58,-99.73],[257.29,-98.22],[257.57,-96.92],[257.32,-95.77]];
 const q=new T.Object3D(), masonry=[],covers=[],rails=[],bal=[];
 const store=(b,x,y,z,w,H,d,yaw)=>{q.position.set(x,y,z);q.rotation.set(0,yaw,0);q.scale.set(w,H,d);q.updateMatrix();b.push(q.matrix.clone());};
 for(let i=0;i<line.length;i++){
  const [x,z]=line[i],y=h(x,z);
  store(masonry,x,y+.33,z,.28,.74,.32,.11);
  store(covers,x,y+.725,z,.34,.075,.38,.11);
  if(i===line.length-1)continue;
  const [X,Z]=line[i+1],len=Math.hypot(X-x,Z-z),angle=-Math.atan2(Z-z,X-x);
  for(let k=0;k<4;k++){
   const t=(k+.5)/4,u=x+(X-x)*t,v=z+(Z-z)*t,Y=h(u,v);
   store(masonry,u,Y+.136,v,len/4+.018,.38,.19,angle);
   store(covers,u,Y+.343,v,len/4+.022,.045,.243,angle);
  }
  for(const height of [.52,.68]){
   const A=new T.Vector3(x,h(x,z)+height,z),B=new T.Vector3(X,h(X,Z)+height,Z),axis=B.clone().sub(A),C=A.clone().addScaledVector(axis,.5);
   q.position.copy(C);q.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),axis.clone().normalize());q.scale.set(axis.length(),.031,.033);q.updateMatrix();rails.push(q.matrix.clone());
  }
 }
 const privacy=[[260.20,-96.41],[261.48,-95.34],[262.20,-94.62]];
 for(let i=0;i<privacy.length-1;i++){
  const [x,z]=privacy[i],[X,Z]=privacy[i+1],len=Math.hypot(X-x,Z-z),yaw=-Math.atan2(Z-z,X-x);
  const a=(x+X)/2,b=(z+Z)/2,y=h(a,b);
  store(bal,a,y+.89,b,len-.04,.64,.045,yaw);
  store(rails,a,y+1.225,b,len,.032,.039,yaw);
 }
 for(const [x,z] of privacy)store(rails,x,h(x,z)+.73,z,.044,1.19,.046,0);
 const box=new T.BoxGeometry(1,1,1);
 function packed(name,geometry,mat,items,colors){
  const mesh=new T.InstancedMesh(geometry,mat,items.length);
  for(let i=0;i<items.length;i++){mesh.setMatrixAt(i,items[i]);if(colors)mesh.setColorAt(i,colors[i]);}
  mesh.name=name;mesh.receiveShadow=true;mesh.computeBoundingSphere();G.add(mesh);return mesh;
 }
 packed('Abgestufte Gartenmauer und Pfeiler',box,plaster,masonry);
 packed('Betonabdeckungen der Gartenmauer',box,cap,covers);
 packed('Stahlholme und schlanke Pfosten',box,metal,rails);
 packed('Heller Sichtschutz am erhöhten Garten',box,screen,bal);
 const leaves=[],colors=[],bark=new T.MeshStandardMaterial({color:0x5c4b38,roughness:1});
 let state=921317;const rnd=()=>{state=(Math.imul(state,1664525)+1013904223)|0;return (state>>>0)/4294967296;};
 function clump(x,z,w,H,col,n=25){
  const Y=h(x,z);
  for(let i=0;i<n;i++){
   const a=rnd()*Math.PI*2,r=Math.sqrt(rnd())*w*.83,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r,root=h(px,pz);
   const v=rnd(),h0=(.21+.53*v)*(1-.29*r/w),sz=w*(.27+rnd()*.23);
   store(leaves,px,Math.max(Y,root)+H*h0,pz,sz,H*(.22+.12*rnd()),sz*.83,a);
   colors.push(greens[col].clone().multiplyScalar(.76+.43*rnd()));
  }
 }
 for(const a of [[257.42,-98.68,.46,.54,1],[258.38,-99.45,.59,.56,2],[259.38,-100.2,.43,.45,0],[259.12,-97.39,.68,.78,3],[258.19,-96.4,.51,.73,1],[260.83,-97.41,.63,.66,0],[257.7,-94.55,.84,1.16,1],[259.1,-93.72,.89,1.06,2],[260.4,-92.77,.76,1.14,3],[256.48,-91.93,.74,.84,4]])clump(...a);
 // One branching tree present as a loose crown rather than a repeated avenue asset.
 const x=260.29,z=-99.22,y=h(x,z);
 function branch(a,b,r0,r1){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),m=new T.Mesh(new T.CylinderGeometry(r1,r0,v.length(),6),bark);
  m.position.copy(A).addScaledVector(v,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());m.name='Gartenbaum · Stamm und sichtbare Äste';m.castShadow=true;G.add(m);
 }
 branch([x,y-.035,z],[x+.07,y+2.37,z+.11],.119,.053);
 for(const [dx,dz,H] of [[-.67,-.39,2.88],[.54,-.48,3.02],[.64,.52,3.06],[-.40,.62,3.2],[.02,.08,3.99]]){
  branch([x+.02,y+1.44,z],[x+dx*.74,y+H-.44,z+dz*.74],.051,.019);
  for(let j=0;j<20;j++){
   const A=rnd()*Math.PI*2,r=Math.sqrt(rnd())*.66,k=rnd();
   store(leaves,x+dx+r*Math.cos(A),y+H+k*.79,z+dz+r*Math.sin(A),.20+.26*rnd(),.18+.28*rnd(),.20+.29*rnd(),A);
   colors.push(greens[0].clone().multiplyScalar(.70+.58*rnd()));
  }
 }
 packed('Einzeln verteilte Blattgruppen · Sträucher und Krone',new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:.96}),leaves,colors);
 return G;
}

function garage52({T,scene,city,h,xy,roads,terrainCover,streetMaterial}){
 const row=city.find(b=>b[0]==='DEBW_001000rZDcX');if(row?.[3]?.[4]?.[0]!==2)return;
 const [ax,top,az,bx,,bz]=row[3][0][1][0],W=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/W,uz=(bz-az)/W;
 const depth=(row[3][2][1][0][2]-az)*ux;
 const P=(u,y,v)=>[ax+ux*u+uz*v,y,az+uz*u-ux*v];
 const G=new T.Group();G.name='Hintere Straße · Doppelgarage mit gepflasterter Zufahrt';scene.add(G);
 const floor=(u,v)=>{const [x,,z]=P(u,0,v);return h(x,z);};
 const plaster=streetMaterial('plastered_wall',1.72,.27,0xe3e1d8),baseM=new T.MeshStandardMaterial({color:0x9c9b8c,roughness:.93});
 const frameM=new T.MeshStandardMaterial({color:0x30383c,roughness:.64,metalness:.27});
 const dark=new T.MeshStandardMaterial({color:0x393e43,roughness:.56,metalness:.18});
 const dark2=new T.MeshStandardMaterial({color:0x454a4e,roughness:.58,metalness:.16});
 const lock=new T.MeshStandardMaterial({color:0x9ca39e,metalness:.57,roughness:.40});
 const glass=new T.MeshStandardMaterial({color:0x465b63,roughness:.27,metalness:.19});
 const roofM=streetMaterial('asphalt_04',2.45,.30,0x776e62);
 const ext=plaster.clone();ext.side=T.DoubleSide;
 function poly(name,coords,Ys,material){
  const pos=[],uv=[],indices=T.ShapeUtils.triangulateShape(coords.map(([u,v])=>new T.Vector2(u,v)),[]);
  for(const tri of indices)for(const i of tri){const [u,v]=coords[i];pos.push(...P(u,Ys[i],v));uv.push(u/1.72,v/1.72);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,material);mesh.name=name;mesh.receiveShadow=true;G.add(mesh);return mesh;
 }
 function box(name,u,y,v,w,ht,d,mat,yaw=0){const m=new T.Mesh(new T.BoxGeometry(w,ht,d),mat);m.position.set(...P(u,y,v));m.rotation.y=-Math.atan2(uz,ux)+yaw;m.name=name;m.receiveShadow=true;G.add(m);return m;}
 function wall(name,u0,u1,v,lo){
  const s=new T.Shape();s.moveTo(u0,lo);s.lineTo(u1,lo);s.lineTo(u1,top);s.lineTo(u0,top);s.closePath();return s;
 }
 const footA=Math.max(14.20,floor(1.70,.18)+.069),footB=Math.max(14.28,floor(4.79,.18)+.069),doors=[[1.66,2.50,footA],[4.84,2.61,footB]];
 const facade=wall('front',0,W,0,13.50);
 for(const [u,w,y] of doors){
  const p=new T.Path();p.moveTo(u-w/2,y-.08);p.lineTo(u-w/2,y+2.13);p.lineTo(u+w/2,y+2.13);p.lineTo(u+w/2,y-.08);p.closePath();facade.holes.push(p);
 }
 const shape=new T.ExtrudeGeometry(facade,{depth:.155,bevelEnabled:false});
 const facing=new T.Mesh(shape,ext);facing.name='Garage · heller Putz mit zwei echten Toröffnungen';facing.position.set(...P(0,0,-.116));facing.rotation.y=Math.atan2(-uz,ux);facing.receiveShadow=true;G.add(facing);
 for(const [i,[u,w,y]] of doors.entries()){
  box(i===0?'Garage · linkes Tor zurückgesetzt':'Garage · rechtes Tor zurückgesetzt',u,y+1.009,-.071,w-.08,2.085,.054,i===0?dark:dark2);
  for(const s of [-1,1])box('Metallzarge',u+s*(w/2-.022),y+1.04,-.015,.057,2.17,.085,frameM);
  box('Metallsturz',u,y+2.105,-.017,w,.061,.084,frameM);
  for(let k=1;k<=4;k++)box('Waagerechte Torfuge',u,y+k*.413,-.038,w-.11,.008,.006,frameM);
  box('Torgriff',u-(i===0?-.37:.37),y+.827,-.036,.123,.032,.04,lock);
  box('Schwellenplatte',u,y-.022,.003,w-.018,.043,.67,baseM);
 }
 const sidePos=[],sideUv=[];
 function sidePatch(A,B,C,D){
  for(const [u,y,v] of [A,B,C,A,C,D]){sidePos.push(...P(u,y,v));sideUv.push((Math.abs(u)<.01||Math.abs(u-W)<.01?v:u)/1.72,y/1.72);}
 }
 // West wall with recessed opening visible at the far side of the photo.
 const lo=13.50,cut=-3.85,end=cut-.61,by0=15.12,by1=16.09;
 for(const [v0,v1,y0,y1] of [[-depth,end,lo,top],[cut,0,lo,top],[end,cut,lo,by0],[end,cut,by1,top]])sidePatch([0,y0,v0],[0,y0,v1],[0,y1,v1],[0,y1,v0]);
 sidePatch([W,lo,0],[W,lo,-depth],[W,top,-depth],[W,top,0]);sidePatch([0,lo,-depth],[W,lo,-depth],[W,top,-depth],[0,top,-depth]);
 const walls=new T.BufferGeometry();walls.setAttribute('position',new T.Float32BufferAttribute(sidePos,3));walls.setAttribute('uv',new T.Float32BufferAttribute(sideUv,2));walls.computeVertexNormals();
 const wallMesh=new T.Mesh(walls,ext);wallMesh.name='Garage · Seitenwände und schmale Fensternische';wallMesh.receiveShadow=true;G.add(wallMesh);
 const windowZ=cut-.305;
 box('Garage · Seitenfenster',.042,(by0+by1)/2,windowZ,.087,.90,.55,glass);
 for(const v of [end,cut])box('Seitenfensterrahmen',-.011,(by0+by1)/2,v,.13,1.00,.063,lock);
 for(const y of [by0,by1])box('Seitenfensterprofil',-.011,y,windowZ,.13,.057,.65,lock);
 const roofExt=roofM.clone();roofExt.side=T.DoubleSide;
 poly('Garage · nahezu flaches Dach',[[-.22,.21],[W+.22,.21],[W+.26,-depth-.13],[-.20,-depth-.13]],[top+.045,top+.045,top+.106,top+.106],roofExt).castShadow=true;
 box('Dunkle Dachblende entlang der Einfahrt',W/2,top-.036,.205,W+.45,.156,.085,frameM);
 box('Seitliche Dachblende',-.211,top-.019,-depth/2,.087,.153,depth+.30,frameM);
 const pipeX=W-.11,low=floor(pipeX,.18)+.03;
 const pipe=new T.Mesh(new T.CylinderGeometry(.036,.039,top-low-.10,10),frameM);
 pipe.position.set(...P(pipeX,(top+low-.10)/2,.118));pipe.name='Fallrohr am rechten Eck';G.add(pipe);

 const r=roads[189],points=r.points.slice(1,4).map(xy),[a,b,c]=points;
 const road=x=>{const [p,q]=x<=b[0]?[a,b]:[b,c],m=(q[1]-p[1])/(q[0]-p[0]);return p[1]+(x-p[0])*m;};
 const front=(u,v)=>{const [x,,z]=P(u,0,v);return [x,z];};
 const slope1=(b[1]-a[1])/(b[0]-a[0]),slope2=(c[1]-b[1])/(c[0]-b[0]);
 const loEdge=(r.width??5)*.5*Math.hypot(slope1,1),hiEdge=(r.width??5)*.5*Math.hypot(slope2,1);
 const join=b[0]+(hiEdge-loEdge)/(slope1-slope2),edge=x=>b[1]+(x-b[0])*(x<join?slope1:slope2)+(x<join?loEdge:hiEdge);
 const pts=[[245,road(245)+2.77],[249.20,road(249.20)+2.79],[249.20,edge(249.20)+.005],[join,edge(join)+.005],[255.8,edge(255.8)+.005],[255.8,road(255.8)+2.82],[259.85,road(259.85)+2.82],[259.9,-104.62],[260.13,-103.90],[259.7836,-103.0965],[260.2361,-101.4890],[258.24,-101.80],[256.15,-102.72],front(W+.22,-.027),front(-.09,-.027),[248.95,-101.35],[247.1,-103.64],[245,-104.17]];
 const height=(x,z)=>{
  const u=(x-ax)*ux+(z-az)*uz,v=(x-ax)*uz-(z-az)*ux,near=1-T.MathUtils.smoothstep(v,.14,2.65);
  const target=T.MathUtils.lerp(footA,footB,T.MathUtils.smoothstep(u,1.65,4.84));
  return T.MathUtils.lerp(h(x,z)+T.MathUtils.lerp(.036,.073,T.MathUtils.smoothstep(z-edge(x),.008,.41)),target,near);
 };
 const uv=(x,z)=>[((x-ax)*ux+(z-az)*uz)/1.28,((x-ax)*uz-(z-az)*ux)/1.28];
 const apron=terrainCover(pts,.075,uv),pa=apron.attributes.position;
 for(let i=0;i<pa.count;i++)pa.setY(i,height(pa.getX(i),pa.getZ(i)));
 apron.computeVertexNormals();const pavement=new T.Mesh(apron,streetMaterial('concrete_pavers',1.28,.32,0xcac8bd));
 pavement.name='Garage · durchgehende Pflasterrampe bis zum Straßenrand';pavement.receiveShadow=true;G.add(pavement);
 const grid=[],gray=new T.MeshStandardMaterial({color:0x6d716c,roughness:.92,side:T.DoubleSide});
 for(const v of [4.1,5.63]){
  for(let i=0;i<33;i++){
   const u=.18+i*.190,slots=[[u,v],[u+.12,v+.045],[u+.12,v+.18],[u,v+.147]];
   const corners=slots.map(([u,v])=>{const [x,z]=front(u,v);return [x,height(x,z)+.009,z];});
   for(const i of [0,1,2,0,2,3])grid.push(...corners[i]);
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(grid,3));geo.computeVertexNormals();
 const drainage=new T.Mesh(geo,gray);drainage.name='Zwei Drainpflasterstreifen in der Einfahrt';G.add(drainage);
 // Photo shows a tall dark green screen on the far west side. Keep it
 // behind the door line so neither garage passage is occluded.
 const leaves=[],leafColors=[],tmp=new T.Object3D();
 const addLeaf=(x,y,z,sx,sy,sz,t)=>{
  tmp.position.set(x,y,z);tmp.rotation.set(t*.37,t*.9,0);
  tmp.scale.set(sx,sy,sz);tmp.updateMatrix();leaves.push(tmp.matrix.clone());
  leafColors.push(new T.Color(0x456036).multiplyScalar(.69+.40*(.5+.5*Math.sin(1.7*t))));
 };
 const ridge=[
  [247.73,-92.96,2.38,.49],[247.75,-92.12,2.54,.50],[247.77,-91.30,2.18,.48],[247.93,-90.39,1.97,.46]
 ];
 for(const [a,[x,z,H,R]] of ridge.entries()){
  const y=h(x,z);
  for(let i=0;i<34;i++){
   const k=i*Math.PI*.763+a*.82,t=(i+1)/35,xr=R*(1.03-.35*t);
   addLeaf(x+Math.cos(k)*xr*.70,y+H*t,z+Math.sin(k)*xr*.75,.25+.045*Math.sin(i),.25+.045*Math.cos(i),.34,k);
  }
  addLeaf(x,y+H*.55,z,R*.92,H*.46,R*.86,a+.7);
 }
 const clumps=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:.95}),leaves.length);
 for(let i=0;i<leaves.length;i++){clumps.setMatrixAt(i,leaves[i]);clumps.setColorAt(i,leafColors[i]);}
 clumps.name='Dunkle geschnittene Hecke am Garagenrand';clumps.computeBoundingSphere();clumps.receiveShadow=true;G.add(clumps);

 return G;
}

function roofSt51({T,scene,city,streetMaterial}){
 const row=city.find(b=>b[0]==='DEBW_001000c21st');
 if(row?.[3]?.[13]?.[0]!==2)return;
 const eave=row[3][13][1][0].slice(12,15),ridge0=row[3][13][1][0].slice(9,12),ridge1=row[3][13][1][0].slice(6,9);
 const A=new T.Vector3(...ridge0),U=new T.Vector3(...ridge1).sub(A).normalize(),E=new T.Vector3(...eave).sub(A);
 const D=new T.Vector3(E.x,0,E.z).addScaledVector(U,-E.dot(U)).normalize(),width=E.dot(D), drop=(A.y-eave[1])/width;
 const pos=(u,v,y)=>new T.Vector3(A.x+U.x*u+D.x*v,y,A.z+U.z*u+D.z*v);
 const plane=(u,v,lift=0)=>pos(u,v,A.y-v*drop+lift);
 const g=new T.Group();g.name='c21st · Westdach mit Gaube, Kamin und Solarfeldern';scene.add(g);
 const views={tile:streetMaterial('roof_tiles_14',1.72,.47,0x966f60),cheek:new T.MeshStandardMaterial({color:0x797d80,roughness:.87}),
  trim:new T.MeshStandardMaterial({color:0xe9e9df,roughness:.65}),glass:new T.MeshStandardMaterial({color:0x466171,roughness:.24,metalness:.27}),
  shade:new T.MeshStandardMaterial({color:0x302d28,roughness:.85}),flash:new T.MeshStandardMaterial({color:0x666d6a,roughness:.63,metalness:.26})};
 const materialPanels=new T.MeshStandardMaterial({vertexColors:true,metalness:.43,roughness:.28,side:T.DoubleSide});
 const materialFrames=new T.MeshStandardMaterial({color:0x596669,metalness:.48,roughness:.48,side:T.DoubleSide});
 const frames=[],panels=[],colors=[];
 function quad(list,a,b,c,d){for(const p of [a,b,c,a,c,d])list.push(p.x,p.y,p.z);}
 function body(name,list,material,uv=false,col=null){
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(list,3));
  if(uv)geom.setAttribute('uv',new T.Float32BufferAttribute(list.flatMap((v,i)=>i%3===0?[v/1.72,(list[i+2]+list[i+1]*.29)/1.72]:[]),2));
  if(col)geom.setAttribute('color',new T.Float32BufferAttribute(col,3));geom.computeVertexNormals();
  const mesh=new T.Mesh(geom,material);mesh.name=name;mesh.receiveShadow=true;g.add(mesh);return mesh;
 }
 const specs=[];
 function field(start,top,cols,rows,override){
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   if(override && !override(i,j))continue;
   specs.push([start+1.062*i,top+j*.832]);
  }
 }
 field(.36,.43,4,4,(i,j)=>!(i===3&&j===3));
 field(8.13,.53,3,2,(i,j)=>!(i===2&&j===1));
 field(9.18,3.10,2,1);
 for(const [index,[u,v]] of specs.entries()){
  const w=1.032,d=.805,B=[plane(u,v,.084),plane(u+w,v,.084),plane(u+w,v+d,.084),plane(u,v+d,.084)];
  quad(frames,...B);
  const F=B.map(p=>p.clone().add(new T.Vector3(0,-.074,0)));
  for(let i=0;i<4;i++){const j=(i+1)%4;quad(frames,B[i],B[j],F[j],F[i]);}
  for(let r=0;r<5;r++)for(let k=0;k<6;k++){
   const H=.012,k0=u+.027+(w-.054)*k/6,k1=u+.027+(w-.054)*(k+1)/6-H,v0=v+.027+(d-.054)*r/5,v1=v+.027+(d-.054)*(r+1)/5-H*.68;
   quad(panels,plane(k0,v0,.094),plane(k1,v0,.094),plane(k1,v1,.094),plane(k0,v1,.094));
   const col=new T.Color(index<15?0x344c61:0x395265).multiplyScalar(.93+.11*((index*13+r*7+k*3)%17)/16);
   for(let p=0;p<6;p++)colors.push(col.r,col.g,col.b);
  }
 }
 body('Solarmodule · einzelne Rahmen und Seiten',frames,materialFrames);
 body('Solarmodule · einzeln modellierte Zellfelder',panels,materialPanels,false,colors);
 const u=6.25,half=1.59,front=4.16,base=plane(u,front).y+.079,wallTop=24.29,apex=25.67,tail=(A.y-apex)/drop;
 const l=u-half,r=u+half;
 const cheek=views.cheek.clone();cheek.side=T.DoubleSide;
 const left=pos(l,front,wallTop),right=pos(r,front,wallTop),L=pos(l,front,base-.17),R=pos(r,front,base-.17),P=pos(u,front,apex-.08);
 const cheekTail=(A.y-wallTop)/drop;
 const lTail=pos(l,cheekTail,wallTop),rTail=pos(r,cheekTail,wallTop),ridgeBack=pos(u,Math.max(.15,tail-.065),apex);
 const cheeks=[];quad(cheeks,L,left,lTail,plane(l,cheekTail,-.08));quad(cheeks,R,plane(r,cheekTail,-.08),rTail,right);
 cheeks.push(...L,...R,...right,...L,...right,...left,...left,...right,...P);
 body('Gaube · geschlossene Seiten und Stirn',cheeks,cheek);
 const dr=[];quad(dr,pos(u,front+.16,apex+.047),pos(l-.12,front+.16,wallTop+.04),pos(l-.12,cheekTail-.11,wallTop+.04),ridgeBack);
 quad(dr,pos(r+.12,front+.16,wallTop+.04),pos(u,front+.16,apex+.047),ridgeBack,pos(r+.12,cheekTail-.11,wallTop+.04));
 const tm=views.tile.clone();tm.side=T.DoubleSide;body('Gaube · zwei geneigte Ziegelflächen',dr,tm,true).castShadow=true;
 const top=x=>wallTop+(apex-wallTop)*(1-Math.abs(x-u)/half)-.20;
 const glazing=[],borders=[],addFrame=(a,b,w=.045)=>{
  const d=b.clone().sub(a).normalize(), cross=new T.Vector3().crossVectors(D,d).setLength(w*.5);
  quad(borders,a.clone().add(cross),a.clone().sub(cross),b.clone().sub(cross),b.clone().add(cross));
 };
 for(let i=0;i<4;i++){
  const a=l+.16+i*(2*half-.32)/4,b=l+.16+(i+1)*(2*half-.32)/4,gap=.047,y=base+.31;
  const V=[pos(a+gap,front+.026,y),pos(b-gap,front+.026,y),pos(b-gap,front+.026,top(b-gap)),pos(a+gap,front+.026,top(a+gap))];
  quad(glazing,...V);
  for(let j=0;j<4;j++)addFrame(V[j].clone().addScaledVector(D,.014),V[(j+1)%4].clone().addScaledVector(D,.014));
 }
 const glass=views.glass.clone();glass.side=T.DoubleSide;
 const white=views.trim.clone();white.side=T.DoubleSide;
 body('Gaube · vier verglaste Felder',glazing,glass);
 body('Gaube · helle Fensterprofile',borders,white);
 const placeBox=(name,u,v,y,w,H,d,mat)=>{
  const o=new T.Mesh(new T.BoxGeometry(w,H,d),mat);o.position.copy(pos(u,v,y));o.rotation.y=-Math.atan2(U.z,U.x);o.name=name;o.castShadow=true;o.receiveShadow=true;g.add(o);return o;
 };
 placeBox('Kamin am First',4.90,-.18,26.44,.55,1.29,.50,views.cheek);
 placeBox('Kaminabdeckung',4.90,-.18,27.12,.66,.085,.61,views.flash);
 return g;
}

function houseSt48({T,scene,city,h,streetMaterial}){
 const row=city.find(e=>e[0]==='DEBW_001000c21st');
 if(!row)return;
 const [,[[ax,ay,az,bx,by,bz,cx,cy,cz,dx,dy,dz]]]=row[3][4];
 const A=[ax,ay,az],B=[bx,by,bz],D=[dx,dy,dz];
 const len=Math.hypot(B[0]-A[0],B[2]-A[2]), ux=(B[0]-A[0])/len,uz=(B[2]-A[2])/len;
 const root=new T.Group();
 root.name='Hintere Straße · c21st · Westfassade mit Eingangsportal';
 root.position.set(B[0],D[1],B[2]);
 root.rotation.y=Math.atan2(uz,-ux);
 // Local +z faces out towards the road.
 scene.add(root);
 const plaster=streetMaterial('plastered_wall',2.45,.36,0xddd8cd);
 const trim=new T.MeshStandardMaterial({color:0xf1eee4,roughness:.74});
 const pane=new T.MeshStandardMaterial({color:0x344954,roughness:.26,metalness:.18});
 const sandstone=new T.MeshStandardMaterial({color:0xb8ab96,roughness:.9});
 const dark=new T.MeshStandardMaterial({color:0x514942,roughness:.92});
 const tile=streetMaterial('roof_tiles_14',1.72,.44,0x69625b);
 const groups=new Map(),tmp=new T.Object3D();
 const box=(x,y,z,w,ht,d,mat,name)=>{
  if(/Fenster|Rahmenquerstück|Mittelpfosten/.test(name)){tmp.position.set(x,y,z);tmp.scale.set(w,ht,d);tmp.updateMatrix();if(!groups.has(mat))groups.set(mat,[]);groups.get(mat).push(tmp.matrix.clone());return;}
  const mesh=new T.Mesh(new T.BoxGeometry(w,ht,d),mat);
  mesh.position.set(x,y,z);mesh.name=name;mesh.receiveShadow=true;root.add(mesh);return mesh;
 };
 const shape=new T.Shape();
 shape.moveTo(0,.05);shape.lineTo(len,.05);shape.lineTo(len,A[1]-D[1]-.02);shape.lineTo(0,B[1]-D[1]-.02);shape.closePath();
 const opening=(x,y,w,ht)=>{
  const p=new T.Path();
  p.moveTo(x-w/2,y);p.lineTo(x-w/2,y+ht);p.lineTo(x+w/2,y+ht);p.lineTo(x+w/2,y);p.closePath();shape.holes.push(p);
 };
 const wins=[.84,2.35,3.96,5.49].map(x=>[x,4.43,.88,1.26]);
 wins.push([4.39,1.12,.91,1.19],[5.53,1.12,.86,1.19]);
 for(const r of wins)opening(...r);
 const mx=len*.44;
 root.updateMatrixWorld(true);
 const footGround=(x,z)=>{const w=root.localToWorld(new T.Vector3(x,0,z));return h(w.x,w.z)-root.position.y;};
 const ground=footGround(mx,.76), stepTop=ground+.22, lift=Math.max(0,stepTop-.22);
 opening(mx,.22+lift,1.22,2.4);
 const faceG=new T.ExtrudeGeometry(shape,{depth:.125,bevelEnabled:false});
 const face=new T.Mesh(faceG,plaster);
 face.position.z=.004;face.name='c21st · Putz mit Öffnungen an der Westfassade';
 face.receiveShadow=true;root.add(face);
 for(const [x,y,w,ht] of wins){
  box(x,y+ht/2,.021,w-.06,ht-.06,.026,pane,'c21st · zurückgesetztes Fenster');
  for(const s of [-1,1])box(x+s*(w/2-.035),y+ht/2,.107,.079,ht,.065,trim,'c21st · Fensterrahmen');
  for(const v of [y+.035,y+ht-.035])box(x,v,.107,w,.077,.064,trim,'c21st · Rahmenquerstück');
  box(x,y+ht/2,.075,.045,ht-.1,.043,trim,'c21st · Mittelpfosten');
  box(x,y-.05,.165,w+.20,.083,.30,sandstone,'c21st · Fensterbank');
 }
 box(mx,1.42+lift,.022,1.17,2.37,.028,dark,'c21st · Haustür');
 for(const s of [-1,1])box(mx+s*.624,1.42+lift,.13,.11,2.45,.14,trim,'c21st · Türlaibung');
 box(mx,2.68+lift,.13,1.36,.12,.17,trim,'c21st · Türsturz');
 box(mx,stepTop-.12,.76,1.67,.24,1.47,sandstone,'c21st · Eingangsplateau');
 box(mx,stepTop-.255,1.615,1.72,.23,.47,sandstone,'c21st · untere Eingangsstufe');
 const e=2.92+lift,depth=1.56,half=1.0, ridge=e+.56;
 const P=[mx-half,e,.09],Q=[mx+half,e,.09],R=[mx+half,e,depth],S=[mx-half,e,depth],J=[mx-.46,ridge,.65],K=[mx+.46,ridge,.65];
 const arr=[P,Q,K,P,K,J,Q,R,K,R,S,J,R,J,K,S,P,J].flat();
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(arr,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(arr.flatMap((v,i)=>i%3===0?[v/1.72,(arr[i+2]+arr[i+1]*.25)/1.72]:[]),2));
 geo.computeVertexNormals();
 const mat=tile.clone();mat.side=T.DoubleSide;
 const hood=new T.Mesh(geo,mat);hood.name='c21st · kleines Walmdach über dem Eingang';hood.castShadow=true;root.add(hood);
 box(mx,2.87+lift,.81,2.08,.12,1.55,dark,'c21st · hölzerner Dachanschluss');
 const foot=stepTop-.005;
 box(mx+.79,(e+foot)/2,1.41,.10,e-foot, .10,dark,'c21st · schlanker Vorbaupfosten');
 porchSt50({T,root,mx,e,depth,half,foot});
 // The fifth upper window belongs to the inset western return, not the north gable.
 const pts=row[3][5][1][0],near=new T.Vector3((pts[0]+pts[3])*.5,D[1]+5.055,(pts[2]+pts[5])*.5);
 near.add(new T.Vector3(uz,0,-ux).multiplyScalar(.048));
 const wgroup=new T.Group();wgroup.name='c21st · oberes Fenster am seitlichen Versatz';wgroup.position.copy(near);wgroup.rotation.y=root.rotation.y;scene.add(wgroup);
 const wb=(x,y,z,w,H,d,mat)=>{const m=new T.Mesh(new T.BoxGeometry(w,H,d),mat);m.position.set(x,y,z);wgroup.add(m);};
 wb(0,0,.03,.77,1.18,.047,pane);
 for(const q of [-1,1]){wb(q*.40,0,.04,.071,1.26,.105,trim);wb(0,q*.61,.04,.83,.070,.105,trim);}
 wb(0,0,.07,.040,1.15,.027,trim);wb(0,-.669,.068,1.03,.076,.24,sandstone);
 const unit=new T.BoxGeometry();
 for(const [mat,transforms] of groups){
  const mesh=new T.InstancedMesh(unit,mat,transforms.length);
  mesh.name='c21st · Fensterdetails gruppiert';mesh.receiveShadow=true;
  transforms.forEach((v,i)=>mesh.setMatrixAt(i,v));mesh.computeBoundingSphere();root.add(mesh);
 }
 return root;
}

function houseSy48({T,scene,city,h,streetMaterial}){
 if(!city.some(row=>row[0]==='DEBW_001000c21sy'))return;
 const G=new T.Group();G.name='Hintere Straße · Weißer Giebel mit zwei Holzbalkonen';scene.add(G);
 const x=252.56,z=-122.48,L=Math.hypot(2.11,7.87),ux=2.11/L,uz=7.87/L,nx=-uz,nz=ux;
 const at=(u,y,v)=>[x+ux*u+nx*v,y,z+uz*u+nz*v];
 const plaster=streetMaterial('plastered_wall',2.45,.34,0xe5e0d1), mats={
  wood:new T.MeshStandardMaterial({color:0x493e37,roughness:.89}),
  edge:new T.MeshStandardMaterial({color:0x5c5145,roughness:.91}),
  concrete:new T.MeshStandardMaterial({color:0xb0a796,roughness:.96}),
  frame:new T.MeshStandardMaterial({color:0xd9d3c7,roughness:.84}),
  glass:new T.MeshStandardMaterial({color:0x485152,roughness:.31,metalness:.1}),
  door:new T.MeshStandardMaterial({color:0xd7d5cb,roughness:.89}),
  groove:new T.MeshStandardMaterial({color:0xb1b1a9,roughness:.93}),
  leaf:new T.MeshStandardMaterial({color:0x465f31,roughness:.96}),
  flower:new T.MeshStandardMaterial({color:0xa94742,roughness:.91})
 };
 const buckets=new Map(), dummy=new T.Object3D();
 function item(k,u,y,d,w,hh,t,r=0){
  const b=buckets.get(k)||[];
  dummy.position.set(...at(u,y,d));dummy.scale.set(w,hh,t);dummy.rotation.set(0,-Math.atan2(uz,ux)+r,0);dummy.updateMatrix();b.push(dummy.matrix.clone());buckets.set(k,b);
 }
 const shell=[[[0,15.015],[L,15.015],[L,21.86]],[[0,15.015],[L,21.86],[0,21.82]],[[0,21.82],[L,21.86],[L*.5,24.84]]];
 const pos=[],uv=[];
 for(const face of shell)for(const [u,y] of face){pos.push(...at(u,y,.041));uv.push(u/2.45,y/2.45);}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
 const wall=new T.Mesh(geo,plaster);wall.receiveShadow=true;G.add(wall);
 const C=L/2;
 function glazing(u,y,w,H){
  item('edge',u,y,.048,w+.12,H+.1,.061);
  item('frame',u,y,.086,w,H,.06);
  item('glass',u,y,.122,w-.12,H-.135,.028);
  item('frame',u,y,.141,.031,H-.07,.035);
  item('concrete',u,y-H/2-.025,.115,w+.17,.075,.22);
 }
 function balcony(y,w,base,flowered){
  const depth=1.32,left=C-w/2,right=C+w/2;
  item(base,C,y-.075,depth/2,w+.10,.17,depth);
  item('edge',C,y+.88,depth,w+.055,.087,.10);
  for(let i=0;i<5;i++){
   const Y=y+.18+i*.136;
   item('wood',C,Y,depth,w,.104,.052);
   for(const u of [left,right])item('wood',u,Y,depth*.53,depth*.97,.104,.047,Math.PI*.5);
  }
  for(const u of [left,C,right])item('edge',u,y+.43,depth,.065,.95,.083);
  if(flowered)for(const u of [C-1.42,C-.48,C+.48,C+1.42]){
    item('edge',u,y+.66,depth+.092,.59,.22,.21);
    for(let i=0;i<7;i++){
     const a=u+(i-3)*.074,k=(i*17)%7;
     item('leaf',a,y+.82+k*.013,depth+.12,.165,.20,.21,k);
     if(i%3!==0)item('flower',a+.016,y+.95+k*.011,depth+.145,.113,.11,.14,k);
    }
  }
 }
 balcony(21.33,5.25,'wood',false);
 balcony(18.48,5.75,'concrete',true);
 for(const u of [C-1.23,C+1.23]){glazing(u,22.43,1.08,1.58);glazing(u,19.65,1.08,1.86);}
 const gy=Math.max(15.10,h(...at(C,0,.1).filter((_,i)=>i!==1))+.025)+1.11;
 item('edge',C,gy,.086,2.77,2.29,.082);
 item('door',C,gy,.141,2.66,2.19,.062);
 // The Street View front has a light double door, two striped valances and a closed shutter.
 item('groove',C,gy,.177,.024,2.12,.014);
 for(const u of [C-.16,C+.16])item('edge',u,gy-.10,.189,.035,.15,.043);
 mats.awningA=new T.MeshStandardMaterial({color:0xcfbc91,roughness:1});
 mats.awningB=new T.MeshStandardMaterial({color:0x9a7046,roughness:1});
 mats.shutter=new T.MeshStandardMaterial({color:0xbab9ad,roughness:.88});
 for(const [u,y,w,d] of [[C,23.21,3.54,.48],[C+.44,20.55,3.2,.60]]){
  const N=32;
  for(let i=0;i<N;i++){const a=u+w*((i+.5)/N-.5),k=i%3?'awningA':'awningB';
   item(k,a,y-d*.18,.15+d/2,w/N+.003,.042,d);
   item(k,a,y-d*.18-.064,.15+d,w/N+.003,.105+(i%3===1?.028:0),.033);}
  item('edge',u,y-d*.18+.022,.15+d,w+.075,.046,.054);
 }
 const u=C-1.23;
 item('shutter',u,19.65,.145,.92,1.69,.035);
 for(let i=0;i<24;i++)item('groove',u,18.86+i*.066,.168,.9,.011,.018);

 const box=new T.BoxGeometry(1,1,1), flora=new T.IcosahedronGeometry(1,0);
 for(const [k,rows] of buckets){const mesh=new T.InstancedMesh(k==='leaf'||k==='flower'?flora:box,mats[k],rows.length);rows.forEach((v,i)=>mesh.setMatrixAt(i,v));mesh.computeBoundingSphere();mesh.receiveShadow=true;G.add(mesh);}
 return G;
}

function houseSr48({T,scene,city,h,streetMaterial}){
 const b=city.find(o=>o[0]==='DEBW_001000c21sr');if(!b)return;
 const f=b[3][5][1][0],p=b[3][0][1][0],ax=f[0],az=f[2],bx=f[3],bz=f[5],dx=bx-ax,dz=bz-az,L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,nx=uz,nz=-ux;
 const lo=Math.min(f[7],f[10]),e=(f[1]+f[4])*.5,split=20.56,peak=p[7],center=(p[6]-ax)*ux+(p[8]-az)*uz;
 const g=new T.Group();g.name='Hintere Straße · grau verbretterter Straßengiebel';scene.add(g);
 const Y=u=>u<center?f[1]+(peak-f[1])*u/center:f[4]+(peak-f[4])*(L-u)/(L-center);
 const X=(u,y,v)=>[ax+ux*u+nx*v,y,az+uz*u+nz*v];
 const rough=streetMaterial('plastered_wall',1.72,.44,0xd4d0c3),pale=new T.MeshStandardMaterial({color:0xb5b3a5,roughness:.92,side:T.DoubleSide});
 const quad=(out,uv,pts,v)=>{for(const i of [0,1,2,0,2,3]){const [u,y]=pts[i];out.push(...X(u,y,v));uv.push(u/1.72,y/1.72);}};
 const plaster=[],uv=[];
 for(let k=0;k<16;k++){const a=.015+(L-.03)*k/16,c=.015+(L-.03)*(k+1)/16,floor=u=>{const [x,,z]=X(u,0,.03);return Math.min(lo,h(x,z)-.025);};quad(plaster,uv,[[a,floor(a)],[c,floor(c)],[c,split],[a,split]],.028);}
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(plaster,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.computeVertexNormals();const shell=new T.Mesh(geom,rough);shell.name='Durchgehender rauer heller Putz';shell.receiveShadow=true;g.add(shell);
 const windows=[{u:L*.31,y:21.56,w:.78,H:.83},{u:L*.70,y:21.64,w:.72,H:.87}];
 const frames=[],glass=[],sills=[],timberPos=[],timberCol=[];
 function box(store,u,y,n,w,H,D,c){store.push([u,y,n,w,H,Math.min(D,.062),c]);}
 function prism(poly,back,front,color,shade){
  function tri(a,b,c,light){for(const [u,y,v] of [a,b,c]){timberPos.push(...X(u,y,v));const s=light*shade(u,y);timberCol.push(color.r*s,color.g*s,color.b*s);}}
  const up=poly.map(([u,y])=>[u,y,front]),dn=poly.map(([u,y])=>[u,y,back]);
  for(let i=1;i<poly.length-1;i++){tri(up[0],up[i+1],up[i],1);tri(dn[0],dn[i],dn[i+1],.72);}
  for(let i=0;i<poly.length;i++){const j=(i+1)%poly.length;tri(up[i],up[j],dn[j],.73);tri(up[i],dn[j],dn[i],.73);}
 }
 const count=Math.ceil(L/.128),W=L/count;
 for(let i=0;i<count;i++){
  const a=i*W+.004,d=(i+1)*W-.004;
  const cuts=[a,d,center,...windows.flatMap(w=>[w.u-w.w/2-.008,w.u+w.w/2+.008])].filter(u=>u>=a&&u<=d).sort((a,b)=>a-b);
  const mix=.5+.5*Math.sin(i*12.98),tone=.203+.081*mix+.035*Math.sin(i*.62);
  const color=new T.Color().setRGB(tone*.92,tone*.98,tone);
  const shade=(u,y)=>.83+.18*T.MathUtils.smoothstep(y,split,split+.40)+.038*Math.sin(i*3.217+y*6.23)+.018*Math.cos(y*13.7+u*5);
  for(let j=1;j<cuts.length;j++){
   const l=cuts[j-1],r=cuts[j];if(r-l<.001)continue;
   const opening=windows.find(w=>Math.abs((l+r)*.5-w.u)<w.w/2+.008);
   const runs=opening?[[split,opening.y-opening.H/2],[opening.y+opening.H/2,Infinity]]:[[split,Infinity]];
   const front=.037+.008*mix;
   for(const [bottom,cap] of runs){
    let x=l,z=r;
    let yl=Math.min(Y(x)-.038,cap),yr=Math.min(Y(z)-.038,cap);
    if(Math.max(yl,yr)<=bottom+.005)continue;
    if(yl<bottom){x+=(z-x)*(bottom-yl)/(yr-yl);yl=bottom;}
    if(yr<bottom){z-=(z-x)*(bottom-yr)/(yl-yr);yr=bottom;}
    const poly=[[x,bottom],[z,bottom]];
    if(yr>bottom+.0001)poly.push([z,yr]);
    if(yl>bottom+.0001)poly.push([x,yl]);
    prism(poly,.005,front,color,shade);
   }
  }
 }
 const capColor=new T.Color(0x696b66);
 for(const [a,d] of [[.013,center],[center,L-.013]]){
  prism([[a,Y(a)-.082],[d,Y(d)-.082],[d,Y(d)-.014],[a,Y(a)-.014]],.008,.049,capColor,()=>1);
 }
 const timberGeo=new T.BufferGeometry();
 timberGeo.setAttribute('position',new T.Float32BufferAttribute(timberPos,3));
 timberGeo.setAttribute('color',new T.Float32BufferAttribute(timberCol,3));
 timberGeo.computeVertexNormals();
 const cladding=new T.Mesh(timberGeo,new T.MeshStandardMaterial({vertexColors:true,roughness:.94}));
 cladding.name='Giebelbretter · geneigte Köpfe, Holzverblendung und Kantleisten';
 cladding.receiveShadow=true;g.add(cladding);
 for(const {u,y,w,H} of windows){
  box(frames,u,y,.016,w,H,.029,new T.Color(0x454947));box(glass,u,y,.034,w-.14,H-.14,.010,new T.Color(0x617079));
  for(const q of [-1,1]){box(frames,u+q*(w/2-.022),y,.026,.054,H,.043,new T.Color(0x8c8a7b));box(frames,u,y+q*(H/2-.024),.026,w,.054,.043,new T.Color(0x8c8a7b));}
  box(sills,u,y-H/2-.036,u>L*.5?.012:.036,w+.11,.068,u>L*.5?.024:.062,new T.Color(0xa6a097));
 }

 const dummy=new T.Object3D(),cube=new T.BoxGeometry();for(const [list,name,material] of [[frames,'Vertiefte Fenster und Laibungen',new T.MeshStandardMaterial({roughness:.92})],[glass,'Fensterglas',new T.MeshStandardMaterial({roughness:.39})],[sills,'Fensterbänke und Tropfkante',pale]]){
  const mesh=new T.InstancedMesh(cube,material,list.length);mesh.name=name;for(const [i,[u,y,n,w,H,D,c]] of list.entries()){dummy.position.set(...X(u,y,n));dummy.rotation.y=-Math.atan2(uz,ux);dummy.scale.set(w,H,D);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,c);}mesh.computeBoundingSphere();mesh.receiveShadow=true;g.add(mesh);
 }
 return g;
}

// North hedge along Hintere Straße. August 2023 panorama: clipped dense green,
// occasional darker shrubs behind. Exact positions/heights are estimates.
// North verge opposite the eastern row, compared with Street View August 2023
// and the DOP20. The edges are modeled geometry, not Street View imagery.
function northVerge55({T,scene,h,xy,roads,terrainCover,streetMaterial}){
 const row=roads[189],points=row.points.slice(3,8).map(xy);
 if(row?.name!=='Hintere Straße'||points.length<4)return;
 const root=new T.Group();root.name='Hintere Straße · Nordkante mit Naturstein und Garten';scene.add(root);
 const half=(row.width??5)/2;
 function edge(x){
  for(let i=1;i<points.length-1;i++){
   const [a,b,c]=points.slice(i-1,i+2),s=(b[1]-a[1])/(b[0]-a[0]),t=(c[1]-b[1])/(c[0]-b[0]);
   const lo=half*Math.hypot(1,s),hi=half*Math.hypot(1,t),m=b[0]+(lo-hi)/(s-t);
   if(x<=m)return b[1]+(x-b[0])*s-lo;
   if(i===points.length-2)return b[1]+(x-b[0])*t-hi;
  }
 }
 const col=x=>x>301.2?1.44+.052*Math.sin((x-301)*.52):.71+.06*Math.sin((x-280)*.203);
 const A=[280.4,288.78,289.2,295.95,300.60,305.8,313.3,315.0];
 const curve=(x,d)=>[x,edge(x)-d];
 const gMat=streetMaterial('concrete_pavers',1.33,.29,0xc0bbae);
 const grass=streetMaterial('grass_path_2',2.2,.37,0x829361);
 const stone=streetMaterial('rock_wall_02',1.42,.34,0xc5c2b9);stone.vertexColors=true;
 const mortar=new T.MeshStandardMaterial({color:0x9a988a,roughness:.97,side:T.DoubleSide});
 const black=new T.MeshStandardMaterial({color:0x333632,roughness:.82,metalness:.22});
 const cast=new T.MeshStandardMaterial({color:0x5c5952,roughness:.78,metalness:.38});
 const stem=new T.MeshStandardMaterial({color:0x645542,roughness:.93});
 const plants=new T.MeshStandardMaterial({roughness:.95});
 const Hm=(x)=>x>301?.25+.30*Math.sin(Math.PI*T.MathUtils.clamp((x-301.14)/13.56,0,1)):.44+.085*Math.sin((x-282)*.142)+.04*Math.sin(x*1.1);
 function cover(name,shape,mat,offset,soft=false){
  const geom=terrainCover(shape,offset,(x,z)=>[x/1.49,z/1.49]),p=geom.attributes.position;
  if(soft)for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),w=edge(x)-z;
   p.setY(i,h(x,z)+T.MathUtils.lerp(.036,offset,T.MathUtils.smoothstep(w,.009,.40)));
  }
  geom.computeVertexNormals();
  const o=new T.Mesh(geom,mat);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 A.push(292.85,294.70,295.52,297.0,299.42,300.20,301.4,314.05,314.70);
 A.sort((a,b)=>a-b);
 function outside(x){
  if(x<=294.70||x>=300.20)return col(x);
  if(x<295.52)return T.MathUtils.lerp(col(x),4.80,T.MathUtils.smoothstep(x,294.70,295.52));
  if(x<=297.0)return T.MathUtils.lerp(4.80,6.70,T.MathUtils.smoothstep(x,295.52,297.0));
  if(x<=299.42)return T.MathUtils.lerp(6.70,3.8,T.MathUtils.smoothstep(x,297.0,299.42));
  return T.MathUtils.lerp(3.8,col(x),T.MathUtils.smoothstep(x,299.42,300.20));
 }
 const ramp=[...A.map(x=>curve(x,.009)),...A.slice().reverse().map(x=>curve(x,outside(x)))];
 cover('Nordrand · durchgehende Pflasterrinne mit unterbrochener Mauerkante',ramp,gMat,.073,true);
 // Green underlay closes the blurred gaps below the modeled wall and drapes
 // around the edge of the wide access rather than covering its paving.
 const turf=[...A.map(x=>curve(x,outside(x)-.045)),...A.slice().reverse().map(x=>curve(x,x<292?6.25:x<302?7.1:7.8))];
 cover('Nordrand · begrünte Böschung hinter der Steinmauer',turf,grass,.036);
 const pos=[],uv=[],rgb=[],core=[];
 let rState=166719;
 function r(){rState=(Math.imul(rState,1664525)+1013904223)|0;return (rState>>>0)/4294967296;}
 function quad(out,Us,points,shade,colors){
  for(const i of [0,1,2,0,2,3]){
   const [x,y,z]=points[i];out.push(x,y,z);
   if(Us)Us.push(x/1.42,y/1.42+z*.035);
   if(colors)colors.push(shade.r,shade.g,shade.b);
  }
 }
 function wall(a,b){
  const inD=x=>col(x)+.072,outD=x=>inD(x)+.32;
  const N=Math.ceil((b-a)/.45);
  for(let i=0;i<N;i++){
   const x=a+(b-a)*i/N,X=a+(b-a)*(i+1)/N,z=edge(x)-inD(x),Z=edge(X)-inD(X);
   const v=edge(x)-outD(x),V=edge(X)-outD(X),y=h(x,z),Y=h(X,Z),F=y+Hm(x),J=Y+Hm(X);
   const p=[x,y-.13,z],q=[X,Y-.13,Z],A=[x,F,z],B=[X,J,Z],C=[X,J,V],D=[x,F,v];
   quad(core,null,[p,q,B,A]);quad(core,null,[A,B,C,D]);quad(core,null,[D,C,[X,h(X,V)-.13,V],[x,h(x,v)-.13,v]]);
   if(i===0)quad(core,null,[p,A,D,[x,h(x,v)-.13,v]]);
   if(i===N-1)quad(core,null,[q,[X,h(X,V)-.13,V],C,B]);
  }
  for(let j=0;j<3;j++){
   let x=a;
   while(x<b-.035){
    const W=(x===a&&j===1?.26:.32+.32*r()),X=Math.min(b,x+W);
    const L=x+.006,R=X-.006;if(R<=L){x=X;continue;}
    const z=edge(L)-inD(L)+.025+r()*.022,Z=edge(R)-inD(R)+.025+r()*.022;
    const y=h(L,z),Y=h(R,Z),p0=(j/3)*Hm(L),q0=(j/3)*Hm(R),f=(j+1)/3,H0=f*Hm(L)-.012,H1=f*Hm(R)-.012;
    const color=new T.Color().setRGB(.81+r()*.16,.79+r()*.16,.73+r()*.16),a0=[L,y+p0+.006,z],b0=[R,Y+q0+.006,Z],c0=[R,Y+H1,Z-.023],d0=[L,y+H0,z-.023];
    const mX=(L+R)/2,mZ=(z+Z)/2+.018,mY=(y+Y)*.5+(p0+q0+H0+H1)*.25;
    const center=[mX,mY,mZ];
    for(const [A,B] of [[a0,b0],[b0,c0],[c0,d0],[d0,a0]]){
     for(const [x,y,z] of [A,B,center]){pos.push(x,y,z);uv.push(x/1.42,y/1.42+z*.035);rgb.push(color.r,color.g,color.b);}
    }
    quad(pos,uv,[d0,c0,[R,Y+H1,Z-.26],[L,y+H0,z-.26]],color,rgb);
    x=X;
   }
  }
 }
 wall(280.4,292.12);
 wall(301.40,314.70);
 function mesh(name,verts,mat,UV,colors){
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  if(UV)geom.setAttribute('uv',new T.Float32BufferAttribute(UV,2));if(colors)geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geom.computeVertexNormals();geom.computeBoundingSphere();const o=new T.Mesh(geom,mat);o.name=name;o.receiveShadow=true;root.add(o);return o;
 }
 mesh('Durchgehender Mauerkern und eingefasste Enden',core,mortar);
 const st=stone.clone();st.side=T.DoubleSide;mesh('Einzelne Natursteine mit versetzten Fugen',pos,st,uv,rgb);
 function box(name,m,x,y,z,w,H,d,yaw=0){const o=new T.Mesh(new T.BoxGeometry(w,H,d),m);o.name=name;o.position.set(x,y,z);o.rotation.y=yaw;o.receiveShadow=true;root.add(o);return o;}
 const dx=287.55,dz=edge(dx)-.31,dy=h(dx,dz)+.071,ang=-Math.atan2(edge(dx+.10)-edge(dx-.10),.20);
 box('Straßeneinlauf · gusseiserner Rahmen',cast,dx,dy,dz,.62,.034,.384,ang);
 for(let i=0;i<8;i++){
  const u=(i-3.5)*.064;
  box('Straßeneinlauf · dunkle Schlitzöffnung',black,dx+Math.cos(ang)*u,dy+.021,dz-Math.sin(ang)*u,.027,.006,.299,ang);
 }
 const lx=300.55,lz=edge(lx)-.73,ly=h(lx,lz);
 const pole=new T.Mesh(new T.CylinderGeometry(.047,.062,4.71,10),cast);pole.position.set(lx,ly+2.335,lz);pole.name='Schlanker Leuchtenmast im Pflaster';root.add(pole);
 box('Leuchtenkopf und Ausleger',black,lx+.025,ly+4.693,lz+.227,.162,.083,.62,-.09);
 box('Lichtaustritt unter dem Leuchtenkopf',new T.MeshStandardMaterial({color:0xd9ded0,roughness:.41}),lx+.025,ly+4.644,lz+.355,.124,.021,.245,-.09);
 const leaves=[],leafCols=[],needle=[],needleCols=[],tmp=new T.Object3D();
 function leaf(x,y,z,w,ht,d,c,tree=false,turn=0){
  tmp.position.set(x,y,z);tmp.rotation.set(.16*Math.sin(turn),turn,.23*Math.cos(turn));tmp.scale.set(w,ht,d);tmp.updateMatrix();
  (tree?needle:leaves).push(tmp.matrix.clone());(tree?needleCols:leafCols).push(new T.Color(c).multiplyScalar(.73+.34*r()));
 }
 function shrub(x,d,w,H,c,n){
  const z=edge(x)-d;
  for(let i=0;i<n;i++){
   const a=i*2.399963,dr=Math.sqrt((i+.5)/n)*.74*w,X=x+Math.sin(a)*dr,Z=z+Math.cos(a)*dr;
   leaf(X,h(X,Z)+H*(.26+.37*(1-dr/w)),Z,w*(.25+.15*r()),H*(.28+.17*r()),w*.34,c,false,a);
  }
 }
 for(const a of [[282.8,2.4,.76,.76,0x6a873f,25],[287.45,2.55,.91,.92,0x4a7034,27],[291.0,2.9,.76,.78,0x5f8240,22],[301.7,2.25,.84,1.02,0x52713a,26],[304.0,2.8,.89,1.08,0x71834d,27],[308.3,2.9,.77,.94,0x536d35,20],[313.3,3.55,1.17,1.19,0x556c43,34],[312.40,8.0,1.05,1.43,0x617445,32]])shrub(...a);
 function spruce(x,z,H,w,palette,k){
  const ground=h(x,z),trunk=new T.Mesh(new T.CylinderGeometry(.065,.14,H*.82,7),stem);trunk.position.set(x,ground+H*.40,z);trunk.name='Konifere · Stamm';root.add(trunk);
  for(let j=0;j<11;j++){
   const p=.16+.073*j,Hr=H*p,radius=w*Math.pow(1.0-p,1.16)*(1+.12*Math.sin(k+j*3.1)),n=Math.round(7+5*(1-p));
   for(let i=0;i<n;i++){
    const a=6.283*i/n+j*.55+k,noise=.79+.35*r(),u=x+Math.cos(a)*radius*.72*noise,v=z+Math.sin(a)*radius*.72*noise;
    leaf(u,ground+Hr+(.2-r()*.36)*w,v,radius*.61,H*.079*(.9+.3*r()),radius*.43,palette[(i+j)%palette.length],true,-a);
   }
   leaf(x,ground+Hr+.19,z,radius*.57,H*.105,radius*.6,palette[1],true,j*.43);
  }
  leaf(x+.05,ground+H*.946,z,.22,H*.117,.25,palette[1],true,0);
 }
 spruce(309.7638,-137.348,6.28,1.63,[0x31543d,0x47694a,0x3e6648],1);
 function batch(name,arrays,colors,geo){
  const o=new T.InstancedMesh(geo,plants,arrays.length);
  for(let i=0;i<arrays.length;i++){o.setMatrixAt(i,arrays[i]);o.setColorAt(i,colors[i]);}
  o.name=name;o.computeBoundingSphere();o.receiveShadow=true;root.add(o);
 }
 batch('Unterschiedliche Bodendecker und Strauchkissen',leaves,leafCols,new T.IcosahedronGeometry(1,1));
 batch('Koniferen mit ungleichen seitlichen Astkränzen',needle,needleCols,new T.IcosahedronGeometry(1,1));
 return root;
}

function hedge48({T,scene,h,xy,roads,terrainCover,streetMaterial}){
 const road=roads[189];
 if(road?.name!=='Hintere Straße')return;
 const axis=road.points.map(xy);
 const group=new T.Group();group.name='Hintere Straße · geschnittene Nordhecke';scene.add(group);
 function at(x){
  const i=axis.findIndex((p,i)=>i>0&&x<=p[0]&&x>=axis[i-1][0]);
  if(i<1)return null;
  const [a,b]=axis.slice(i-1,i+1);
  const slope=(b[1]-a[1])/(b[0]-a[0]);
  const z=a[1]+(x-a[0])*slope;
  return z-(x>300?5.12:x>280?4.75:4.15)*Math.hypot(1,slope)+.09*Math.sin(x*.71);
 }
 let seed=3412;
 function r(){seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296;}
 const C=(v)=>new T.Color(v);
 const shades=[C(0x374b26),C(0x445c2d),C(0x38532b),C(0x526035),C(0x2d4425)];
 const matrices=[],colors=[],rear=[],rearColors=[],m=new T.Object3D();
 function sprig(x,y,z,sx,sy,sz,c,back=false){
  m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.set((r()-.5)*.8,r()*Math.PI,(r()-.5)*.8);
  m.updateMatrix();
  (back?rear:matrices).push(m.matrix.clone());
  (back?rearColors:colors).push(shades[c].clone().multiplyScalar(.82+r()*.33));
 }
 for(const [a,b] of [[275,292.9],[301.7,315.2]]){
  const n=Math.ceil((b-a)/.31),pos=[],rgb=[],idx=[];
  for(let i=0;i<=n;i++){
   const x=a+(b-a)*i/n,z=at(x),height=(x>300?.94:1.28)+.10*Math.sin(x*.57)+.043*Math.sin(x*4.3);
   const taper=.37+.63*T.MathUtils.smoothstep(Math.min(x-a,b-x),0,1.05);
   const width=(.64+.056*Math.sin(x*.4))*taper;
   const outline=[[-1,-.04],[-1,.70],[-.82,.94],[-.32,1],[.37,.99],[.82,.91],[1,.68],[1,-.04]];
   for(const [off,e] of outline){
    const zz=z+off*width;
    pos.push(x,h(x,zz)+height*taper*e,zz);
    const c=shades[e<.1?4:2].clone().multiplyScalar(.96+.095*r());
    rgb.push(c.r,c.g,c.b);
   }
   if(i>0){
    for(let k=0;k<8;k++){
     const a0=(i-1)*8+k,a1=(i-1)*8+(k+1)%8,b0=i*8+k,b1=i*8+(k+1)%8;
     idx.push(a0,b0,a1,b0,b1,a1);
    }
   }
   for(let j=0;j<7;j++){
    const xx=T.MathUtils.clamp(x+(r()-.5)*.31,a,b),near=j<4?.87+r()*.11:-(r()*1.7-.85);
    const zz=at(xx)+width*near,yy=h(xx,zz)+height*taper*(j<4?.16+r()*.74:.88+r()*.12);
    sprig(xx,yy,zz,.10+r()*.21,.065+r()*.10,.11+r()*.13,(r()*5)|0);
   }
   if(i>3&&i<n-3&&(Math.sin(x*.55)+.65*Math.cos(x*1.12)>.95)){
    const zz=z-width-.35-.24*r();
    sprig(x,h(x,zz)+1.15+.34*r(),zz,.39+.3*r(),.53+.5*r(),.40+.2*r(),4,true);
   }
  }
  for(let j=1;j<7;j++)idx.push(0,j+1,j,n*8,n*8+j,n*8+j+1);
  const geom=new T.BufferGeometry();
  geom.setIndex(idx);geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geom.computeVertexNormals();
  const mesh=new T.Mesh(geom,new T.MeshStandardMaterial({roughness:1,vertexColors:true,side:T.DoubleSide}));
  mesh.name='Heckenmasse';mesh.receiveShadow=true;group.add(mesh);
 }
 function add(name,ms,cs,shape){
  if(!ms.length)return;
  const mesh=new T.InstancedMesh(shape,new T.MeshStandardMaterial({roughness:1}),ms.length);
  ms.forEach((m,i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,cs[i]);});
  mesh.name=name;mesh.receiveShadow=true;group.add(mesh);
 }
 add('Blatttriebe an Schnittflächen',matrices,colors,new T.IcosahedronGeometry(1,0));
 add('Dunkle Gehölze hinter der Hecke',rear,rearColors,new T.DodecahedronGeometry(1,0));
 return group;
}

// Street View August 2023: narrow roadside lamp, round cover, pale wall with capped pillars and rails.
// Location and dimensions are reconstructed from the visible relationships, not survey points.
function streetEdge50({T,scene,h,xy,roads,streetMaterial}){
 const r=roads[189];if(r?.name!=='Hintere Straße')return;
 const [a,b,c]=r.points.slice(1,4).map(xy);
 const axis=x=>{const [u,v]=x<=b[0]?[a,b]:[b,c];return u[1]+(v[1]-u[1])*(x-u[0])/(v[0]-u[0]);};
 const group=new T.Group();group.name='Hintere Straße · Lampe und Schachtdeckel';scene.add(group);
 const metal=new T.MeshStandardMaterial({color:0x454947,roughness:.54,metalness:.48});
 const lens=new T.MeshStandardMaterial({color:0xd9e1d7,roughness:.43});
 const plaster=streetMaterial('plastered_wall',1.5,.28,0xd3cbbc);
 const cap=new T.MeshStandardMaterial({color:0x858d90,roughness:.88});
 const darkcap=new T.MeshStandardMaterial({color:0x554d42,roughness:.94});
 const make=(g,m,name,x,y,z)=>{const o=new T.Mesh(g,m);o.name=name;o.position.set(x,y,z);o.receiveShadow=true;group.add(o);return o;};
 const box=(label,m,x,y,z,w,H,d,yaw=0)=>{const o=make(new T.BoxGeometry(w,H,d),m,label,x,y,z);o.rotation.y=yaw;return o;};
 const rod=(name,A,B,r,m=metal)=>{const p=new T.Vector3(...A),q=new T.Vector3(...B),d=q.clone().sub(p),v=p.clone().addScaledVector(d,.5);const o=make(new T.CylinderGeometry(r*.88,r,d.length(),9),m,name,v.x,v.y,v.z);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o;};
 const x=260.72,z=axis(x)-3.22,y=h(x,z);
 rod('Schlanker Mast der Straßenleuchte',[x,y-.025,z],[x+.014,y+4.40,z],.057);
 rod('Kopfträger',[x,y+4.34,z],[x+.08,y+4.49,z+.35],.037);
 box('Flacher Leuchtenkopf',metal,x+.08,y+4.49,z+.43,.20,.092,.60,-.04);
 box('Unterseitige Streuscheibe',lens,x+.08,y+4.438,z+.56,.147,.019,.285,-.04);
 const sx=249.16,sz=axis(sx)-3.06,sy=h(sx,sz)+.079;
 make(new T.CylinderGeometry(.353,.356,.023,28),darkcap,'Gusseisenring im Pflaster',sx,sy,sz);
 make(new T.CylinderGeometry(.304,.304,.012,26),cap,'Runder Schachtdeckel',sx,sy+.015,sz);

}

function yards48({T,scene,h,xy,roads,terrainCover,streetMaterial}){
 const r=roads[189];if(r?.name!=='Hintere Straße')return;
 const [a,b,c]=r.points.slice(1,4).map(xy),axis=x=>{const [u,v]=x<=b[0]?[a,b]:[b,c];return u[1]+(v[1]-u[1])*(x-u[0])/(v[0]-u[0]);};
 const g=new T.Group();g.name='Hintere Straße · zwei Pflastervorhöfe';scene.add(g);
 const edge=new T.MeshStandardMaterial({color:0xafaa9d,roughness:.96,side:T.DoubleSide});
 function pave(name,poly,mat,lift,ang,rep){const co=Math.cos(ang),si=Math.sin(ang);const m=new T.Mesh(terrainCover(poly,lift,(x,z)=>[(x*co+z*si)/rep,(-x*si+z*co)/rep]),mat);m.name=name;m.receiveShadow=true;g.add(m);}
 const north=[[247,2.83],[253.21,2.85],[261,2.87],[265.2,2.92]],south=[[245,2.77],[253.21,2.79],[259.85,2.82]],near=(ps,s)=>ps.map(([x,d])=>[x,axis(x)+s*d]);
 const L=Math.hypot(2.11,7.87),ux=2.11/L,uz=7.87/L,C=L/2,X=252.56,Z=-122.48;
 const at=(du,v)=>[X+ux*(C+du)-uz*v,Z+uz*(C+du)+ux*v];
 const miter=(u,v,q)=>{const s=(v[1]-u[1])/(v[0]-u[0]),t=(q[1]-v[1])/(q[0]-v[0]),p=(r.width??5)/2;const lo=p*Math.hypot(1,s),hi=p*Math.hypot(1,t),mx=v[0]+(lo-hi)/(s-t);const edgeZ=x=>axis(x<=mx?Math.min(x,b[0]):Math.max(x,b[0]))-(x<=mx?lo:hi)+(x<=mx?s*(x-Math.min(x,b[0])):t*(x-Math.max(x,b[0])));return [mx,edgeZ];};
 const [mx,edgeZ]=miter(a,b,c);
 const shape=[...near([[247,2.83],[249.5,2.84]],-1),[249.5,edgeZ(249.5)-.005],[mx,edgeZ(mx)-.005],[255.8,edgeZ(255.8)-.005],...near([[255.8,2.86],[261,2.87],[265.2,2.92]],-1),[264,-115.3],[259.1,-117.05],[254.18,-116.62],at(1.46,.125),at(-1.46,.125),[250.90,-119.32],[249.25,-116.75],[247,-113.9]];
 const apron=terrainCover(shape,.069,(x,z)=>[(ux*(x-X)+uz*(z-Z))/1.72,(-uz*(x-X)+ux*(z-Z))/1.72]);
 const P=apron.attributes.position,sill=Math.max(15.10,h(...at(0,.1))+.025)+.012;
 for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),v=-uz*(x-X)+ux*(z-Z),du=ux*(x-X)+uz*(z-Z)-C;
  const door=(1-T.MathUtils.smoothstep(v,.15,2.2))*(1-T.MathUtils.smoothstep(Math.abs(du),1.46,2.35));
  const road=(1-T.MathUtils.smoothstep(edgeZ(x)-z,.015,.42));
  P.setY(i,T.MathUtils.lerp(T.MathUtils.lerp(P.getY(i),h(x,z)+.036,road),sill,door));}
 apron.computeVertexNormals();const apronMesh=new T.Mesh(apron,streetMaterial('concrete_pavers',1.72,.34,0xb8b7ae));
 apronMesh.name='Nord · durchgehende Garagenzufahrt und Pflastervorhof';apronMesh.receiveShadow=true;g.add(apronMesh);
 // South forecourt is reconstructed as one connected surface in garage52.
 for(const [points,s] of [[[[247,2.83],[249.34,2.84]],-1],[[[255.98,2.86],[261,2.87],[265.2,2.92]],-1],[[[245,2.77],[249.05,2.79]],1],[[[255.98,2.82],[259.85,2.82]],1]]){
  const out=near(points,s),inside=near(points.map(([x,d])=>[x,d+.14]),s);pave('Niedriger Pflasterrand',[...out,...inside.reverse()],edge,.087,-.2,1);const vs=[];
  for(let i=1;i<out.length;i++){const A=out[i-1],B=out[i],n=Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1])/.35),p=(j,offset)=>{const f=j/n,x=A[0]+(B[0]-A[0])*f,z=A[1]+(B[1]-A[1])*f;return [x,h(x,z)+offset,z];};for(let j=0;j<n;j++)vs.push(...p(j,.031),...p(j+1,.031),...p(j,.087),...p(j+1,.031),...p(j+1,.087),...p(j,.087));}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));geo.computeVertexNormals();const m=new T.Mesh(geo,edge);m.name='Beton-Stirnseite';m.receiveShadow=true;g.add(m);
 }
 return g;
}

 // Eastern continuation of the observed dashed edge stripe. Use terrain
 // surface, not a second raised road ribbon, through the bends.
 function edgeMarks48(){
  const item=roads[189];if(item?.name!=='Hintere Straße')return;
  const points=item.points.slice(1,7).map(xy), dashes=[];
  let since=0;
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[u,v]=points[i],L=Math.hypot(u-x,v-z),dx=(u-x)/L,dz=(v-z)/L;
   for(let j=Math.ceil(since/2.5)*2.5;j<since+L-.5;j+=2.5){
    const t=j-since,X=x+dx*t-dz*1.72,Z=z+dz*t+dx*1.72;
    if(X<232||X>322)continue;
    const at=(d,w)=>[X+dx*d-dz*w,Z+dz*d+dx*w];
    const g=terrainCover([at(-.46,-.047),at(.46,-.047),at(.46,.047),at(-.46,.047)],.046,()=>[0,0]);
    for(const n of g.attributes.position.array)dashes.push(n);g.dispose();
   }
   since+=L;
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(dashes,3));geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:0xe9e5db,roughness:.95,side:T.DoubleSide}));mesh.name='Hintere Straße · östliche Randmarkierung';scene.add(mesh);
 }
 edgeMarks48();

 // BEGIN AEPFINGEN HOUSES 49
 const houseDirectory49=[[1,"DEBW_001000c21sj",233.44,-53,10.24,"Hintere Straße","Gebäudedetails aus LoD2 und Luftbild"],[2,"DEBW_001000c21su",319.43,-122.15,10.882,"Hintere Straße","Gebäudedetails aus LoD2 und Luftbild"],[3,"DEBW_001000c21pk",205.61,-34.96,5.031,"Hintere Straße","Gebäudedetails aus LoD2 und Luftbild"],[4,"DEBW_001000c21sw",336.94,-162.96,4.634,"Hintere Straße","Gebäudedetails aus LoD2 und Luftbild"],[5,"DEBW_001000i6yzN",283.48,-101.14,5.664,"Hintere Straße","Amtliches Dach mit rekonstruierter Oberfläche und Dachkanten"],[6,"DEBW_001000c21ss",276.63,-97.09,6.723,"Hintere Straße","Gebäudedetails aus LoD2 und Luftbild"],[7,"DEBW_001000c21B6",345.97,-137.32,10.747,"Hintere Straße","Gebäudedetails aus LoD2 und Luftbild"],[8,"DEBW_001000c21tT",285.31,-137.31,9.614,"Hintere Straße","Gebäudedetails aus LoD2 und Luftbild"],[9,"DEBW_001000pJAZX",10.29,-166.16,9.438,"Schulstraße","Amtliches Dach mit rekonstruierter Oberfläche und Dachkanten"],[10,"DEBW_001000c21pY",40.2,-180.09,8.273,"Breite Straße","Amtliches Dach mit rekonstruierter Oberfläche und Dachkanten"],[11,"DEBW_001000c21pM",115.18,-182.94,10.903,"Hauptstraße","Gebäudedetails aus LoD2 und Luftbild"],[12,"DEBW_001000c21oW",104.47,-284.76,11.715,"Hauptstraße","Amtliches Dach mit rekonstruierter Oberfläche und Dachkanten"],[13,"DEBW_001000c21q8",-4.52,-166.14,10.35,"Schulstraße","Amtliches Dach mit rekonstruierter Oberfläche und Dachkanten"],[14,"DEBW_001000rZDd0",451.18,-211.68,9,"Hintere Straße","Gebäudedetails aus LoD2 und Luftbild"],[15,"DEBW_001000c21pR",88.99,-191.08,9.768,"Breite Straße","Gebäudedetails aus LoD2 und Luftbild"],[16,"DEBW_001000c21pQ",81.73,-188.92,8.883,"Breite Straße","Amtliches Dach mit rekonstruierter Oberfläche und Dachkanten"],[17,"DEBW_001000c21nW",-7.67,-129.16,10.812,"Schulstraße","Gebäudedetails aus LoD2 und Luftbild"],[18,"DEBW_001000i6yzl",431.58,-197.11,7.634,"Hintere Straße","Gebäudedetails aus LoD2 und Luftbild"],[19,"DEBW_001000c21o7",0.21,-56.5,11.446,"Schulstraße","Amtliches Dach mit rekonstruierter Oberfläche und Dachkanten"],[20,"DEBW_001000i6yzz",477.78,-228.03,8.073,"Hintere Straße","Gebäudedetails aus LoD2 und Luftbild"],[21,"DEBW_001000c21pZ",61.64,-182.81,10.278,"Breite Straße","Gebäudedetails aus LoD2 und Luftbild"],[22,"DEBW_001000c21o0",9.41,-101.85,8.794,"Schulstraße","Gebäudedetails aus LoD2 und Luftbild"],[23,"DEBW_001000c21ob",-19.66,-56.11,10.239,"Schulstraße","Gebäudedetails aus LoD2 und Luftbild"],[24,"DEBW_001000c21pG",118.6,95.25,9.409,"Bachstraße","Amtliches Dach mit rekonstruierter Oberfläche und Dachkanten"],[25,"DEBW_001000c21nV",-11.5,-115.59,4.838,"Schulstraße","Gebäudedetails aus LoD2 und Luftbild"],[26,"DEBW_001000c21pi",111.29,-240.9,9.637,"Hauptstraße","Amtliches Dach mit rekonstruierter Oberfläche und Dachkanten"],[27,"DEBW_001000c21qp",14.95,-128.57,9,"Schulstraße","Amtliches Dach mit rekonstruierter Oberfläche und Dachkanten"],[28,"DEBW_001000c21pC",148.55,132.63,5.548,"Bachstraße","Gebäudedetails aus LoD2 und Luftbild"],[29,"DEBW_001000c21ox",42.04,-203.16,8.309,"Breite Straße","Gebäudedetails aus LoD2 und Luftbild"],[30,"DEBW_001000i6yAo",138.28,-159.16,8.026,"Hauptstraße","Amtliches Dach mit rekonstruierter Oberfläche und Dachkanten"],[31,"DEBW_001000c21q9",-14.62,-168.22,10.498,"Breite Straße","Gebäudedetails aus LoD2 und Luftbild"],[32,"DEBW_001000c21pF",120.56,71.23,11.184,"Bachstraße","Gebäudedetails aus LoD2 und Luftbild"],[33,"DEBW_001000c21pj",110.62,-223,5.121,"Breite Straße","Dachdetails aus LoD2 und Luftbild"],[34,"DEBW_001000c21rm",-7.08,85.2,8.539,"Hauptstraße","Amtliches Dach mit rekonstruierter Oberfläche und Dachkanten"],[35,"DEBW_001000c21s9",149.84,200.58,7.36,"Bachstraße","Gebäudedetails aus LoD2 und Luftbild"],[36,"DEBW_001000c21B5",364.88,-140.96,7.533,"Hintere Straße","Gebäudedetails aus LoD2 und Luftbild"],[37,"DEBW_001000c21rg",134.09,221.56,10.437,"Bachstraße","Gebäudedetails aus LoD2 und Luftbild"],[38,"DEBW_001000c21tf",432.51,-234.59,8.435,"Hintere Straße","Gebäudedetails aus LoD2 und Luftbild"],[39,"DEBW_001000c21qk",-93.76,-165.72,8.01,"Breite Straße","Amtliches Dach mit rekonstruierter Oberfläche und Dachkanten"],[40,"DEBW_001000c21vH",26.73,-381.51,10.289,"Hauptstraße","Gebäudedetails aus LoD2 und Luftbild"],[41,"DEBW_001000c21s2",23.13,199.11,8.414,"Sulminger Straße","Amtliches Dach mit rekonstruierter Oberfläche und Dachkanten"],[42,"DEBW_001000rZDd3",25.82,-27.14,9,"Schulstraße","Amtliches Dach mit rekonstruierter Oberfläche und Dachkanten"],[43,"DEBW_001000c21oX",96.81,-281.53,11.419,"Hauptstraße","Gebäudedetails aus LoD2 und Luftbild"],[44,"DEBW_001000c21sa",152.28,217.72,8.992,"Bachstraße","Gebäudedetails aus LoD2 und Luftbild"],[45,"DEBW_001000c21tE",398.95,-216.92,8.407,"Hintere Straße","Amtliches Dach mit rekonstruierter Oberfläche und Dachkanten"],[46,"DEBW_001000c21Bb",195.83,231.65,10.379,"Sulminger Straße","Gebäudedetails aus LoD2 und Luftbild"],[47,"DEBW_001000c21rd",115.21,219.52,9.643,"Sulminger Straße","Gebäudedetails aus LoD2 und Luftbild"],[48,"DEBW_001000c21rI",-41.57,176.97,10.903,"Hauptstraße","Amtliches Dach mit rekonstruierter Oberfläche und Dachkanten"],[49,"DEBW_001000c21ow",46.35,-208.34,7.733,"Breite Straße","Amtliches Dach mit rekonstruierter Oberfläche und Dachkanten"],[50,"DEBW_001000c21oI",92.88,-349.55,6.212,"Hauptstraße","Gebäudedetails aus LoD2 und Luftbild"],[51,"DEBW_001000c21nT",-17.86,-101.88,9.656,"Schulstraße","Gebäudedetails aus LoD2 und Luftbild"],[52,"DEBW_001000c21s3",25.71,204.13,8.647,"Sulminger Straße","Gebäudedetails aus LoD2 und Luftbild"],[53,"DEBW_001000c21oj",-87.49,-56.39,11.732,"Schulstraße","Gebäudedetails aus LoD2 und Luftbild"],[54,"DEBW_001000gaqmV",105.05,238.12,6.092,"Sulminger Straße","Amtliches Dach mit rekonstruierter Oberfläche und Dachkanten"],[55,"DEBW_001000c21pT",90.37,-136.21,11.069,"Hauptstraße","Gebäudedetails aus LoD2 und Luftbild"],[56,"DEBW_001000c21sg",174.12,229.18,6.914,"Sulminger Straße","Gebäudedetails aus LoD2 und Luftbild"],[57,"DEBW_001000c21ro",-18.98,96.02,12.211,"Hauptstraße","Gebäudedetails aus LoD2 und Luftbild"],[58,"DEBW_001000c21rb",68.72,207.22,11.601,"Sulminger Straße","Gebäudedetails aus LoD2 und Luftbild"],[59,"DEBW_001000c21nQ",-1.05,-25.7,9.835,"Schulstraße","Gebäudedetails aus LoD2 und Luftbild"],[60,"DEBW_001000c21r8",30.18,174.92,10.343,"Sulminger Straße","Gebäudedetails aus LoD2 und Luftbild"]];
 // Maßhaltiger Dachaufbau direkt aus LGL-LoD2-Ringen; kein Foto als Textur.
function lodRoof49({T,scene,city,streetMaterial},id,tint){
 const row=city.find(b=>b[0]===id);if(!row)return;
 const pos=[],uv=[],fascia=[], edges=new Map();
 const vkey=v=>v.map(n=>Math.round(n*100)).join(',');
 const out=(list,p,y=0)=>list.push(p[0],p[1]+y,p[2]);
 const up=.045, bottom=-.047;
 for(const [kind,rings] of row[3]){
  if(kind!==2)continue;
  // The mapped Schulstraße edge clips the south roof of house 13 in the
  // source model. Refine the north face only until alignment is verified.
  if(id==='DEBW_001000c21q8'&&rings[0].some((v,i)=>i%3===2&&v>-168))continue;
  const vertices=rings.map(r=>Array.from({length:r.length/3},(_,i)=>r.slice(i*3,i*3+3)));
  if(vertices[0].length<3)continue;
  const a=new T.Vector3(),b=new T.Vector3();
  const triangles=T.ShapeUtils.triangulateShape(vertices[0].map(p=>new T.Vector2(p[0],p[2])),vertices.slice(1).map(r=>r.map(p=>new T.Vector2(p[0],p[2]))));
  const flat=vertices.flat();
  for(const [i,j,k] of triangles){
   const q=[flat[i],flat[j],flat[k]];
   a.set(...q[1]).sub(new T.Vector3(...q[0]));b.set(...q[2]).sub(new T.Vector3(...q[0]));a.cross(b);
   if(a.lengthSq()<1e-10)continue;
   if(a.y<0)[q[1],q[2]]=[q[2],q[1]],a.negate();
   a.normalize();const along=new T.Vector3(a.z,0,-a.x).normalize();
   if(along.lengthSq()<.5)along.set(1,0,0);
   const slope=new T.Vector3().crossVectors(a,along).normalize();
   for(const p of q){out(pos,p,up);const v=new T.Vector3(...p);uv.push(v.dot(along)/2.45,v.dot(slope)/2.45);}
  }
  for(const ring of vertices) for(let i=0;i<ring.length;i++){
   const p=ring[i],q=ring[(i+1)%ring.length];if(Math.hypot(p[0]-q[0],p[2]-q[2])<.15)continue;
   const key=[vkey(p),vkey(q)].sort().join('|');const e=edges.get(key)??{p,q,n:0};e.n++;edges.set(key,e);
  }
 }
 for(const {p,q,n} of edges.values())if(n===1){out(fascia,p,up);out(fascia,q,up);out(fascia,p,bottom);out(fascia,p,bottom);out(fascia,q,up);out(fascia,q,bottom);}
 if(!pos.length)return;
 const make=(vertices,material,name,coords)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));if(coords)g.setAttribute('uv',new T.Float32BufferAttribute(coords,2));g.computeVertexNormals();g.computeBoundingSphere();const m=new T.Mesh(g,material);m.name=name;m.receiveShadow=true;scene.add(m);};
 const col=tint===null?new T.Color(0x87726b):new T.Color(tint);
 make(pos,streetMaterial('roof_tiles_14',2.45,.49,col.getHex()),'Dachflächen · amtliche Form, Material angenähert',uv);
 if(fascia.length)make(fascia,new T.MeshStandardMaterial({color:col.clone().multiplyScalar(.69),side:T.DoubleSide,roughness:.92}),'Dachkanten · ohne Überstand in die Fahrbahn');
}

 // LGL BW LoD2, data/village.json, Dachfläche 8. DOP20 RGB (dl-de/by-2-0),
// data/orthophoto.jpg um Pixel (1834,1309): graubraunes Satteldach,
// westliche Traufe parallel zur Hinteren Straße. Keine Fassadenöffnungen
// ablesbar. Überstände, Stärke und Farbton sind Näherungen.
function houseBatch01({T,scene,city,h,streetMaterial}){
  const id='DEBW_001000c21sj';
  const face=city.find(b=>b[0]===id)?.[3]?.[8];
  if(face?.[0]!==2 || face[1][0].length!==12) return;
  const ring=face[1][0];
  const [south,north,ne,se]=[0,3,6,9].map(i=>new T.Vector3().fromArray(ring,i));
  const along=north.clone().sub(south).normalize();
  const slope=se.clone().sub(south).normalize();
  const normal=along.clone().cross(slope).normalize();
  if(normal.y<0) normal.negate();
  // Die Deckfläche liegt knapp über dem bestehenden LoD2-Dach.
  const top=[south,north,ne,se].map((p,i)=>p.clone()
    .addScaledVector(along,i===0||i===3?-.19:.19)
    .addScaledVector(slope,i>=2?.39:0)
    .addScaledVector(normal,.045));
  const vertices=top.concat(top.map(p=>p.clone().addScaledVector(normal,-.14)));
  const positions=[],colors=[];
  function quad(a,b,c,d,hex){
    const color=new T.Color(hex);
    for(const i of [a,b,c,a,c,d]){
      positions.push(...vertices[i].toArray());
      colors.push(color.r,color.g,color.b);
    }
  }
  quad(0,1,2,3,0x806e69);
  quad(7,6,5,4,0x514540);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    quad(i,i+4,j+4,j,i===2?0x514640:0x695951);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const roof=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.89}));
  roof.name=id+' · Hintere Straße · Westdach';
  roof.receiveShadow=true;
  scene.add(roof);
  return roof;
}

// LGL BW, dl-de/by-2-0: data/village.json (LoD2) und data/orthophoto.jpg
// DOP20 RGB, Bildmitte des Hauses ca. (1961,1206) im 3072 x 2816 Raster.
// Graubraunes Satteldach, NW-Traufe an der Hinteren Straße. Farbwerte,
// Überstände und Stärke der Dachabschlüsse angenähert. Keine Fassadenannahmen.
function houseBatch02({T,scene,city,h,streetMaterial}){
 const row=city.find(b=>b[0]==='DEBW_001000c21su');
 if(!row)return;
 const roofs=row[3].filter(f=>f[0]===2).map(f=>f[1][0]);
 if(roofs.length!==2||roofs.some(r=>r.length!==12))return;
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.89}),5);
 mesh.name='Haus 02 · DEBW_001000c21su · Dach Hintere Straße';
 let i=0;
 function beam(a,b,normal,depth,width,color){
  const axis=b.clone().sub(a).normalize();
  const mat=new T.Matrix4().makeBasis(axis,normal,new T.Vector3().crossVectors(axis,normal));
  mat.scale(new T.Vector3(a.distanceTo(b)+.50,depth,width));
  mat.setPosition(a.clone().lerp(b,.5));
  mesh.setMatrixAt(i,mat);
  mesh.setColorAt(i++,new T.Color(color));
 }
 const up=new T.Vector3(0,1,0);
 for(const [index,r] of roofs.entries()){
  const [a,b,c,d]=[0,3,6,9].map(k=>new T.Vector3().fromArray(r,k));
  const slope=a.clone().sub(d).add(b.clone().sub(c)).multiplyScalar(.5);
  const span=slope.length();
  slope.normalize();
  const normal=new T.Vector3().crossVectors(b.clone().sub(a),slope).normalize();
  if(normal.y<0)normal.negate();
  // Deckfläche 5 cm über dem Bestandsdach, 32 cm entlang der Neigung verlängert.
  const shift=slope.clone().multiplyScalar(span/2+.15).addScaledVector(normal,-.025);
  beam(d.clone().add(shift),c.clone().add(shift),normal,.15,span+.34,0x806e69);
  const edge=slope.clone().multiplyScalar(.29).addScaledVector(up,-.12);
  beam(a.add(edge),b.add(edge),up,.17,.085,0x584c47);
  if(index===0)beam(d.addScaledVector(up,.075),c.addScaledVector(up,.075),up,.115,.20,0x695853);
 }
 mesh.computeBoundingSphere();
 scene.add(mesh);
}

// LGL BW: data/village.json (LoD2), data/orthophoto.jpg (DOP20,
// 48.1549344 N, 9.8583417 E). Helles graues Pultdach am Weg südlich
// der Hinteren Straße. Farbton, Überstand und Blendenstärke geschätzt.
function houseBatch03({T,scene,city,h,streetMaterial}){
  const id='DEBW_001000c21pk';
  const ring=city.find(b=>b[0]===id)?.[3].find(f=>f[0]===2)?.[1][0];
  if(!ring || ring.length!==12 || scene.getObjectByName(id+'-Dach'))return;
  // NW, SW, SO, NO. Die östliche Ortgangkante folgt dem Gefälle.
  const corners=[0,3,6,9].map(i=>new T.Vector3().fromArray(ring,i));
  const center=corners.reduce((sum,p)=>sum.add(p),new T.Vector3()).multiplyScalar(.25);
  const position=[],color=[],index=[];
  function quad(points,tint){
    const base=position.length/3, c=new T.Color(tint);
    for(const p of points){
      position.push(p.x,p.y,p.z);
      color.push(c.r,c.g,c.b);
    }
    index.push(base,base+1,base+2,base,base+2,base+3);
  }
  function layer(scale,dy){
    return corners.map(p=>{
      const v=p.clone().sub(center).multiplyScalar(scale).add(center);
      v.y+=dy;
      return v;
    });
  }
  const top=layer(1.026,.055), bottom=layer(1.026,-.095), inner=layer(1,-.095);
  quad(top,0xb6b1b1);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    quad([top[i],bottom[i],bottom[j],top[j]],i===1?0xd7d4cb:0x918d89);
    quad([bottom[i],inner[i],inner[j],bottom[j]],0x78746f);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(position,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(color,3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.83}));
  mesh.name=id+'-Dach';
  scene.add(mesh);
}

// LGL BW LoD2, village.json: südöstliche Traufe und First.
// DOP20 RGB, data/orthophoto.jpg um Pixel (1987,1145): warmes Rotbraun.
// Dachstärke, Überstand, Firstprofil und Farbton angenähert. Keine Fassadenöffnungen ableitbar.
function houseBatch04({T,scene,city,h,streetMaterial}){
 const id='DEBW_001000c21sw';
 if(!city.some(row=>row[0]===id)||scene.getObjectByName(id+'-Dach'))return;
 const a=new T.Vector3(334.64,27.41,-158.42);
 const b=new T.Vector3(341.99,27.41,-162.70);
 const r=new T.Vector3(333.27,29.15,-160.80);
 const run=b.clone().sub(a), length=run.length();
 const slope=a.clone().sub(r);
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({color:0xc18467,roughness:.88}),2);
 mesh.name=id+'-Dach';
 const frame=new T.Object3D();
 frame.position.copy(a).lerp(b,.5).sub(slope.clone().multiplyScalar(.5));
 frame.position.y+=.028;
 frame.rotation.set(-Math.asin(slope.y/slope.length()),-Math.atan2(run.z,run.x),0,'YXZ');
 frame.scale.set(length+.12,.105,slope.length()+.24);
 frame.updateMatrix();
 mesh.setMatrixAt(0,frame.matrix);
 frame.position.copy(r).addScaledVector(run,.5);
 frame.position.y+=.085;
 frame.rotation.x=0;
 frame.scale.set(length+.14,.15,.23);
 frame.updateMatrix();
 mesh.setMatrixAt(1,frame.matrix);
 mesh.receiveShadow=true;
 scene.add(mesh);
}

function houseBatch05(args){lodRoof49(args,"DEBW_001000i6yzN",15197670);}
// LGL BW (dl-de/by-2-0): village.json LoD2, Flächen 8/9.
// DOP20 RGB, data/orthophoto.jpg um Pixel (1898,1243): rotbraune Dachzone.
// Hintere Straße im Norden, Sicht durch Nachbarbau eingeschränkt.
// Farbton, Deckstärke, Firstprofil und Traufüberstand angenähert.
function houseBatch06({T,scene,city,h,streetMaterial}){
  const id='DEBW_001000c21ss';
  const row=city.find(b=>b[0]===id);
  if(!row || scene.getObjectByName(id+'-Dach')) return;
  const ring=row[3][9][1][0];
  const [east,ne,nw,step,corner,west]=[0,3,6,9,12,15].map(i=>new T.Vector3().fromArray(ring,i));
  const positions=[], colors=[];
  function quad(a,b,c,d,tint){
    const color=new T.Color(tint);
    for(const v of [a,b,c,a,c,d]){
      positions.push(v.x,v.y,v.z);
      colors.push(color.r,color.g,color.b);
    }
  }
  const up=(v,y)=>v.clone().add(new T.Vector3(0,y,0));
  const overhang=ne.clone().sub(east).multiplyScalar(.045);
  const a=ne.clone().add(overhang), b=nw.clone().add(overhang);
  // Den 20-cm-Versatz am Westgiebel beibehalten.
  const base=[east,a,b,step,corner,west];
  const top=base.map(v=>up(v,.065));
  for(const [i,j,k,l] of [[0,1,2,3],[0,3,4,5]])
    quad(top[i],top[j],top[k],top[l],0x835044);
  for(let i=0;i<6;i++){
    const j=(i+1)%6;
    quad(base[i],base[j],top[j],top[i],0x653e32);
  }
  quad(ne,nw,b,a,0x563e34);
  const side=ne.clone().sub(east).setY(0).normalize();
  const profile=v=>[[.115,-.04],[.065,.105],[0,.145],[-.065,.105],[-.115,-.04]]
    .map(([offset,y])=>up(v,y).addScaledVector(side,offset));
  const w=profile(west),e=profile(east);
  for(let i=0;i<4;i++) quad(w[i],e[i],e[i+1],w[i+1],0x995f4c);
  for(const end of [w,e]){
    quad(end[0],end[1],end[3],end[4],0x805043);
    quad(end[1],end[2],end[3],end[1],0x805043);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.92}));
  mesh.name=id+'-Dach';
  mesh.receiveShadow=true;
  scene.add(mesh);
}

function houseBatch07({T,scene,city,h,streetMaterial}){
  // LGL BW, dl-de/by-2-0: data/village.json (LoD2), data/orthophoto.jpg
  // DOP20, ca. Pixel (2000,1184): rotbraune Dachdeckung, First parallel
  // zur Hinteren Straße. Farbton, Überstand und Kantenstärke angenähert.
  const id='DEBW_001000c21B6';
  const row=city.find(b=>b[0]===id);
  if(!row || scene.getObjectByName(id+'-Dach')) return;
  const roofs=row[3].filter(f=>f[0]===2);
  if(roofs.length!==2 || roofs.some(f=>f[1][0].length!==12)) return;
  const positions=[],colors=[];
  function quad(a,b,c,d,hex){
    const color=new T.Color(hex);
    for(const v of [a,b,c,a,c,d]){
      positions.push(v.x,v.y,v.z);
      colors.push(color.r,color.g,color.b);
    }
  }
  for(const [, [ring]] of roofs){
    // Südwestlicher Giebel frei, Nordostseite am Nachbarbau bündig.
    const pts=[0,3,6,9].map(i=>new T.Vector3().fromArray(ring,i));
    const [a,b,c,d]=pts[0].x<pts[1].x ? pts : [pts[1],pts[0],pts[3],pts[2]];
    const out=d.clone().sub(c).normalize().multiplyScalar(.18);
    a.add(out); d.add(out);
    for(const p of [a,b,c,d]) p.y+=.075;
    a.addScaledVector(a.clone().sub(d).normalize(),.28);
    b.addScaledVector(b.clone().sub(c).normalize(),.28);
    const lower=p=>p.clone().add(new T.Vector3(0,-.115,0));
    const A=lower(a),B=lower(b),D=lower(d);
    quad(a,b,c,d,0x96675b);
    quad(a,A,B,b,0x65483c);
    quad(d,D,A,a,0x79564a);
    quad(A,B,lower(c),D,0x594236);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.92}));
  mesh.name=id+'-Dach';
  mesh.receiveShadow=true;
  scene.add(mesh);
}

// Hintere Straße · LGL BW, dl-de/by-2-0, LoD2 und DOP20 RGB
// data/orthophoto.jpg (1912,1183): blaues Raster auf der Südostseite.
// Als Solarfeld interpretiert. Aufteilung, Abstände und Farben angenähert.
function houseBatch08({T,scene,city,h,streetMaterial}){
  const id='DEBW_001000c21tT';
  const row=city.find(b=>b[0]===id);
  if(!row || scene.getObjectByName(id+'-solar')) return;
  const ring=row[3].find(([kind,[r]])=>kind===2 && r.includes(-128.51))?.[1][0];
  if(!ring || ring.length!==24) return;
  const p=Array.from({length:8},(_,i)=>new T.Vector3().fromArray(ring,3*i));
  const axis=p[6].clone().sub(p[7]).normalize();
  const length=p[6].distanceTo(p[7]);
  const down=new T.Vector3(-axis.z,0,axis.x);
  const along=v=>v.clone().sub(p[7]).dot(axis);
  // Untere Reihe folgt beiden langen Traufstücken, Aussparung am Rücksprung.
  const positions=[],colors=[],indices=[];
  function panel(a,b,c,d,shade){
    const corners=[a,b,c,d],center=new T.Vector3();
    corners.forEach(v=>center.addScaledVector(v,.25));
    const base=positions.length/3;
    const frame=new T.Color(0x9ca5af),glass=new T.Color(shade);
    for(const [rise,inset,color] of [[0,0,frame],[.055,0,frame],[.055,.055,glass]]){
      for(const v of corners){
        const q=v.clone().lerp(center,inset);
        positions.push(q.x-285.31,q.y-30+rise,q.z+137.31);
        colors.push(color.r,color.g,color.b);
      }
    }
    for(let i=0;i<8;i++){
      const j=base+i,k=i%4===3?j-3:j+1;
      indices.push(j,k,k+4,j,k+4,j+4);
    }
    indices.push(base+8,base+9,base+10,base+8,base+10,base+11);
  }
  function point(u,v){
    const t=u/length;
    const slope=(1-t)*(30-p[0].y)/p[0].clone().sub(p[7]).dot(down)
      +t*(30-p[5].y)/p[5].clone().sub(p[6]).dot(down);
    const q=p[7].clone().addScaledVector(axis,u).addScaledVector(down,v);
    q.y+=.16-v*slope;
    return q;
  }
  function strip(start,end,count,v,w){
    const step=(end-start)/count;
    for(let i=0;i<count;i++){
      const a=start+i*step+.016,b=start+(i+1)*step-.016;
      panel(point(a,v),point(a,w),point(b,w),point(b,v),i%3===0?0x405976:0x364f6e);
    }
  }
  strip(.32,length-.32,14,1.22,2.64);
  strip(.32,length-.32,14,2.69,4.11);
  strip(.32,along(p[1])-.12,7,4.16,5.58);
  strip(along(p[4])+.12,length-.32,3,4.16,5.48);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:.27,side:T.DoubleSide}));
  mesh.name=id+'-solar';
  mesh.position.set(285.31,30,-137.31);
  scene.add(mesh);
}

function houseBatch09(args){lodRoof49(args,"DEBW_001000pJAZX",6711922);}
function houseBatch10(args){lodRoof49(args,"DEBW_001000c21pY",9272707);}
// LGL BW, dl-de/by-2-0, www.lgl-bw.de. data/orthophoto.jpg (DOP20,
// Mittelpunkt ca. Pixel 1660/1114): rotbraunes Dach, Osttraufe an der
// Hauptstraße. data/village.json, LoD2 Fläche 10 liefert alle vier Kanten.
// Farbton, Profilstärken und Überstand angenähert. Keine Fassadenöffnungen ableitbar.
function houseBatch11({T,scene,city,h,streetMaterial}) {
  const id = 'DEBW_001000c21pM';
  const face = city.find(row => row[0] === id)?.[3]?.[10];
  if (face?.[0] !== 2 || face[1][0].length !== 12 || scene.getObjectByName(id+'-Ostdach')) return;
  const [south,a,b,north] = [0,3,6,9].map(i => new T.Vector3().fromArray(face[1][0],i));
  const along = b.clone().sub(a).normalize();
  const down = a.clone().sub(south).normalize();
  const normal = down.clone().cross(along).normalize();
  if (normal.y < 0) normal.negate();
  const pieces = [];
  function strip(start,end,width,height,color) {
    const axis = end.clone().sub(start);
    const length = axis.length();
    axis.normalize();
    const across = axis.clone().cross(normal).normalize();
    const up = across.clone().cross(axis);
    const matrix = new T.Matrix4().makeBasis(axis,up,across);
    matrix.scale(new T.Vector3(length,height,width));
    matrix.setPosition(start.clone().lerp(end,.5));
    pieces.push([matrix,new T.Color(color)]);
  }
  const offset = (p,u,v,w) => p.clone().addScaledVector(along,u)
    .addScaledVector(down,v).addScaledVector(normal,w);
  const s = offset(south,-.14,0,.035), n = offset(north,.14,0,.035);
  const e = offset(a,-.14,.23,.035), f = offset(b,.14,.23,.035);
  // Dünne Dachhaut mit Überstand, Ortgänge, Traufbrett und First.
  strip(s.clone().lerp(e,.5),n.clone().lerp(f,.5),s.distanceTo(e),.095,0xa66850);
  strip(s,e,.105,.17,0x854c38);
  strip(n,f,.105,.17,0x854c38);
  strip(e,f,.115,.18,0x714734);
  strip(s,n,.205,.185,0x92543e);
  const mesh = new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.88}),pieces.length);
  pieces.forEach(([matrix,color],i) => {
    mesh.setMatrixAt(i,matrix);
    mesh.setColorAt(i,color);
  });
  mesh.name = id+'-Ostdach';
  mesh.receiveShadow = true;
  scene.add(mesh);
}

function houseBatch12(args){lodRoof49(args,"DEBW_001000c21oW",7959676);}
function houseBatch13(){ /* North roof detailed in breiteBarn76. */ }
// LGL BW, dl-de/by-2-0: village.json (LoD2) und orthophoto.jpg (DOP20,
// Pixel ca. 2156/1073). Dunkle Dachfläche an der Hinteren Straße.
// Dachneigung nicht auflösbar: ebene LoD2-Fläche beibehalten.
// Farbton, Stärke und kleiner Überstand an der NW-Straßenkante geschätzt.
function houseBatch14({T,scene,city,h,streetMaterial}) {
  const id = 'DEBW_001000rZDd0';
  const roof = city.find(b => b[0] === id)?.[3].find(f => f[0] === 2);
  if (!roof || scene.getObjectByName(id + '-Dachrand')) return;
  const ring = roof[1][0];
  const outline = [];
  for (let i = 0; i < ring.length; i += 3) {
    let x = ring[i], z = ring[i+2];
    // Nur die beiden Endpunkte der 9,43 m langen Straßenkante verschieben.
    if ((x === 444.49 && z === -214.87) || (x === 452.41 && z === -219.98)) {
      x -= .108;
      z -= .168;
    }
    outline.push(new T.Vector2(x, -z));
  }
  const geo = new T.ExtrudeGeometry(new T.Shape(outline), {
    depth: .14, bevelEnabled: false
  });
  geo.rotateX(-Math.PI/2);
  geo.translate(0, ring[1] - .05, 0);
  const mesh = new T.Mesh(geo, new T.MeshStandardMaterial({
    color: 0x484954, roughness: .86
  }));
  mesh.name = id + '-Dachrand';
  mesh.receiveShadow = true;
  scene.add(mesh);
}

// LGL BW LoD2, DEBW_001000c21pR, data/village.json.
// LGL DOP20 RGB (data/orthophoto.jpg, ca. Pixel 1620/1103):
// dunkle Nordfläche zur Breiten Straße. Farbton, Überstand und
// Kantenstärken angenähert. Keine gesicherten Fassadenöffnungen.
function houseBatch15({T,scene,city,h,streetMaterial}){
 const row=city.find(b=>b[0]==='DEBW_001000c21pR');
 if(!row)return;
 const ring=row[3][6]?.[1][0];
 if(!ring||ring.length!==12||ring[2]!==-195.39)return;
 const [east,west,topW,topE]=[0,3,6,9].map(i=>new T.Vector3().fromArray(ring,i));
 // Der westliche Anschluss bleibt bündig zum Nachbardach.
 const extend=(a,b,d)=>a.clone().addScaledVector(a.clone().sub(b).normalize(),d);
 const lipW=extend(west,topW,.29),lipE=extend(east,topE,.29);
 const points=[],colors=[];
 function quad(a,b,c,d,tint){
  const color=new T.Color(tint);
  for(const p of [a,b,c,a,c,d]){
   points.push(p.x,p.y+.045,p.z);
   colors.push(color.r,color.g,color.b);
  }
 }
 const down=p=>p.clone().setY(p.y-.14);
 quad(lipW,lipE,topE,topW,0x44434a);
 quad(lipW,down(lipW),down(lipE),lipE,0x353439);
 quad(lipE,down(lipE),down(topE),topE,0x514b49);
 quad(down(lipW),west,east,down(lipE),0x554e49);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geo.computeVertexNormals();
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.87}));
 mesh.name='DEBW_001000c21pR · Norddach und Traufe';
 mesh.receiveShadow=true;
 scene.add(mesh);
}

function houseBatch16(args){lodRoof49(args,"DEBW_001000c21pQ",8944250);}
// LGL BW, dl-de/by-2-0: village.json (LoD2), orthophoto.jpg (DOP20,
// Pixel ca. 1477/1196): rotes Satteldach westlich der Schulstraße.
// Überstände, Stärke, Firstprofil und Farbtöne angenähert.
function houseBatch17({T,scene,city,h,streetMaterial}){
  const id='DEBW_001000c21nW';
  const roof=city.find(b=>b[0]===id)?.[3].find(([k,[r]])=>k===2 && r.length===12);
  if(!roof || scene.getObjectByName(id+'-Ostdach'))return;
  const [south,north,ridgeN,ridgeS]=[0,3,6,9].map(i=>new T.Vector3().fromArray(roof[1][0],i));
  const axis=north.clone().sub(south).normalize();
  const out=south.clone().sub(ridgeS).normalize();
  const up=new T.Vector3(0,1,0);
  const positions=[],colors=[];
  function strip(a,b,c,d,tint){
    const color=new T.Color(tint);
    for(const v of [a,b,c,a,c,d]){
      positions.push(v.x,v.y,v.z);
      colors.push(color.r,color.g,color.b);
    }
  }
  function section(s,n,dir,depth,y){
    return [s,n].map((v,i)=>v.clone().addScaledVector(axis,i?.18:-.18)
      .addScaledVector(dir,depth).addScaledVector(up,y));
  }
  function join([a,b],[d,c],color){strip(a,b,c,d,color);}
  const top=section(ridgeS,ridgeN,out,0,.045);
  const edge=section(south,north,out,.38,.045);
  const under=section(south,north,out,.38,-.085);
  const low=section(ridgeS,ridgeN,out,0,-.085);
  join(top,edge,0xa96550);
  join(edge,under,0x794736);
  join(under,low,0x644436);
  for(const i of [0,1])strip(top[i],edge[i],under[i],low[i],0x925440);
  const east=new T.Vector3(-axis.z,0,axis.x).normalize();
  let prev;
  for(let i=0;i<=6;i++){
    const angle=Math.PI*i/6;
    const next=section(ridgeS,ridgeN,east,.12*Math.cos(angle),.025+.12*Math.sin(angle));
    if(prev)join(prev,next,0xb37459);
    prev=next;
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.88}));
  mesh.name=id+'-Ostdach';
  mesh.receiveShadow=true;
  scene.add(mesh);
}

// LGL Baden-Württemberg, www.lgl-bw.de, dl-de/by-2-0
// village.json LoD2: versetzte Nordwesttraufe, westlicher Ortgang und First.
// orthophoto.jpg DOP20 RGB (48.1563926, 9.8613879): dunkles Dach an der Kurve.
// Profilstärken, Überstände und Farbton angenähert. Keine Fassadenöffnungen.
function houseBatch18({T,scene,city,h,streetMaterial}){
  const id='DEBW_001000i6yzl';
  const row=city.find(b=>b[0]===id);
  if(!row)return;
  const roof=row[3].find(([kind,[ring]])=>kind===2 && ring.includes(424.17));
  if(!roof)return;
  const ring=roof[1][0], vertices=[];
  const point=i=>new T.Vector3().fromArray(ring,3*i);
  // Geschlossene Dachrandprofile in einem Mesh, Außenrichtung links im Lageplan.
  function edge(a,b,out,depth,rise,inside=.045){
    const n=new T.Vector3(b.z-a.z,0,a.x-b.x).normalize();
    const corner=(p,d,y)=>p.clone().addScaledVector(n,d).add(new T.Vector3(0,y,0));
    const section=p=>[corner(p,-inside,rise),corner(p,out,rise),
      corner(p,out,-depth),corner(p,-inside,-depth)];
    const v=[...section(a),...section(b)];
    function quad(i,j,k,l){
      for(const index of [i,j,k,i,k,l])vertices.push(...v[index].toArray());
    }
    quad(0,1,2,3);
    quad(7,6,5,4);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      quad(i,i+4,j+4,j);
    }
  }
  for(let i=1;i<5;i++)edge(point(i+1),point(i),.16,.145,.035);
  edge(point(6),point(5),.105,.13,.046);
  edge(point(6),point(0),.095,.075,.075,.095);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.computeVertexNormals();
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({color:0x404552,roughness:.83}));
  mesh.name=id+' · Hintere Straße · Dachrand und First';
  scene.add(mesh);
}

function houseBatch19(args){lodRoof49(args,"DEBW_001000c21o7",6379613);}
// LGL BW, dl-de/by-2-0. data/orthophoto.jpg (ca. 2195,1048):
// dunkles graues Dach, NW-Giebel an der Hinteren Straße. First, Knicke
// und Traufen aus data/village.json (LoD2). Farbe, Ortgangüberstand
// und Kantenstärke angenähert. Keine aus dem Luftbild abgeleiteten Öffnungen.
function houseBatch20({T,scene,city,h,streetMaterial}){
 const id='DEBW_001000i6yzz';
 const row=city.find(b=>b[0]===id);
 if(!row)return;
 const faces=row[3].filter(f=>f[0]===2);
 if(faces.length!==2)return;
 const positions=[],colors=[];
 const tile=new T.Color(0x50515c),trim=new T.Color(0x363841);
 function triangle(a,b,c,color){
  for(const p of [a,b,c]){
   positions.push(p.x,p.y,p.z);
   colors.push(color.r,color.g,color.b);
  }
 }
 const ridge=new T.Vector3(6.60,0,10.37).normalize();
 for(const [,rings] of faces){
  const ring=rings[0],top=[];
  for(let i=0;i<ring.length;i+=3){
   const p=new T.Vector3().fromArray(ring,i);
   // Die drei Punkte des Straßengiebels parallel zum First vorziehen.
   if(p.z < -230.8)p.addScaledVector(ridge,-.24);
   p.y+=.065;
   top.push(p);
  }
  const plan=top.map(p=>new T.Vector2(p.x,p.z));
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(plan,[]))
   triangle(top[a],top[c],top[b],tile);
  const low=top.map(p=>p.clone().addScaledVector(new T.Vector3(0,1,0),-.18));
  for(let i=0;i<top.length;i++){
   const j=(i+1)%top.length;
   if(top[i].y>35.5 && top[j].y>35.5)continue;
   triangle(top[i],top[j],low[j],trim);
   triangle(top[i],low[j],low[i],trim);
  }
  // Unterseite des Überstands am Ortgang.
  for(let i=0;i<top.length;i++){
   const j=(i+1)%top.length;
   if(top[i].z>=-230.8 || top[j].z>=-230.8)continue;
   const a=low[i].clone().addScaledVector(ridge,.25);
   const b=low[j].clone().addScaledVector(ridge,.25);
   triangle(low[i],low[j],b,trim);
   triangle(low[i],b,a,trim);
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geo.computeVertexNormals();
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.88}));
 mesh.name=id+' · Hintere Straße · Dach und Ortgang';
 scene.add(mesh);
}

// LGL BW, data/village.json, DEBW_001000c21pZ, Dachflächen 8/9.
// DOP20 RGB (data/orthophoto.jpg, ca. Pixel 1580/1115) zeigt dunkle
// Nordseite zur Breiten Straße. Überstand, Profil und Farbton angenähert.
function houseBatch21({T,scene,city,h,streetMaterial}) {
  const id = 'DEBW_001000c21pZ';
  const roof = city.find(b => b[0] === id)?.[3][8][1][0];
  if (!roof) return;
  const vertices = [];
  function profile(i,j,section) {
    const dx = roof[j]-roof[i], dz = roof[j+2]-roof[i+2];
    const length = Math.hypot(dx,dz);
    const ends = [i,j].map(k => section.map(([out,up]) => [
      roof[k]+out*dz/length, roof[k+1]+up, roof[k+2]-out*dx/length
    ]));
    const [a,b] = ends;
    for (let k=0;k<a.length;k++) {
      const n=(k+1)%a.length;
      vertices.push(...a[k],...a[n],...b[n],...a[k],...b[n],...b[k]);
    }
    for (const end of ends) for (let k=2;k<end.length;k++)
      vertices.push(...end[0],...end[k-1],...end[k]);
  }
  // Traufe von West nach Ost, Neigung aus der Nordfläche.
  const pitch=(roof[1]-roof[10])/Math.hypot(roof[0]-roof[9],roof[2]-roof[11]);
  profile(9,6,[[-.04,.04*pitch+.015],[.28,-.28*pitch+.015],
               [.28,-.28*pitch-.14],[-.04,.04*pitch-.14]]);
  profile(0,3,[[-.12,-.13],[-.12,-.065],[-.04,.045],[.04,.045],[.12,-.065],[.12,-.13]]);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.computeVertexNormals();
  const mesh = new T.Mesh(geometry,new T.MeshStandardMaterial({
    color:0x39383f,roughness:.88,side:T.DoubleSide
  }));
  mesh.name = id+' · Nordtraufe und First (angenähert)';
  scene.add(mesh);
}

function houseBatch22({T,scene,city,h,streetMaterial}){
  // LGL LoD2, village.json: Westdach zur Schulstraße. LGL DOP20
  // data/street/lgl-dop20-kirchumfeld.webp (u=.322,v=.124):
  // rotbraune Deckung, heller Traufrand. Farbton, Profil und Überstand
  // angenähert. Keine gesicherte Ansicht der Fenster oder Dachaufbauten.
  const row=city.find(b=>b[0]==='DEBW_001000c21o0');
  const face=row?.[3]?.[7];
  if(face?.[0]!==2 || face[1][0].length!==12)return;
  const [a,b,c,d]=[0,3,6,9].map(i=>new T.Vector3().fromArray(face[1][0],i));
  const group=new T.Group();
  group.name='Schulstraße · DEBW_001000c21o0 · Westdach';
  const unit=(p,q)=>q.clone().sub(p).normalize();
  const along=unit(a,b);
  const north=a.clone().addScaledVector(unit(d,a),.19);
  const south=b.clone().addScaledVector(unit(c,b),.19);
  north.y+=.035;
  south.y+=.035;
  c.y+=.035;
  d.y+=.035;
  const geo=new T.BufferGeometry().setFromPoints([north,south,c,d]);
  geo.setIndex([0,1,2,0,2,3]);
  const length=north.distanceTo(south);
  geo.setAttribute('uv',new T.Float32BufferAttribute([
    0,0,length/1.65,0,length/1.65,south.distanceTo(c)/1.65,0,north.distanceTo(d)/1.65
  ],2));
  geo.computeVertexNormals();
  const skin=new T.Mesh(geo,streetMaterial('roof_tiles_14',1.65,.38,0x966f64));
  skin.receiveShadow=true;
  group.add(skin);
  function profile(p,q,geometry,color){
    const part=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.83}));
    part.position.lerpVectors(p,q,.5);
    part.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),unit(p,q));
    group.add(part);
    return part;
  }
  const edge=profile(north,south,new T.BoxGeometry(.115,length,.115),0xc0b5a7);
  edge.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),along);
  edge.geometry.rotateX(Math.PI/2);
  edge.position.y-=.065;
  profile(d,c,new T.CylinderGeometry(.112,.112,d.distanceTo(c),8),0x926657);
  scene.add(group);
  return group;
}

// LGL BW: village.json, DEBW_001000c21ob, LoD2-Dachflächen 6 und 7.
// DOP20 data/street/lgl-dop20-kirchumfeld.webp (Pixel 138/308):
// graubraunes Dach, Ost-West-First, Südtraufe zur Schulstraße.
// Überstände, Kantenstärken und Farbtöne geschätzt. Keine Fassadenöffnungen ableitbar.
function houseBatch23({T,scene,city,h,streetMaterial}){
  const id='DEBW_001000c21ob', name=id+'-Dach';
  const faces=city.find(b=>b[0]===id)?.[3];
  if(!faces || scene.getObjectByName(name)) return;
  const pos=[],rgb=[],idx=[];
  function quad(a,b,c,d,tint){
    const i=pos.length/3, color=new T.Color(tint);
    for(const p of [a,b,c,d]){
      pos.push(p.x,p.y,p.z);
      rgb.push(color.r,color.g,color.b);
    }
    idx.push(i,i+1,i+2,i,i+2,i+3);
  }
  const lower=p=>p.clone().add(new T.Vector3(0,-.13,0));
  for(const k of [6,7]){
    const ring=faces[k]?.[1]?.[0];
    if(faces[k]?.[0]!==2 || ring?.length!==12) return;
    // Beide Ringe laufen von der Traufe zum First in entgegengesetzter X-Richtung.
    const [a,b,c,d]=[0,3,6,9].map(i=>new T.Vector3().fromArray(ring,i));
    const axis=b.clone().sub(a).normalize();
    const slope=a.clone().sub(d);
    slope.multiplyScalar(.34/Math.hypot(slope.x,slope.z));
    const A=a.add(slope).addScaledVector(axis,-.28);
    const B=b.add(slope).addScaledVector(axis,.28);
    const C=c.addScaledVector(axis,.28), D=d.addScaledVector(axis,-.28);
    for(const p of [A,B,C,D]) p.y+=.035;
    quad(A,B,C,D,0x897d77);
    quad(lower(D),lower(C),lower(B),lower(A),0x65554b);
    for(const [u,v] of [[A,B],[B,C],[D,A]])
      quad(u,lower(u),lower(v),v,0xb6aca0);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.88}));
  mesh.name=name;
  scene.add(mesh);
}

function houseBatch24(args){lodRoof49(args,"DEBW_001000c21pG",7891055);}
// LGL BW, dl-de/by-2-0. data/village.json, LoD2 DEBW_001000c21nV.
// data/orthophoto.jpg (1472,1216): rötliches Dach westlich der Schulstraße.
// Profilmaße und Farbton angenähert. Keine Fassadenöffnungen ableitbar.
function houseBatch25({T,scene,city,h,streetMaterial}) {
  const id = 'DEBW_001000c21nV';
  const name = id + '-Dachabschluss';
  const south = city.find(b => b[0] === id)?.[3]
    .find(([kind,[r]]) => kind === 2 && r.length === 12)?.[1][0];
  if (!south || scene.getObjectByName(name)) return;
  const [east, peak, westPeak, west] = [0,3,6,9].map(i =>
    new T.Vector3().fromArray(south,i));
  // Nordost-Rücksprung frei halten. Nur der südliche Ortgang ist durchgehend.
  const edges = [
    [east,peak,.16,.12,.02],
    [westPeak,peak,.18,.20,.055],
    [west,east,.14,.14,-.025]
  ];
  const mesh = new T.InstancedMesh(new T.BoxGeometry(1,1,1),
    new T.MeshStandardMaterial({color:0xa3624e,roughness:.88}),edges.length);
  mesh.name = name;
  edges.forEach(([a,b,height,width,lift],i) => {
    const axis = b.clone().sub(a);
    const scale = new T.Vector3(axis.length()+.08,height,width);
    const center = a.clone().lerp(b,.5);
    center.y += lift;
    const z = axis.normalize().clone().cross(new T.Vector3(0,1,0)).normalize();
    const frame = new T.Matrix4().makeBasis(axis,z.clone().cross(axis),z);
    mesh.setMatrixAt(i,frame.scale(scale).setPosition(center));
  });
  scene.add(mesh);
}

function houseBatch26(args){lodRoof49(args,"DEBW_001000c21pi",12425356);}
function houseBatch27(args){lodRoof49(args,"DEBW_001000c21qp",11769487);}
// LGL BW, dl-de/by-2-0. data/village.json: LoD2, Westgiebel zur Bachstraße.
// data/orthophoto.jpg (DOP20, ca. Pixel 1709/1586): rötliche Dachflächen.
// Farbton, Profilbreiten und Überstände angenähert. Keine Fassadenöffnungen belegt.
function houseBatch28({T,scene,city,h,streetMaterial}){
  const id='DEBW_001000c21pC';
  const row=city.find(b=>b[0]===id);
  if(!row)return;
  const roofs=row[3].filter(f=>f[0]===2);
  if(roofs.length!==2)return;
  const positions=[],indices=[];
  function edge(a,b,width,depth){
    const along=b.clone().sub(a).normalize();
    const side=new T.Vector3(-along.z,0,along.x).normalize().multiplyScalar(width/2);
    const base=positions.length/3;
    for(const p of [a.clone().addScaledVector(along,-.06),b.clone().addScaledVector(along,.06)]){
      for(const [s,y] of [[-1,-depth],[1,-depth],[1,.045],[-1,.045]])
        positions.push(p.x+s*side.x,p.y+y,p.z+s*side.z);
    }
    for(const [i,j,k,l] of [[0,1,2,3],[7,6,5,4],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]])
      indices.push(base+i,base+j,base+k,base+i,base+k,base+l);
  }
  for(const [n,[,[ring]]] of roofs.entries()){
    if(ring.length!==12)return;
    const [a,b,c,d]=[0,3,6,9].map(i=>new T.Vector3().fromArray(ring,i));
    edge(a,b,.20,.12);
    edge(b,c,.22,.11);
    edge(d,a,.22,.11);
    if(n===0)edge(c,d,.24,.07);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:0x98675a,roughness:.88}));
  mesh.name=id+' · Ortgänge, Traufen und First';
  scene.add(mesh);
}

function houseBatch29({T,scene,city,h,streetMaterial}){
  // LGL LoD2, data/village.json: südliche Dachkante mit 1 m tiefem Vorsprung.
  // data/orthophoto.jpg bei 48.1564471, 9.8561367: rotbraunes Dach zur
  // Breiten Straße. Überstand, Stärke und Farbton angenähert. Keine Fenster.
  const id='DEBW_001000c21ox';
  if(!city.some(row=>row[0]===id)||scene.getObjectByName(id+'-Traufe'))return;
  const edge=[[36.82,19.41,-198.27],[41.08,19.42,-199.24],
              [41.3,18.63,-198.26],[45.45,18.62,-199.18],
              [45.23,19.42,-200.15],[49.01,19.42,-200.99]];
  const positions=[];
  function quad(a,b,c,d){
    positions.push(...a,...c,...b,...a,...d,...c);
  }
  // Projektionsrichtung senkrecht zum First, Gefälle aus der LoD2-Dachfläche.
  function section([x,y,z]){
    const point=(s,t)=>[x+.217*s,y+.025-.797*s-t,z+.976*s];
    return [point(-.04,0),point(.32,0),point(.32,.145),point(-.04,.145)];
  }
  for(const i of [0,4]){
    const a=section(edge[i]),b=section(edge[i+1]);
    quad(...a);
    quad(...b.slice().reverse());
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
      quad(a[j],b[j],b[k],a[k]);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:0x904f40,roughness:.88}));
  mesh.name=id+'-Traufe';
  mesh.receiveShadow=true;
  scene.add(mesh);
}

function houseBatch30(args){lodRoof49(args,"DEBW_001000i6yAo",6449009);}
// LGL BW, dl-de/by-2-0. village.json LoD2 liefert Traufe und First.
// orthophoto.jpg (DOP20 RGB, 48.1561329 N 9.8553729 E) zeigt die
// dunkle Nordfläche an der Breiten Straße. Farbton, Stärke und
// Überstände geschätzt. Keine Fassadenöffnungen aus dem Luftbild ableitbar.
function houseBatch31({T,scene,city,h,streetMaterial}){
  const id='DEBW_001000c21q9', name=id+'-Norddach';
  const roof=city.find(b=>b[0]===id)?.[3].find(f=>f[0]===2 && f[1][0][2]<-172)?.[1][0];
  if(roof?.length!==12 || scene.getObjectByName(name)) return;
  // Osttraufe, Westtraufe, Westfirst, Ostfirst. Osten bündig am Anschluss.
  const [a,b,c,d]=[0,3,6,9].map(i=>new T.Vector3().fromArray(roof,i));
  const west=b.clone().sub(a).normalize();
  const down=b.clone().sub(c).normalize();
  const normal=down.clone().cross(west).normalize();
  const top=[a,b,c,d].map((p,i)=>p.clone()
    .addScaledVector(west,i===1||i===2?.18:0)
    .addScaledVector(down,i<2?.26:0)
    .addScaledVector(normal,.045));
  const points=top.concat(top.map(p=>p.clone().addScaledVector(normal,-.115)));
  const geo=new T.BufferGeometry().setFromPoints(points);
  geo.setIndex([0,2,1,0,3,2, 4,5,6,4,6,7,
    0,1,5,0,5,4, 1,2,6,1,6,5, 2,3,7,2,7,6, 3,0,4,3,4,7]);
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({
    color:0x514e50,roughness:.88,flatShading:true
  }));
  mesh.name=name;
  mesh.receiveShadow=true;
  mesh.castShadow=true;
  scene.add(mesh);
}

// LGL BW, dl-de/by-2-0, village.json LoD2 und orthophoto.jpg DOP20
// 48.1539794, 9.8571952. Straße im Osten. Farbe, Überstand und
// Maße des dunklen Aufbaus östlich des Firsts sind angenähert.
function houseBatch32({T,scene,city,h,streetMaterial}){
 const id='DEBW_001000c21pF';
 if(!city.some(row=>row[0]===id)||scene.getObjectByName(id+'-Dach'))return;
 const v=(...p)=>new T.Vector3(...p);
 const n=v(122.53,22.28,61.46),s=v(119.92,22.28,81.05);
 const axis=s.clone().sub(n).normalize(),points=[],colors=[];
 function face(a,b,c,d,color){
  const rgb=new T.Color(color);
  for(const p of [a,b,c,a,c,d]){
   points.push(p.x,p.y,p.z);
   colors.push(rgb.r,rgb.g,rgb.b);
  }
 }
 function beam(a,b,w,height,color){
  const r=b.clone().sub(a).cross(v(0,1,0)).normalize().multiplyScalar(w/2);
  const ring=p=>[1,-1].map(k=>p.clone().addScaledVector(r,k));
  const q=[...ring(a),...ring(b).reverse()],t=q.map(p=>p.clone().add(v(0,height,0)));
  face(...q,color);face(...t,color);
  for(let i=0;i<4;i++){const j=(i+1)%4;face(q[i],q[j],t[j],t[i],color)}
 }
 // Ostfläche und beide Abschnitte der Westfläche mit LoD2-Versprung.
 const N=n.clone().addScaledVector(axis,-.22),S=s.clone().addScaledVector(axis,.22);
 const edge=(p,r)=>p.clone().lerp(r,-.042);
 const e=edge(v(127.9,15.82,62.17),n).addScaledVector(axis,-.22);
 const f=edge(v(125.3,15.82,81.72),s).addScaledVector(axis,.22);
 const m=n.clone().lerp(s,.73);
 const a=edge(v(117.15,16.03,60.74),n).addScaledVector(axis,-.22);
 const b=edge(v(115.35,16.15,75.07),m),c=edge(v(113.88,14.44,74.88),m);
 const d=edge(v(113.21,14.48,80.2),s).addScaledVector(axis,.22);
 for(const [u,w,l,r] of [[N,S,f,e],[N,m,b,a],[m,S,d,c]]){
  const top=[u,w,l,r].map(p=>p.clone().add(v(0,.105,0)));
  face(...top,0xa3634c);
  face(l,r,top[3],top[2],0x644438);
  face(u,r,top[3],top[0],0x81533e);
  face(w,l,top[2],top[1],0x81533e);
 }
 beam(N,S,.24,.21,0xad6d52);
 beam(e,f,.15,.13,0x645953);
 const p=n.clone().lerp(s,.31).add(v(.87,-1.47,.115));
 beam(p.clone().addScaledVector(axis,-.27),p.clone().addScaledVector(axis,.27),.46,1.63,0x694e43);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geo.computeVertexNormals();
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.88}));
 mesh.name=id+'-Dach';mesh.receiveShadow=true;scene.add(mesh);
}

// LGL BW, dl-de/by-2-0: village.json LoD2 + orthophoto.jpg (Pixel 1653,1054).
// Rotbraunes Satteldach und heller Vorplatz. Überstand, Stärke, Farben,
// Belagsgrenze geschätzt. Keine Fassadenöffnungen aus dem DOP abgeleitet.
function houseBatch33({T,scene,city,h,streetMaterial}){
 const row=city.find(b=>b[0]==='DEBW_001000c21pj');
 if(!row)return;
 const pos=[],colors=[];
 function quad(a,b,c,d,color){
  const rgb=new T.Color(color);
  for(const p of [a,b,c,a,c,d]){
   pos.push(...p);
   colors.push(rgb.r,rgb.g,rgb.b);
  }
 }
 const gable=row[3][4][1][0];
 const peak=gable.slice(6,9);
 const rear=row[3][5][1][0].slice(6,9);
 const axis=new T.Vector3(...peak).sub(new T.Vector3(...rear)).normalize();
 for(const start of [0,3]){
  const edge=gable.slice(start,start+3);
  function point(t,s,dy){
   return peak.map((v,i)=>v+t*(edge[i]-v)+s*axis.getComponent(i)+(i===1?dy:0));
  }
  const back=-Math.hypot(peak[0]-rear[0],peak[2]-rear[2])-.22;
  const top=[point(0,.32,.08),point(1.075,.32,.08),point(1.075,back,.08),point(0,back,.08)];
  const low=top.map(([x,y,z])=>[x,y-.14,z]);
  quad(...top,0x995f52);
  quad(...low,0x64493c);
  for(let i=0;i<3;i++)quad(top[i],top[i+1],low[i+1],low[i],0x754b3e);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geo.computeVertexNormals();
 const uv=[];
 const n=geo.attributes.normal;
 for(let i=0;i<pos.length;i+=3){
  const top=Math.abs(n.getY(i/3))>.35;
  uv.push((pos[i]*.304+pos[i+2]*.953)/1.75,top?(-pos[i]*.953+pos[i+2]*.304+pos[i+1]*.612)/1.75:pos[i+1]/1.75);
 }
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const tile=streetMaterial('roof_tiles_14',1.75,.55,0xd6b3a5);
 const mesh=new T.Mesh(geo,tile);
 mesh.name='Breite Straße · '+row[0];
 mesh.receiveShadow=true;
 scene.add(mesh);
}

function houseBatch34(args){lodRoof49(args,"DEBW_001000c21rm",10322555);}
// LGL BW (dl-de/by-2-0), data/village.json, DEBW_001000c21s9:
// Satteldach, Westtraufe an der Bachstraße. DOP20 data/orthophoto.jpg
// um Pixel (1711,1687) zeigt ein dunkles Dach. Farbton, Deckstärke
// und schmaler Überstand sind Näherungen. Keine Fassadenöffnungen belegt.
function houseBatch35({T,scene,city,h,streetMaterial}){
  const id='DEBW_001000c21s9';
  const row=city.find(b=>b[0]===id);
  if(!row || scene.getObjectByName(id+'-Dach')) return;
  const positions=[], colors=[];
  function triangle(a,b,c,color){
    for(const p of [a,b,c]){
      positions.push(p.x,p.y,p.z);
      colors.push(color.r,color.g,color.b);
    }
  }
  const cover=new T.Color(0x605958), edge=new T.Color(0x423e3d);
  for(const [kind,[ring]] of row[3]){
    if(kind!==2) continue;
    // Beide Dachflächen um die Firstmitte strecken, damit die
    // Firstlinie geschlossen bleibt und die Dachneigung erhalten bleibt.
    const top=[];
    for(let i=0;i<ring.length;i+=3){
      const p=new T.Vector3().fromArray(ring,i);
      p.x+=(p.x-149.855)*.04;
      p.z+=(p.z-200.585)*.04;
      p.y+=(p.y-21.36)*.04+.055;
      top.push(p);
    }
    const base=top.map(p=>new T.Vector3(p.x,p.y-.13,p.z));
    const tris=T.ShapeUtils.triangulateShape(top.map(p=>new T.Vector2(p.x,p.z)),[]);
    for(const [a,b,c] of tris){
      triangle(top[a],top[c],top[b],cover);
      triangle(base[a],base[b],base[c],edge);
    }
    top.forEach((p,i)=>{
      const j=(i+1)%top.length;
      if(ring[i*3+1]===21.36 && ring[j*3+1]===21.36) return;
      triangle(p,top[j],base[j],edge);
      triangle(p,base[j],base[i],edge);
    });
  }
  if(!positions.length) return;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T.DoubleSide}));
  mesh.name=id+'-Dach';
  mesh.receiveShadow=true;
  scene.add(mesh);
}

// LGL BW (dl-de/by-2-0), data/orthophoto.jpg um Pixel 2028/1178:
// dunkler rotbrauner Dachstreifen entlang der Straße im Nordwesten.
// data/village.json, LoD2 Fläche 7 liefert First, Traufe und Neigung.
// Farbton, 16 cm horizontaler Überstand und 10 cm Stärke angenähert.
// Keine Fassadenöffnungen aus dem Luftbild ableitbar.
function houseBatch36({T,scene,city,h,streetMaterial}) {
  const id = 'DEBW_001000c21B5';
  const name = id + '-Strassendach';
  const face = city.find(b => b[0] === id)?.[3]?.[7];
  if (face?.[0] !== 2 || face[1][0].length !== 12 || scene.getObjectByName(name)) return;
  const ring = face[1][0];
  const points = [0,3,6,9].map(i => new T.Vector3().fromArray(ring,i));
  for (const i of [2,3]) {
    const slope = points[i].clone().sub(points[3-i]);
    points[i].addScaledVector(slope, .16 / Math.hypot(slope.x,slope.z));
  }
  const positions = [];
  for (const dy of [.045,-.055]) {
    for (const p of points) positions.push(p.x,p.y+dy,p.z);
  }
  const indices = [0,1,2,0,2,3,4,6,5,4,7,6];
  for (let i=0;i<4;i++) {
    const j=(i+1)%4;
    indices.push(i,i+4,j,j,i+4,j+4);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setIndex(indices);
  const flat = g.toNonIndexed();
  g.dispose();
  flat.computeVertexNormals();
  const mesh = new T.Mesh(flat,new T.MeshStandardMaterial({color:0x80544b,roughness:.88}));
  mesh.name = name;
  mesh.receiveShadow = true;
  scene.add(mesh);
}

// LGL BW (dl-de/by-2-0), data/village.json, LoD2 DEBW_001000c21rg:
// Ostgiebel zur Bachstraße, nach Norden verlängerte Dachschräge.
// data/orthophoto.jpg (DOP20, ca. Pixel 1688/1720): dunkle Nordseite,
// blaugraues Feld im Süden. Funktion und Teilung nicht ablesbar.
// Farben, Feldgrenzen, Überstand und Profilstärken sind Näherungen.
function houseBatch37({T,scene,city,h,streetMaterial}) {
  const id = 'DEBW_001000c21rg';
  const name = id + '-Ostgiebel';
  const parts = city.find(b => b[0] === id)?.[3];
  if (!parts || scene.getObjectByName(name)) return;
  const point = (face,i) => new T.Vector3().fromArray(parts[face][1][0],3*i);
  const south = point(10,0), peak = point(10,1), west = point(10,2);
  const step = point(11,0), north = point(11,1), corner = point(11,7);
  const across = west.clone().sub(peak);
  const positions = [], colors = [], indices = [];
  // Flache geschlossene Profile in einem gemeinsamen Mesh.
  function slab(a,b,span,depth,tint) {
    const base = positions.length/3, color = new T.Color(tint);
    for (const offset of [new T.Vector3(),depth]) {
      for (const p of [a,b,b.clone().add(span),a.clone().add(span)]) {
        positions.push(...p.clone().add(offset).toArray());
        colors.push(color.r,color.g,color.b);
      }
    }
    const reverse = b.clone().sub(a).cross(span).dot(depth)<0;
    for (const [i,j,k,l] of [[0,3,2,1],[4,5,6,7],[0,1,5,4],
      [1,2,6,5],[2,3,7,6],[3,0,4,7]]) {
      for (const n of reverse ? [i,l,k,i,k,j] : [i,j,k,i,k,l]) indices.push(base+n);
    }
  }
  const outward = across.clone().setLength(-.19);
  const down = new T.Vector3(0,-.16,0);
  for (const [a,b] of [[south,peak],[peak,corner],[corner,step],[step,north]]) {
    slab(a,b,outward,down,0x483e39);
  }
  // Nur der eigene Teil des zusammenhängenden Dachfelds.
  const slope = south.clone().sub(peak);
  const normal = slope.clone().cross(across).normalize();
  if (normal.y<0) normal.negate();
  const start = peak.clone().addScaledVector(across,.06)
    .addScaledVector(slope,.13).addScaledVector(normal,.075);
  slab(start,start.clone().addScaledVector(across,.91),
    slope.multiplyScalar(.79),normal.multiplyScalar(.055),0x637787);
  const geo = new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,flatShading:true}));
  mesh.name = name;
  scene.add(mesh);
}

// LGL BW LoD2, village.json, Flächen 10/11. LGL DOP20, dl-de/by-2-0,
// data/orthophoto.jpg um (2129,1039), östlich der Einmündung.
// Westlicher Ortgang zur Hinteren Straße, helle südliche Dachfläche
// mit dunklem Rechteck nahe dem Ostende unterhalb des Firsts.
// Funktion des Felds offen. Farben, Maße und Überstände angenähert.
function houseBatch38({T,scene,city,h,streetMaterial}){
  const id='DEBW_001000c21tf';
  const faces=city.find(b=>b[0]===id)?.[3];
  if(faces?.[10]?.[0]!==2 || faces[11]?.[0]!==2) return;
  const point=(face,i)=>new T.Vector3().fromArray(faces[face][1][0],3*i);
  const west=point(10,2), east=point(10,1);
  const axis=east.clone().sub(west).normalize();
  const positions=[], colors=[];
  function slab(origin,u,v,width,length,depth,tint){
    const n=u.clone().cross(v).normalize();
    if(n.y<0)n.negate();
    const corners=Array.from({length:8},(_,i)=>origin.clone()
      .addScaledVector(u,i&1?width:0).addScaledVector(v,i&2?length:0)
      .addScaledVector(n,i&4?depth:0));
    for(const [a,b,c,d] of [[4,5,7,6],[0,2,3,1],[0,1,5,4],
                             [1,3,7,5],[3,2,6,7],[2,0,4,6]]){
      const color=new T.Color(tint).multiplyScalar(a===4?1:.64);
      for(const i of [a,b,c,a,c,d]){
        positions.push(...corners[i].toArray());
        colors.push(color.r,color.g,color.b);
      }
    }
  }
  for(const [end,tint] of [[point(11,4),0x554f50],[point(10,5),0xaaa19b]]){
    const run=end.clone().sub(west);
    const length=run.length();
    const down=run.normalize();
    const normal=axis.clone().cross(down).normalize();
    if(normal.y<0)normal.negate();
    slab(west.clone().addScaledVector(axis,-.24).addScaledVector(normal,-.12),
         axis,down,.43,length+.18,.19,tint);
  }
  const slope=point(10,0).sub(east).normalize();
  const up=slope.clone().cross(axis).normalize();
  const start=east.clone().addScaledVector(axis,-4.95)
    .addScaledVector(slope,1.05).addScaledVector(up,.055);
  slab(start,axis,slope,4.35,1.88,.085,0x848383);
  slab(start.clone().addScaledVector(axis,.07).addScaledVector(slope,.07)
    .addScaledVector(up,.085),axis,slope,4.21,1.74,.024,0x45495b);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,roughness:.82
  }));
  mesh.name=id+' · Westortgang und südliches Dachfeld';
  mesh.receiveShadow=true;
  scene.add(mesh);
  return mesh;
}

function houseBatch39(){ /* Rebuilt as separate pitched and flat roof parts in breiteCarport80. */ }
// LGL BW (dl-de/by-2-0), village.json LoD2: Nordgiebel, Osttraufe,
// First und versetzte Westseite. DOP20 RGB orthophoto.jpg um Pixel
// 1528/820: rotbraunes Dach am Straßenknick. Farbton, Überstand,
// Firstabdeckung und Randstärke geschätzt. Keine Fassadenöffnungen ableitbar.
function houseBatch40({T,scene,city,h,streetMaterial}) {
  const id = 'DEBW_001000c21vH';
  const name = id + '-Dach';
  const roofs = city.find(b => b[0] === id)?.[3].filter(f => f[0] === 2);
  if (roofs?.length !== 2 || scene.getObjectByName(name)) return;
  const positions = [], colors = [];
  function triangle(a,b,c,tint) {
    const color = new T.Color(tint);
    for (const p of [a,b,c]) {
      positions.push(p.x,p.y,p.z);
      colors.push(color.r,color.g,color.b);
    }
  }
  function quad(a,b,c,d,tint) {
    triangle(a,b,c,tint);
    triangle(a,c,d,tint);
  }
  for (const [, [ring]] of roofs) {
    const points = [];
    for (let i=0; i<ring.length; i+=3) {
      const p = new T.Vector3().fromArray(ring,i);
      p.y += .085;
      points.push(p);
    }
    const plan = points.map(p => new T.Vector2(p.x,p.z));
    for (const [a,b,c] of T.ShapeUtils.triangulateShape(plan,[]))
      triangle(points[a],points[b],points[c],0x925f51);
    // Ortgänge und Traufe als schmale, nach außen verlängerte Dachstreifen.
    function edge(i,j,dx,dy,dz) {
      const a=points[i], b=points[j], offset=new T.Vector3(dx,dy,dz);
      const c=b.clone().add(offset), d=a.clone().add(offset);
      const down=new T.Vector3(0,-.135,0);
      quad(a,b,c,d,0x925f51);
      quad(d,c,c.clone().add(down),d.clone().add(down),0x68463a);
    }
    if (points.length === 5) {
      edge(3,4,.085,0,-.159);
      edge(2,3,.14,-.2,.075);
      const lift=new T.Vector3(0,.085,0);
      for (const sign of [-1,1]) {
        const side=new T.Vector3(sign*.07,-.06,sign*.038);
        const a=points[0], b=points[4];
        quad(a.clone().add(lift),b.clone().add(lift),b.clone().add(side),a.clone().add(side),0x804d40);
      }
    } else {
      edge(0,1,.085,0,-.159);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const mesh = new T.Mesh(geo,new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,roughness:.88
  }));
  mesh.name=name;
  mesh.castShadow=mesh.receiveShadow=true;
  scene.add(mesh);
}

function houseBatch41(args){lodRoof49(args,"DEBW_001000c21s2",7168361);}
function houseBatch42(args){lodRoof49(args,"DEBW_001000rZDd3",9537415);}
// LGL LoD2, data/village.json: Ostgiebel zur Hauptstraße, First und Traufen.
// LGL-Orthofoto data/orthophoto.jpg um Pixel (1632,969): rotbraune Nordseite,
// blau gerasterte Südseite, als Solarfeld interpretiert. Raster, Farben,
// Aufbauhöhe und Ortgangquerschnitt geschätzt. Keine Fassadenöffnungen belegt.
function houseBatch43({T,scene,city,h,streetMaterial}){
 const row=city.find(b=>b[0]==='DEBW_001000c21oX');
 if(!row)return;
 const [south,north]=[8,7].map(i=>row[3][i][1][0]);
 const point=(ring,i)=>new T.Vector3().fromArray(ring,3*i);
 const a=point(south,3), b=point(south,2), c=point(south,1), d=point(south,0);
 const parts=[];
 function beam(p,q,up,width,depth,color,lift){
   const x=q.clone().sub(p).normalize();
   const z=x.clone().cross(up).normalize(), y=z.clone().cross(x);
   const matrix=new T.Matrix4().makeBasis(x,y,z);
   matrix.scale(new T.Vector3(p.distanceTo(q),depth,width));
   matrix.setPosition(p.clone().lerp(q,.5).addScaledVector(y,lift));
   parts.push([matrix,new T.Color(color)]);
 }
 const normal=b.clone().sub(a).crossVectors(c.clone().sub(b),b.clone().sub(a)).normalize();
 const at=(u,v)=>a.clone().lerp(d,v).lerp(b.clone().lerp(c,v),u);
 beam(at(.045,.5),at(.955,.5),normal,6.64,.075,0x93979d,.09);
 for(let i=0;i<10;i++)for(let j=0;j<4;j++){
   const u=.05+i*.09,v=.5+(j-1.5)*.212;
   beam(at(u,v),at(u+.087,v),normal,1.59,.045,0x415878,.15);
 }
 const east=b.clone().sub(a).normalize();
 for(const end of [c,point(north,2)])beam(b,end,east,.19,.16,0x78483b,.055);
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.56}),parts.length);
 parts.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color);});
 mesh.name='DEBW_001000c21oX · Solarfeld und Ortgänge';
 scene.add(mesh);
}

// LGL BW, LoD2 DEBW_001000c21sa, Dachflächen 8/9.
// data/orthophoto.jpg um Pixel 1714/1712: schräg stehendes Dach östlich
// der Bachstraße. Keine lesbaren Öffnungen. Überstand, Stärke und Farben
// angenähert. Westgiebel zur Straße, östlicher Anschluss bleibt unverändert.
function houseBatch44({T,scene,city,h,streetMaterial}){
  const id='DEBW_001000c21sa', name=id+'-Ortgang';
  const faces=city.find(b=>b[0]===id)?.[3];
  if(!faces || scene.getObjectByName(name)) return;
  const point=(i,j)=>new T.Vector3().fromArray(faces[i][1][0],3*j);
  const ridge=point(9,0), end=point(9,3);
  const west=ridge.clone().sub(end).normalize();
  const positions=[], colors=[], indices=[];
  function quad(a,b,c,d,color){
    const k=positions.length/3, tint=new T.Color(color);
    for(const v of [a,b,c,d]){
      positions.push(v.x,v.y,v.z);
      colors.push(tint.r,tint.g,tint.b);
    }
    indices.push(k,k+1,k+2,k,k+2,k+3);
  }
  const shift=(v,x,y)=>v.clone().addScaledVector(west,x).add(new T.Vector3(0,y,0));
  const top=shift(ridge,.32,.035), bottom=shift(top,0,-.17);
  const cap=shift(top,0,.085), far=shift(end,0,.12);
  for(const [a,b] of [[point(8,4),point(8,1)],[point(9,1),point(9,2)]]){
    const slope=a.clone().sub(ridge).normalize();
    const edge=shift(a,.32,.035), low=shift(edge,0,-.17);
    quad(top,edge,shift(a,-.02,.035),shift(ridge,-.02,.035),0x654942);
    quad(top,bottom,low,edge,0xb6a797);
    quad(bottom,shift(ridge,0,-.135),shift(a,0,-.135),low,0x64554a);
    quad(edge,low,shift(b,0,-.135),shift(b,0,.035),0x514b47);
    const lip=top.clone().addScaledVector(slope,.16);
    quad(cap,lip,shift(end,0,.035).addScaledVector(slope,.16),far,0x76544a);
    const k=positions.length/3;
    for(const v of [cap,top,lip]){positions.push(v.x,v.y,v.z); colors.push(.14,.065,.05);}
    indices.push(k,k+1,k+2);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(indices);
  g.computeVertexNormals();
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  mesh.name=name;
  scene.add(mesh);
}

function houseBatch45(args){lodRoof49(args,"DEBW_001000c21tE",7432561);}
// LGL BW (dl-de/by-2-0), village.json LoD2 und orthophoto.jpg
// bei Pixel 1778/1733: rotbraune Südfläche parallel zur Sulminger Straße.
// Farbton, 20 cm Traufüberstand und 10 cm Stärke geschätzt.
function houseBatch46({T,scene,city,h,streetMaterial}) {
  const id = 'DEBW_001000c21Bb', name = id + '-Suedtraufdach';
  const ring = city.find(b => b[0] === id)?.[3]
    .find(([type,[r]]) => type === 2 && r[2] > 235)?.[1][0];
  if (!ring || scene.getObjectByName(name)) return;
  const top = [0,3,6,9].map(i => new T.Vector3().fromArray(ring,i));
  for (const i of [0,1]) {
    const slope = top[i].clone().sub(top[3-i]);
    top[i].addScaledVector(slope,.20 / slope.z);
  }
  for (const v of top) v.y += .065;
  const geo = new T.BufferGeometry().setFromPoints([
    ...top,...top.map(v => v.clone().add(new T.Vector3(0,-.10,0)))
  ]);
  const indices = [0,1,2,0,2,3,4,6,5,4,7,6];
  for (let i=0;i<4;i++) {
    const j=(i+1)%4;
    indices.push(i,i+4,j+4,i,j+4,j);
  }
  geo.setIndex(indices);
  const mesh = new T.Mesh(geo,new T.MeshStandardMaterial({
    color:0xa16e59,roughness:.89,flatShading:true
  }));
  mesh.name = name;
  mesh.receiveShadow = true;
  scene.add(mesh);
}

// LGL BW (dl-de/by-2-0), data/village.json: asymmetrisches Satteldach.
// data/orthophoto.jpg (DOP20, ca. Pixel 1660/1715): helle rötliche
// Dachseite zur Sulminger Straße. Farbe, Stärke und Überstände geschätzt.
// Keine Fassadenöffnungen aus der Draufsicht abgeleitet.
function houseBatch47({T,scene,city,h,streetMaterial}) {
  const id = 'DEBW_001000c21rd';
  const name = id + '-Strassendach';
  const roof = city.find(b => b[0] === id)?.[3].find(
    ([kind,[r]]) => kind === 2 && r.length === 12 && r[1] === 19.25
  );
  if (!roof || scene.getObjectByName(name)) return;
  const ring = roof[1][0];
  const [a,b,c,d] = [0,3,6,9].map(i => new T.Vector3().fromArray(ring,i));
  const across = b.clone().sub(a).normalize();
  const down = a.clone().sub(d).normalize();
  const vertices = [];
  for (const y of [0.045,-0.105]) {
    for (const [p,side,eave] of [[a,-1,true],[b,1,true],[c,1,false],[d,-1,false]]) {
      const v = p.clone().addScaledVector(across,side*0.14);
      if (eave) v.addScaledVector(down,0.28);
      vertices.push(v.x,v.y+y,v.z);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setIndex([0,1,2,0,2,3, 4,6,5,4,7,6,
              0,4,5,0,5,1, 1,5,6,1,6,2,
              2,6,7,2,7,3, 3,7,4,3,4,0]);
  const mesh = new T.Mesh(g,new T.MeshStandardMaterial({
    color:0xb58068,roughness:0.91,flatShading:true
  }));
  mesh.name = name;
  mesh.receiveShadow = true;
  scene.add(mesh);
}

function houseBatch48(args){lodRoof49(args,"DEBW_001000c21rI",9335921);}
function houseBatch49(args){breiteOrangeGarage71(args);}
// LGL BW (dl-de/by-2-0), village.json, DEBW_001000c21oI:
// Pultdach am Nachbarbau, freier Ortgang im Südwesten, Traufe im Nordwesten.
// orthophoto.jpg (DOP20, ca. 0,7 m/Pixel) zeigt den bräunlichen Dachbereich
// an der Hauptstraße. Farbton, Überstand und Brettstärke sind Annäherungen.
function houseBatch50({T,scene,city,h,streetMaterial}){
  const id='DEBW_001000c21oI', name=id+'-Dachrand';
  if(!city.some(row=>row[0]===id)||scene.getObjectByName(name))return;
  const a=new T.Vector3(89.24,12.94,-349.71);
  const b=new T.Vector3(94.27,12.94,-353.08);
  const c=new T.Vector3(91.70,16.15,-346.02);
  const side=b.clone().sub(a).normalize().multiplyScalar(-.18);
  const down=a.clone().sub(c).multiplyScalar(.18/Math.hypot(2.46,3.69));
  const corner=a.clone().add(side).add(down);
  const end=b.clone().add(down), high=c.clone().add(side);
  const points=[], colors=[];
  function quad(p,q,r,s,tint){
    const color=new T.Color(tint);
    for(const v of [p,q,r,p,r,s]){
      points.push(v.x,v.y,v.z);
      colors.push(color.r,color.g,color.b);
    }
  }
  function edge(p,q,r,s){
    const lower=v=>v.clone().add(new T.Vector3(0,-.145,0));
    quad(p,q,r,s,0x855b50);
    quad(q,lower(q),lower(r),r,0x58423a);
    quad(lower(p),lower(s),lower(r),lower(q),0x493932);
  }
  edge(a,corner,end,b);
  edge(c,high,corner,a);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.computeVertexNormals();
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));
  mesh.name=name;
  scene.add(mesh);
}

// LGL BW LoD2, village.json, Flächen 8/9. DOP20 Kirchumfeld
// (data/street/lgl-dop20-kirchumfeld.webp, Pixel 147/67):
// rötliche Südfläche, verschattete Nordfläche, durchgehender First.
// Modulfeld östlich auf 21nU. Keine Fassadenöffnungen ablesbar.
// Farbton, Firstprofil, Traufüberstand und Stärke angenähert.
function houseBatch51({T,scene,city,h,streetMaterial}){
  const id='DEBW_001000c21nT';
  const faces=city.find(b=>b[0]===id)?.[3];
  if(faces?.[8]?.[0]!==2 || faces[9]?.[0]!==2) return;
  const pos=[], colors=[];
  function quad(a,b,c,d,tint){
    const color=new T.Color(tint);
    for(const v of [a,b,c,a,c,d]){
      pos.push(v.x,v.y,v.z);
      colors.push(color.r,color.g,color.b);
    }
  }
  for(const [index,order] of [[8,[0,3,6,12]],[9,[6,9,0,3]]]){
    const ring=faces[index][1][0];
    const [a,b,c,d]=order.map(i=>new T.Vector3().fromArray(ring,i));
    const shift=(p,y)=>p.clone().setY(p.y+y);
    const edge=(p,q)=>shift(p.clone().lerp(q,1.055),.045);
    const e=edge(b,c), f=edge(a,d);
    quad(shift(a,.045),shift(b,.045),e,f,0xb57760);
    quad(e,shift(e,-.14),shift(f,-.14),f,0x684339);
    quad(shift(a,.14),shift(b,.14),shift(b,.045).lerp(e,.031),
         shift(a,.045).lerp(f,.031),0x935643);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({
    vertexColors:true,roughness:.88,side:T.DoubleSide
  }));
  mesh.name=id+' · Schulstraße · Satteldach';
  mesh.receiveShadow=true;
  scene.add(mesh);
  return mesh;
}

// LGL BW LoD2, data/village.json, Giebel 0 und Dachflächen 6/7.
// DOP20 data/orthophoto.jpg um (1527,1692): rotbraunes Satteldach,
// Nordwestgiebel zur Sulminger Straße. Überstand, Stärke und Farbe geschätzt.
// Keine im Luftbild nicht belegten Fassadenöffnungen.
function houseBatch52({T,scene,city,h,streetMaterial}){
  const id='DEBW_001000c21s3';
  const faces=city.find(b=>b[0]===id)?.[3];
  const ring=faces?.[0]?.[1]?.[0];
  if(ring?.length!==9 || faces[6]?.[0]!==2 || faces[7]?.[0]!==2) return;
  const [east,west,peak]=[0,3,6].map(i=>new T.Vector3().fromArray(ring,i));
  const out=peak.clone().sub(new T.Vector3().fromArray(faces[6][1][0],9));
  out.y=0;
  out.normalize();
  const positions=[], colors=[];
  function quad(a,b,c,d,hex){
    const color=new T.Color(hex);
    for(const v of [a,b,c,a,c,d]){
      positions.push(v.x,v.y,v.z);
      colors.push(color.r,color.g,color.b);
    }
  }
  for(const foot of [east,west]){
    const down=foot.clone().sub(peak).normalize();
    const a=peak.clone().addScaledVector(out,-.04);
    a.y+=.045;
    const b=foot.clone().addScaledVector(out,-.04).addScaledVector(down,.16);
    b.y+=.045;
    const c=b.clone().addScaledVector(out,.29);
    const d=a.clone().addScaledVector(out,.29);
    const [e,f,g,k]=[a,b,c,d].map(v=>v.clone().setY(v.y-.14));
    quad(a,b,c,d,0x925f51);
    quad(d,c,g,k,0x72483d);
    quad(b,f,g,c,0x644139);
    quad(e,k,g,f,0x594237);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const verge=new T.Mesh(geo,new T.MeshStandardMaterial({
    side:T.DoubleSide,vertexColors:true,roughness:.9
  }));
  verge.name=id+' · Sulminger Straße · Ortgänge';
  verge.receiveShadow=true;
  scene.add(verge);
  return verge;
}

// LGL BW LoD2, village.json, Fläche 7. DOP20 RGB (dl-de/by-2-0),
// orthophoto.jpg um (1359,1304): helle ziegelrote Südfläche mit
// durchgehender Traufe zur Schulstraße. Dunkler Fleck nicht eindeutig.
// Überstand, Brettstärke und Farben geschätzt. Keine Fassadenöffnungen.
function houseBatch53({T,scene,city,h,streetMaterial}){
  const id='DEBW_001000c21oj';
  const face=city.find(b=>b[0]===id)?.[3]?.[7];
  if(face?.[0]!==2 || face[1][0].length!==12) return;
  const [w,e,re,rw]=[0,3,6,9].map(i=>new T.Vector3().fromArray(face[1][0],i));
  const east=e.clone().sub(w).normalize();
  const vertices=[],colors=[];
  function quad(a,b,c,d,tint){
    const color=new T.Color(tint);
    for(const v of [a,b,c,a,c,d]){
      vertices.push(v.x,v.y,v.z);
      colors.push(color.r,color.g,color.b);
    }
  }
  function edge(base,ridge,sign){
    const top=ridge.clone().addScaledVector(east,sign*.18);
    top.y+=.045;
    const lip=base.clone().addScaledVector(east,sign*.18)
      .addScaledVector(base.clone().sub(ridge).normalize(),.38);
    lip.y+=.045;
    return [top,lip,lip.clone().setY(lip.y-.14),top.clone().setY(top.y-.14)];
  }
  const [a,b,c,d]=edge(w,rw,-1),[p,q,r,s]=edge(e,re,1);
  quad(a,b,q,p,0xbc8065);
  quad(b,c,r,q,0x714e3e);
  quad(a,d,c,b,0x895d47);
  quad(p,q,r,s,0x895d47);
  quad(d,s,r,c,0x76513f);
  quad(a,p,s,d,0x965e48);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.computeVertexNormals();
  const roof=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  roof.name=id+'-Schulstrasse-Suedtraufe';
  roof.receiveShadow=true;
  scene.add(roof);
}

function houseBatch54(args){lodRoof49(args,"DEBW_001000gaqmV",6116953);}
// LGL BW (dl-de/by-2-0): village.json LoD2, DOP20 data/street/lgl-dop20-hintere-strasse.webp
// Ostgiebel zur Hauptstraße. Rotbraunes Dach, südliches Solarfeld mit heller
// Unterbrechung. Raster, Aufbau, Farben und Überstände angenähert.
function houseBatch55({T,scene,city,h,streetMaterial}){
 const id='DEBW_001000c21pT', name=id+'-Dach';
 if(!city.some(b=>b[0]===id)||scene.getObjectByName(name))return;
 const west=new T.Vector3(83.51,21.65,-137.54), east=new T.Vector3(97.19,21.65,-134.78);
 const x=east.clone().sub(west).normalize(), pos=[], colors=[];
 function quad(a,b,c,d,hex){
  const color=new T.Color(hex);
  for(const p of [a,b,c,a,c,d]){
   pos.push(p.x,p.y,p.z);
   colors.push(color.r,color.g,color.b);
  }
 }
 for(const south of [true,false]){
  const edge=south?new T.Vector3(96.16,17.62,-129.66):new T.Vector3(98.25,17.49,-140);
  const slope=edge.sub(east), normal=slope.clone().cross(x).normalize();
  if(normal.y<0)normal.negate();
  const point=(u,v,w)=>west.clone().addScaledVector(x,u).addScaledVector(slope,v).addScaledVector(normal,w);
  function slab(u,v,width,length,w,depth,top,side){
   const ring=t=>[[u,v],[u+width,v],[u+width,v+length],[u,v+length]].map(([i,j])=>point(i,j,t));
   const a=ring(w),b=ring(w+depth);
   quad(...b,top);
   for(let i=0;i<4;i++){const j=(i+1)%4;quad(a[i],a[j],b[j],b[i],side)}
  }
  slab(-.21,-.006,14.38,1.055,-.095,.155,0x964f46,0x603e34);
  if(!south)continue;
  for(let row=0;row<4;row++)for(let col=0;col<18;col++){
   if(!row&&col>=10&&col<=13)continue;
   slab(.05+col*.77,.05+row*.239,.734,.231,.067,.088,
    (row+col)%3?0x465362:0x505c69,0xabb0b3);
  }
  slab(9.42,.106,.64,.108,.056,.79,0xded7c7,0xb7a692);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.computeVertexNormals();
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.72}));
 mesh.name=name;mesh.receiveShadow=true;scene.add(mesh);
}

// LGL BW, dl-de/by-2-0. data/village.json (LoD2): kurzer Südhang,
// versetzter First und beide Ortgänge. data/orthophoto.jpg (DOP20,
// ca. Pixel 1746/1730): Dach direkt nördlich der Sulminger Straße.
// Braunton, Überstand und Brettstärke angenähert. Keine Fassadenöffnungen ableitbar.
function houseBatch56({T,scene,city,h,streetMaterial}) {
  const id = 'DEBW_001000c21sg';
  const name = id + '-Suedtraufkante';
  const ring = city.find(b => b[0] === id)?.[3]
    .find(f => f[0] === 2 && f[1][0].length === 12)?.[1][0];
  if (!ring || scene.getObjectByName(name)) return;
  const [east, ridgeE, ridgeW, west] = [0,3,6,9].map(i =>
    new T.Vector3().fromArray(ring,i));
  const across = east.clone().sub(west).normalize();
  const positions = [], indices = [];
  function strip(a,b,c,d) {
    const base = positions.length / 3;
    for (const dy of [.035,-.115]) {
      for (const p of [a,b,c,d]) positions.push(p.x,p.y+dy,p.z);
    }
    for (const face of [[0,1,2,3],[7,6,5,4],[0,4,5,1],
                        [1,5,6,2],[2,6,7,3],[3,7,4,0]]) {
      const [i,j,k,l] = face.map(n => base+n);
      indices.push(i,j,k,i,k,l);
    }
  }
  function edge(e,r,side) {
    const out = p => p.clone().addScaledVector(across,side*.14);
    const lip = e.clone().lerp(r,-.08);
    strip(r,e,out(e),out(r));
    return [out(e),out(lip)];
  }
  const [a,b] = edge(west,ridgeW,-1);
  const [d,c] = edge(east,ridgeE,1);
  strip(a,b,c,d);
  const geo = new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setIndex(indices);
  const mesh = new T.Mesh(geo,new T.MeshStandardMaterial({
    color:0x73534a, roughness:.88, flatShading:true, side:T.DoubleSide
  }));
  mesh.name = name;
  mesh.receiveShadow = true;
  scene.add(mesh);
}

function houseBatch57({T,scene,city,h,streetMaterial}){
  // LGL BW, dl-de/by-2-0: village.json (LoD2), orthophoto.jpg (DOP20,
  // Pixel 1461/1531). Südostgiebel zur Hauptstraße, helle rotbraune
  // südliche Dachfläche. Überstand, Brettstärke und Farbton angenähert.
  const row=city.find(b=>b[0]==='DEBW_001000c21ro');
  if(!row)return;
  const vertices=[],indices=[];
  for(const face of [6,4]){
    const edge=row[3][face][1][0];
    const a=new T.Vector3().fromArray(edge);
    const b=new T.Vector3().fromArray(edge,3);
    const ridge=a.y>b.y?a:b;
    const run=new T.Vector3(-14.86+23.15,0,98.42-94.02).normalize();
    const base=vertices.length/3;
    for(const dy of [-.14,.025]){
      for(const depth of [-.045,.24]){
        for(const p of [a,b]){
          const v=p.clone().addScaledVector(run,depth);
          v.y+=dy;
          // Gemeinsamer Firstpunkt für beide Ortgänge.
          if(p!==ridge)v.addScaledVector(p.clone().sub(ridge).normalize(),.18);
          vertices.push(v.x,v.y,v.z);
        }
      }
    }
    for(const [i,j,k,l] of [[0,1,3,2],[4,6,7,5],[0,4,5,1],
                            [2,3,7,6],[0,2,6,4],[1,5,7,3]]){
      indices.push(base+i,base+j,base+k,base+i,base+k,base+l);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({
    color:0x986551,roughness:.88,flatShading:true,side:T.DoubleSide
  }));
  mesh.name='DEBW_001000c21ro · Ortgänge Hauptstraße';
  scene.add(mesh);
}

// LGL BW (dl-de/by-2-0), village.json LoD2 und orthophoto.jpg DOP20,
// 48.1527565 N 9.8564963 E. Helle Südtraufe zur Sulminger Straße,
// dunkler Firstbereich. Farbgrenze, Dachüberstand und Stärke geschätzt.
// Keine Aussage zu Deckmaterial, Solarmodulen oder Fassadenöffnungen.
function houseBatch58({T,scene,city,h,streetMaterial}){
  const id='DEBW_001000c21rb', name=id+'-Suedtraufe';
  if(!city.some(row=>row[0]===id)||scene.getObjectByName(name))return;
  const v=(...p)=>new T.Vector3(...p);
  const a=v(63.60,24.13,205.83), b=v(73.82,24.13,208.62);
  const c=v(62.55,20.18,209.72), d=v(72.76,20.17,212.52);
  const axis=b.clone().sub(a).normalize();
  const pos=[], colors=[];
  function edge(t,y){
    return [a.clone().lerp(c,t).addScaledVector(axis,-.18),
            b.clone().lerp(d,t).addScaledVector(axis,.18)]
      .map(p=>{p.y+=y;return p});
  }
  function strip([l,r],[s,t],hex){
    const color=new T.Color(hex);
    for(const p of [l,s,r,r,s,t]){
      pos.push(p.x,p.y,p.z);
      colors.push(color.r,color.g,color.b);
    }
  }
  const ridge=edge(0,.065), split=edge(.23,.065), lip=edge(1.065,.065);
  const bottom=edge(1.065,-.075), base=edge(0,-.075);
  strip(ridge,split,0x44464c);
  strip(split,lip,0x9099ab);
  strip(lip,bottom,0x5b6069);
  strip(bottom,base,0x555459);
  strip(base,ridge,0x44464c);
  for(const i of [0,1])strip([ridge[i],lip[i]],[base[i],bottom[i]],0x646976);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.computeVertexNormals();
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));
  mesh.name=name;
  mesh.receiveShadow=true;
  scene.add(mesh);
}

// LGL BW (dl-de/by-2-0), village.json LoD2 und data/street/lgl-dop20-kirchumfeld.webp
// Pixel ca. (235,469): östlicher Abschnitt des durchlaufenden rötlichen
// Satteldachs südlich der Schulstraße. Profil und Farbtöne angenähert.
function houseBatch59({T,scene,city,h,streetMaterial}) {
  const id = 'DEBW_001000c21nQ', name = id + '-Nordtraufe-First';
  const roof = city.find(b => b[0] === id)?.[3].find(([kind,[r]]) =>
    kind === 2 && r[0] === 3.36 && r[2] === -28.93);
  if (!roof || scene.getObjectByName(name)) return;
  const r = roof[1][0], vertices = [], colors = [];
  const point = i => new T.Vector3().fromArray(r,3*i);
  // Geschlossene Profile in einem Mesh, ohne Verlängerung zum Nachbarhaus.
  function profile(a,b,section,tint) {
    const axis = b.clone().sub(a).normalize();
    const out = new T.Vector3(-axis.z,0,axis.x);
    const color = new T.Color(tint);
    const ring = p => section.map(([d,y]) => p.clone().addScaledVector(out,d)
      .add(new T.Vector3(0,y,0)));
    const A = ring(a), B = ring(b);
    function tri(...pts) {
      for (const p of pts) {
        vertices.push(p.x,p.y,p.z);
        colors.push(color.r,color.g,color.b);
      }
    }
    for (let i=0;i<A.length;i++) {
      const j=(i+1)%A.length;
      tri(A[i],A[j],B[j]);
      tri(A[i],B[j],B[i]);
      if (i>0 && j) {
        tri(A[0],A[j],A[i]);
        tri(B[0],B[i],B[j]);
      }
    }
  }
  profile(point(0),point(1),[[0,.035],[.16,-.14],[.16,-.24],[0,-.07]],0x77483d);
  profile(point(3),point(2),[[-.11,-.11],[-.07,.04],[0,.075],[.07,.04],[.11,-.11]],0xb37a62);
  const geo = new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const mesh = new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T.DoubleSide}));
  mesh.name = name;
  mesh.receiveShadow = true;
  scene.add(mesh);
}

// LGL BW: village.json LoD2, Dachfläche 8. orthophoto.jpg bei
// 48.1530469, 9.8559769: ziegelrote Südwestfläche parallel zur Straße.
// Farbton, Überstände und Dachstärke geschätzt. Keine Fassadenöffnungen ableitbar.
function houseBatch60({T,scene,city,h,streetMaterial}){
 const id='DEBW_001000c21r8', name=id+'-Strassendach';
 const roof=city.find(row=>row[0]===id)?.[3]?.[8];
 if(roof?.[0]!==2 || roof[1][0].length!==12 || scene.getObjectByName(name))return;
 const [se,s,n,nw]=[0,3,6,9].map(i=>new T.Vector3().fromArray(roof[1][0],i));
 const along=se.clone().sub(nw).normalize(), down=nw.clone().sub(n).normalize();
 const top=[n,s,se,nw].map((p,i)=>p.addScaledVector(along,i===0||i===3?-.17:.17)
   .addScaledVector(down,i>=2?.34:0).add(new T.Vector3(0,.045,0)));
 const bottom=top.map(p=>p.clone().add(new T.Vector3(0,-.14,0)));
 const positions=[],colors=[];
 function quad(a,b,c,d,hex){
   const color=new T.Color(hex);
   for(const p of [a,b,c,a,c,d]){
     positions.push(p.x,p.y,p.z);
     colors.push(color.r,color.g,color.b);
   }
 }
 quad(...top,0xb76a50);
 quad(...bottom,0x735142);
 for(let i=0;i<4;i++){
   const j=(i+1)%4;
   quad(top[i],top[j],bottom[j],bottom[i],0x92503b);
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geometry.computeVertexNormals();
 const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.88}));
 mesh.name=name;
 mesh.receiveShadow=true;
 scene.add(mesh);
}

 const houseBuilders49=[houseBatch01,houseBatch02,houseBatch03,houseBatch04,houseBatch05,houseBatch06,houseBatch07,houseBatch08,houseBatch09,houseBatch10,houseBatch11,houseBatch12,houseBatch13,houseBatch14,houseBatch15,houseBatch16,houseBatch17,houseBatch18,houseBatch19,houseBatch20,houseBatch21,houseBatch22,houseBatch23,houseBatch24,houseBatch25,houseBatch26,houseBatch27,houseBatch28,houseBatch29,houseBatch30,houseBatch31,houseBatch32,houseBatch33,houseBatch34,houseBatch35,houseBatch36,houseBatch37,houseBatch38,houseBatch39,houseBatch40,houseBatch41,houseBatch42,houseBatch43,houseBatch44,houseBatch45,houseBatch46,houseBatch47,houseBatch48,houseBatch49,houseBatch50,houseBatch51,houseBatch52,houseBatch53,houseBatch54,houseBatch55,houseBatch56,houseBatch57,houseBatch58,houseBatch59,houseBatch60];
 const houseDetail49=new T.Group();houseDetail49.name='60 Häuser · Dach- und Fassadendetails';
 scene.add(houseDetail49);
 for(const [n,id] of houseDirectory49){
  const group=new T.Group();group.name='Haus '+n+' · '+id;group.userData.building49=id;
  houseBuilders49[n-1]({T,scene:group,city,h,streetMaterial});
  if(group.children.length||n===13||n===39)houseDetail49.add(group);
 }
 // END AEPFINGEN HOUSES 49

 houseSt48({T,scene,city,h,xy,roads,terrainCover,streetMaterial});
 roofSt51({T,scene,city,streetMaterial});
 garage52({T,scene,city,h,xy,roads,terrainCover,streetMaterial});
 garden53({T,scene,h,terrainCover,streetMaterial});
 eastHouses54({T,scene,city,h,xy,roads,terrainCover,streetMaterial});
 eastStair56({T,scene,h,terrainCover,streetMaterial});
 eastShed57({T,scene,city,h,terrainCover,streetMaterial});
 eastBackdrop57({T,scene,city,streetMaterial});
 eastEaves58({T,scene,city,streetMaterial});
 northChurch59({T,scene,city,h,streetMaterial});
 apronHouse62({T,scene,city,h,terrainCover,streetMaterial});
 apronLane63({T,scene,h,terrainCover,streetMaterial});
 breiteMouth64({T,scene,h,terrainCover,streetMaterial});
 breiteGarage65({T,scene,city,h,terrainCover,streetMaterial});
 breiteCornerHouse66({T,scene,city,h,terrainCover,streetMaterial});
 breiteRoadside67({T,scene,h,terrainCover,streetMaterial,rims:breiteRims67});
 breiteCourts68({T,scene,h,terrainCover,streetMaterial,rims:breiteRims67});
 breiteGlassPorch69({T,scene,city,h,terrainCover,streetMaterial});
 breiteSolar70({T,scene,city,h,streetMaterial});
 breiteBarnApron70({T,scene,h,terrainCover,streetMaterial,rims:breiteRims67});
 breiteBalcony72({T,scene,city,h,terrainCover,streetMaterial,rims:breiteRims67});
 breiteRow73({T,scene,city,h,terrainCover,streetMaterial,rims:breiteRims67});
 breiteGravelHouse74({T,scene,city,h,terrainCover,streetMaterial,rims:breiteRims67});
 breitePassage75({T,scene,city,h,terrainCover,streetMaterial});
 breiteBarn76({T,scene,city,h,terrainCover,streetMaterial,rims:breiteRims67});
 breiteFarm77({T,scene,city,h,terrainCover,streetMaterial,rims:breiteRims67});
 breiteRearBarn78({T,scene,city,h,terrainCover,streetMaterial});
 breiteBlueGarage79({T,scene,city,h,terrainCover,streetMaterial,rims:breiteRims67});
 breiteCarport80({T,scene,city,h,terrainCover,streetMaterial,rims:breiteRims67});
 breiteGlassGarden81({T,scene,city,h,terrainCover,streetMaterial,rims:breiteRims67});
 breiteWest82({T,scene,h,terrainCover,streetMaterial,west:breiteWestPavement82});
 ulmerHall83({T,scene,city,roads,xy,h,terrainCover,streetMaterial});
 schnellstrasseHall84({T,scene,city,roads,xy,h,terrainCover,streetMaterial});
 berblingerDetail85({T,scene,h,terrainCover,streetMaterial,frame:berblinger85});
 timberHall86({T,scene,city,h,terrainCover,streetMaterial});
 berblingerHouse87({T,scene,roads,xy,h,terrainCover,streetMaterial});
 whiteHouse88({T,scene,roads,xy,h,terrainCover,streetMaterial});
 berblingerLink89({T,scene,roads,xy,h,terrainCover,streetMaterial,frame:berblinger85});
 berblingerMeadow90({T,scene,roads,xy,h,terrainCover,streetMaterial});
 meadowHalls91({T,scene,city,h,terrainCover,streetMaterial});
 const useGarden95=berblingerRim95?.length===6&&Math.abs(berblingerRim95[0][0]+65.59)<.08;
 berblingerSolar94({T,scene,city,h,terrainCover,streetMaterial,upgrade95:useGarden95});
 berblingerResidence93({T,scene,city,h,terrainCover,streetMaterial,upgrade95:useGarden95});
 berblingerGarden95({T,scene,h,terrainCover,streetMaterial,rim:berblingerRim95});
 berblingerCorner96({T,scene,city,rim:berblingerSouth96,h,terrainCover,streetMaterial});
 berblingerStreet97({T,scene,city,rims:berblingerRims97,drain:berblingerDrain97,h,terrainCover,streetMaterial});
 whiteBarn92({T,scene,footprint:buildings[1],xy,h,terrainCover,streetMaterial});
 // Register the exact rendered replacement roof in the existing house
 // directory instead of drawing a duplicate LoD2 skin just for the index.
 for(const [id,n] of [['DEBW_001000c21q8','Scheune · braunrote Ziegel auf der amtlichen Norddachfläche'],['DEBW_001000c21qk','Altbau · dunkelbraunes geneigtes Norddach']]){
  const m=scene.getObjectByName(n),g=houseDetail49.children.find(o=>o.userData.building49===id);
  if(g&&m)g.add(m);
 }

 houseSy48({T,scene,city,h,xy,roads,terrainCover,streetMaterial});
 houseSr48({T,scene,city,h,xy,roads,terrainCover,streetMaterial});
 hedge48({T,scene,city,h,xy,roads,terrainCover,streetMaterial});
 northVerge55({T,scene,h,xy,roads,terrainCover,streetMaterial});
 yards48({T,scene,city,h,xy,roads,terrainCover,streetMaterial});
 streetEdge50({T,scene,h,xy,roads,streetMaterial});
function houseOf46({T,scene,city,h,streetMaterial}){
 const row=city.find(b=>b[0]==='DEBW_001000c21oF');if(!row)return;
 const group=new T.Group();group.name='Hintere Straße · langes Giebelhaus am Westufer';scene.add(group);
 const V=a=>new T.Vector3(...a), A=(x,y,z)=>[x,y,z];
 const roofing=streetMaterial('roof_tiles_14',1.45,.42,0xba8f7e);roofing.side=T.DoubleSide;
 const pos=[],uv=[];
 for(const [kind,rings] of row[3])if(kind===2){
  const vertices=[];for(let i=0;i<rings[0].length;i+=3)vertices.push(V(rings[0].slice(i,i+3)));
  const pts=vertices.map(p=>new T.Vector2(p.x,p.z));
  for(const tri of T.ShapeUtils.triangulateShape(pts,[]))for(const i of tri){const p=vertices[i];pos.push(p.x,p.y+.037,p.z);uv.push((.925*p.x+.38*p.z)/1.45,(-.38*p.x+.925*p.z)/1.45);}
 }
 const roof=new T.BufferGeometry();roof.setAttribute('position',new T.Float32BufferAttribute(pos,3));roof.setAttribute('uv',new T.Float32BufferAttribute(uv,2));roof.computeVertexNormals();const skin=new T.Mesh(roof,roofing);skin.name='Ziegel auf amtlichen Dachflächen';skin.receiveShadow=true;group.add(skin);
 const ridge=[A(118.27,21.70,-130.50),A(149.73,21.70,-117.46)];
 const eaves=[[A(116.12,18.19,-125.31),A(143.55,18.19,-113.92),A(147.89,18.61,-112.91)],[A(120.40,18.26,-135.65),A(151.85,18.26,-122.63)]];
 const dip=[[eaves[0][0],A(116.12,10.48,-125.31)],[eaves[1][1],A(151.85,10.50,-122.63)]];
 const rails=[...eaves.flatMap(l=>l.slice(1).map((b,i)=>[l[i],b,.057])),...dip.map(([a,b])=>[a,b,.039])];
 function bars(name,arr,color,metal){const m=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,8),new T.MeshStandardMaterial({color,roughness:.72,metalness:metal}),arr.length);m.name=name;const o=new T.Object3D(),up=new T.Vector3(0,1,0);arr.forEach(([a,b,r],i)=>{const u=V(a),v=V(b),d=v.clone().sub(u);o.position.copy(u).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(up,d.clone().normalize());o.scale.set(r,d.length(),r);o.updateMatrix();m.setMatrixAt(i,o.matrix);});m.computeBoundingSphere();group.add(m);}
 bars('First und Ortgänge',[[...ridge,.092],[ridge[0],eaves[0][0],.06],[ridge[0],eaves[1][0],.06],[ridge[1],eaves[0].at(-1),.06]],0x684433,.05);
 bars('Rinnen und Fallrohre',rails,0x605e58,.58);
 return group;
}

// Hintere Straße, Östliches Brückenumfeld. Roof polygons are from LGL LoD2;
// terracotta finish / fascia inferred from street image. Window, PV and porch
// placement withheld until the corresponding face is verified in imagery.
function houseP946({T,scene,city,h,streetMaterial}){
 const row=city.find(r=>r[0]==='DEBW_001000c21p9');if(!row)return;
 const faces=row[3],g=new T.Group();g.name='Hintere Straße · Ziegeldach an der Ostzufahrt';scene.add(g);
 const roof=streetMaterial?.('roof_tiles_14',2.45,.52,0xb8907c)??new T.MeshStandardMaterial({color:0x9e594c,roughness:.92,side:T.DoubleSide});
 const tilePos=[],uv=[];
 for(const face of faces.filter(f=>f[0]===2)){
  const [flat]=face[1],v=[];
  for(let i=0;i<flat.length;i+=3)v.push(new T.Vector3(flat[i],flat[i+1]+.045,flat[i+2]));
  const triangles=T.ShapeUtils.triangulateShape(v.map(p=>new T.Vector2(p.x,p.z)),[]);
  for(let face of triangles){
   if(new T.Vector3().subVectors(v[face[1]],v[face[0]]).cross(new T.Vector3().subVectors(v[face[2]],v[face[0]])).y<0)face=[face[0],face[2],face[1]];
   for(const i of face){const p=v[i];tilePos.push(p.x,p.y,p.z);uv.push((p.x*.927+p.z*.374)/2.45,(-p.x*.374+p.z*.927+p.y*.23)/2.45);}
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(tilePos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
 const tiles=new T.Mesh(geo,roof);tiles.name='LGL-Dachflächen · Tonziegel';tiles.receiveShadow=true;g.add(tiles);
 const pieces={tile:[],zinc:[],fascia:[]};
 function segment(type,a,b,sx,sz=sx){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),axis=B.clone().sub(A),o=new T.Object3D();
  o.position.copy(A).lerp(B,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.clone().normalize());o.scale.set(sx,axis.length(),sz);o.updateMatrix();pieces[type].push(o.matrix.clone());
 }
 const e1=[176.19,15.45,-137.79],e2=[191.38,15.45,-131.73],e3=[179.84,15.71,-146.99],e4=[195.04,15.82,-140.81];
 const r1=[178.04,20.69,-142.47],r2=[193.26,20.69,-136.39];
 const off=([x,y,z],dx,dy,dz)=>[x+dx,y+dy,z+dz];
 segment('tile',off(r1,0,.085,0),off(r2,0,.085,0),.105);
 for(const [a,b] of [[e1,r1],[e3,r1],[e4,r2],[[191.68,16.29,-132.47],r2]]){
  segment('fascia',off(a,0,-.045,0),off(b,0,-.045,0),.10,.10);
 }
 for(const [a,b,dx,dz] of [[e1,e2,-.045,.111],[e3,e4,.045,-.111]]){
  const p=off(a,dx,-.06,dz),q=off(b,dx,-.06,dz);segment('zinc',p,q,.056);
  const x=q[0],z=q[2],y=Math.max(9.72,h(x,z))+.06;
  segment('zinc',q,[x,q[1]-.34,z],.037);segment('zinc',[x,q[1]-.34,z],[x,y,z],.037);
 }
 const specs={tile:[new T.CylinderGeometry(1,1,1,9),0x935546,.86],zinc:[new T.CylinderGeometry(1,1,1,8),0x777673,.61],fascia:[new T.BoxGeometry(1,1,1),0x604e42,.94]};
 for(const [type,matrices] of Object.entries(pieces)){const [geom,color,roughness]=specs[type];const m=new T.InstancedMesh(geom,new T.MeshStandardMaterial({color,roughness}),matrices.length);m.name='Dachabschluss · '+type;matrices.forEach((v,i)=>m.setMatrixAt(i,v));m.computeBoundingSphere();g.add(m);}
 return g;
}

// North-side cladded house, Hintere Straße (August 2023 panorama and LGL footprint).
// Only the street and western approach elevations are dressed. Placement is approximate.
function housePg46({T,scene,city,h,streetMaterial}){
 const source=city.find(({0:id})=>id==='DEBW_001000c21pg');
 if(!source)return;
 const group=new T.Group();group.name='Hintere Straße · Haus mit grauer Fassadenverkleidung';scene.add(group);
 const palette={base:0x877b76,rose:0xe1ccc2,clad:0xc2c3bd,seam:0xaeb0a9,soffit:0xc6c5be,
  reveal:0x8c867d,frame:0xe5e4d9,glass:0x465659,shutter:0xbcbeb6,groove:0x9ca39b,sill:0xa1776b};
 const bins=new Map(),obj=new T.Object3D();
 // DOP20 shows a ridge where LoD2 uses a flat fallback; 1 m nDOM gives
 // a repeated ridge across x 215–216.5 and roughly 11.4 m above ground.
 const ridge=215.55,peak=22.66;
 const top=x=>peak-Math.abs(x-ridge)*(x<ridge?.69:.58);
 const ring=source[3][7][1][0];
 const outline=Array.from({length:ring.length/3},(_,i)=>[ring[3*i],ring[3*i+2]]);
 const key=(a,b)=>a[0]+((ridge-a[0])/(b[0]-a[0]))*(b[0]-a[0]);
 const cut=(a,b)=>[key(a,b),a[1]+(b[1]-a[1])*(ridge-a[0])/(b[0]-a[0])];
 const roofPos=[],roofUV=[],wallPos=[],wallUV=[];
 function tri(arr,uv,a,b,c,facade=false){
  for(const [x,y,z] of [a,b,c]){arr.push(x,y,z);uv.push(facade?(x+z)*.45:z*.52,facade?y*.45:Math.sign(x-ridge)*Math.hypot(x-ridge,y-peak)*.52);}
 }
 for(const side of [-1,1]){
  const clipped=[];
  for(let i=0;i<outline.length;i++){
   const a=outline[i],b=outline[(i+1)%outline.length],inside=p=>(p[0]-ridge)*side>=0;
   if(inside(a))clipped.push(a);
   if(inside(a)!==inside(b))clipped.push(cut(a,b));
  }
  for(const t of T.ShapeUtils.triangulateShape(clipped.map(v=>new T.Vector2(...v)),[])){
   const v=t.map(i=>clipped[i]);const [a,b,c]=v.map(([x,z])=>[x,top(x)+.07,z]);
   tri(roofPos,roofUV,a,b,c);
  }
 }
 for(let i=0;i<outline.length;i++){
  const a=outline[i],b=outline[(i+1)%outline.length];
  const l=(a[0]-ridge)*(b[0]-ridge)<0?[a,cut(a,b),b]:[a,b];
  for(let j=1;j<l.length;j++){
   const [x,z]=l[j-1],[u,v]=l[j],low=Math.min(11.25,h(x,z)-.07,h(u,v)-.07),aa=[x,low,z],bb=[u,low,v],cc=[u,top(u),v],dd=[x,top(x),z];
   tri(wallPos,wallUV,aa,bb,cc,true);tri(wallPos,wallUV,aa,cc,dd,true);
  }
 }
 for(const [p,uv,mat,n] of [[roofPos,roofUV,streetMaterial('roof_tiles_14',1.9,.46,0xb18a80),'Satteldach nach nDOM und Luftbild'],[wallPos,wallUV,streetMaterial('plastered_wall',2.2,.23,0xcdc6ba),'Amtlicher Gebäudefußabdruck mit Giebelwänden']]){
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(p,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.computeVertexNormals();
  const mesh=new T.Mesh(geom,mat);mesh.name=n;mesh.receiveShadow=mesh.castShadow=true;group.add(mesh);
 }

 for(const [idx,out,count] of [[0,[-.022,1],3],[1,[-1,-.025],4],[5,[.023,1],0]]){
  const ring=source[3][idx][1][0],a=[ring[3],ring[5]],b=[ring[0],ring[2]];
  const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz), y0=ring[7],y1=Math.min(top(a[0]),top(b[0]))-.17;
  function box(k,u,y,w,H,D,p=.025){
   if(!bins.has(k))bins.set(k,[]);
   obj.position.set(a[0]+u*dx/L+out[0]*p,y,a[1]+u*dz/L+out[1]*p);
   obj.rotation.set(0,-Math.atan2(dz,dx),0);obj.scale.set(w,H,D);obj.updateMatrix();
   bins.get(k).push(obj.matrix.clone());
  }
  const split=y0+3.06, foot=y0+.62;
  for(const [key,low,high] of [['base',y0-.10,foot],['rose',foot,split],['clad',split,y1]]){
   box(key,L/2,(low+high)/2,L+.012,high-low,.054);
  }
  box('soffit',L/2,split+.036,L+.026,.072,.089,.057);
  box('soffit',L/2,y1-.048,L+.026,.096,.105,.065);
  // Fine cladding seams, omitting the portions where frames cover them.
  const stations=Array.from({length:count},(_,i)=>L*(i+.73)/(count+.46));
  const rows=[y0+1.83,y0+4.51];
  for(let y=split+.34;y<y1-.27;y+=.34){
   const spans=rows.slice(1).some(r=>Math.abs(r-y)<.75)?stations.flatMap(x=>[x-.62,x+.62]):[];
   let last=0;
   for(let j=0;j<=spans.length;j+=2){
    const end=spans[j]??L;
    if(end-last>.04) box('seam',(end+last)/2,y,end-last,.012,.007,.055);
    last=spans[j+1]??L;
   }
  }
  if(!count)continue;
  if(idx===0){
   const u=L*(ridge-a[0])/(b[0]-a[0]);
   box('glass',u,y1+1.34,.66,.72,.036,.105);
   box('frame',u,y1+.94,.77,.063,.078,.10);
  }
  for(let r=0;r<rows.length;r++)for(let n=0;n<stations.length;n++){
   const u=stations[n],y=rows[r],w=(r===0?1.03:1.13)+(n%3===0?.12:0),H=r===0?1.18:1.29;
   const closed=(n+r*2+idx)%5===1||(r===1&&n===2);
   box('reveal',u,y,w+.12,H+.13,.082,.070);
   box('glass',u,y,w-.09,H-.09,.020,.112);
   for(const s of [-1,1]){
    box('frame',u+s*(w/2-.022),y,.045,H,.055,.128);
    box('frame',u,y+s*(H/2-.024),w,.048,.053,.128);
   }
   if(closed){
    box('shutter',u,y+.04,w-.09,H-.12,.026,.153);
    for(let i=1;i<13;i++)box('groove',u,y-H/2+.088+i*(H-.17)/13,w-.10,.009,.009,.171);
   }else box('frame',u,y,.048,H-.10,.033,.131);
   box('sill',u,y-H/2-.064,w+.21,.099,.19,.15);
  }
 }
 const geom=new T.BoxGeometry();
 for(const [key,transforms] of bins){
  const mesh=new T.InstancedMesh(geom,new T.MeshStandardMaterial({color:palette[key],roughness:key==='glass'?.31:.88}),transforms.length);
  for(const [i,m] of transforms.entries())mesh.setMatrixAt(i,m);
  mesh.name='Verkleidetes Haus · '+key;mesh.receiveShadow=true;mesh.computeBoundingSphere();group.add(mesh);
 }
 return group;
}

function housePf46({T,scene,city,h,streetMaterial}){
 const src=city.find(o=>o[0]==='DEBW_001000c21pf');if(!src)return;
 const g=new T.Group();g.name='Hintere Straße · Nebengebäude am Nordufer';scene.add(g);
 const zinc=new T.MeshStandardMaterial({color:0x777d7c,metalness:.49,roughness:.59});
 const soil=new T.MeshStandardMaterial({color:0x8e8879,roughness:.97,side:T.DoubleSide});
 const V=(x,y,z)=>new T.Vector3(x,y,z),up=V(0,1,0);
 const edges=[[[206.84,18.31,-133.25],[223.75,18.32,-132.75],1],[[208.05,18.30,-143.30],[224.06,18.32,-142.79],-1]];
 const lines=[];
 function pipe(p,q,r){if(p.distanceTo(q)>.015)lines.push([p,q,r]);}
 for(const [a,b,side] of edges){const [x,y,z]=a,[u,v,w]=b;const L=Math.hypot(u-x,w-z),ox=-(w-z)/L*side,oz=(u-x)/L*side;const S=t=>V(x+(u-x)*t+.12*ox,y+(v-y)*t-.058,z+(w-z)*t+.12*oz);pipe(S(0),S(1),.072);const P=S(.035),Q=V(P.x,P.y-.22,P.z),R=V(Q.x+.06*ox,Q.y-.18,Q.z+.06*oz);pipe(P,Q,.042);pipe(Q,R,.042);pipe(R,V(R.x,Math.max(10.92,h(R.x,R.z)+.13),R.z),.042);}
 const drainage=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,8),zinc,lines.length),dummy=new T.Object3D();
 for(const [i,[p,q,r]] of lines.entries()){const v=q.clone().sub(p);dummy.position.copy(p).addScaledVector(v,.5);dummy.quaternion.setFromUnitVectors(up,v.clone().normalize());dummy.scale.set(r,v.length(),r);dummy.updateMatrix();drainage.setMatrixAt(i,dummy.matrix);}
 drainage.computeBoundingSphere();g.add(drainage);
 const foot=[[206.84,-133.25],[223.75,-132.75],[224.06,-142.79],[208.05,-143.30],[207.11,-142.20]];const p=[];
 for(let j=0;j<foot.length;j++){
  const [x,z]=foot[j],[u,w]=foot[(j+1)%foot.length],d=Math.hypot(u-x,w-z),n=Math.ceil(d/.64),ox=(w-z)/d*.035,oz=-(u-x)/d*.035;
  const at=t=>{const X=x+(u-x)*t+ox,Z=z+(w-z)*t+oz,Y=h(X,Z);return [[X,Math.min(10.87,Y-.03),Z],[X,Math.max(11.02,Math.min(Y+.20,11.43)),Z]];};
  for(let i=0;i<n;i++){const [a,b]=at(i/n),[c,e]=at((i+1)/n);p.push(...a,...c,...b,...c,...e,...b);}
 }
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(p,3));geom.computeVertexNormals();const m=new T.Mesh(geom,soil);m.name='Sockel an Gelände';m.receiveShadow=true;g.add(m);
 // LGL 2025 orthophoto: dark panel rows on the south roof only. Dimensions approximated.
 const panelMat=new T.MeshStandardMaterial({color:0x283743,metalness:.54,roughness:.48,side:T.DoubleSide});
 const wires=new T.MeshStandardMaterial({color:0x818b93,roughness:.59,side:T.DoubleSide});
 const pos=[],stripes=[];
 const A=(u,v)=>{const a=V(206.84,18.31,-133.25).lerp(V(223.75,18.32,-132.75),u);const b=V(206.99,22.07,-138.29).lerp(V(223.90,22.07,-137.77),u);const p=a.lerp(b,v);p.y+=.105;return p.toArray();};
 const quad=(arr,u,v,U,VV,dy=0)=>{const a=A(u,v),b=A(U,v),c=A(U,VV),d=A(u,VV);for(const q of [a,b,c,a,c,d])arr.push(q[0],q[1]+dy,q[2]);};
 for(let col=0;col<13;col++)for(let row=0;row<3;row++){
  const u=.065+col*.068,v=.075+row*.16,U=u+.064,W=v+.149;
  quad(pos,u,v,U,W);quad(stripes,u,(v+W)*.5,U,(v+W)*.5+.003,.003);
 }
 for(const [arr,mat] of [[pos,panelMat],[stripes,wires]]){const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(arr,3));b.computeVertexNormals();const q=new T.Mesh(b,mat);q.name='PV-Feld nach Luftbild';g.add(q);}
 return g;
}

function housePp46({T,scene,city,h,streetMaterial}){
 const row=city.find(r=>r[0]==='DEBW_001000c21pp');
 if(!row)return;
 const root=new T.Group();
 root.name='Hintere Straße · Giebelbau DEBW_001000c21pp';
 root.userData={label:'Hintere Straße · LoD2-Giebelbau',sourceId:row[0],provenance:'LGL LoD2: Außenwände und zwei Dachflächen; DOP: rotbrauner Dachfarbton; Trauf-/Firstabschluss modelliert, Abmessungen geschätzt. Fenster nicht zugeordnet.'};
 const v=(x,y,z)=>new T.Vector3(x,y,z);
 const faces=row[3].map(([kind,rings])=>({kind,rings:rings.map(r=>Array.from({length:r.length/3},(_,i)=>v(...r.slice(i*3,i*3+3))))}));
 const tile=streetMaterial('roof_tiles_14',1.72,.44,0xe5bdad);
 const plaster=streetMaterial('plastered_wall',2.2,.23,0xe0d5c3);
 const board=new T.MeshStandardMaterial({color:0x58463a,roughness:.84,side:T.DoubleSide});
 const core=new T.MeshStandardMaterial({color:0x776b5e,roughness:.98,side:T.DoubleSide});
 const ridgeMat=new T.MeshStandardMaterial({color:0x975e49,roughness:.84});
 const ridgeAxis=v(3.04,0,-13.45).normalize();
 const across=v(-ridgeAxis.z,0,ridgeAxis.x);
 const buckets={wall:[[],[],plaster],roof:[[],[],tile],edge:[[],[],board],base:[[],[],core]};
 function face(rings,[out,uv],roof=false){
  const poly=rings[0],n=v(0,0,0);
  for(let i=1;i<poly.length-1;i++)n.add(poly[i].clone().sub(poly[0]).cross(poly[i+1].clone().sub(poly[0])));
  if(n.lengthSq()<1e-10)return;
  const axis=[Math.abs(n.x),Math.abs(n.y),Math.abs(n.z)].indexOf(Math.max(Math.abs(n.x),Math.abs(n.y),Math.abs(n.z)));
  const f=rings.map(r=>r.map(p=>axis===0?new T.Vector2(p.z,p.y):axis===1?new T.Vector2(p.x,p.z):new T.Vector2(p.x,p.y)));
  const all=rings.flat();
  for(let tri of T.ShapeUtils.triangulateShape(f[0],f.slice(1))){
   const [a,b,c]=tri.map(i=>all[i]);
   if((roof?n.y<0:false)!==(b.clone().sub(a).cross(c.clone().sub(a)).dot(n)<0))tri=[tri[0],tri[2],tri[1]];
   for(const i of tri){
    const p=all[i];
    out.push(...p.toArray());
    if(roof){const u=p.dot(ridgeAxis),d=p.dot(across);uv.push(u/1.72, Math.hypot(d-(poly[0].dot(across)),p.y-poly[0].y)*Math.sign(d-poly[0].dot(across))/1.72);}
    else uv.push((axis===0?p.z:p.x)/2.2,p.y/2.2);
   }
  }
 }
 const edges=new Map();
 for(const {kind,rings} of faces){
  face(rings,kind===2?buckets.roof:buckets.wall,kind===2);
  const poly=rings[0];
  for(let k=0;k<poly.length;k++){
   const a=poly[k],b=poly[(k+1)%poly.length];
   if(kind===2){
    const key=[a.toArray().join(','),b.toArray().join(',')].sort().join('|');
    const prev=edges.get(key);edges.set(key,prev?{a,b,count:prev.count+1}:{a,b,count:1});
   }else if(Math.abs(a.y-10.85)<.01&&Math.abs(b.y-10.85)<.01){
    const A=v(a.x,Math.min(a.y-.15,h(a.x,a.z)-.15),a.z), B=v(b.x,Math.min(b.y-.15,h(b.x,b.z)-.15),b.z);
    face([[a,b,B,A]],buckets.base);
   }
  }
 }
 for(const {a,b,count} of edges.values()){
  if(count!==1)continue;
  const A=a.clone(),B=b.clone();A.y-=.14;B.y-=.14;
  face([[a,b,B,A]],buckets.edge);
 }
 for(const [key,name] of [['wall','LoD2 · Fassaden und Giebel'],['roof','LoD2 · zwei rotbraune Dachflächen'],['edge','Dachkante · Trauf- und Ortgangbretter'],['base','Geländeanschluss · umlaufender Sockel']]){
  const [positions,uv,material]=buckets[key];if(!positions.length)continue;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.computeVertexNormals();
  const mesh=new T.Mesh(g,material);mesh.name=name;mesh.receiveShadow=mesh.castShadow=true;root.add(mesh);
 }
 const ridge=[...edges.values()].find(e=>e.count===2&&Math.min(e.a.y,e.b.y)>21);
 if(ridge){
  const axis=ridge.b.clone().sub(ridge.a);
  const mesh=new T.Mesh(new T.CylinderGeometry(.11,.11,axis.length()+.045,9),ridgeMat);
  mesh.name='First · keramischer Abschluss';mesh.position.copy(ridge.a).lerp(ridge.b,.5);mesh.position.y+=.028;
  mesh.quaternion.setFromUnitVectors(v(0,1,0),axis.normalize());mesh.castShadow=true;root.add(mesh);
 }
 scene.add(root);
 return root;
}

// DEBW_001000c21sp: roof faces 8/9 reproduced on their original LGL vertices.
// No new fenestration: the distant street reference does not resolve it.
// Integrate by suppressing only original sp faces 8 and 9 in the LoD2 batch.
// The adjoining DEBW_001000c21sq, all shared wall faces, and both roof seam edges are untouched.
function houseSp46({T,scene,city,h,streetMaterial}){
 const row=city.find(r=>r[0]==='DEBW_001000c21sp');
 if(!row||row[3][8]?.[0]!==2||row[3][9]?.[0]!==2)return null;
 const parts=row[3], toVec=i=>{
  const flat=parts[i][1][0];
  return Array.from({length:flat.length/3},(_,j)=>new T.Vector3(...flat.slice(3*j,3*j+3)));
 };
 const group=new T.Group();
 group.name='Hintere Straße · Dach und Sockel am östlichen Anbau (sp)';
 group.userData.lglId=row[0];
 scene.add(group);
 const make=(pos,uv,material,name)=>{
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  if(uv)geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.computeVertexNormals(); geometry.computeBoundingSphere();
  const mesh=new T.Mesh(geometry,material);
  mesh.name=name;mesh.receiveShadow=true;group.add(mesh);
  return mesh;
 };
 const roofs=[toVec(8),toVec(9)],pos=[],uv=[];
 // UVs in the actual sloping plane, so rows do not widen artificially
 // on the steeper face. Ridge and seam positions are never displaced.
 const ridge=roofs[0][1].clone().sub(roofs[0][0]).normalize();
 for(const p of roofs){
  const n=p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).normalize();
  if(n.y<0)n.negate();
  // GIS export vertices are rounded; orthogonalize the common direction
  // against the face normal without altering any world coordinates.
  const along=ridge.clone().addScaledVector(n,-ridge.dot(n)).normalize();
  const across=n.clone().cross(along);
  for(const tri of T.ShapeUtils.triangulateShape(p.map(v=>new T.Vector2(v.x,v.z)),[])){
   const [a,b,c]=tri.map(i=>p[i]);
   const vs=b.clone().sub(a).cross(c.clone().sub(a)).y>0?[a,b,c]:[a,c,b];
   for(const v of vs){
    pos.push(v.x,v.y,v.z);
    const diff=v.clone().sub(roofs[0][0]);
    uv.push(diff.dot(along)/2.45,diff.dot(across)/2.45);
   }
  }
 }
 const tiles=streetMaterial('roof_tiles_14',2.45,.52,0xa69a95);
 tiles.side=T.FrontSide;
 make(pos,uv,tiles,'Hintere Straße · sp – zwei belegte Dachflächen (LoD2)');
 // Bounded strips beneath the two outer eaves and south-facing verges.
 // Never bridge the sq contact or add an unobserved protruding gutter.
 const trim=[];
 for(const [roof,pairs] of [[roofs[0],[[2,3],[3,0]]],[roofs[1],[[5,0],[0,1]]]]){
  for(const [i,j] of pairs){
   const a=roof[i],b=roof[j],low=v=>new T.Vector3(v.x,v.y-.095,v.z);
   // Trim sits over the exposed wall for shadow relief; 12 mm of
   // exterior allowance, tapering to zero at the end by sq.
   const dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz),mx=(a.x+b.x)/2,mz=(a.z+b.z)/2;
   let nx=-dz/L,nz=dx/L;
   if(nx*(mx-241)+nz*(mz+94)<0){nx=-nx;nz=-nz;}
   const point=v=>v.clone().addScaledVector(new T.Vector3(nx,0,nz),v.z<-96.45?0:.012);
   const p=point(a),q=point(b);
   for(const v of [p,low(p),q,q,low(p),low(q)])trim.push(v.x,v.y,v.z);
  }
 }
 make(trim,null,new T.MeshStandardMaterial({color:0x544e49,roughness:.89,side:T.DoubleSide}),
      'Hintere Straße · sp – Traufen und Ortgänge (angenähert)');
 // Close only actual LoD2-to-ground gaps below existing outside walls.
 // No duplicate face is laid over the wall; no vertical addition
 // is generated over the sq interface or where the terrain is higher.
 const ground=[],b=12.92;
 for(const i of [2,3,4,6]){
  const face=toVec(i),ends=face.filter(v=>Math.abs(v.y-b)<.001);if(ends.length!==2)continue;
  const [a,c]=ends,L=Math.hypot(c.x-a.x,c.z-a.z),num=Math.ceil(L/.33);
  for(let j=0;j<num;j++){
   const p=a.clone().lerp(c,j/num),q=a.clone().lerp(c,(j+1)/num);
   const py=Math.min(b,h(p.x,p.z)-.04),qy=Math.min(b,h(q.x,q.z)-.04);
   if(Math.min(py,qy)>b-.015)continue;
   for(const [v,y] of [[p,b],[p,py],[q,b],[q,b],[p,py],[q,qy]]) ground.push(v.x,y,v.z);
  }
 }
 if(ground.length)make(ground,null,new T.MeshStandardMaterial({color:0xaaa39a,roughness:.98,side:T.DoubleSide}),
                        'Hintere Straße · sp – bodennah geschlossener Sockel');
 return group;
}

/** Detail add-on; no footprint, roof pitch or openings invented. */
function houseSz46({T,scene,city,h,streetMaterial}){
 const row=city.find(entry=>entry[0]==='DEBW_001000c21sz');
 if(!row)return;
 const root=new T.Group();
 root.name='Hintere Straße · Gebäude c21sz · Dach und Entwässerung';
 scene.add(root);
 const roof=streetMaterial('roof_tiles_14',1.72,.45,0x64574d);
 const edges=new T.MeshStandardMaterial({color:0x5c5148,roughness:.89});
 const zinc=new T.MeshStandardMaterial({color:0x777e81,metalness:.43,roughness:.53});
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 function cyl(a,b,r,material,name){
  const d=b.clone().sub(a);
  const m=new T.Mesh(new T.CylinderGeometry(r,r,d.length(),8),material);
  m.position.copy(a).lerp(b,.5);
  m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());
  m.name=name;
  m.receiveShadow=true;
  root.add(m);
 }
 for(const [kind,points] of row[3]){
  if(kind!==2)continue;
  const outline=points.map(([x,y,z])=>new T.Vector2(x,z));
  const p=[],uv=[];
  for(const [a,i,j] of T.ShapeUtils.triangulateShape(outline,[])){
   const A=V(...points[a]),B=V(...points[i]),C=V(...points[j]);
   const order=B.clone().sub(A).cross(C.clone().sub(A)).y>0?[a,i,j]:[a,j,i];
   for(const k of order){
    const [x,y,z]=points[k];
    p.push(x,y+.025,z);
    // Axis along mapped ridge, second axis along the roof slope.
    uv.push(((x-245.54)*.970-(z+123.02)*.241)/1.72,
       (((x-245.54)*.241+(z+123.02)*.970)*1.21)/1.72);
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();
  const face=new T.Mesh(geo,roof);
  face.name='c21sz · Dachdeckung über amtlicher Dachfläche';
  face.receiveShadow=true;
  root.add(face);
 }
 cyl(V(241.43,20.86,-122),V(249.65,20.86,-124.04),.075,edges,'c21sz · Firstabschluss');
 for(const [a,b,side] of [
   [V(242.24,18.33,-118.76),V(250.44,18.30,-120.80),1],
   [V(240.56,18.01,-125.54),V(248.78,18.03,-127.56),-1]
 ]){
  const off=V(.025*side,-.04,.105*side);
  cyl(a,b,.055,edges,'c21sz · Traufbrett');
  const g0=a.clone().add(off),g1=b.clone().add(off);
  cyl(g0,g1,.055,zinc,'c21sz · Dachrinne, rekonstruiert');
  const top=(side===1?g1:g0).clone().lerp(side===1?g0:g1,.035);
  const next=top.clone().add(V(-.033*side,-.22,-.058*side));
  cyl(top,next,.036,zinc,'c21sz · Rinnenstutzen');
  cyl(next,V(next.x,Math.max(12.99,h(next.x,next.z)+.13),next.z),.036,zinc,'c21sz · Fallrohr, rekonstruiert');
 }
 return root;
}

function houseQv46({T,scene,city,h,streetMaterial}){
 const row=city.find(b=>b[0]==='DEBW_001000c21qv');if(!row)return;
 const g=new T.Group();g.name='Hintere Straße · Haus am westlichen Südufer';scene.add(g);
 const V=(a)=>new T.Vector3(...a),beams=[],metal=[],roof=[];
 const roofMat=streetMaterial('roof_tiles_14',1.8,.43,0xc0a298);
 const plaster=streetMaterial('plastered_wall',2.7,.28,0xdedacc);
 const brick=new T.MeshStandardMaterial({color:0x73534a,roughness:.92});
 const zinc=new T.MeshStandardMaterial({color:0x929692,metalness:.46,roughness:.62});
 const pts=j=>row[3][j][1][0].reduce((a,p,i,r)=>i%3?a:[...a,V(r.slice(i,i+3))],[]);
 const basis=(a,b)=>{const u=b.clone().sub(a);u.y=0;return u.normalize();};
 function poly(P,mat,u,flip=false){
  const pos=[],uv=[],axis=u.clone(),origin=P[0];
  const up=P.at(-1).clone().sub(origin);up.addScaledVector(axis,-up.dot(axis)).normalize();
  for(let i=1;i<P.length-1;i++)for(const p of (flip?[P[0],P[i+1],P[i]]:[P[0],P[i],P[i+1]])){
   pos.push(...p.toArray());const q=p.clone().sub(origin),m=mat.userData.meters??1;
   uv.push(q.dot(axis)/m,q.dot(up)/m);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,mat);mesh.receiveShadow=true;g.add(mesh);
 }
 function member(arr,a,b,r){const v=b.clone().sub(a),l=v.length();if(l<.01)return;
  const quat=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
  arr.push(new T.Matrix4().compose(a.clone().lerp(b,.5),quat,new T.Vector3(r,l,r)));
 }
 for(const i of [6,7]){
  const R=pts(i),u=basis(R[0],R[1]),P=R.map(p=>p.clone().add(new T.Vector3(0,.042,0)));
  poly(P,roofMat,u);member(beams,P[0],P[3],.066);member(beams,P[1],P[2],.066);
  const mid=P[0].clone().lerp(P[1],.5),ri=P[2].clone().lerp(P[3],.5),n=mid.sub(ri);n.y=0;n.normalize();
  const A=P[0].clone().addScaledVector(n,.13),B=P[1].clone().addScaledVector(n,.13);A.y-=.107;B.y-=.107;member(metal,A,B,.073);
  const a=A.clone().lerp(B,.07),b=a.clone();b.y=Math.max(10.3,h(b.x,b.z)+.11);member(metal,a,b,.042);
  if(i===6){const r=P[2].clone(),s=P[3].clone();r.y+=.043;s.y+=.043;member(beams,r,s,.081);}
 }
 // Preserve the approved shell; finish only the street-facing elevation.
 // Openings are intentionally omitted because their positions were not confirmed.
 const F=pts(1),u=basis(F[0],F[1]),n=new T.Vector3(-u.z,0,u.x);
 if(n.z>0)n.negate();
 poly(F.map(p=>p.clone().addScaledVector(n,.024)),plaster,u);
 const base=F.slice(2).reverse().map(p=>p.clone().addScaledVector(n,.031));
 const color=new T.MeshStandardMaterial({color:0x9b9586,roughness:.96,side:T.DoubleSide});
 const strip=base.map(p=>p.clone());strip.forEach(p=>p.y=Math.min(10.19,h(p.x,p.z)-.04));
 const top=base.map(p=>p.clone());top.forEach(p=>p.y=Math.max(10.48,h(p.x,p.z)+.18));
 poly([top[0],top[1],strip[1],strip[0]],color,u);
 for(const [a,mat] of [[beams,brick],[metal,zinc]]){
  const mesh=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,9),mat,a.length);a.forEach((v,i)=>mesh.setMatrixAt(i,v));mesh.computeBoundingSphere();g.add(mesh);
 }
 return g;
}

 houseOf46({T,scene,city,h,streetMaterial});
 houseP946({T,scene,city,h,streetMaterial});
 housePg46({T,scene,city,h,streetMaterial});
 housePf46({T,scene,city,h,streetMaterial});
 housePp46({T,scene,city,h,streetMaterial});
 houseSp46({T,scene,city,h,streetMaterial});
 houseSz46({T,scene,city,h,streetMaterial});
 houseQv46({T,scene,city,h,streetMaterial});
function bachLeft45({T,scene,h,city}){
 const row=city.find(r=>r[0]==='DEBW_001000c21qz');
 if(!row)return;
 const [,,,[,,face]]=row, raw=face[1][0];
 const ax=raw[3],az=raw[5], bx=raw[0],bz=raw[2], L=Math.hypot(bx-ax,bz-az);
 const ux=(bx-ax)/L,uz=(bz-az)/L, nx=-uz,nz=ux;
 const base=raw[7], top=raw[4];
 const g=new T.Group();g.name='Bachstraße · weißes Haus mit Rollläden';scene.add(g);
 const mat=(color,roughness=.91)=>new T.MeshStandardMaterial({color,roughness});
 const plaster=mat(0xe4e1d7), foot=mat(0x75686d), frame=mat(0xcfcecb), shutter=mat(0x9ca0a0), metal=mat(0x756d68,.48), recess=mat(0x45484b);
 const place=(u,y,v)=>new T.Vector3(ax+ux*u+nx*v,y,az+uz*u+nz*v);
 const boxBatches=new Map(), dummy=new T.Object3D();
 function box(u,y,v,w,hh,d,m,name){
  dummy.rotation.y=-Math.atan2(uz,ux);dummy.position.copy(place(u,y,v));dummy.scale.set(w,hh,d);dummy.updateMatrix();
  if(!boxBatches.has(m))boxBatches.set(m,{name,transforms:[]});
  boxBatches.get(m).transforms.push(dummy.matrix.clone());
 }
 const windows=[[3.72,12.42,1.63,1.17],[3.72,15.10,1.59,1.26]];
 // Front wall has real openings in the overlay, backed by recessed shutters.
 // Existing official wall remains behind the entire assembly.
 const outline=new T.Shape();outline.moveTo(.012,base);outline.lineTo(L-.012,base);outline.lineTo(L-.012,top-.018);outline.lineTo(.012,top-.018);outline.closePath();
 for(const [u,y,w,f] of windows){const p=new T.Path();p.moveTo(u-w/2,y-f/2);p.lineTo(u-w/2,y+f/2);p.lineTo(u+w/2,y+f/2);p.lineTo(u+w/2,y-f/2);p.closePath();outline.holes.push(p);}
 const shell=new T.Mesh(new T.ShapeGeometry(outline),plaster);shell.position.copy(place(0,0,.065));shell.rotation.y=-Math.atan2(uz,ux);shell.receiveShadow=true;g.add(shell);
 const footY=Math.max(h(ax,az),h(bx,bz),base)+.30;box(L*.5,(base+footY)/2,.075,L-.025,footY-base,.043,foot,'Sockel in Mauvegrau');
 for(const [u,y,w,hh] of windows){
  box(u,y,.018,w,hh,.018,recess,'Fensterlaibung');
  box(u,y,.027,w-.13,hh-.13,.022,shutter,'Geschlossener Rollladen');
  for(const s of [-1,1]){
   box(u+s*(w/2-.022),y,.057,.044,hh,.054,frame,'Seitliche Führung');
   box(u,y+s*(hh/2-.022),.059,w-.025,.044,.058,frame,'Fensterrahmen');
  }
  box(u,y-hh/2-.041,.10,w+.14,.056,.25,metal,'Auskragende Fensterbank');
 }
 const cube=new T.BoxGeometry();
 for(const [m,{name,transforms}] of boxBatches){
  const groupMesh=new T.InstancedMesh(cube,m,transforms.length);
  groupMesh.name=name;transforms.forEach((v,i)=>groupMesh.setMatrixAt(i,v));
  groupMesh.computeBoundingSphere();groupMesh.receiveShadow=true;g.add(groupMesh);
 }
 const bars=new T.InstancedMesh(new T.BoxGeometry(1,1,1),shutter,49);
 const o=new T.Object3D();let j=0;
 for(const [u,y,w,hh] of windows){const n=Math.floor((hh-.13)/.045);for(let i=0;i<n;i++){o.position.copy(place(u,y-hh/2+.080+i*.045,.045));o.rotation.y=-Math.atan2(uz,ux);o.scale.set(w-.14,.031,.023);o.updateMatrix();bars.setMatrixAt(j++,o.matrix);}}
 bars.count=j;bars.name='Einzelne Lamellen der Rollläden';bars.computeBoundingSphere();g.add(bars);
 return g;
}

// Bachstraße southeast house. Street View Aug 2023 visual approximation; LGL shell retained.
function bachRight45({T,scene}) {
 const group=new T.Group();group.name='Bachstraße · Giebelhaus mit Holzloggia';scene.add(group);
 const palette={plaster:0xe9e5d6,ochre:0xb9975a,reveal:0x7d7770,frame:0x514b45,glass:0x465158,sill:0xbeb9ac,wood:0x735743,edge:0x504237,concrete:0xaea697};
 const batches=new Map(),tmp=new T.Object3D();
 function face(a,b,n){
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
  return (key,u,y,w,H,D,push=.04)=>{
   if(!batches.has(key))batches.set(key,[]);
   tmp.position.set(a[0]+u*dx+n[0]*push,y,a[1]+u*dz+n[1]*push);
   tmp.rotation.set(0,-Math.atan2(dz,dx),0);tmp.scale.set(w,H,D);tmp.updateMatrix();
   batches.get(key).push(tmp.matrix.clone());
  };
 }
 const gable=face([119.09,50.82],[129.23,52.18],[.133,-.991]);
 // Sill, deep metal frame, glazing and exterior reveal trim are separate solids.
 const win=(f,u,y,w,H,push=.045)=>{
  f('reveal',u,y,w+.12,H+.11,.075,push);
  f('glass',u,y,w-.09,H-.09,.048,push+.045);
  for(const s of [-1,1]){
   f('frame',u+s*(w/2-.026),y,.055,H,.085,push+.050);
   f('frame',u,y+s*(H/2-.026),w,.055,.085,push+.050);
  }
  f('sill',u,y-H/2-.062,w+.17,.075,.19,push+.05);
 };
 win(gable,2.77,16.9,.84,1.02);
 win(gable,5.48,17.42,.97,1.12);
 win(gable,2.76,14.55,.72,.90);
 win(gable,5.48,12.88,.97,1.02);
 const west=face([119.09,50.82],[118.44,55.70],[-.991,-.132]);
 west('ochre',2.52,14.24,4.35,6.12,.055,.035);
 west('concrete',2.47,13.43,4.26,.19,1.25,.62);
 win(west,1.30,14.59,.70,1.40,.07);
 win(west,3.32,14.59,1.18,1.49,.07);
 // True balcony depth and the visible dark horizontal boards, not a flat facade sticker.
 for(let i=0;i<7;i++){
  const y=13.61+i*.136;
  west(i%3===0?'edge':'wood',2.47,y,4.13,.098,.065,1.24);
  for(const u of [.43,4.51])west('wood',u,y,.067,.098,1.12,.65);
 }
 for(const u of [.43,2.45,4.51])west('edge',u,14.02,.079,1.07,.081,1.22);
 const geom=new T.BoxGeometry();
 for(const [key,matrices] of batches){
  const mat=new T.MeshStandardMaterial({color:palette[key],roughness:key==='glass'?.29:.88,metalness:key==='frame'?.12:0});
  const m=new T.InstancedMesh(geom,mat,matrices.length);m.name='Giebelhaus · '+key;
  matrices.forEach((v,i)=>m.setMatrixAt(i,v));m.receiveShadow=true;m.computeBoundingSphere();group.add(m);
 }
 return group;
}

 bachLeft45({T,scene,h,city});
 bachRight45({T,scene});

 // Only the vegetated strips visible in the LGL DOP are reconstructed here.
 // Match the model stream width; keep planting clear of 3D road approaches.
 function creekBanks45(){
  const group=new T.Group();group.name='Saubach · bewachsene Ufer an den Ortsbrücken';scene.add(group);

  const grass=streetMaterial('grass_path_2',2.2,.39,0x829166);
  const earth=streetMaterial('rock_wall_02',1.25,.25,0x95836b);
  const plan=[
   [[125.80,38.60],[133.96,27.37],1,.15,.93],
   [[118.62,45.80],[105.28,62.12],-1,.04,.90],
   [[118.62,45.80],[105.28,62.12],1,.20,.63],
   [[170.92,-113.85],[160.75,-135.90],1,.03,.81],
   [[170.92,-113.85],[160.75,-135.90],-1,.03,.86],
   [[172.63,-101.01],[168.93,-87.01],-1,.07,.82]
  ];
  for(const [zone,segments] of [['Bachstraße',plan.slice(0,3)],['Hintere Straße',plan.slice(3)]]){
  const stores={earth:{p:[],uv:[]},green:{p:[],uv:[]}},shrubs=[],blades=[];
  const set=new T.Group();set.name='Saubachufer · '+zone;group.add(set);
  const frac=(v)=>v-Math.floor(v),rand=(seed)=>frac(Math.sin(seed*493.22+3.46)*47568.22);
  function add(points,offset,kind){
   const g=terrainCover(points,offset,(x,z)=>[x*.55,-z*.55]),v=g.attributes.position.array,u=g.attributes.uv.array;
   const dest=stores[kind];for(const x of v)dest.p.push(x);for(const x of u)dest.uv.push(x);g.dispose();
  }
  for(const [g,[a,b,dir,start,end]] of segments.entries()){
   const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),nx=-dz/L*dir,nz=dx/L*dir;
   const at=(t,w)=>[a[0]+dx*t+nx*w,a[1]+dz*t+nz*w];
   const num=Math.ceil(L*(end-start)/.81);
   for(let j=0;j<num;j++){
    const t0=start+(end-start)*j/num,t1=start+(end-start)*(j+1)/num;
    const taper=t=>.12+.88*T.MathUtils.smoothstep(Math.min(t-start,end-t)*L,0,2.1);
    const edge=t=>.99+.08*Math.sin(13*t+g),mid=t=>edge(t)+taper(t)*(.48+.15*Math.cos(21*t+.3*g)),out=t=>mid(t)+taper(t)*(.73+.20*Math.cos(12*t+g));
    add([at(t0,edge(t0)),at(t1,edge(t1)),at(t1,mid(t1)),at(t0,mid(t0))],.049,'earth');
    add([at(t0,mid(t0)),at(t1,mid(t1)),at(t1,out(t1)),at(t0,out(t0))],.050,'green');
    for(let i=0;i<3;i++){const k=(g+1)*211+j*7+i,t=T.MathUtils.lerp(t0,t1,rand(k)),w=1.30+rand(k+5)*.8,[x,z]=at(t,w),size=.13+rand(k+8)*.21;blades.push([x,h(x,z)+size*.53,z,size*.27,size,size*.2,k]);}
    if(j%3===0){const k=(g+1)*721+j,t=(t0+t1)*.5,[x,z]=at(t,1.81+rand(k+3)*.35),size=.20+rand(k)*.29;shrubs.push([x,h(x,z)+size*.53,z,size*.84,size*.73,size*.69,k]);}
   }
  }
  for(const [key,mat] of [['green',grass],['earth',earth]]){
   const {p,uv}=stores[key],geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
   const mesh=new T.Mesh(geo,mat);mesh.name=key==='green'?'Bewachsener Randstreifen':'Schmaler erdiger Ufersaum';mesh.receiveShadow=true;set.add(mesh);
  }
  const o=new T.Object3D();
  for(const [array,geo] of [[blades,new T.ConeGeometry(1,1,3)],[shrubs,new T.IcosahedronGeometry(1,1)]]){
   const mesh=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color:0xffffff,roughness:.95,side:T.DoubleSide}),array.length);
   for(const [i,[x,y,z,sx,sy,sz,k]] of array.entries()){
    o.position.set(x,y,z);o.rotation.set(0,rand(k+2)*Math.PI*2,.09);o.scale.set(sx,sy,sz);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,new T.Color().setHSL(.23+rand(k)*.045,.37+rand(k+3)*.16,.22+rand(k+6)*.18));
   }
   mesh.name=array===blades?'Ufergräser':'Niedrige Uferbüsche';mesh.computeBoundingSphere();set.add(mesh);
  }
  }
 }
 creekBanks45();
function northRoad45({T,scene,h,terrainCover}) {
 const g=new T.Group();g.name='Hintere Straße · westliche Brückenzufahrt';scene.add(g);
 function pave(name,poly,y,color){const m=new T.Mesh(terrainCover(poly,y,(x,z)=>[x*.6,z*.6]),new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.99}));m.name=name;m.receiveShadow=true;g.add(m);}
 pave('Hintere Straße · helle Kieszufahrt',[[150.0,-117.5],[158.7,-119.0],[163.08,-123.23],[167.5,-113.18],[164.3,-111.93],[150.0,-111.65]],.081,0xb6ac98);
 pave('Hintere Straße · Grasstreifen vor Holzzaun',[[151.42,-106.50],[156.2,-106.61],[160.65,-106.55],[166.68,-106.36],[168.42,-106.16],[167.5,-104.98],[158.5,-104.57],[151.42,-104.40]],.054,0x597743);
 const curb=[],wood=[],metal=[];
 const B=(arr,x,y,z,sx,sy,sz,r=0)=>arr.push([x,y,z,sx,sy,sz,r]);
 function walk(points,spacing,f){for(let j=1;j<points.length;j++){let [x,z]=points[j-1],[u,v]=points[j],L=Math.hypot(u-x,v-z),k=Math.ceil(L/spacing),r=-Math.atan2(v-z,u-x);for(let i=0;i<k;i++){let t=(i+.5)/k;f(x+(u-x)*t,z+(v-z)*t,L/k,r,i,j);}}}
 walk([[150,-111.62],[159,-111.79],[164.3,-111.89],[167.47,-113.11]],.43,(x,z,d,r)=>B(curb,x,h(x,z)+.086,z,d-.012,.15,.16,r));
 walk([[151.5,-104.89],[157.5,-104.97],[163.4,-105.01],[167.3,-105.34]],.128,(x,z,d,r,i)=>{const y=h(x,z),H=.44+(i%5)*.004;B(wood,x,y+H*.5,z,.063,H,.039,r);});
 walk([[151.5,-104.89],[157.5,-104.97],[163.4,-105.01],[167.3,-105.34]],.46,(x,z,d,r)=>{const y=h(x,z);B(wood,x,y+.16,z,d+.009,.05,.031,r);B(wood,x,y+.32,z,d+.009,.05,.031,r);});
 const x=168.52,z=-105.45,y=h(x,z);
 B(metal,x,y+2.32,z,.069,4.64,.069);B(metal,x,y+4.63,z-.22,.052,.055,.49);B(metal,x,y+4.61,z-.47,.19,.085,.29);
 const geom=new T.BoxGeometry();for(const [a,c] of [[curb,0xaaa79c],[wood,0x46382b],[metal,0x525b52]]){const m=new T.InstancedMesh(geom,new T.MeshStandardMaterial({color:c,roughness:.88}),a.length),o=new T.Object3D();a.forEach(([x,y,z,sx,sy,sz,r],i)=>{o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(0,r,0);o.updateMatrix();m.setMatrixAt(i,o.matrix);});m.computeBoundingSphere();m.receiveShadow=true;g.add(m);}return g;
}
northRoad45({T,scene,h,terrainCover});

function bachVerges45({T,scene,h,terrainCover}) {
 const g=new T.Group();g.name='Bachstraße · Vorfläche, Sichtschutz und Hecke';scene.add(g);
 const pad=[[114.0,33.20],[116.9,34.35],[119.95,35.55],[120.96,36.03],[120.43,37.57],[118.73,37.12],[117.32,36.55],[115.7,35.22],[114.0,33.82]];
 const m=new T.Mesh(terrainCover(pad,.068,(x,z)=>[x*.68,z*.68]),new T.MeshStandardMaterial({color:0xb0a796,roughness:.99,side:T.DoubleSide}));m.name='Bachstraße · helle befestigte Vorfläche';m.receiveShadow=true;g.add(m);
 const wood=[],greens=[];
 const a=[119.61,37.51],b=[120.81,36.29],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),angle=-Math.atan2(dz,dx);
 const add=(arr,x,y,z,sx,sy,sz,r,c)=>arr.push([x,y,z,sx,sy,sz,r,c]);
 for(let i=0;i<14;i++){const t=(i+1)/15,x=a[0]+t*dx,z=a[1]+t*dz,H=1.48-.12*Math.pow(Math.sin(Math.PI*t),2);add(wood,x,h(x,z)+.11+H/2,z,.111,H,.031,angle,new T.Color().setHSL(.073+(i%3)*.008,.24,.31+(i%4)*.027));}
 for(const t of [0,.5,1]){const x=a[0]+t*dx,z=a[1]+t*dz;add(wood,x,h(x,z)+.90,z,.085,1.66,.083,angle,new T.Color(0x75614d));}
 const X=(a[0]+b[0])/2,Z=(a[1]+b[1])/2;
 for(const v of [.33,1.17])add(wood,X+.027,h(X,Z)+v,Z+.027,l,.054,.041,angle,new T.Color(0x776451));
 for(let i=0;i<12;i++){const t=i/11,x=128.1+4.0*t,z=50.05+.19*t,base=h(x,z);for(let j=0;j<2;j++)add(greens,x+(j-.5)*.11,base+.42+j*.25,z+(j-.5)*.19,.47,.56-j*.09,.53,.74*i,new T.Color().setHSL(.24+(i%4)*.011,.38,.20+(i%5)*.013));}
 const obj=new T.Object3D();
 for(const [items,geom,roughness] of [[wood,new T.BoxGeometry(1,1,1),.93],[greens,new T.IcosahedronGeometry(1,1),.98]]){const m=new T.InstancedMesh(geom,new T.MeshStandardMaterial({color:0xffffff,roughness}),items.length);for(const [i,[x,y,z,sx,sy,sz,r,c]] of items.entries()){obj.position.set(x,y,z);obj.rotation.set(0,r,0);obj.scale.set(sx,sy,sz);obj.updateMatrix();m.setMatrixAt(i,obj.matrix);m.setColorAt(i,c);}m.computeBoundingSphere();m.receiveShadow=true;g.add(m);}
 return g;
}
bachVerges45({T,scene,h,terrainCover});
 if(loci['St. Blasius']){
  const asphalt3=streetMaterial('asphalt_04',4.4,.51,0xc0beb8);
  const pavers=streetMaterial('concrete_pavers',1.8,.73,0xdedbd1);
  const stone=streetMaterial('rock_wall_02',2.2,.48,0xb4afa0);
  const curb=new T.MeshStandardMaterial({color:0x9f9e96,roughness:.94,side:T.DoubleSide,normalMap:pavers.normalMap,normalScale:new T.Vector2(.11,.11)});
  curb.userData.meters=1.8;
  function groundPoly(points,start,mat){
   const meters=mat.userData.meters||1;
   const surface=new T.Mesh(terrainCover(points,start,(x,z)=>[x/meters,-z/meters]),mat);streetGroup.add(surface);return surface;
  }
  function edgeWall(line,baseHeight,cap,material){
   const pos=[],uv=[];const m=material.userData.meters||1;let u=0;
   for(let i=1;i<line.length;i++){
    const [x0,z0]=line[i-1],[x1,z1]=line[i],len=Math.hypot(x1-x0,z1-z0),n=Math.ceil(len/.8);
    for(let j=0;j<n;j++){
     const a=j/n,b=(j+1)/n,xx=x0+(x1-x0)*a,zz=z0+(z1-z0)*a,xx1=x0+(x1-x0)*b,zz1=z0+(z1-z0)*b;
     for(const [x,z,v,du] of [[xx,zz,0,a],[xx1,zz1,0,b],[xx,zz,1,a],[xx1,zz1,0,b],[xx1,zz1,1,b],[xx,zz,1,a]]){
      const offset=baseHeight+v*(cap-baseHeight);pos.push(x,terrainHeight(x,z)+offset,z);uv.push((u+du*len)/m,offset/m);
     }
    }u+=len;
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
   streetGroup.add(new T.Mesh(g,material));
  }
  // DOP20 plan breaks, refined with KartaView views looking north from the junction.
  // Non-surveyed: curb rises, road cross-fall, and transitions at driveways.
  const westRoad=[[28,-45.9],[36,-46.1],[43,-46.1],[49,-46.15],[55,-46.35],[64,-46.35],[72,-46.55],[77,-47.0],[80.7,-47.9],[83.3,-50.6]];
  const frontEdge=[[28,-47.4],[36,-47.6],[43,-47.65],[49,-47.65],[55,-47.88],[64,-47.88],[72,-48.11],[77,-48.55],[79.6,-49.3],[81.9,-51.3]];
  const northWest=[[83.3,-50.6],[85,-56.1],[86.6,-62.2],[88.3,-68.5],[89.7,-74.7],[91.7,-83.3],[93.4,-89.3],[96.9,-99.7]];
  const eastRoad=[[90.3,-43.1],[92.5,-50.2],[94.2,-56.1],[95.7,-61.7],[97.5,-68.1],[99.1,-74.2],[101.1,-82.3],[102.8,-88.5],[106.4,-98.6]];
  const roadBoundary=[...westRoad,...northWest.slice(1),...eastRoad.slice().reverse(),[87.2,-33.5],[81.1,-33.5],[81.4,-38.9],[78.9,-40.3],[71,-40.85],[60,-40.8],[43,-40.5],[28,-40.7]];
  groundPoly(roadBoundary,.12,asphalt3).name='Hauptstraße · Fahrbahn am Kirchhof';
  const pavement=(p,q,offset,mat)=>groundPoly([...p,...q.slice().reverse()],offset,mat);
  const curbRise=.205;
  const westStart33=[westRoad[0],[32,-46]],westStartInner33=[frontEdge[0],[32,-47.5]];
  pavement(westStart33,westStartInner33,curbRise,pavers);
  edgeWall(westStart33,.12,curbRise,curb);
  pavement(westRoad.slice(4),frontEdge.slice(4),curbRise,pavers);
  edgeWall(westRoad.slice(4),.12,curbRise,curb);
  // Narrow paved verge runs along the east frontage without a floating raised slab.
  const eastPaved=eastRoad.map(([x,z],i)=>[x+([1.85,2.1,2.25,2.45,2.2,2.4,2.55,2.2,1.8][i]),z+.13]);
  pavement(eastRoad,eastPaved,.153,pavers);
  edgeWall(eastRoad,.12,.153,curb);
  const frontApron=[[96.45,-55.97],[98.15,-61.57],[99.7,-67.97],[101.5,-74.07]];
  groundPoly([...frontApron,[104.8,-74.8],[103.2,-68],[101.7,-61.3],[99.9,-56.1]],.154,pavers);
  const garden=[[57.5,-60.7],[61.4,-62.6],[68.5,-64.7],[75.4,-66.3],[79.5,-65.1],[81.2,-61.1]];
  edgeWall(garden,.045,.30,stone);
  // Keep the cap on one side of the control line through both bends; the old
  // hand-drawn return line crossed it, triangulating lawn as a grey slab.
  const gardenKerbWidth=.18; // visual estimate, metres
  const gardenNormals=garden.slice(1).map(([x,z],i)=>{
   const dx=x-garden[i][0],dz=z-garden[i][1],d=Math.hypot(dx,dz);
   return [-dz/d,dx/d];
  });
  const gardenReturn=garden.map(([x,z],i)=>{
   const a=gardenNormals[Math.max(i-1,0)],b=gardenNormals[Math.min(i,gardenNormals.length-1)];
   const scale=gardenKerbWidth/(1+a[0]*b[0]+a[1]*b[1]);
   return [x+(a[0]+b[0])*scale,z+(a[1]+b[1])*scale];
  });
  groundPoly([...garden,...gardenReturn.slice().reverse()],.30,curb).name='Kirchhof · schmale Beeteinfassung am Lampenweg';
  edgeWall(gardenReturn,.045,.30,stone);
  edgeWall([garden[0],gardenReturn[0]],.045,.30,stone);
  edgeWall([garden.at(-1),gardenReturn.at(-1)],.045,.30,stone);
  // The actual lawn and planting colours come from the rectified DOP20 below, not an opaque grass rectangle.
  function piece(group,geometry,mat,x,y,z){const obj=new T.Mesh(geometry,mat);obj.position.set(x,y,z);group.add(obj);return obj;}
  // KartaView 1571501 #49/#50: photo-visible raised edge on the church side.
  // Separation of the lower walk, upper stone boundary and metal railing.
  const sidewalkRoad=northWest;
  const sidewalkBack=[[81.9,-51.3],[82.8,-56.8],[84.25,-62.8],[85.75,-69.1],[87.15,-75.5],[89.2,-83.9],[91.1,-89.7],[94.7,-100.04]];
  const gutterInner32=sidewalkRoad.map(([x,z],i)=>[T.MathUtils.lerp(x,sidewalkBack[i][0],.30),T.MathUtils.lerp(z,sidewalkBack[i][1],.30)]);
  const walkStone=streetMaterial('concrete_pavers',1.64,.72,0xcac0b2);
  const graniteGutter32=streetMaterial('concrete_pavers',.78,.74,0xa9a397);
  const plazaStone32=streetMaterial('concrete_pavers',2.45,.64,0xc2bbb0);
  const lawnStone32=streetMaterial('rock_wall_02',1.42,.58,0xbfb5a4);
  const grade32=new T.Group();grade32.name='St. Blasius · zusammenhängende Bodenflächen';streetGroup.add(grade32);
  function patch32(name,points,lift,mat,height=null){
   const u=mat.userData.meters||1;
   const geo=terrainCover(points,lift,(x,z)=>[x/u,-z/u]),p=geo.attributes.position;
   if(height)for(let i=0;i<p.count;i++)p.setY(i,height(p.getX(i),p.getZ(i)));
   geo.computeVertexNormals();geo.computeBoundingSphere();
   const mesh=new T.Mesh(geo,mat);mesh.name=name;mesh.receiveShadow=true;grade32.add(mesh);return mesh;
  }
  const gutterBase32=.132,walkBase32=.183;
  // DOP20 shows a continuous carriage entry along the north side.
  // Fade the walking strip down through the opening, reusing actual terrain
  // triangles on both sides. The precise curb profile is not surveyed.
  // Drive and footway meet at the same vertices and use the same ramp height
  // on the seam. Do not mask the joint with a second layer of paving.
  const blendEdge60=z=>z> -89.7 ? 89.2+1.9*(z+83.9)/(-89.7+83.9) : 91.1+3.6*(z+89.7)/(-100.04+89.7);
  const zs60=[-88.06,-88.25,-88.50,-88.75,-89.0,-89.25,-89.5,-89.7,-89.9,-90.1,-90.35,-90.6,-90.85,-91.10,-91.35,-91.6,-91.85,-92.1,-92.6,-93.41,-94.1,-94.75,-95.45,-96.1,-96.6,-96.89];
  const join60=zs60.map(z=>[blendEdge60(z),z]);
  const northEntryEdge32=[[89.64,-88.46],...join60];
  const walkBack60=[...sidewalkBack.slice(0,6),...join60,sidewalkBack.at(-1)];
  const ramp41=z=>T.MathUtils.smoothstep(-z,89.35,91.25)*(1-T.MathUtils.smoothstep(-z,96.9,99.05));
  const laneAt41=(x,z)=>h(x,z)+.12;
  const walkAt41=(x,z)=>h(x,z)+T.MathUtils.lerp(walkBase32,.136,ramp41(z));
  const gutterAt41=(x,z)=>h(x,z)+T.MathUtils.lerp(gutterBase32,.127,ramp41(z));
  patch32('Kirchhof · Steinrinne Hauptstraße',[...sidewalkRoad,...gutterInner32.slice().reverse()],gutterBase32,graniteGutter32,gutterAt41);
  patch32('Kirchhof · äußerer Gehweg',[...gutterInner32,...walkBack60.slice().reverse()],walkBase32,walkStone,walkAt41);
  function curbSection41(line,lo,hi){
   const ps=[],uv=[];
   for(let j=1;j<line.length;j++){
    const [xa,za]=line[j-1],[xb,zb]=line[j],l=Math.hypot(xb-xa,zb-za),n=Math.ceil(l/.16);
    for(let i=0;i<n;i++)for(const [q,up] of [[i,0],[i+1,0],[i,1],[i+1,0],[i+1,1],[i,1]]){
     const x=T.MathUtils.lerp(xa,xb,q/n),z=T.MathUtils.lerp(za,zb,q/n),y=(up?hi:lo)(x,z);
     ps.push(x,y,z);uv.push(q*l/n,y-h(x,z));
    }
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(ps,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   geo.computeVertexNormals();
   const mesh=new T.Mesh(geo,curb);mesh.name='Kirchhof · an der Zufahrt abgesenkter Bord';mesh.receiveShadow=true;streetGroup.add(mesh);
  }
  curbSection41(sidewalkRoad,laneAt41,gutterAt41);
  curbSection41(gutterInner32,gutterAt41,walkAt41);
  // Schulstraße Street View, May 2022: flush joint to street, pale block
  // paving on the left and asphalt to the church door on the right.
  const west33=new T.Group();west33.name='St. Blasius · Westplatz';streetGroup.add(west33);
  const split33=[[43,-46.1],[43.86,-51.08],[45.06,-56.62],[46.37,-61.34],[47.13,-64.23],[47.74,-67.75]];
  const walks33=[[47.74,-67.75],[49.48,-68.11],[51.37,-68.24],[53.65,-67.55]];
  const paving33=[[32,-46],[36,-46.1],...split33,[46.17,-69.93],[39.59,-70.17],[35.21,-69.37],
    [33.21,-66.43],[33.05,-61.16],[32.51,-54.4]];
  // DOP20 hardstanding runs all the way across the porch front, the 2008
  // south photo shows the same continuous approach. Use one edge for both
  // triangulated meshes, instead of laying a new polygon over the lawn.
  const portalEdge41=[[53.66,-64.15],[55.21,-64.25],[57.37,-64.44],
    [57.74,-63.38],[57.21,-61.94],[55.67,-61.28],[54.12,-61.01]];
  const asphalt33=[...split33,[...walks33[1]],[...walks33[2]],[...walks33[3]],
    ...portalEdge41,[52.19,-60.03],[52.79,-54.43],[54.75,-50.35],[55,-46.35],[49,-46.15]];
  const yardY33=(x,z)=>h(x,z)+.12+.085*T.MathUtils.smoothstep(-z,46.42,52.8);
  // At the doorway ease the final fraction of the existing grade to the
  // modeled stone threshold; away from the door the DGM grade is unchanged.
  const portalY41=(x,z)=>T.MathUtils.lerp(yardY33(x,z),14.72,
    1-T.MathUtils.smoothstep(Math.hypot((x-54.76)*.92,z+64.12),.29,1.10));
  const pale33=streetMaterial('concrete_pavers',1.68,.73,0xdecdaf);
  const warmAsh33=streetMaterial('asphalt_04',3.3,.59,0xcdc0ae);
  const verges33=streetMaterial('rock_wall_02',1.53,.61,0xafab9f);
  patch32('Westplatz · helles Betonpflaster',paving33,.12,pale33,yardY33);
  patch32('Westplatz · asphaltierter Kirchzugang',asphalt33,.12,warmAsh33,portalY41);
  const boundary33=[[55,-46.35],[54.75,-50.35],[52.79,-54.43],[52.19,-60.03],
    ...portalEdge41.slice().reverse(),[53.65,-67.55]];
  function vergeY41(x,z){
   let distance=Infinity;
   for(let i=1;i<boundary33.length;i++){
    const [a,b]=boundary33[i-1],[u,v]=boundary33[i],dx=u-a,dz=v-b;
    const t=T.MathUtils.clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);
    distance=Math.min(distance,Math.hypot(x-a-dx*t,z-b-dz*t));
   }
   return portalY41(x,z)+.16*T.MathUtils.smoothstep(distance,0,3.8);
  }
  const bulb33=[[34.1,-54.33],[36.2,-54.23],[39.30,-54.54],[40.72,-55.53],[40.31,-58.72],
    [38.53,-60.23],[35.90,-60.11],[34.30,-58.88]];
  const island33=[[41.00,-65.94],[42.15,-65.14],[44.12,-64.99],[45.61,-65.42],[46.03,-66.11],
    [45.53,-67.00],[43.86,-67.43],[42.29,-67.36],[41.18,-66.79]];
  const soil33=streetMaterial('grass_path_2',1.35,.63,0x84806b);
  const rightSoil33=streetMaterial('grass_path_2',2.24,.52,0xa0a175);
  patch32('Westplatz · Randstreifen der Kirchenwiese',
    [...boundary33,[54.4,-66.9],[56.82,-66.51],[58.67,-65.20],[58.66,-62.50],
     [56.25,-58.2],[57.18,-54.22],[58.11,-51.11],[58.09,-46.35]],
    .12,rightSoil33,vergeY41);
  for(const [j,poly] of [bulb33,island33].entries()){
   const lift=j===0?.178:.105;
   patch32(j===0?'Westplatz · Pflanzbeet am Nachbarhaus':'Westplatz · kleine Pflanzinsel',poly,.12,soil33,(x,z)=>yardY33(x,z)+lift);
   // Continuous stone coping around the photographed beds; miter corners
   // of the existing outline instead of leaving open joints between boxes.
   const vertices=poly.map(([x,z])=>new T.Vector2(x,z));
   const ccw=!T.ShapeUtils.isClockWise(vertices);
   const outer=vertices.map((p,i)=>{
    const a=vertices[(i+vertices.length-1)%vertices.length],b=vertices[(i+1)%vertices.length];
    const d=p.clone().sub(a).normalize(),e=b.clone().sub(p).normalize();
    const m=new T.Vector2(d.y+e.y,-d.x-e.x).multiplyScalar((ccw?1:-1)*.095/Math.max(.45,1+d.dot(e)));
    return p.clone().add(m);
   });
   const pos=[],uv=[];
   for(let i=0;i<vertices.length;i++){
    const a=vertices[i],b=vertices[(i+1)%vertices.length],c=outer[i],d=outer[(i+1)%vertices.length];
    const l=a.distanceTo(b),n=Math.ceil(l/.12);
    for(let k=0;k<n;k++){
     const points=[];
     for(const q of [k/n,(k+1)/n]){
      const ins=a.clone().lerp(b,q),out=c.clone().lerp(d,q);
      points.push([ins.x,yardY33(ins.x,ins.y)+lift+.012,ins.y,q*l,0],
       [out.x,yardY33(out.x,out.y)+lift+.012,out.y,q*l,.095],
       [out.x,yardY33(out.x,out.y)-.035,out.y,q*l,.14+lift]);
     }
     for(const idx of [0,1,3,1,4,3,1,2,4,2,5,4]){
      const [x,y,z,u,v]=points[idx];pos.push(x,y,z);uv.push(u/1.53,v/1.53);
     }
    }
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
   const coping=new T.Mesh(geo,verges33);coping.name='Westplatz · geschlossener Beetrand '+(j+1);
   coping.castShadow=true;coping.receiveShadow=true;west33.add(coping);

  }
  // Light edge line on the street. Every piece fits the measured grade.
  const line33=[[32,-46],[36,-46.1],[43,-46.1],[49,-46.15],[55,-46.35]];
  patch32('Westplatz · bündige Steinzeile zur Schulstraße',
    [...line33,...line33.map(([x,z])=>[x,z-.085]).reverse()],.123,verges33,(x,z)=>yardY33(x,z)+.002);
  const rim33=new T.MeshStandardMaterial({color:0x5d4637,roughness:.80,metalness:.52});
  const pocket33=new T.MeshStandardMaterial({color:0x342c28,roughness:.92});
  const drain33=new T.Group();drain33.name='Westplatz · Einlauf am Materialwechsel';west33.add(drain33);
  drain33.position.set(43.19,yardY33(43.19,-46.63)+.010,-46.63);drain33.rotation.y=.048;
  piece(drain33,new T.BoxGeometry(.381,.018,.455),pocket33,0,-.014,0);
  for(const x of [-.190,.190])piece(drain33,new T.BoxGeometry(.047,.031,.471),rim33,x,0,0);
  for(const z of [-.229,.229])piece(drain33,new T.BoxGeometry(.414,.031,.048),rim33,0,0,z);
  for(let n=0;n<9;n++)piece(drain33,new T.BoxGeometry(.025,.028,.420),rim33,(n-4)*.038,.001,0);
  function inside33(x,z,points){
   let ok=false;
   for(let i=0,j=points.length-1;i<points.length;j=i++){
    const [a,b]=points[i],[c,d]=points[j];
    if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)ok=!ok;
   }
   return ok;
  }
  const stones33=[],trans33=new T.Object3D();
  for(let j=0;j<147;j++)for(let i=0;i<75;i++){
   const x=31.98+(i+(j%2)*.5)*.229,z=-46.10-j*.169;
   if(![[.104,.076],[-.104,.076],[.104,-.076],[-.104,-.076]].every(([dx,dz])=>inside33(x+dx,z+dz,paving33)))continue;
   if(inside33(x,z,bulb33)||inside33(x,z,island33))continue;
   const y=yardY33(x,z);
   trans33.position.set(x,y+.00625,z);
   trans33.rotation.set(Math.atan2(yardY33(x,z-.08)-yardY33(x,z+.08),.16),0,Math.atan2(yardY33(x+.11,z)-yardY33(x-.11,z),.22));
   trans33.updateMatrix();stones33.push([trans33.matrix.clone(),(i*11+j*7+Math.round(2*Math.sin(i*7.7+j*3.1))+3)%8]);
  }
  const cobble33=new T.InstancedMesh(new T.BoxGeometry(.221,.022,.160),new T.MeshStandardMaterial({color:0xffffff,roughness:.97}),stones33.length);
  const tint33=[0xc9beaa,0xc0b099,0xc5b6a0,0xcbbca3,0xbfb39f,0xb8aa98,0xcdc0a9,0xc3b7a3].map(x=>new T.Color(x));
  stones33.forEach(([m,t],i)=>{cobble33.setMatrixAt(i,m);cobble33.setColorAt(i,tint33[t]);});
  cobble33.name='Westplatz · einzeln gesetzte Pflastersteine';cobble33.receiveShadow=true;west33.add(cobble33);
  bakeStaticDetails(west33);
  const walkSeam32=walks33;
  // From the west door past the nave, meeting the upper landing instead of
  // ending in a pointed gravel island. The exact landing height is shared below.
  const churchWalkNorth32=[[53.80,-71.14],[56.91,-69.28],[65.1,-69.83],[72.31,-70.36],[75.97,-70.15],[77.83,-69.84]];
  const churchWalkSouth32=[[54.15,-67.23],[59.55,-66.70],[65.67,-67.03],[72.49,-67.78],[76.29,-68.77],[77.24,-68.93]];

  const parishEdge=[[79.85,-51.7,.54],[80.6,-55.95,.58],[82.05,-61.7,.61],[83.45,-66.95,.71],[84.51,-70.67,.62]];
  const northEdge=[[86.0,-76.25,.33],[87.2,-80.6,.38],[88.3,-84.95,.39],[89.22,-88.35,.27]];
  const wallBody=streetMaterial('rock_wall_02',2.45,.64,0xaaa18c);
  const wallCap=new T.MeshStandardMaterial({color:0x9b9586,roughness:.98,side:T.DoubleSide});
  const galvanised=new T.MeshStandardMaterial({color:0x565c55,metalness:.61,roughness:.62});
  const newVec=(x,y,z)=>new T.Vector3(x,y,z),railPieces=[];
  function wallStrip(profile,fence){
   const fpos=[],uv=[],capPos=[];let chainage=0;
   const stoneScale=wallBody.userData.meters,t=.31;
   const place=(x,z,rel,dX,dZ)=>newVec(x+dX,h(x,z)+rel,z+dZ);
   function triangle(list,a,b,c){list.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);}
   function bar(a,b,width){
    const len=a.distanceTo(b), center=a.clone().lerp(b,.5);
    const q=new T.Quaternion().setFromUnitVectors(newVec(0,1,0),b.clone().sub(a).normalize());
    railPieces.push(new T.Matrix4().compose(center,q,newVec(width,len,width)));
   }
   for(let i=1;i<profile.length;i++){
    const [xa,za,ya]=profile[i-1],[xb,zb,yb]=profile[i],len=Math.hypot(xb-xa,zb-za),nx=(zb-za)/len,nz=-(xb-xa)/len;
    const sections=Math.ceil(len/.48),samples=[];
    for(let j=0;j<=sections;j++){
     const d=j/sections,x=T.MathUtils.lerp(xa,xb,d),z=T.MathUtils.lerp(za,zb,d);
     const y=T.MathUtils.lerp(ya,yb,d)+.022*Math.sin((x+z)*1.9);
     const floor=Math.min(h(x-nx*t/2,z-nz*t/2),h(x+nx*t/2,z+nz*t/2))-h(x,z)-.13;
     samples.push({a:place(x,z,floor,-nx*t/2,-nz*t/2),b:place(x,z,y,-nx*t/2,-nz*t/2),c:place(x,z,y,nx*t/2,nz*t/2),e:place(x,z,floor,nx*t/2,nz*t/2),d:chainage+len*d});
    }
    for(let j=1;j<samples.length;j++){
     const a=samples[j-1],b=samples[j];
     triangle(fpos,a.a,b.a,a.b);triangle(fpos,b.a,b.b,a.b);
     uv.push(a.d/stoneScale,0,b.d/stoneScale,0,a.d/stoneScale,a.b.y-a.a.y,b.d/stoneScale,0,b.d/stoneScale,b.b.y-b.a.y,a.d/stoneScale,a.b.y-a.a.y);
     triangle(capPos,a.b,b.b,a.c);triangle(capPos,b.b,b.c,a.c);
     triangle(fpos,a.e,a.c,b.e);triangle(fpos,b.e,a.c,b.c);
     uv.push(a.d/stoneScale,0,a.d/stoneScale,(a.c.y-a.e.y)/stoneScale,b.d/stoneScale,0,
       b.d/stoneScale,0,a.d/stoneScale,(a.c.y-a.e.y)/stoneScale,b.d/stoneScale,(b.c.y-b.e.y)/stoneScale);
     if(j===1){triangle(capPos,a.a,a.b,a.c);triangle(capPos,a.a,a.c,a.e);}
     if(j===samples.length-1){triangle(capPos,b.a,b.c,b.b);triangle(capPos,b.a,b.e,b.c);}
    }
    if(fence){
     const n=Math.ceil(len/1.82),steps=n*11;
     const at=(d,up)=>{
      const x=T.MathUtils.lerp(xa,xb,d),z=T.MathUtils.lerp(za,zb,d);
      return place(x,z,T.MathUtils.lerp(ya,yb,d)+up,0,0);
     };
     for(const up of [.15,.98])for(let q=0;q<n;q++)bar(at(q/n,up),at((q+1)/n,up),.028);
     for(let q=0;q<=steps;q++){const d=q/steps;bar(at(d,q%11===0?.025:.135),at(d,.99),q%11===0?.056:.016);}
    }chainage+=len;
   }
   for(const [positions,mat] of [[fpos,wallBody],[capPos,wallCap]]){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    if(mat===wallBody)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();const m=new T.Mesh(g,mat);m.castShadow=true;streetGroup.add(m);
   }
  }
  wallStrip(parishEdge,true);wallStrip(northEdge,true);
  wallStrip([[89.22,-88.35,.27],[87.48,-89.31,.45],[83.38,-90.10,.44],[79.90,-90.41,.38],[76.36,-90.55,.29],[73.65,-90.70,.22]],true);
  // A low boundary separates the paved wall-side strip from the road.
  const lowerBorder=[[82.82,-55.3,.14],[84.24,-61.13,.22],[85.8,-66.9,.26],[86.46,-70.75,.14]];
  wallStrip(lowerBorder,false);
  const railMesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),galvanised,railPieces.length);
  railPieces.forEach((v,i)=>railMesh.setMatrixAt(i,v));railMesh.castShadow=true;streetGroup.add(railMesh);
  // KartaView 1571501/48–49: the stair breaches the raised wall. Run and landings
  // are fitted to the DGM endpoints; number of steps is a reconstruction.
  const stairGroup=new T.Group();stairGroup.name='St. Blasius · Kirchhofaufgang';
  streetGroup.add(stairGroup);
  const aSt=new T.Vector2(86.37,-72.49),bSt=new T.Vector2(81.08,-74.55);
  const lenSt=aSt.distanceTo(bSt),dSt=bSt.clone().sub(aSt).normalize();
  const baseSt=h(86.66,-72.38)+.218,topSt=h(80.83,-74.64)+.135;
  stairGroup.position.set(aSt.x,baseSt,aSt.y);stairGroup.rotation.y=-Math.atan2(dSt.y,dSt.x);
  const heightSt=Math.max(.65,topSt-baseSt),nSt=Math.ceil(heightSt/.183),riseSt=heightSt/nSt;
  const footLen=.38,headLen=.59,treadSt=(lenSt-footLen-headLen)/nSt,halfSt=.78;
  const stepCap=streetMaterial('rock_wall_02',1.33,.46,0xb7b0a1);
  const stepFront=streetMaterial('plastered_wall',1.47,.47,0x93918a);
  const stepLedge=new T.MeshStandardMaterial({color:0xb0a796,roughness:.91});
  // Each tread has a vertical riser, capstone and slightly worn edge.
  piece(stairGroup,new T.BoxGeometry(footLen+.24,.185,2*halfSt),stepCap,footLen*.5-.07,-.092,0);
  for(let i=0;i<nSt;i++){
   const x=footLen+treadSt*(i+.5),y=(i+1)*riseSt;
   piece(stairGroup,new T.BoxGeometry(treadSt+.012,riseSt+.88,2*halfSt),stepFront,x,y-(riseSt+.88)*.5,0);
   piece(stairGroup,new T.BoxGeometry(treadSt+.018,.070,2*halfSt+.026),stepCap,x-.011,y-.029,0);
   piece(stairGroup,new T.BoxGeometry(.035,.047,2*halfSt+.031),stepLedge,x-treadSt*.5-.014,y-.014,0);
   if(i%4===0)piece(stairGroup,new T.BoxGeometry(treadSt-.014,.004,.015),wallCap,x,y+.007,.21-i*.022);
  }
  piece(stairGroup,new T.BoxGeometry(headLen+.13,.231,2*halfSt+.17),stepCap,lenSt-headLen*.48,heightSt-.11,0);
  const cheekMat=streetMaterial('plastered_wall',1.61,.62,0x767972);
  for(const z of [-halfSt-.141,halfSt+.141]){
   const line=new T.Shape();
   line.moveTo(-.22,-.35);line.lineTo(lenSt+.12,-.35);line.lineTo(lenSt+.12,heightSt-.045);
   line.lineTo(lenSt-.55,heightSt+.22);line.lineTo(.18,.28);line.lineTo(-.22,.265);line.closePath();
   const cheek=new T.Mesh(new T.ExtrudeGeometry(line,{depth:.265,bevelEnabled:false,steps:1}),cheekMat);
   cheek.position.z=z-.132;const ap=cheek.geometry.attributes.position,uv=[];
   for(let i=0;i<ap.count;i++)uv.push(ap.getX(i)/1.61,ap.getY(i)/1.61);
   cheek.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));stairGroup.add(cheek);
   const p1=new T.Vector3(.18,.298,z),p2=new T.Vector3(lenSt-.55,heightSt+.24,z),d=p2.clone().sub(p1),m=p1.clone().lerp(p2,.5);
   const slope=piece(stairGroup,new T.BoxGeometry(d.length(),.082,.309),stepCap,m.x,m.y,z);slope.rotation.z=Math.atan2(d.y,d.x);
   piece(stairGroup,new T.BoxGeometry(.416,.078,.31),stepCap,-.02,.292,z);
   const headCap=piece(stairGroup,new T.BoxGeometry(.65,.079,.310),stepCap,lenSt-.245,heightSt+.09,z);
   headCap.rotation.z=-Math.atan2(.27,.65);
  }
  // Slim handhold along the wall: the main boundary railing remains separate from the stair.
  const wallHand=new T.MeshStandardMaterial({color:0x5e625a,roughness:.75,metalness:.29});
  const rod25=(p,q,r)=>{
   const d=q.clone().sub(p),mid=p.clone().lerp(q,.5),m=piece(stairGroup,new T.CylinderGeometry(r,r,d.length(),9),wallHand,mid.x,mid.y,mid.z);
   m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
  };
  const topRails=[];
  for(const t of [.06,.30,.55,.80,.96]){
   const x=footLen+(lenSt-footLen-headLen)*t,y=.29+heightSt*t,z=-halfSt-.13;
   const lo=new T.Vector3(x,y,z),hi=lo.clone().add(new T.Vector3(0,.66,0));
   rod25(lo,hi,.014);topRails.push(hi);
  }
  for(let j=1;j<topRails.length;j++)rod25(topRails[j-1],topRails[j],.023);
  stairGroup.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  bakeStaticDetails(stairGroup);

  // KartaView 1571501/47–49: separate the low warm paving, wall toe and the green upper terrace.
  // Atmospheric colour variation is procedural; the DOP continues underneath outside this patch.
  const courtGrass24=streetMaterial('grass_path_2',2.24,.47,0x939871);
  const chapelStone24=streetMaterial('concrete_pavers',1.64,.52,0xc0ad95);
  const chapelGravel24=streetMaterial('rock_wall_02',1.33,.50,0xaba38b);
  // DOP20 grass perimeter on the south forecourt. The former diagonal ran
  // through the middle of the meadow and exposed the generic heightfield.
  const terracePoly24=[[53.63,-52.58],[53.06,-51.45],[54.02,-50.50],[56.69,-49.17],
    [61.86,-48.04],[67.40,-48.04],[71.04,-49.36],[74.09,-51.07],[77.15,-51.90],
    [79.61,-51.64],[80.43,-55.95],[81.86,-61.66],[83.19,-66.95],[84.24,-70.60],[83.3,-71.94],
    [84.73,-75.12],[85.85,-76.38],[86.96,-80.68],[88.06,-84.97],[88.88,-88.52],[85.32,-89.87],[79.0,-93.45],
    [69.18,-89.93],[63.13,-82.49],[58.33,-76.7],[54.35,-69.98],[58.22,-63.38],
    [56.31,-60.73],[54.59,-56.56]];
  const tg24=terrainCover(terracePoly24,.078,(x,z)=>[x/2.24,-z/2.24]);
  const tone24=[],p24=tg24.attributes.position;
  for(let i=0;i<p24.count;i++){
   const x=p24.getX(i),z=p24.getZ(i),w=.87+.07*Math.sin(x*.71+z*.49)+.055*Math.cos(z*.39-x*.21);
   tone24.push(w*.98,w,Math.min(1,w*.92));
  }
  tg24.setAttribute('color',new T.Float32BufferAttribute(tone24,3));courtGrass24.vertexColors=true;
  const lawn24=new T.Mesh(tg24,courtGrass24);lawn24.receiveShadow=true;lawn24.name='St. Blasius · begrünte obere Terrasse';streetGroup.add(lawn24);
  // Parcel out the remaining exposed heightfield. Every material uses the
  // SAME clipped terrain triangles and low base lift so road, path, step,
  // bed and wall details above it keep their separate geometry and grades.
  const wholeCourt42=[[31.5,-47],[31.7,-68.5],[35.8,-73.5],[34.4,-83.3],[33,-89.3],
    [43,-90.1],[54.5,-90.1],[63,-94.5],[64,-101],[77,-100.5],[89,-99.1],[94.7,-100.04],
    [91.1,-89.7],[87.15,-75.5],[84.25,-62.8],[81.9,-51.3],[77,-47.0]];
  const garden42=[[34.18,-85.20],[35.81,-88.19],[38.51,-88.66],[41.39,-87.52],[43.67,-86],[46.15,-85.47],
    [47.86,-86.15],[50.08,-88.43],[52.07,-88.31],[52.34,-85.20],[50.11,-82.23],[48.19,-80.45],
    [46.88,-78.49],[44.47,-77.49],[42.27,-76.91],[40.19,-78.03],[37.91,-79.26],[35.24,-81.39]];
  const northGravel42=[[60.4,-94],[63.5,-101.4],[76.5,-102],[80.5,-97.5],[77.8,-91.5],
    [70.8,-90.6],[66.5,-90.0]];
  const northWalk42=[[38.4,-89.9],[44.2,-90.4],[50.3,-90.75],[58.2,-90.8],[61.3,-92.1],[62.5,-91.2],
    [59,-89.5],[51.8,-89.5],[44.7,-88.85],[38.4,-88.4]];
  const westHard42=[[30.6,-47],[30.4,-71],[36.2,-72.6],[44.1,-70.3],[48.6,-68.9],[53.7,-67.35],
    [53.3,-63.4],[51.6,-62.5],[52,-57.7],[54.5,-51.2],[54.7,-46.5]];
  const under42=new T.Group();under42.name='Kirchhof · parzellierte Bodenflächen';grade32.add(under42);
  const materials42=[
   ['Wiese',courtGrass24.clone()],
   ['Baum- und Gartenboden',streetMaterial('grass_path_2',2.24,.47,0x858760)],
   ['Kieszufahrt',streetMaterial('gravel_58',1.61,.64,0xe3d8c7)],
   ['Weg am Nordrand',streetMaterial('concrete_pavers',1.68,.56,0xc4b49e)],
   ['Westplatz und Zugang',streetMaterial('asphalt_04',3.3,.51,0xbcb2a4)],
  ];
  materials42[0][1].vertexColors=false;
  const byParcel42=materials42.map(()=>[]);
  const parcel42=(x,z)=>contains28(x,z,northWalk42)?3:contains28(x,z,northGravel42)?2:
   contains28(x,z,garden42)?1:contains28(x,z,westHard42)?4:0;
  const terrain42=terrainCover(wholeCourt42,.046,()=>[0,0]),p42=terrain42.attributes.position;
  function paint42(a,b,c,depth){
   const ia=parcel42(a[0],a[2]),ib=parcel42(b[0],b[2]),ic=parcel42(c[0],c[2]);
   const center=parcel42((a[0]+b[0]+c[0])/3,(a[2]+b[2]+c[2])/3);
   if(depth>0&&(ia!==ib||ib!==ic||ic!==center)){
    const half=(p,q)=>p.map((v,i)=>(v+q[i])*.5),ab=half(a,b),bc=half(b,c),ca=half(c,a);
    paint42(a,ab,ca,depth-1);paint42(ab,b,bc,depth-1);paint42(ca,bc,c,depth-1);paint42(ab,bc,ca,depth-1);return;
   }
   byParcel42[center].push(...a,...b,...c);
  }
  for(let i=0;i<p42.count;i+=3){
   const v=j=>[p42.getX(j),p42.getY(j),p42.getZ(j)];
   paint42(v(i),v(i+1),v(i+2),3);
  }
  for(let i=0;i<byParcel42.length;i++){
   const ps=byParcel42[i],uv=[],[label,mat]=materials42[i],unit=mat.userData.meters||1;
   if(!ps.length)continue;
   for(let j=0;j<ps.length;j+=3)uv.push(ps[j]/unit,-ps[j+2]/unit);
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ps,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
   const m=new T.Mesh(g,mat);m.name='Kirchhofgrund · '+label;m.userData.courtSurface=true;m.receiveShadow=true;under42.add(m);
  }
  terrain42.dispose();

  // Repair the toe strip behind the existing footway without projecting the aerial strip or rail shadow.
  const toe24=sidewalkBack.slice(0,7);
  const toeBack24=[[79.89,-51.4],[80.79,-56.09],[82.29,-61.75],[83.55,-67.00],[84.95,-71.2],[86.07,-76.55],[87.41,-80.95],[88.62,-85.15],[89.35,-88.41],[90.84,-89.78]];
  patch32('Kirchhof · Streifen am Mauerfuß',[...toe24,...toeBack24.slice().reverse()],walkBase32,chapelStone24);
  // Bridge the final few feet at both thresholds. Blend the DGM only at the
  // landing, keeping the courtyard grade unchanged away from the stairs.
  function landingBlend32(end,target,radius,lift){
   return (x,z)=>{
    const original=h(x,z)+lift,m=Math.max(0,1-Math.hypot(x-end.x,z-end.y)/radius),q=m*m*(3-2*m);
    return T.MathUtils.lerp(original,target,q);
   };
  }
  const upperHeight32=landingBlend32(bSt,baseSt+heightSt+.003,2.25,curbRise);
  patch32('Kirchhof · Weg zwischen Kirche und oberem Podest',
    [...walkSeam32,[54.15,-67.23],...churchWalkSouth32.slice(1),...churchWalkNorth32.slice().reverse(),
    [51.5,-72.00],[49.39,-71.28],[47.55,-69.78]],curbRise,lawnStone32,upperHeight32);
  // Construct both stair links from the stair axes, not from loosely placed
  // polygons. The first slabs match the landing heights exactly.
  const perp34=new T.Vector2(-dSt.y,dSt.x);
  const stairXY34=(root,along,side)=>[root.x+dSt.x*along+perp34.x*side,root.y+dSt.y*along+perp34.y*side];
  const upperY34=baseSt+heightSt+.002;
  const landingWidth34=halfSt+.085;
  const upperJoin34=[stairXY34(bSt,.85,-landingWidth34),stairXY34(bSt,.85,landingWidth34)];
  const upperSq34=[stairXY34(bSt,-.55,-landingWidth34),...upperJoin34,stairXY34(bSt,-.55,landingWidth34)];
  const landingSurface38=patch32('Kirchhof · durchgehendes oberes Podest',upperSq34,.205,chapelStone24,()=>upperY34);
  // Turn only beyond the cheeks, then join the south walk across its full width.
  const upperPath34=[upperJoin34[0],[79.95,-74.22],[80.03,-73.38],[79.48,-72.25],[78.36,-70.67],
    [77.32,-70.03],[76.92,-69.15],[78.08,-68.56],[79.22,-69.44],[80.37,-70.54],
    [81.38,-72.01],[81.86,-73.40],upperJoin34[1]];
  // The bend overlaps part of the plateau; the paving bed is slightly
  // recessed so those two real top faces do not occupy the same plane.
  const upperRouteY34=(x,z)=>T.MathUtils.lerp(upperHeight32(x,z),upperY34-.005,T.MathUtils.smoothstep(-z,70.2,73.75));
  const pathSurface38=patch32('Kirchhof · Weg vom oberen Podest zur Kirche',upperPath34,.205,lawnStone32,upperRouteY34);
  // Stitch the shoulder to the actual triangulated surface boundary.
  // Independently resampling the analytic height left gaps where the DGM
  // clips the top triangles, and a wall across the shared top made a dark seam.
  function landSide38(name,poly,surface,skip,shoulder){
   const ps=[],uv=[],p=surface.geometry.attributes.position;
   const winding=Math.sign(poly.reduce((sum,[x,z],i)=>{
    const [u,v]=poly[(i+1)%poly.length];return sum+x*v-u*z;
   },0));
   for(let j=0;j<poly.length;j++){
    if(skip.includes(j))continue;
    const [xa,za]=poly[j],[xb,zb]=poly[(j+1)%poly.length],dx=xb-xa,dz=zb-za,l=Math.hypot(dx,dz);
    const nx=winding*dz/l,nz=-winding*dx/l;
    const miter=(u,v)=>{
     const n=Math.hypot(u,v),ax=u/n,az=v/n;
     const denom=1+nx*ax+nz*az;
     return denom>.36?[(nx+ax)/denom,(nz+az)/denom]:[nx,nz];
    };
    const [xp,zp]=poly[(j+poly.length-1)%poly.length],[xn,zn]=poly[(j+2)%poly.length];
    const left=miter(winding*(za-zp),-winding*(xa-xp));
    const right=miter(winding*(zn-zb),-winding*(xn-xb));
    const found=new Map();
    for(let i=0;i<p.count;i++){
     const x=p.getX(i),z=p.getZ(i),t=((x-xa)*dx+(z-za)*dz)/(l*l);
     if(t>=-1e-5&&t<=1+1e-5&&Math.abs((x-xa)*nx+(z-za)*nz)<.00003)
      found.set(Math.round(t*1e5),[t,x,p.getY(i),z]);
    }
    const items=[...found.values()].sort((a,b)=>a[0]-b[0]);
    const sections=items.map(([t,x,y,z])=>{
     const width=shoulder(Math.max(0,Math.min(1,t)),j);
     const u=x+T.MathUtils.lerp(left[0],right[0],t)*width;
     const v=z+T.MathUtils.lerp(left[1],right[1],t)*width;
     // Keep the outside edge buried, even if the lawn rises above paving.
     const bottom=Math.min(terrainHeight(u,v)-.045,y-.015);
     return [[x,y,z,t*l,0],[u,bottom,v,t*l,Math.hypot(width,y-bottom)]];
    });
    const emit=(a,b,c)=>{
     for(const [x,y,z,u,v] of winding>0?[a,c,b]:[a,b,c]){
      ps.push(x,y,z);uv.push(u/1.42,v/1.42);
     }
    };
    for(let i=1;i<sections.length;i++){
     const [a,b]=sections[i-1],[c,d]=sections[i];
     emit(b,d,a);emit(d,c,a);
    }
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(ps,3));
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
   const material=lawnStone32.clone();material.side=T.DoubleSide;
   const mesh=new T.Mesh(geo,material);mesh.name=name;mesh.receiveShadow=true;grade32.add(mesh);
  }
  landSide38('Kirchhof · Einfassung des oberen Podests',upperSq34,landingSurface38,[1,3],()=>0);
  landSide38('Kirchhof · geschlossene Wegflanke',upperPath34,pathSurface38,[upperPath34.length-1],
   (t,j)=>(j===0?t:j===upperPath34.length-2?1-t:1)*.34);
  const footNear34=stairXY34(aSt,-.18,0),footFar34=stairXY34(aSt,-1.92,0);
  const footOutline34=[stairXY34(aSt,.28,-halfSt),stairXY34(aSt,-1.92,-1.07),
     stairXY34(aSt,-1.92,1.07),stairXY34(aSt,.28,halfSt)];
  patch32('Kirchhof · ebener Anschluss am Treppenfuß',footOutline34,.183,chapelStone24,(x,z)=>{
   const d=Math.hypot(x-footNear34[0],z-footNear34[1]),w=1-T.MathUtils.smoothstep(d,.27,Math.hypot(footFar34[0]-footNear34[0],footFar34[1]-footNear34[1]));
   return T.MathUtils.lerp(h(x,z)+.183,baseSt+.003,w);
  });
  const zDrive60=(x,z)=>T.MathUtils.lerp(walkAt41(x,z),h(x,z)+curbRise,T.MathUtils.smoothstep(blendEdge60(z)-x,0,1.35));
  const drivewayNorth60=[[91.4,-97.55],[85.4,-97.74],[79.71,-97.06],[72.88,-96.01]];
  const driveway60=patch32('Kirchhof · nördliche Zufahrt',
    [...northEntryEdge32,...drivewayNorth60,[67.15,-95.31],[62.52,-93.53],
      [65.6,-90.83],[68.93,-90.76],[73.65,-90.73],[76.36,-90.59],[79.9,-90.45],[83.38,-90.14],[87.48,-89.35]],curbRise,asphalt3,zDrive60);
  driveway60.userData.sharedEdge60=join60;

  const verge60=patch32('Kirchhof · nördlicher Grünsaum',
    [[73.0,-103.4],[76.7,-106.7],[84.6,-102.0],[90.8,-101.0],[94.0,-98.70],[92.9,-98.15],
      join60.at(-1),...drivewayNorth60],.193,courtGrass24.clone(),
    (x,z)=>{
     let dist=Infinity;
     for(let i=1;i<drivewayNorth60.length;i++){
      const [a,b]=drivewayNorth60[i-1],[c,d]=drivewayNorth60[i],dx=c-a,dz=d-b;
      const t=T.MathUtils.clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);
      dist=Math.min(dist,Math.hypot(x-a-dx*t,z-b-dz*t));
     }
     return T.MathUtils.lerp(zDrive60(x,z)-.009,h(x,z)+.123,T.MathUtils.smoothstep(dist,0,1.03));
    });
  const mow60=verge60.geometry.attributes.position,greens60=[];
  for(let i=0;i<mow60.count;i++){
   const x=mow60.getX(i),z=mow60.getZ(i),t=.88+.07*Math.sin(x*1.711+z*.914)+.035*Math.sin((x-z)*3.3);
   greens60.push(t*1.03,t,t*.93);
  }
  verge60.geometry.setAttribute('color',new T.Float32BufferAttribute(greens60,3));
  verge60.material.vertexColors=true;

  // Low unrailed concrete boundary seen north of the driveway. Three pieces
  // at slightly different grades; approximate dimensions from panorama/DOP.
  const lowWall60=new T.Group();lowWall60.name='Nördliche Zufahrt · dreiteilige Betonmauer';grade32.add(lowWall60);
  const joints60=[[76.8,-105.8],[81.3,-104.5],[85.6,-103.3],[89.5,-103.0]];
  const wallTone60=[0xbab5a8,0xa7a599,0xbfb9ad];
  for(let i=0;i<3;i++){
   const [x,z]=joints60[i],[X,Z]=joints60[i+1],D=Math.hypot(X-x,Z-z),dx=(X-x)/D,dz=(Z-z)/D;
   const at=(u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v],side=.133,bevel=.024;
   const aa=at(.028,0),bb=at(D-.028,0),Y=(h(...aa)+h(...bb))*.5+[.34,.40,.31][i];
   const floor=Math.min(h(...aa),h(...bb),h(...at(D*.5,-side)))-.15;
   const Q=(u,y,v)=>{const [cx,cz]=at(u,v);return [cx,y,cz];};
   const verts=[],uv=[];
   function face(a,b,c,d){for(const p of [a,b,c,a,c,d]){verts.push(...p);uv.push((p[0]*dx+p[2]*dz)/1.44,p[1]/1.24);}}
   const lo=.028,hi=D-.028,mid=Y-bevel;
   const pts=[Q(lo,floor,-side),Q(hi,floor,-side),Q(hi,mid,-side),Q(lo,mid,-side),Q(lo,Y,-side+bevel),Q(hi,Y,-side+bevel),Q(hi,Y,side-bevel),Q(lo,Y,side-bevel),Q(lo,mid,side),Q(hi,mid,side),Q(lo,floor,side),Q(hi,floor,side)];
   for(const [a,b,c,d] of [[0,1,2,3],[3,2,5,4],[4,5,6,7],[7,6,9,8],[8,9,11,10],[0,3,8,10],[3,4,7,8],[1,11,9,2],[2,9,6,5],[0,10,11,1]])face(pts[a],pts[b],pts[c],pts[d]);
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
   const m=streetMaterial('plastered_wall',1.44,.35,wallTone60[i]);const o=new T.Mesh(g,m);o.name='Betonsegment '+(i+1)+' · gefaste Oberkante';o.receiveShadow=true;o.castShadow=true;lowWall60.add(o);
  }

  // Setts undulate with the same granite rill below, and taper at both
  // ends to avoid cutting the uninterrupted roadway or trip hazards.
  const setts60=[], palette60=[0xa8a297,0xa29d94,0xaea698,0xaaa79c,0x918d85,0xb1a99e].map(c=>new T.Color(c));
  for(let s=5;s<sidewalkRoad.length-1;s++){
   const [ax,az]=sidewalkRoad[s],[bx,bz]=sidewalkRoad[s+1],[cx,cz]=gutterInner32[s],[dx,dz]=gutterInner32[s+1];
   const L=Math.hypot(bx-ax,bz-az),N=Math.ceil(L/.147),angle=-Math.atan2(bz-az,bx-ax);
   for(let j=0;j<N;j++)for(let row=0;row<5;row++){
    const t=(j+.26+(row%2)*.34)/N,w=(row+.52)/5;
    const A=T.MathUtils.lerp(ax,bx,t),B=T.MathUtils.lerp(az,bz,t),C=T.MathUtils.lerp(cx,dx,t),D=T.MathUtils.lerp(cz,dz,t);
    const x=T.MathUtils.lerp(A,C,w),z=T.MathUtils.lerp(B,D,w),span=Math.hypot(C-A,D-B)/5;
    if(z> -87.75||z< -98.36)continue;
    setts60.push([x,z,gutterAt41(x,z)+.006,angle,L/N*.88,span*.86,palette60[(j*19+row*7+s)%palette60.length]]);
   }
  }
  const gran60=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({roughness:.94,normalMap:graniteGutter32.normalMap,normalScale:new T.Vector2(.17,.17)}),setts60.length),ob60=new T.Object3D();
  for(const [i,[x,z,Y,angle,len,w,tint]] of setts60.entries()){
   ob60.position.set(x,Y,z);ob60.rotation.set(0,angle,0);ob60.scale.set(len,.037,w);ob60.updateMatrix();gran60.setMatrixAt(i,ob60.matrix);gran60.setColorAt(i,tint);
  }
  gran60.name='Einfahrt Kirchhof · granitene Pflasterrinne in fünf Reihen';gran60.computeBoundingSphere();gran60.receiveShadow=true;grade32.add(gran60);
  // Entry to the second, paved apron seen to the right of the churchyard
  // island, not another public road. Low offsets follow the same DGM cells.
  const pad61=new T.Group();pad61.name='Hauptstraße · Vorplatz neben der Kirchhofzufahrt';grade32.add(pad61);
  const westInner61=[[96.9,-99.7],[98.1,-104.4],[100.8,-113.9]];
  const westOuter61=westInner61.map(([x,z],i)=>[x-(i<2?1.64:1.55),z-.11]);
  function atZ61(z,line){
   const [a,b]=z>=line[1][1]?line.slice(0,2):line.slice(1,3);
   return a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]);
  }
  const zs61=[-100.15,-100.35,-100.57,-100.8,-101.25,-101.7,-102.45,-103.2,-103.60,-103.82,-104.04,-104.26,-104.48];
  const mouth61=zs61.map(z=>[atZ61(z,westOuter61),z]);
  const step61=z=>.187-.063*T.MathUtils.smoothstep(-z,100.15,101.05)*(1-T.MathUtils.smoothstep(-z,103.62,104.48));
  const edgeGreen61=[[84.6,-102.0],[90.8,-101.0],[94.0,-98.70]];
  const paverOutline61=[...edgeGreen61,[94.70,-100.04],...mouth61,
   [96.43,-105.56],[96.30,-107.03],[94.80,-108.70],[91.00,-110.9],[87.0,-110.7],[86.6,-107.5],[88.3,-104.8]];
  function edgeDist61(x,z,line){
   let best=Infinity;
   for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[c,d]=line[i],dx=c-a,dz=d-b;
    const t=T.MathUtils.clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);
    best=Math.min(best,Math.hypot(x-a-dx*t,z-b-dz*t));
   }
   return best;
  }
  const mainMat61=streetMaterial('setts_61',1.13,.53,0xdedbd4);
  function pave61(name,outline,mat,lift,grade){
   const u=mat.userData.meters||1;
   const geo=terrainCover(outline,lift,(x,z)=>[(x*.91-z*.415)/u,(-z*.91-x*.415)/u]),pos=geo.attributes.position;
   if(grade)for(let i=0;i<pos.count;i++)pos.setY(i,grade(pos.getX(i),pos.getZ(i)));
   geo.computeVertexNormals();geo.computeBoundingSphere();
   const m=new T.Mesh(geo,mat);m.name=name;m.receiveShadow=true;pad61.add(m);return m;
  }
  function apronY61(x,z){
   const D=edgeDist61(x,z,edgeGreen61),R=edgeDist61(x,z,mouth61),ground=h(x,z);
   return ground+T.MathUtils.lerp(T.MathUtils.lerp(.112,.065,T.MathUtils.smoothstep(D,0,.98)),step61(z),1-T.MathUtils.smoothstep(R,0,1.20));
  }
  const apron61=pave61('Gepflasterter Vorplatz mit abgesenkter Einfahrt',paverOutline61,mainMat61,.065,apronY61);
  apron61.userData.mouth61=mouth61;
  pave61('Heller Kies am Wirtschaftsgebäude',
   [[60.94,-99.6],[63.5,-101.4],[72.0,-102.0],[73.0,-106.5],[72.7,-113.9],[69.6,-117.8],[61.47,-116.19]],
   streetMaterial('gravel_58',1.61,.62,0xddd4c6),.036);
  const bedLine61=[[86.85,-101.73],[88.10,-101.55],[89.55,-101.30],[90.8,-101.0],[91.63,-100.47],[92.35,-100.02],[93.25,-99.28]];
  const bedInside61=[[86.55,-101.06],[88.00,-100.89],[89.30,-100.62],[90.42,-100.32],[91.25,-99.82],[92.02,-99.35],[92.85,-98.90]];
  pave61('Schmales Pflanzbeet an der Pflasterkante',[...bedLine61,...bedInside61.slice().reverse()],
    streetMaterial('gravel_58',1.6,.53,0x9e795c),.145);
  const geo61=new T.BoxGeometry(1,1,1),vp61=new T.Object3D(),stones61=[];
  for(let i=1;i<bedLine61.length;i++){
   const [ax,az]=bedLine61[i-1],[bx,bz]=bedLine61[i],L=Math.hypot(bx-ax,bz-az),n=Math.ceil(L/.31),ang=-Math.atan2(bz-az,bx-ax);
   for(let j=0;j<n;j++){
    const q=(j+.5)/n,x=ax+q*(bx-ax),z=az+q*(bz-az);
    stones61.push([x,z,L/n-.012,ang]);
   }
  }
  const curb61=new T.InstancedMesh(geo61,new T.MeshStandardMaterial({roughness:.90}),stones61.length);
  for(const [i,[x,z,w,a]] of stones61.entries()){
   vp61.position.set(x,apronY61(x,z)+.019,z);vp61.scale.set(w,.091,.113);vp61.rotation.set(0,a,0);vp61.updateMatrix();
   curb61.setMatrixAt(i,vp61.matrix);curb61.setColorAt(i,new T.Color(0x9e9387).multiplyScalar(.82+.21*Math.sin(i*3.3)**2));
  }
  curb61.name='Seitlicher Einzeiler aus Bordsteinen';curb61.receiveShadow=true;curb61.computeBoundingSphere();pad61.add(curb61);
  const cap61=new T.Group();cap61.name='Runder Deckel im gepflasterten Vorplatz';pad61.add(cap61);
  const px=94.78,pz=-103.46,py=apronY61(px,pz);
  cap61.position.set(px,py+.012,pz);
  const drain61=new T.MeshStandardMaterial({color:0x747069,metalness:.28,roughness:.59});
  const disc61=new T.Mesh(new T.CylinderGeometry(.278,.278,.029,32),drain61);cap61.add(disc61);
  const lip61=new T.Mesh(new T.TorusGeometry(.292,.022,6,36),drain61);lip61.rotation.x=-Math.PI*.5;cap61.add(lip61);
  const ridge61=new T.MeshStandardMaterial({color:0x99938c,metalness:.13,roughness:.63});
  for(let i=-3;i<=3;i++){
   const p=i*.055,r=new T.Mesh(new T.BoxGeometry(2*Math.sqrt(.238**2-p*p),.009,.013),ridge61);r.position.set(0,.016,p);cap61.add(r);
  }

  // Distinct clipped shrubs and scattered pale flowers seen at the apron
  // garden edge. Source locations are estimates; large trees are untouched.
  const leaves61=[], flowers61=[];
  function plant61(name,x,z,H,R,phase,n){
   const floor=h(x,z)+.16,f=new T.Group();f.name=name;f.position.set(x,floor,z);pad61.add(f);
   const tw=new T.Mesh(new T.CylinderGeometry(.025,.038,.62*H,9),new T.MeshStandardMaterial({color:0x6a5139,roughness:.92}));
   tw.position.y=.35*H;f.add(tw);
   for(let i=0;i<n;i++){
    const t=(i+.45)/n,a=i*2.399963+phase,r=R*(1-t*.91)**.68*(.79+.15*Math.sin(i*73.61)**2);
    leaves61.push([x+Math.cos(a)*r*.77,floor+.07+t*H,z+Math.sin(a)*r*.77,.10+r*.34,.12+r*.22,.087+r*.32,a,new T.Color(0x568139).multiplyScalar(.67+.36*Math.sin(i*7.6+phase)**2)]);
   }
  }
  plant61('Formschnitt an der Vorplatzecke',91.12,-99.05,1.18,.54,3.8,84);
  plant61('Kleiner Formschnitt neben dem Beet',92.34,-99.06,.90,.41,7.2,68);
  for(let i=0;i<9;i++){
   const u=i/8,x=88.82+1.66*u,z=-100.55+.28*u,base=h(x,z)+.16;
   for(let j=0;j<9;j++){
    const a=2.399963*j+i*.74,r=.08+.15*Math.sin(j*5.2+i)**2;
    leaves61.push([x+Math.cos(a)*r,base+.10+.048*j,z+Math.sin(a)*r,.095,.067,.095,a,new T.Color(j%2?0x537043:0x68834c)]);
   }
   if(i%2!==0)continue;
   for(let k=0;k<8;k++){
    const a=k*2.399963+i,rad=.11*np0(k);
    flowers61.push([x+Math.cos(a)*rad,base+.29+.052*Math.sin(a),z+Math.sin(a)*rad,.041,.035,.043,a,new T.Color(i%4?0xf0ede1:0xe6d6c5)]);
   }
  }
  function np0(k){return Math.sqrt((k+.5)/8);}
  function batches61(name,data,geom){
   const o=new T.InstancedMesh(geom,new T.MeshStandardMaterial({roughness:.94}),data.length);
   for(const [i,[x,y,z,rx,ry,rz,a,c]] of data.entries()){
    vp61.position.set(x,y,z);vp61.scale.set(rx,ry,rz);vp61.rotation.set(.16*Math.sin(a),a,-.27*Math.cos(a));vp61.updateMatrix();o.setMatrixAt(i,vp61.matrix);o.setColorAt(i,c);
   }
   o.name=name;o.computeBoundingSphere();o.receiveShadow=true;pad61.add(o);
  }
  batches61('Kleine Blattgruppen am Vorplatz',leaves61,new T.IcosahedronGeometry(1,1));
  batches61('Helle Blüten im Randbeet',flowers61,new T.IcosahedronGeometry(1,0));

  // Small scattered stone edging visible at the path and garden embankment.
  const edgeRough24=new T.MeshStandardMaterial({color:0x938f86,roughness:.95});
  const edgeRock24=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),edgeRough24,49);
  const rockPose24=new T.Object3D();
  for(let i=0;i<49;i++){
   const d=i/48,x=74.08+d*8.15+.035*Math.sin(i*2.9),z=-70.59-d*2.73+.095*Math.sin(d*3.4),y=h(x,z);
   rockPose24.position.set(x,y+.087,z);rockPose24.rotation.set(.066*i,.43*i,.098*i);
   rockPose24.scale.set(.09+.014*(i%4),.065+.012*(i%5),.084+.016*(i%5));rockPose24.updateMatrix();edgeRock24.setMatrixAt(i,rockPose24.matrix);
  }
  edgeRock24.receiveShadow=true;edgeRock24.castShadow=true;streetGroup.add(edgeRock24);
  // Aug 2023 panorama: a raised, fan-paved apron between the steps, the rail
  // wall and the lower roadside gutter. Positions fitted to the DOP20 outline.
  const court28=new T.Group();court28.name='St. Blasius · Vorplatz mit Bogenpflaster';streetGroup.add(court28);
  const lip28=[[87.27,-73.22],[88.34,-77.43],[89.65,-82.41],[91.02,-86.91],[91.30,-88.06]];
  const back28=[[85.93,-73.48],[86.10,-76.29],[87.36,-80.67],[88.55,-85.01],[89.64,-88.46]];
  const outline28=[...lip28,...back28.slice().reverse()];
  const grass28=[[88.48,-80.89],[89.55,-81.24],[90.94,-86.71],[90.70,-87.64],[89.61,-87.80],[88.45,-84.90]];
  const treeBed34=[[86.60,-76.64],[87.32,-76.79],[87.89,-77.28],[87.86,-78.18],[87.28,-78.59],[86.69,-78.20],[86.52,-77.55]];
  function contains28(x,z,path){
   let hit=false;
   for(let i=0,j=path.length-1;i<path.length;j=i++){
    const [a,b]=path[i],[c,d]=path[j];
    if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit;
   }
   return hit;
  }
  // Keep the apron as one gentle fall along the road, not one small bump
  // under each stone. Fade to the measured lower ends at the stair and drive.
  const courtGrade32=(x,z)=>{
   const t=T.MathUtils.clamp((-73.22-z)/14.84,0,1),edge=87.27+4.03*t;
   const raise=.19*T.MathUtils.smoothstep(t,0,.115)*(1-T.MathUtils.smoothstep(t,.88,1));
   const cross=.115*T.MathUtils.clamp((edge-x)/1.9,0,1);
   return Math.max(h(x,z)+.041,T.MathUtils.lerp(11.273,10.936,t)+raise+cross);
  };
  function surface28(poly,mat,extra,name){
   const geo=terrainCover(poly,.205,(x,z)=>[x/1.3,-z/1.3]),p=geo.attributes.position;
   for(let i=0;i<p.count;i++)p.setY(i,courtGrade32(p.getX(i),p.getZ(i))+extra);
   geo.computeVertexNormals();geo.computeBoundingSphere();
   const mesh=new T.Mesh(geo,mat);mesh.name=name;mesh.receiveShadow=true;court28.add(mesh);return mesh;
  }
  const grout28=streetMaterial('concrete_pavers',1.3,.53,0x948673);
  surface28(outline28,grout28,0,'Pflasterbett mit Niveauübergängen');
  surface28(grass28,courtGrass24,.023,'Grüninsel am Kirchhofvorplatz');
  surface28(treeBed34,courtGrass24,.023,'Kirchhof · Erdbeet für den Solitärbaum');
  const poses28=[],temp28=new T.Object3D();
  const stoneSize28=.095;
  for(let fan=0;fan<9;fan++){
   const cx=83.7+fan*.32,cz=-71.65-fan*1.98;
   for(let row=8;row<81;row++){
    const r=row*.102,na=Math.ceil(Math.PI*r/.106);
    for(let i=0;i<na;i++){
     const a=-Math.PI*.5+(i+.50+((row&1)?.18:-.18))*Math.PI/na;
     const x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;
     if(Math.abs(z-cz)>.987||!contains28(x,z,outline28)||contains28(x,z,grass28)||contains28(x,z,treeBed34))continue;
     // Keep the entire cell off the lawn and inside the stone boundary.
     if(![[.064,0],[-.064,0],[0,.064],[0,-.064]].every(([dx,dz])=>contains28(x+dx,z+dz,outline28)&&!contains28(x+dx,z+dz,grass28)&&!contains28(x+dx,z+dz,treeBed34)))continue;
     const k=fan*131+row*23+i;
     temp28.position.set(x,courtGrade32(x,z)+.005+.0012*Math.sin(k*21.1),z);
     temp28.rotation.set(.009*Math.sin(k),-a,.011*Math.cos(k));
     temp28.scale.set(stoneSize28*(.92+.065*Math.cos(k)),.024,.098*(.93+.065*Math.sin(k*2)));
     temp28.updateMatrix();poses28.push([temp28.matrix.clone(),k]);
    }
   }
  }
  const setts28=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:0xffffff,roughness:.96}),poses28.length);
  const tones28=[0x998e7b,0xb7a58d,0xaa957a,0x8c7c65,0xa29381,0xa68872,0xc0ad94];
  poses28.forEach(([m,k],i)=>{setts28.setMatrixAt(i,m);setts28.setColorAt(i,new T.Color(tones28[k%tones28.length]));});
  setts28.receiveShadow=true;setts28.name='Einzelne Bogenpflastersteine';court28.add(setts28);
  // Segmented cast-concrete plinth: sloping tops and distinct vertical expansion joints.
  const edge28=streetMaterial('plastered_wall',1.65,.53,0x9c9b8e);
  function plinthFace32(poly){
   const pos=[],uv=[],quad=(a,b,c,d,lo,hi)=>{for(const p of [a,b,c,b,d,c])pos.push(...p);
    uv.push(lo,0,hi,0,lo,.4,hi,0,hi,.4,lo,.4);
   };
   let station=0;
   for(let j=1;j<poly.length;j++){
    const [xa,za]=poly[j-1],[xb,zb]=poly[j],l=Math.hypot(xb-xa,zb-za),n=Math.ceil(l/.17);
    for(let i=0;i<n;i++){
     const x0=T.MathUtils.lerp(xa,xb,i/n),z0=T.MathUtils.lerp(za,zb,i/n);
     const x1=T.MathUtils.lerp(xa,xb,(i+1)/n),z1=T.MathUtils.lerp(za,zb,(i+1)/n);
     quad([x0,h(x0,z0)-.12,z0],[x1,h(x1,z1)-.12,z1],
       [x0,courtGrade32(x0,z0)+.002,z0],[x1,courtGrade32(x1,z1)+.002,z1],
       (station+i*l/n)/1.65,(station+(i+1)*l/n)/1.65);
    }station+=l;
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
   const m=new T.Mesh(g,edge28);m.name='Kirchhof · geschlossene Fassung am Vorplatz';m.receiveShadow=true;court28.add(m);
  }
  plinthFace32(lip28);
  bakeStaticDetails(court28);
  // Driveway plan read from rectified DOP20, transitions checked in Aug 2023
  // street panoramas. Surface follows the same terrain triangles as the road.
  const yard30=new T.Group();yard30.name='Hauptstraße · Hofzufahrt zwischen Wohnhaus und Scheune';streetGroup.add(yard30);
  // One common seam per material boundary. Keep the corner and asphalt
  // separate, but snap adjacent mesh vertices to the same DGM height.
  const grassJoin31=[[62.7,-17.42],[69.35,-16.89],[73.34,-16.52],[76.15,-16.89]];
  const asphaltJoin31=[[76.15,-16.89],[76.63,-15.70],[76.20,-13.80],[75.63,-11.63]];
  const houseEdge31=[[69.16,-10.04],[69.07,-8.60],[65.05,-7.99],[62.07,-8.47],[61.42,-6.11],[59.43,-6.44],[57.21,-4.23],[55.49,-2.14]];
  const apron30=[[54.33,-3.23],[55.33,-7.39],[56.82,-11.18],[57.54,-14.53],[59.7,-17.05],
    ...grassJoin31,...asphaltJoin31.slice(1),[72.35,-10.88],...houseEdge31];
  const grass30=[...grassJoin31,[77.37,-17.49],[78.30,-18.64],[79.41,-21.65],
    [80.23,-25.15],[80.31,-28.86],[78.79,-30.44],[76.20,-30.55],[72.49,-28.3],
    [71.94,-27.07],[61.06,-26.44],[61.67,-22.67]];
  const yardStone30=streetMaterial('concrete_pavers',1.31,.64,0xc0b8a8);
  const patchAsphalt30=streetMaterial('asphalt_04',2.92,.51,0xa9a7a0);
  const yardGrass30=streetMaterial('grass_path_2',2.71,.56,0x939873);
  function yardSurface30(poly,lift,mat,name,angle){
   const c=Math.cos(angle),s=Math.sin(angle),u=mat.userData.meters||1;
   const obj=new T.Mesh(terrainCover(poly,lift,(x,z)=>[(c*x+s*z)/u,(s*x-c*z)/u]),mat);
   obj.receiveShadow=true;obj.name=name;yard30.add(obj);return obj;
  }
  yardSurface30(apron30,.176,yardStone30,'Hof · graues Verbundpflaster',.21);
  const roadApron31=[asphaltJoin31[0],[77.37,-17.49],[78.30,-18.64],[79.27,-18.68],[80.30,-18.14],
    [80.12,-17.20],[79.10,-13.17],[78.33,-11.60],...asphaltJoin31.slice(1).reverse()];
  yardSurface30(roadApron31,.176,patchAsphalt30,'Hof · Asphaltanschluss an die Hauptstraße',.21);
  yardSurface30(grass30,.176,yardGrass30,'Scheunengiebel · gebogene Grünzunge',.45);
  // Exposed pavement edges have a real shoulder down to the terrain; seal
  // the lateral gap that a raised overlay alone leaves at street height.
  const skirtPos31=[],skirtUV31=[];
  const shoulder31=streetMaterial('concrete_pavers',1.31,.55,0xa9a294);
  shoulder31.side=T.DoubleSide;
  function apronShoulder31(poly){
   for(let i=0;i<poly.length;i++){
    const [xa,za]=poly[i],[xb,zb]=poly[(i+1)%poly.length],l=Math.hypot(xb-xa,zb-za),count=Math.ceil(l/.21);
    for(let j=0;j<count;j++){
     const a=j/count,b=(j+1)/count;
     for(const [t,dy] of [[a,.176],[b,.176],[a,-.06],[b,.176],[b,-.06],[a,-.06]]){
      const x=T.MathUtils.lerp(xa,xb,t),z=T.MathUtils.lerp(za,zb,t);
      skirtPos31.push(x,h(x,z)+dy,z);skirtUV31.push(t*l/1.31,dy/1.31);
     }
    }
   }
  }
  apronShoulder31(apron30);
  const skirt31=new T.BufferGeometry();
  skirt31.setAttribute('position',new T.Float32BufferAttribute(skirtPos31,3));
  skirt31.setAttribute('uv',new T.Float32BufferAttribute(skirtUV31,2));skirt31.computeVertexNormals();
  const shoulderMesh31=new T.Mesh(skirt31,shoulder31);
  shoulderMesh31.name='Hof · geschlossene Pflasterflanke';shoulderMesh31.receiveShadow=true;yard30.add(shoulderMesh31);

  const border30=[[75.68,-17.05],[77.24,-17.58],[78.47,-18.60],[79.15,-20.56],[79.77,-23.61],[80.27,-26.86],[80.19,-28.76],[79.54,-30.02],[78.23,-30.78]];
  const concrete30=streetMaterial('plastered_wall',1.42,.61,0xaaa79a);
  const top30=streetMaterial('rock_wall_02',1.31,.51,0xaaa899);
  const curbCurve30=new T.CatmullRomCurve3(border30.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal');
  const curbSegments30=43;
  for(let i=0;i<curbSegments30;i++){
   const a=curbCurve30.getPointAt(i/curbSegments30),b=curbCurve30.getPointAt((i+1)/curbSegments30);
   const mid=a.clone().lerp(b,.5),span=Math.hypot(b.x-a.x,b.z-a.z),p=(i+.5)/curbSegments30;
   const ht=.14+.25*Math.min(1,p*9,(1-p)*9);
   const slope=Math.atan2(h(b.x,b.z)-h(a.x,a.z),span),angle=-Math.atan2(b.z-a.z,b.x-a.x),ground=h(mid.x,mid.z);
   const gap=(i%7===0)?.013:-.006;
   const rail=piece(yard30,new T.BoxGeometry(span-gap,ht+.15,.265),concrete30,mid.x,ground+(ht-.15)*.5,mid.z);
   rail.rotation.set(0,angle,0);rail.rotateZ(slope);rail.castShadow=rail.receiveShadow=true;
   const cap=piece(yard30,new T.BoxGeometry(span-gap,.051,.276),top30,mid.x,ground+ht,mid.z);
   cap.rotation.set(0,angle,0);cap.rotateZ(slope);cap.castShadow=cap.receiveShadow=true;
  }
  const gutter30=new T.Group();gutter30.name='Hof · gusseiserner Einlauf';yard30.add(gutter30);
  const gx30=70.83,gz30=-13.97;
  gutter30.position.set(gx30,h(gx30,gz30)+.185,gz30);gutter30.rotation.y=.27;
  const iron30=new T.MeshStandardMaterial({color:0x665549,metalness:.52,roughness:.72});
  const grateBed30=new T.MeshStandardMaterial({color:0x28251f,roughness:.92});
  piece(gutter30,new T.BoxGeometry(.37,.015,.49),grateBed30,0,-.008,0);
  for(const z of [-.24,.24])piece(gutter30,new T.BoxGeometry(.41,.028,.032),iron30,0,.005,z);
  for(const x of [-.19,.19])piece(gutter30,new T.BoxGeometry(.034,.028,.485),iron30,x,.005,0);
  for(let i=0;i<9;i++)piece(gutter30,new T.BoxGeometry(.38,.022,.021),iron30,0,.006,(i-4)*.052);
  bakeStaticDetails(yard30);
  // DOP20 shows a distinct grass–hardstanding margin at the north side of
  // the entrance. The exact edging material and joint spacing are not resolved.
  // Place the edging on the grass side of the existing surveyed-outline seam.
  {
   const edging=new T.Group();
   edging.name='Hof · schmale Wiesenkante';
   yard30.add(edging);
   const paver=streetMaterial('concrete_pavers',1.31,.64,0xaaa79c);
   paver.side=T.DoubleSide;
   for(let j=1;j<grassJoin31.length;j++){
    const [x0,z0]=grassJoin31[j-1], [x1,z1]=grassJoin31[j];
    const dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz),n=Math.ceil(L/.42);
    const at=(d,w)=>[x0+(dx*d+dz*w)/L,z0+(dz*d-dx*w)/L];
    for(let i=0;i<n;i++){
     const a=L*i/n+.012,b=L*(i+1)/n-.012;
     const footprint=[at(a,.012),at(b,.012),at(b,.107),at(a,.107)];
     const tile=new T.Mesh(terrainCover(footprint,.186,(x,z)=>[x/1.31,-z/1.31]),paver);
     tile.receiveShadow=true;
     edging.add(tile);
    }
   }
   bakeStaticDetails(edging);
  }
  const iron=new T.MeshStandardMaterial({color:0x323535,metalness:.68,roughness:.43});
  const diffuser=new T.MeshStandardMaterial({color:0xc9bb93,emissive:0x594e32,emissiveIntensity:.13,roughness:.52});
  // Individual lantern from the visible silhouette in the 2008 church photograph.
  const lamp=new T.Group();lamp.name='Kirchhofleuchte · Südaufnahme 2008';lamp.position.set(79.4,h(79.4,-62.9)+.06,-62.9);streetGroup.add(lamp);
  piece(lamp,new T.CylinderGeometry(.062,.105,.27,12),iron,0,.135,0);
  piece(lamp,new T.CylinderGeometry(.030,.049,3.46,12),iron,0,1.9,0);
  piece(lamp,new T.CylinderGeometry(.091,.036,.13,12),iron,0,3.63,0);
  piece(lamp,new T.CylinderGeometry(.19,.084,.29,16),diffuser,0,3.8,0);
  piece(lamp,new T.LatheGeometry([[0,0],[.202,0],[.219,.026],[.126,.065],[0,.084]].map(([x,y])=>new T.Vector2(x,y)),24),iron,0,3.95,0);
  // Parish noticeboard: its own custom frame and two supports, no invented text.
  const board=new T.Group();board.name='Aushangkasten · Südaufnahme 2008';board.position.set(73.55,h(73.55,-63.65),-63.65);board.rotation.y=-.23;streetGroup.add(board);
  const timber=new T.MeshStandardMaterial({color:0x514b3c,roughness:.88}), backing=new T.MeshStandardMaterial({color:0x777b70,roughness:.7,metalness:.04});
  for(const x of [-.40,.40])piece(board,new T.BoxGeometry(.088,1.74,.094),timber,x,.87,0);
  piece(board,new T.BoxGeometry(.98,.77,.1),timber,0,1.43,0);
  piece(board,new T.BoxGeometry(.86,.64,.036),backing,0,1.43,.059);
  piece(board,new T.BoxGeometry(1.05,.08,.23),timber,0,1.85,.01).rotation.x=.1;
  const paper=new T.MeshStandardMaterial({color:0xd9d3ba,roughness:1});
  piece(board,new T.BoxGeometry(.25,.34,.009),paper,-.22,1.46,.08);
  piece(board,new T.BoxGeometry(.26,.22,.009),paper,.15,1.42,.082).rotation.z=.055;
  // Hauptstraße / Hintere Straße: northward continuation tied to the previous section.
  const westNorth=[[96.9,-99.7],[98.1,-104.4],[100.8,-113.9],[102.8,-120.7],[104.2,-125.9],[107.6,-135.4],[110.8,-145.9]];
  const eastNorth=[[106.4,-98.6],[107.65,-103.7],[110.2,-111.1],[112.7,-118.5],[114.3,-123.9],[117.55,-133.7],[120.6,-144.25]];
  const northRoad39=streetGroup.children.length;
  pavement(westNorth,eastNorth,.12,asphalt3);
  streetGroup.children[northRoad39].name='Hauptstraße Nord · Fahrbahn';
  const westFoot=westNorth.map(([x,z],i)=>[x-(i<2?1.64:1.55),z-.11]);
  const eastFoot=eastNorth.map(([x,z],i)=>[x+(i===2?1.45:1.72),z+.12]);
  const footInner61=[westNorth[0],...zs61.map(z=>[atZ61(z,westInner61),z]),...westNorth.slice(2)];
  const footOuter61=[westFoot[0],...mouth61,...westFoot.slice(2)];
  patch32('Hauptstraße Nord · westlicher Gehweg mit abgesenkter Einfahrt',[...footInner61,...footOuter61.slice().reverse()],.187,walkStone,(x,z)=>h(x,z)+step61(z));
  curbSection41(footInner61,(x,z)=>h(x,z)+.12,(x,z)=>h(x,z)+step61(z));
  // Both carriageways share the exact DOP20-derived mouth edge and lift.
  // Stop the raised east sidewalk at each corner rather than bridging the street.
  const northJunction39=streetGroup.children.length;
  groundPoly([eastNorth[2],eastNorth[3],[117.2,-116.7],[130,-114.9],[149,-113.8],[154,-113.2],[154,-107.5],[145,-107.6],[130,-108.65],[117,-108.6]],.12,asphalt3);
  streetGroup.children[northJunction39].name='Hintere Straße · ebene Einmündung';
  const northInside39=[eastNorth[3],[117.2,-116.7]];
  const southInside39=[eastNorth[2],[117,-108.6]];
  // Short corner returns; no assertion that a full sidewalk runs down the side road.
  // The return polygons are separate from the north/south through-sidewalks.
  for(const [inner,outer,label] of [
   [eastNorth.slice(0,3),[...eastFoot.slice(0,2),[111.04,-109.55]],'Süd'],
   [eastNorth.slice(3),[[114.30,-119.12],...eastFoot.slice(4)],'Nord'],
   [northInside39,[[114.30,-119.12],[117.18,-118.00]],'Eckrücklauf Nord'],
   [southInside39,[[111.04,-109.55],[116.70,-107.18]],'Eckrücklauf Süd'],
  ]){
   const start=streetGroup.children.length;
   pavement(inner,outer,.153,pavers);
   streetGroup.children[start].name='Hintere Straße · Gehweg '+label;
   edgeWall(inner,.12,.153,curb);
   streetGroup.children[start+1].name='Hintere Straße · Bord '+label;
  }
  // Distinct driveway surfaces and curb returns at the junction, read in DOP20 and KartaView #51/#53.
  const courtStone=streetMaterial('concrete_pavers',2.24,.58,0xb7b2a7);
  const granite=streetMaterial('rock_wall_02',1.31,.53,0xab9f90);
  const lowerGarden=[[103.4,-82.18],eastPaved[6],eastPaved[7],eastPaved[8],[106.09,-95.35],[123.6,-91.28],[128.4,-90.22],[127.9,-85.7],[119,-83.9],[112.2,-82.5],[108.4,-81.9]];
  groundPoly(lowerGarden,.158,courtStone);
  const vehicleThreshold=[[107.2,-103.7],[110.2,-111.1],[111.87,-110.64],[110.56,-107.48],[110.18,-103.12]];
  groundPoly(vehicleThreshold,.174,walkStone);
  const westMiter=[[94.96,-108.35],[96.52,-110.64],[98.41,-111.59],[99.63,-111.43],[100.4,-110.9],[100.17,-108.13],[98.43,-106.98]];
  groundPoly(westMiter,.199,courtStone);
  edgeWall([[94.96,-108.35],[96.52,-110.64],[98.41,-111.59]],.105,.199,granite);
  // Individual corner lamp, visible in the July 2019 approach to Hintere Straße.
  const cLamp=new T.Group();cLamp.name='Straßenleuchte an der Hinteren Straße';
  cLamp.position.set(113.8,h(113.8,-119.2)+.052,-119.2);cLamp.rotation.y=.35;streetGroup.add(cLamp);
  const cMetal=new T.MeshStandardMaterial({color:0x52564f,metalness:.39,roughness:.63});
  piece(cLamp,new T.CylinderGeometry(.047,.063,4.14,12),cMetal,0,2.088,0);
  piece(cLamp,new T.CylinderGeometry(.076,.087,.33,12),cMetal,0,.165,0);
  const cbend=new T.CatmullRomCurve3([[0,4.10,0],[0,4.54,0],[-.12,4.78,0],[-.38,4.88,0],[-.65,4.76,0],[-.77,4.58,0],[-.77,4.44,0]].map(a=>new T.Vector3(...a)));
  const cTube=new T.Mesh(new T.TubeGeometry(cbend,24,.027,9,false),cMetal);cLamp.add(cTube);
  const cShade=new T.LatheGeometry([[0,.20],[.085,.14],[.119,.022],[.177,-.018],[.188,-.047],[.158,-.064]].map(a=>new T.Vector2(...a)),24);
  piece(cLamp,cShade,cMetal,-.773,4.396,0);
  const frosted=piece(cLamp,new T.SphereGeometry(.142,16,10),diffuser,-.773,4.331,0);frosted.scale.y=.57;
  cLamp.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  // Individual timber fence and dormered house from the freely reusable July 2019 reference.
  const home=new T.Group();home.name='Hintere Straße · Südfront nach KartaView 1577017/819';
  home.position.set(116.16,10.33,-125.38);home.rotation.y=-Math.atan2(11.39,27.4);streetGroup.add(home);
  const oak=new T.MeshStandardMaterial({color:0x79705b,roughness:.93}), red=new T.MeshStandardMaterial({color:0x753839,roughness:.86});
  const brick=new T.MeshStandardMaterial({color:0x84554b,roughness:.98}),sill=new T.MeshStandardMaterial({color:0xe1dcd0,roughness:.93});
  const glass2=new T.MeshStandardMaterial({color:0x555d5d,roughness:.33,metalness:.06});
  for(const [x,y,w,ht,state] of [[2.3,1.58,1.32,1.21,true],[2.43,4.87,1.36,1.23,false],[7.98,4.69,1.82,1.87,true]]){
   const inset=piece(home,new T.BoxGeometry(w+.115,ht+.11,.12),sill,x,y,.095);
   const glazing=piece(home,new T.BoxGeometry(w-.12,ht-.13,.035),glass2,x,y,.166);
   if(state){
    piece(home,new T.BoxGeometry(.045,ht,.04),sill,x,y,.201);
    for(const dir of [-1,1])piece(home,new T.BoxGeometry(.41,ht,.075),red,x+dir*(w+.41)*.50,y,.159);
   }else piece(home,new T.BoxGeometry(w-.10,ht-.13,.05),red,x,y,.204);
   piece(home,new T.BoxGeometry(w+.22,.086,.30),sill,x,y-ht*.535,.19);
  }
  const balconyDeck=piece(home,new T.BoxGeometry(4.05,.20,1.24),sill,8.0,3.54,.61);
  balconyDeck.name='Hintere Straße · Balkonplatte';
  // Detail the existing railing envelope as open ironwork, not as the old
  // opaque side boxes. Exact rod sections and fasteners are approximations.
  const balconyRail=new T.InstancedMesh(new T.CylinderGeometry(.019,.019,1,6),red,52);
  balconyRail.name='Hintere Straße · offenes Balkongeländer';
  const bm=new T.Object3D();
  function railBar39(i,x,z,tilt){
   bm.position.set(x,4.06,z);bm.scale.set(1,.83,1);bm.rotation.set(0,0,tilt);
   bm.updateMatrix();balconyRail.setMatrixAt(i,bm.matrix);
  }
  for(let i=0;i<34;i++)railBar39(i,6.11+i*.116,1.20,i%2?.13:-.13);
  for(const [side,x] of [[0,6.05],[1,9.95]]){
   for(let i=0;i<9;i++)railBar39(34+side*9+i,x,.16+i*.113,0);
   for(const y of [3.65,4.50])piece(home,new T.BoxGeometry(.046,.044,1.20),red,x,y,.61);
   for(const z of [.055,1.20])piece(home,new T.BoxGeometry(.052,.88,.052),red,x,4.07,z);
   // Each existing support returns into its own ground height.
   const s=new T.Vector3(x,0,1.08).applyAxisAngle(new T.Vector3(0,1,0),home.rotation.y).add(home.position);
   const foot=Math.min(3.35,h(s.x,s.z)-home.position.y-.035);
   piece(home,new T.CylinderGeometry(.064,.064,3.54-foot,8),red,x,(3.54+foot)*.5,1.08);
  }
  home.add(balconyRail);
  for(const y of [3.65,4.50])piece(home,new T.BoxGeometry(3.91,.045,.045),red,8.0,y,1.20);
  // The KartaView photo shows a projecting shed dormer with three lights.
  // Local LoD2 at the front is y=8.93, rising to 9.95 at the rear;
  // the old box was under the tile plane and only a brown sliver showed.
  const dormer=new T.Group();dormer.name='Südliche Dachgaube';dormer.position.set(7.85,8.93,-1.7);home.add(dormer);
  const dormTrim=new T.MeshStandardMaterial({color:0x68392c,roughness:.79});
  const dormTiles=streetMaterial('roof_tiles_14',1.45,.62,0x76504a);
  const dormCheek=streetMaterial('plastered_wall',1.8,.37,0xf1e8d5);
  for(const x of [-1.33,1.33]){
   const outline=new T.Shape();
   outline.moveTo(0,-.12);outline.lineTo(1.59,.88);outline.lineTo(1.59,1.51);outline.lineTo(0,1.20);outline.closePath();
   const cheek=new T.Mesh(new T.ExtrudeGeometry(outline,{depth:.13,bevelEnabled:false}),dormCheek);
   cheek.rotation.y=Math.PI/2;cheek.position.x=x-.065;dormer.add(cheek);
   piece(dormer,new T.BoxGeometry(.22,1.19,.18),dormTrim,x,.59,.041);
  }
  piece(dormer,new T.BoxGeometry(2.46,.21,.21),dormTrim,0,.098,.054);
  piece(dormer,new T.BoxGeometry(2.46,.23,.22),dormTrim,0,1.10,.055);
  const sashWidth=.71;
  for(let i=-1;i<=1;i++){
   const x=i*.76;
   piece(dormer,new T.BoxGeometry(sashWidth,.77,.038),glass2,x,.60,.028);
   for(const g of [-1,1]){
    piece(dormer,new T.BoxGeometry(.051,.84,.095),sill,x+g*.355,.60,.087);
    piece(dormer,new T.BoxGeometry(.76,.051,.095),sill,x,.60+g*.403,.087);
   }
   piece(dormer,new T.BoxGeometry(.71,.036,.088),sill,x,.46,.085);
  }
  piece(dormer,new T.BoxGeometry(2.47,.062,.27),sill,0,.168,.085);
  const dormRoof=piece(dormer,new T.BoxGeometry(3.12,.12,1.81),dormTiles,0,1.405,-.78);dormRoof.rotation.x=.186;
  piece(dormer,new T.BoxGeometry(3.13,.098,.082),dormTrim,0,1.21,.102);
  // KartaView 1577017/819 (05.07.2019): timber pickets above a continuous
  // dark plinth. Keep the existing alignment; the photo does not locate a gate.
  const northFence39=new T.Group();northFence39.name='Hintere Straße · geländefolgender Lattenzaun';home.add(northFence39);
  home.updateWorldMatrix(true,false);
  const fenceGrade39=(x,z)=>{
   const p=home.localToWorld(new T.Vector3(x,0,z));
   return h(p.x,p.z)-p.y;
  };
  const fenceZ39=2.52, fenceStart39=.40, fenceEnd39=12.80;
  const cutFence=new T.InstancedMesh(new T.BoxGeometry(.088,.88,.065),oak,50),fenceTmp=new T.Object3D();
  cutFence.name='Hintere Straße · 50 Holzlatten';
  for(let i=0;i<50;i++){
   const x=.56+i*.247;
   fenceTmp.position.set(x,fenceGrade39(x,fenceZ39)+.60,fenceZ39);
   fenceTmp.scale.set(1,.99+Math.sin(i*3.4)*.035,1);fenceTmp.updateMatrix();cutFence.setMatrixAt(i,fenceTmp.matrix);
  }
  northFence39.add(cutFence);
  const fencePositions39=[],fenceIndices39=[];
  const baseDepth39=.18,steps39=Math.ceil((fenceEnd39-fenceStart39)/.22);
  for(let i=0;i<=steps39;i++){
   const x=T.MathUtils.lerp(fenceStart39,fenceEnd39,i/steps39);
   const a=fenceZ39-baseDepth39/2,b=fenceZ39+baseDepth39/2;
   const ya=fenceGrade39(x,a),yb=fenceGrade39(x,b);
   fencePositions39.push(x,ya-.09,a,x,ya+.16,a,x,yb+.16,b,x,yb-.09,b);
   if(i){
    const j=(i-1)*4,k=i*4;
    for(let n=0;n<3;n++)fenceIndices39.push(j+n,j+n+1,k+n+1,j+n,k+n+1,k+n);
   }
  }
  const last39=steps39*4;
  fenceIndices39.push(0,3,2,0,2,1,last39,last39+1,last39+2,last39,last39+2,last39+3);
  const baseGeo39=new T.BufferGeometry();
  baseGeo39.setAttribute('position',new T.Float32BufferAttribute(fencePositions39,3));
  baseGeo39.setIndex(fenceIndices39);baseGeo39.computeVertexNormals();
  const base39=new T.Mesh(baseGeo39,new T.MeshStandardMaterial({color:0x585852,roughness:.98}));
  base39.name='Hintere Straße · dunkler Zaunsockel';northFence39.add(base39);
  const posts39=[.48,3.58,6.72,9.8,12.76];
  for(const x of posts39)piece(northFence39,new T.BoxGeometry(.14,.99,.14),oak,x,fenceGrade39(x,2.53)+.61,2.53);
  for(let i=1;i<posts39.length;i++){
   const x0=posts39[i-1],x1=posts39[i],y0=fenceGrade39(x0,2.49),y1=fenceGrade39(x1,2.49);
   for(const y of [.35,.85]){
    const rail=piece(northFence39,new T.BoxGeometry(Math.hypot(x1-x0,y1-y0),.06,.044),oak,(x0+x1)/2,y+(y0+y1)/2,2.49);
    rail.rotation.z=Math.atan2(y1-y0,x1-x0);
   }
  }
  bakeStaticDetails(northFence39);
  home.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  // Continue the road profile south from the Kirchhof instead of dropping back to an aerial decal.
  const westSouth=[[81.1,-33.5],[78.4,-22.3],[73.1,-1.7],[69.8,10.8],[66.4,17.1],[58.3,25.9],[50.1,34.4],[40.6,42.4],[31.7,51.4],[20.6,61.25],[9.1,72.4]];
  const eastSouth=[[87.2,-33.5],[84.3,-20.4],[79.25,-.6],[75.4,13.3],[71.7,20.7],[63.2,29.9],[55.2,38.2],[45.5,46.6],[36.45,55.55],[25.5,65.6],[14.49,77.0]];
  pavement(westSouth,eastSouth,.12,asphalt3);
  const westVerge=westSouth.map(([x,z],i)=>[x-(i<2?1.52:1.55),z-(i<3?.2:.73)]);
  const eastVerge=eastSouth.map(([x,z],i)=>[x+(i>=2&&i<=5?1.93:1.55),z+(i<3?.22:.72)]);
  pavement(westSouth,westVerge,.154,walkStone);
  edgeWall(westSouth,.12,.154,curb);
  // Joint per DOP20, intersecting the same edge as the detailed Hauptstraße.
  const bachNorth36=[74.25,15.60],bachSouth36=[68.53,24.13];
  pavement([...eastSouth.slice(0,4),bachNorth36],[...eastVerge.slice(0,4),[75.35,15.70]],.157,pavers);
  pavement([bachSouth36,...eastSouth.slice(5)],[[69.70,24.68],...eastVerge.slice(5)],.157,pavers);
  edgeWall([...eastSouth.slice(0,4),bachNorth36],.12,.157,curb);
  edgeWall([bachSouth36,...eastSouth.slice(5)],.12,.157,curb);
  const bach36=new T.Group();bach36.name='Bachstraße · offene Einmündung';streetGroup.add(bach36);
  const northBach36=[bachNorth36,[76.30,17.20],[79.2,19.65],[82.4,20.72],[86.6,22.07],
    [92.9,24.77],[99.62,27.50],[104.42,28.82],bachCut44[0]];
  const southBach36=[bachSouth36,[74.15,26.80],[80.10,28.09],[86.30,28.90],[92.10,30.31],
    [99.29,33.75],[105.16,35.88],bachCut44[1]];
  const lane36=[...northBach36,...southBach36.slice().reverse(),eastSouth[4]];
  const bachMat36=streetMaterial('asphalt_04',3.65,.57,0xc3bdb0);
  const bg36=terrainCover(lane36,.12,(x,z)=>[x/3.65,-z/3.65]);
  const laneMesh36=new T.Mesh(bg36,bachMat36);laneMesh36.name='Bachstraße · Asphalt bis zur Hauptstraße';laneMesh36.receiveShadow=true;bach36.add(laneMesh36);
  const end44=roadEnds43.get(bachWest44)?.find(e=>e.name==='Bachstraße')?.rib;
  if(end44){
   const [n0,s0]=bachCut44,[n1,s1]=end44;
   const mix=(p,q,t)=>[T.MathUtils.lerp(p[0],q[0],t),T.MathUtils.lerp(p[1],q[1],t)];
   const dist=([x,z],[a,b])=>Math.abs((b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0]))/Math.hypot(b[0]-a[0],b[1]-a[1]);
   const pos=[],uv=[];
   for(let i=0;i<16;i++){
    const a=mix(n0,n1,i/16),b=mix(s0,s1,i/16),c=mix(n0,n1,(i+1)/16),d=mix(s0,s1,(i+1)/16);
    const g=terrainCover([a,c,d,b],0,(x,z)=>[x/3.65,-z/3.65]),v=g.attributes.position.array;
    for(let k=0;k<v.length;k+=3){
     const x=v[k],z=v[k+2],aa=dist([x,z],bachCut44),bb=dist([x,z],end44);
     const t=T.MathUtils.smoothstep(aa/(aa+bb),0,1);
     pos.push(x,v[k+1]+T.MathUtils.lerp(.12,roadLift35,t),z);uv.push(x/3.65,-z/3.65);
    }
    g.dispose();
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
   const mesh=new T.Mesh(g,bachMat36);mesh.receiveShadow=true;mesh.name='Bachstraße · Fahrbahn bis ans Brückendeck';bridgeApproaches44.add(mesh);
  }
  const edgeGreen36=[[74.2,27.2],[80.10,28.09],[86.30,28.90],[89.60,29.72],[87.45,30.83],[83.60,30.17],[81.72,31.23],[79.05,31.97],[76.20,31.21]];
  groundPoly(edgeGreen36,.12,streetMaterial('grass_path_2',2.12,.55,0x899166));
  groundPoly([[98.98,27.23],[104.81,8.52],[114.60,13.07],[122.12,18.18],[122.65,35.05],bachCut44[0],[104.42,28.82],[99.62,27.50]],
    .12,streetMaterial('asphalt_02',3.15,.52,0xc6c0b3));
  const deck36=new T.Group();deck36.name='Bachstraße · runder Schachtdeckel';bach36.add(deck36);
  const coverX36=94.4,coverZ36=29.1;
  deck36.position.set(coverX36,h(coverX36,coverZ36)+.131,coverZ36);
  const cast36=new T.MeshStandardMaterial({color:0x695949,roughness:.89,metalness:.43});
  const recess36=new T.MeshStandardMaterial({color:0x4d423a,roughness:.98});
  piece(deck36,new T.CylinderGeometry(.294,.294,.026,34),cast36,0,0,0);
  const rim36=new T.Mesh(new T.TorusGeometry(.288,.016,8,36),recess36);rim36.rotation.x=-Math.PI*.5;rim36.position.y=.011;deck36.add(rim36);
  for(let n=-4;n<=4;n++)piece(deck36,new T.BoxGeometry(2*Math.sqrt(.258*.258-(n*.049)**2),.011,.010),recess36,0,.019,n*.049);
  bakeStaticDetails(bach36);
  // DOP20: pale shoulder tapers on the south side of the Bachstraße entrance.
  // Plan alignment is from the orthophoto; individual joints and edge height are estimates.
  // The actual carriageway and its adjoining pavement mesh are not moved or resampled.
  {
   const shoulder38=new T.Group();
   shoulder38.name='Bachstraße · heller Saum an der Grünzunge';
   bach36.add(shoulder38);
   const blocks38=streetMaterial('concrete_pavers',1.45,.29,0xcbc8bb);
   const skim38=new T.MeshStandardMaterial({color:0x9c988c,roughness:.98,side:T.DoubleSide});
   // The inner edge stays just landward of southBach36. Its section matches
   // the two plan segments before/after [80.10,28.09] and ends before the house.
   const stations38=[[74.95,27.031,.15],[76.20,27.302,.35],[78.24,27.745,.45],
     [80.10,28.147,.46],[81.86,28.377,.42],[83.73,28.621,.29],[85.18,28.810,.08]];
   for(let i=1;i<stations38.length;i++){
    const [xa,za,wa]=stations38[i-1],[xb,zb,wb]=stations38[i],d=Math.hypot(xb-xa,zb-za);
    const at=(f,s)=>[T.MathUtils.lerp(xa,xb,f),T.MathUtils.lerp(za,zb,f)+s];
    const bedPoly=[at(0,0),at(1,0),at(1,wb),at(0,wa)];
    const mortar=new T.Mesh(terrainCover(bedPoly,.126,(x,z)=>[x,-z]),skim38);
    mortar.receiveShadow=true;shoulder38.add(mortar);
    const count=Math.ceil(d/.224);
    for(let n=0;n<count;n++){
     const a=(n+.016)/count,b=(n+.984)/count;
     const w0=T.MathUtils.lerp(wa,wb,a),w1=T.MathUtils.lerp(wa,wb,b);
     const footprint=[at(a,.006),at(b,.006),at(b,w1-.007),at(a,w0-.007)];
     const sett=new T.Mesh(terrainCover(footprint,.137,(x,z)=>[x/1.45,-z/1.45]),blocks38);
     sett.receiveShadow=true;shoulder38.add(sett);
    }
   }
   bakeStaticDetails(shoulder38);
  }
  const bed=[[79.0,12.7],[81.3,5.1],[83.65,-4.75],[85.1,-12.1]];
  wallStrip(bed.map(([x,z],i)=>[x,z,[.13,.14,.18,.16][i]]),false);
  // Distinct curved street lamp from the 2019 KartaView sequence, actual fixture outline.
  const southLamp=new T.Group();southLamp.name='Gebogene Straßenleuchte · Südabschnitt';
  southLamp.position.set(82.65,h(82.65,-1.7)+.09,-1.7);southLamp.rotation.y=-.23;streetGroup.add(southLamp);
  piece(southLamp,new T.CylinderGeometry(.043,.061,4.29,11),iron,0,2.145,0);
  piece(southLamp,new T.CylinderGeometry(.08,.105,.29,10),iron,0,.14,0);
  const curve2=new T.CatmullRomCurve3([[0,4.24,0],[0,4.69,0],[-.16,4.9,0],[-.39,4.92,0],[-.62,4.73,0],[-.626,4.52,0]].map(a=>new T.Vector3(...a)));
  const arc2=new T.Mesh(new T.TubeGeometry(curve2,21,.028,8,false),iron);southLamp.add(arc2);
  piece(southLamp,new T.LatheGeometry([[0,.20],[.057,.196],[.094,.12],[.149,.035],[.19,0],[.174,-.049]].map(a=>new T.Vector2(...a)),18),iron,-.628,4.50,0);
  const yellowGlass=new T.MeshStandardMaterial({color:0xbbaa84,roughness:.5});
  const globe2=piece(southLamp,new T.SphereGeometry(.162,14,9),yellowGlass,-.628,4.43,0);globe2.scale.y=.48;
  southLamp.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  // East shoulder: narrow, individual stone setts bordering the asphalt (KartaView #50/#51).
  const yards=[],joints=new T.MeshStandardMaterial({color:0x827e70,roughness:.99});
  const curbTop=[0x969185,0xaaa18e,0x8c8a83,0x9f9b88,0xb0a99a].map(x=>new T.Color(x));
  for(let i=1;i<eastRoad.length;i++){
   const [x0,z0]=eastRoad[i-1],[x1,z1]=eastRoad[i],len=Math.hypot(x1-x0,z1-z0),dx=(x1-x0)/len,dz=(z1-z0)/len;
   const ex=-dz,ez=dx,stoneRows=5;
   for(let row=0;row<stoneRows;row++)for(let m=0;m<Math.floor(len/.169);m++){
    const d=.055+(m+(row%2)*.5)*.167;if(d>len-.07)continue;
    const jit=Math.sin((i*71+m*13+row*27)*2.19),w=.117*(row+.48)+jit*.006;
    const x=x0+dx*d+ex*w,z=z0+dz*d+ez*w;
    yards.push({x,z,rot:Math.atan2(-dz,dx),c:curbTop[(m+row*3+i*2)%curbTop.length],y:h(x,z)+.155+jit*.005});
   }
  }
  const setts=new T.InstancedMesh(new T.BoxGeometry(.152,.028,.105),joints.clone(),yards.length);
  const local=new T.Object3D();
  for(let i=0;i<yards.length;i++){const p=yards[i];
   local.position.set(p.x,p.y,p.z);local.rotation.set(0,p.rot,0);local.updateMatrix();setts.setMatrixAt(i,local.matrix);
   setts.setColorAt(i,p.c.clone().multiplyScalar(1.63));
  }
  setts.material.color.setHex(0xe4ddca);streetGroup.add(setts);

  // The covers are placed at the visible drainage runs; exact utility coordinates are not surveyed.
  const metalwork=new T.MeshStandardMaterial({color:0x4d4b44,metalness:.36,roughness:.81});
  const darkIron=new T.MeshStandardMaterial({color:0x282926,roughness:.96});
  const drip=new T.Group();drip.name='Straßeneinlauf · einzeln modelliert';drip.position.set(94.64,h(94.64,-56.9)+.181,-56.9);drip.rotation.y=-.28;streetGroup.add(drip);
  piece(drip,new T.BoxGeometry(.35,.03,.62),darkIron,0,0,0);
  for(const x of [-.164,.164])piece(drip,new T.BoxGeometry(.035,.035,.61),metalwork,x,.012,0);
  for(const z of [-.291,.291])piece(drip,new T.BoxGeometry(.35,.035,.036),metalwork,0,.012,z);
  for(let i=0;i<11;i++)piece(drip,new T.BoxGeometry(.302,.034,.024),metalwork,0,.019,-.254+i*.0505);
  const cover=new T.Group();cover.name='Runder Straßenablauf · Mittellinie';cover.position.set(95.37,h(95.37,-81.9)+.127,-81.9);streetGroup.add(cover);
  const coverDisk=piece(cover,new T.CylinderGeometry(.322,.322,.018,36),metalwork,0,0,0);
  const coverRim=new T.Mesh(new T.TorusGeometry(.322,.022,6,40),darkIron);coverRim.rotation.x=-Math.PI*.5;coverRim.position.y=.007;cover.add(coverRim);
  for(let i=-4;i<=4;i++)piece(cover,new T.BoxGeometry(2*Math.sqrt(.275**2-(i*.053)**2),.012,.012),darkIron,0,.012,i*.053);

  // A single irregular asphalt join, rather than a repeating grid of cracks on the new surface.
  const worn=new T.MeshStandardMaterial({color:0x42413a,roughness:.98,side:T.DoubleSide});
  const seam=[[86.95,-49],[87.77,-53],[88.64,-56.2],[89.87,-61],[91.11,-66],[92.68,-72],[94.21,-78],[95.96,-84],[97.65,-90],[99.19,-95]];
  const wide=seam.map(([x,z],i)=>[x+.033+(i%3)*.008,z-.013]);
  pavement(seam,wide,.126,worn);
  // KartaView 1571501/38 and 1577017/804; approximate visual dimensions on LGL footprints.
  const carCourt=[[27.05,66.32],[37.98,56.27],[41.72,57.82],[39.86,61.78],[37.60,64.7],[34.6,70.7],[30.1,74.9],[25.4,74.2],[15.65,78.10],[14.12,77.59],[20.45,70.82]];
  groundPoly(carCourt,.149,streetMaterial('concrete_pavers',1.22,.55,0xe3ddd0));
  const channelGrade=[[15.65,77.95],[20.18,73.43],[24.05,69.80],[29.21,64.76],[35.93,57.86],[37.98,56.27]];
  const channelReturn=channelGrade.map(([x,z])=>[x+.34,z+.52]);
  pavement(channelGrade,channelReturn,.158,pavers);
  const flowerEdge=[[32.14,66.93],[33.36,65.35],[34.85,65.19],[37.01,66.83],[39.1,70.82],[35.46,71.32]];
  groundPoly(flowerEdge,.162,streetMaterial('grass_path_2',2.2,.39,0x7f8359));
  // The earlier paved polygon ran up the elevated garden. Keep only the actual access apron.
  const westDrive=[[20.6,61.25],[25.4,57.37],[22.75,54.14],[19.63,55.55],[17.31,58.48]];
  groundPoly(westDrive,.136,asphalt3);
  edgeWall([[20.6,61.25],[25.4,57.37]],.12,.136,curb);
  const lowGarden=[[16.36,49.29],[20.67,48.3],[27.83,43.58],[30.80,44.01],[32.6,48.28],[27.25,52.9],[21.52,53.35],[17.4,55.08]];
  groundPoly(lowGarden,.09,streetMaterial('grass_path_2',2.03,.39,0x849069));
  // Planter opposite the shelter: aged concrete edge, paving returns and separately modelled gravel.
  const westApron=[[3.8,68.2],[11.52,71.25],[19.1,62.12],[13.74,58.4],[9.18,54.95],[5.16,58.16],[3.46,63.74]];
  groundPoly(westApron,.143,walkStone);
  const frontage=[[.1,74.9],[1.45,69.19],[6.76,62.12],[7.73,58.9],[10.22,57.02],[13.74,58.4],[11.52,71.25],[5.3,76.94],[1.90,81.97]];
  groundPoly(frontage,.119,streetMaterial('grass_path_2',2.45,.42,0x899071));
  const servicePath=[[-2.8,71.53],[-2.20,70.69],[2.99,63.07],[4.07,63.74],[-1.40,71.38],[-2.14,72.05]];
  groundPoly(servicePath,.145,walkStone);
  const oldConcrete=streetMaterial('plastered_wall',1.72,.44,0x939187);
  const westBed=[[8.86,54.04],[12.15,51.25],[15.48,49.70],[15.59,47.02],[11.38,45.27],[6.68,49.48],[6.99,51.56]];
  groundPoly(westBed,.19,streetMaterial('grass_path_2',2.03,.51,0x858765));
  // Individual concrete segments and small dim joints following the three changes in direction.
  const planter=[[8.7,54.94,.37],[12.6,52.45,.49],[16.4,50.89,.51],[16.9,48.45,.70],[16.54,46.6,.68]];
  const baseJoint=new T.MeshStandardMaterial({color:0x66655b,roughness:.96});
  for(let i=1;i<planter.length;i++){
   const [x0,z0,y0]=planter[i-1],[x1,z1,y1]=planter[i];
   const vx=x1-x0,vz=z1-z0,len=Math.hypot(vx,vz),n=Math.ceil(len/.87);
   for(let j=0;j<n;j++){
    const t=(j+.5)/n,x=x0+vx*t,z=z0+vz*t,ht=y0+(y1-y0)*t,ground=h(x,z);
    const p=piece(streetGroup,new T.BoxGeometry(len/n-.009,ht+.12,.29),oldConcrete,x,ground+ht*.5,z);
    p.rotation.y=-Math.atan2(vz,vx);p.castShadow=true;
    const c=piece(streetGroup,new T.BoxGeometry(len/n-.014,.071,.32),curb,x,ground+ht+.002,z);
    c.rotation.y=p.rotation.y;c.castShadow=true;
    if(i===2&&j%2===0){
     const u=piece(streetGroup,new T.BoxGeometry(.012,ht-.08,.003),baseJoint,x-.2,ground+ht*.52,z+.152);
     u.rotation.y=p.rotation.y;
    }
   }
  }
  // Flat gutter material is laid over the same terrain triangles as the existing street.
  const drainLine=[[7.85,72.31],[14.5,65.53],[22.06,59.18],[30.40,51.37],[40.6,42.4]];
  const bandBack=drainLine.map(([x,z])=>[x-.31,z-.27]);pavement(drainLine,bandBack,.124,walkStone);
  const stoneCap=streetMaterial('rock_wall_02',1.33,.60,0x93938a);
  const newLane=[[9.1,72.4],[5.3,76.94],[-3.14,89.87],[-10.5,100.05],[-16.3,111.66]];
  const newLaneEast=[[14.49,77],[11.46,81.97],[2.43,94.1],[-4.8,103.12],[-10.85,114.88]];
  pavement(newLane,newLaneEast,.12,asphalt3);
  const outerLeft=newLane.map(([x,z])=>[x-1.24,z-.81]),outerRight=newLaneEast.map(([x,z])=>[x+1.29,z+.73]);
  pavement(newLane,outerLeft,.154,walkStone);pavement(newLaneEast,outerRight,.157,pavers);
  edgeWall(newLane,.12,.154,curb);edgeWall(newLaneEast,.12,.157,curb);
  // Distinct near objects in frame 37: low timber rail, narrow green verge and one iron cover.
  groundPoly([[22.82,75.2],[24.91,71.9],[29.21,72.59],[33.97,74.05],[33.43,79.70],[29.23,80.03],[24.13,78.33]],.156,walkStone);
  const entryVerge=[[22.6,76.1],[22.75,81.97],[27.5,83.17],[28.24,79.8],[29,76.4]];
  groundPoly(entryVerge,.145,streetMaterial('grass_path_2',1.72,.4,0x939367));
  const roughOak=new T.MeshStandardMaterial({color:0x806e54,roughness:.98});
  const oldOak=new T.MeshStandardMaterial({color:0x574e40,roughness:.93});
  const fencePositions=[[22.64,76.0],[22.29,78.65],[22.52,81.49]];
  const points=fencePositions.map(([x,z])=>new T.Vector3(x,h(x,z)+.64,z));
  for(let i=0;i<points.length;i++){
   const p=points[i],w=[.104,.126,.112][i];
   const leg=piece(streetGroup,new T.CylinderGeometry(w*.83,w,.719,9),i===1?oldOak:roughOak,p.x,p.y-.25,p.z);leg.castShadow=true;
   if(i){const a=points[i-1],len=p.distanceTo(a),c=p.clone().lerp(a,.5);
    const rail=piece(streetGroup,new T.CylinderGeometry(.065,.073,len+.115,9),roughOak,c.x,c.y,c.z);
    rail.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),p.clone().sub(a).normalize());rail.castShadow=true;}
  }
  const capX=8.09,capZ=81.43,capY=h(capX,capZ)+.135;
  const gCover=new T.Group();gCover.name='Südlicher Straßenablauf';streetGroup.add(gCover);gCover.position.set(capX,capY,capZ);
  gCover.rotation.x=Math.atan2(h(capX,capZ+.35)-h(capX,capZ-.35),.70)*-.85;
  gCover.rotation.z=Math.atan2(h(capX+.35,capZ)-h(capX-.35,capZ),.70)*.85;
  piece(gCover,new T.CylinderGeometry(.345,.345,.015,36),darkIron,0,0,0);
  piece(gCover,new T.CylinderGeometry(.301,.301,.020,34),metalwork,0,.006,0);
  for(let j=0;j<20;j++){
   const phi=j/20*Math.PI*2;
   const dash=piece(gCover,new T.BoxGeometry(.035,.011,.061),darkIron,.272*Math.cos(phi),.020,.272*Math.sin(phi));
   dash.rotation.y=-phi;
  }
  const repaired=[[11.18,80.34],[9.6,78.66],[8.93,77.13],[10.49,75.4],[12.35,73.43],[12.18,72.83]];
  pavement(repaired,repaired.map(([x,z],i)=>[x+.023+(i%3)*.008,z-.028]),.125,worn);
  // KartaView 1571501/46, 1577017/811: woven metal fence in front of the hedge.
  const meshLine=[[78.16,14.4],[80.52,6.85],[82.72,-2.62],[84.56,-11.1],[85.18,-13.21]];
  const greyGreen=new T.MeshStandardMaterial({color:0x465557,roughness:.88,metalness:.26});
  const rails19=[];
  const barAt=(p,q,thick)=>{
   const mid=p.clone().lerp(q,.5),d=q.clone().sub(p);
   rails19.push(new T.Matrix4().compose(mid,new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize()),new T.Vector3(thick,d.length(),thick)));
  };
  for(let i=1;i<meshLine.length;i++){
   const [ax,az]=meshLine[i-1],[bx,bz]=meshLine[i],len=Math.hypot(bx-ax,bz-az),n=Math.ceil(len/2.1);
   const p=(u,y)=>{const x=ax+(bx-ax)*u,z=az+(bz-az)*u;return new T.Vector3(x,h(x,z)+y,z);};
   for(let j=0;j<=n*15;j++)barAt(p(j/(n*15),.17),p(j/(n*15),1.08),j%15===0?.049:.012);
   for(let j=0;j<n;j++)for(const y of [.23,.37,.52,.67,.82,.97,1.08])barAt(p(j/n,y),p((j+1)/n,y),y>1?.027:.012);
  }
  const wireFence=new T.InstancedMesh(new T.BoxGeometry(1,1,1),greyGreen,rails19.length);
  for(let i=0;i<rails19.length;i++)wireFence.setMatrixAt(i,rails19[i]);
  wireFence.name='Hauptstraße · Gitterzaun';wireFence.receiveShadow=true;streetGroup.add(wireFence);

  // DOP20 + DGM1 profile separate the uphill track from the low southern annex.
  // Continuous grass bank prevents the coarse aerial slope becoming a bright oversized patch.
  const flint=streetMaterial('rock_wall_02',1.64,.52,0xc0b29b);
  const midGrass=streetMaterial('grass_path_2',2.03,.47,0x939871);
  const bank22=[[91.06,-38.7],[93.42,-46.2],[96.52,-53.8],[99.91,-61.94],[106.60,-65.20],[111.7,-62.12],[110.37,-55.53],[107.51,-48.50],[104.76,-43.1],[99.14,-39.22],[94.79,-36.92]];
  groundPoly(bank22,.082,streetMaterial('grass_path_2',2.63,.43,0x82865e));
  const track19=[[90.62,-38.92],[92.76,-40.12],[94.46,-42.50],[96.44,-46.65],[97.65,-50.12],[99.13,-53.48],[101.10,-56.76],[103.29,-59.52],[104.16,-60.65]];
  function verge19(centres,width,i){
   const b=centres[Math.min(centres.length-1,i+1)],a=centres[Math.max(0,i-1)],p=centres[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
   return [p[0]+width*dz/l,p[1]-width*dx/l];
  }
  const side19=(w)=>track19.map((p,i)=>verge19(track19,typeof w==='function'?w(i):w,i));
  const gravelW22=[2.19,2.1,1.97,1.67,1.54,1.68,1.75,1.95,2.44];
  pavement(side19(i=>gravelW22[i]),side19(i=>-gravelW22[i]),.139,flint);
  pavement(side19(.39).slice(3,8),side19(-.42).slice(3,8),.152,midGrass);
  const hardstand22=[[101.39,-59.70],[102.11,-61.30],[105.99,-62.96],[107.18,-60.51],[103.96,-58.72]];
  groundPoly(hardstand22,.155,flint);
  const gravel22=new T.MeshStandardMaterial({color:0xb8ab96,roughness:.99});
  const loose22=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),gravel22,145);
  const grain22=new T.Object3D();
  for(let i=0;i<145;i++){
   const j=i%8,t=(i*67%149)/149,dx=track19[j+1][0]-track19[j][0],dz=track19[j+1][1]-track19[j][1],l=Math.hypot(dx,dz);
   const v=((i*43%113)/113-.5)*gravelW22[j]*1.8;
   if(Math.abs(v)<.40&&j>2){grain22.scale.setScalar(0);grain22.updateMatrix();loose22.setMatrixAt(i,grain22.matrix);continue;}
   const x=track19[j][0]+dx*t+dz/l*v,z=track19[j][1]+dz*t-dx/l*v;
   grain22.position.set(x,h(x,z)+.142,z);grain22.rotation.set(.013*i,.75*i,.017*i);grain22.scale.set(.025+i%4*.014,.014+i%3*.009,.020+i%5*.011);grain22.updateMatrix();loose22.setMatrixAt(i,grain22.matrix);
  }
  loose22.receiveShadow=true;streetGroup.add(loose22);
  const pavingSide=[[87.26,-33.5],[84.3,-20.4],[79.25,-.6],[75.4,13.3]];
  const pavingOuter=pavingSide.map(([x,z])=>[x-.56,z-.10]);
  pavement(pavingSide,pavingOuter,.124,walkStone);
  const seam19=[[83.66,-30.7],[82.72,-27.48],[81.39,-22.87],[79.02,-15.0],[77.01,-8.97],[76.5,-7.41]];
  pavement(seam19,seam19.map(([x,z],i)=>[x+.026+(i%3)*.008,z-.031]),.126,worn);
  // The earlier screen panels crossed the mapped entry. Aug 2023 shows
  // a low open metal fence set back, on the outside of the north road edge.
  const fence36=new T.Group();fence36.name='Bachstraße · hofseitiger Metallzaun';streetGroup.add(fence36);
  const rail36=new T.MeshStandardMaterial({color:0x52605a,roughness:.68,metalness:.46});
  const posts36=[[79.65,14.18],[79.96,16.0],[80.38,18.31],[82.54,19.16],[85.21,20.16]];
  for(let i=0;i<posts36.length;i++){
   const [x,z]=posts36[i],v=h(x,z);
   piece(fence36,new T.BoxGeometry(.061,.94,.061),rail36,x,v+.47,z);
   if(!i)continue;
   const [ax,az]=posts36[i-1],len=Math.hypot(x-ax,z-az),rot=-Math.atan2(z-az,x-ax);
   const posts=Math.ceil(len/.139),y0=h(ax,az);
   for(const at of [.17,.85]){
    const rb=piece(fence36,new T.BoxGeometry(len,.024,.021),rail36,(ax+x)*.5,(v+y0)*.5+at,(az+z)*.5);
    rb.rotation.y=rot;rb.rotateZ(Math.atan2(v-y0,len));
   }
   for(let j=1;j<posts;j++){
    const t=j/posts,xp=T.MathUtils.lerp(ax,x,t),zp=T.MathUtils.lerp(az,z,t);
    piece(fence36,new T.BoxGeometry(.013,.70,.013),rail36,xp,T.MathUtils.lerp(y0,v,t)+.50,zp);
   }
  }
  fence36.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  bakeStaticDetails(fence36);
  const lampCourt=new T.Group();lampCourt.name='Hauptstraße Südhöfe · Leuchte mit Glasglocke';streetGroup.add(lampCourt);
  lampCourt.position.set(30.35,h(30.35,65.6)+.13,65.6);lampCourt.rotation.y=.72;
  const galvSouth=new T.MeshStandardMaterial({color:0x5c6262,roughness:.65,metalness:.37});
  const globeSouth=new T.MeshStandardMaterial({color:0xcec297,roughness:.42,metalness:.05});
  piece(lampCourt,new T.CylinderGeometry(.040,.050,4.7,12),galvSouth,0,2.35,0);
  piece(lampCourt,new T.CylinderGeometry(.07,.087,.38,12),galvSouth,0,.19,0);
  piece(lampCourt,new T.CylinderGeometry(.062,.062,.105,12),galvSouth,0,4.44,0);
  const topCurve=new T.CatmullRomCurve3([[0,4.69,0],[-.07,5.02,0],[-.32,5.13,0],[-.51,5.02,0],[-.52,4.83,0]].map(q=>new T.Vector3(...q)));
  lampCourt.add(new T.Mesh(new T.TubeGeometry(topCurve,22,.026,8,false),galvSouth));
  piece(lampCourt,new T.LatheGeometry([[0,.19],[.05,.17],[.067,.06],[.16,-.06],[.21,-.10],[.20,-.126]].map(q=>new T.Vector2(...q)),22),galvSouth,-.52,4.70,0);
  piece(lampCourt,new T.SphereGeometry(.182,20,12),globeSouth,-.52,4.57,0).scale.y=.56;
  const boulderGeometry=new T.IcosahedronGeometry(1,2),bg=boulderGeometry.attributes.position;
  for(let j=0;j<bg.count;j++){const x=bg.getX(j),y=bg.getY(j),z=bg.getZ(j),s=1+.10*Math.sin(x*11+z*2)*Math.cos(y*10+z);bg.setXYZ(j,x*s,Math.max(-.68,y*s),z*s);}
  boulderGeometry.computeVertexNormals();
  const rock=piece(streetGroup,boulderGeometry,stoneCap,32.15,h(32.15,66.43)+.40,66.43);
  rock.scale.set(.92,.56,.67);rock.rotation.y=.35;rock.castShadow=true;
  lampCourt.traverse(o=>{if(o.isMesh)o.castShadow=true;});

  // Kirchhof approach in KartaView 1571501/47–48 and 1577017/813–814.
  // Keep the 1 m DGM surface: all ground covers clip to the same triangles as the road.
  const westWalk21=[[28,-40.7],[43,-40.5],[58,-40.76],[68.0,-40.78],[75.4,-40.53],[78.9,-40.30],[81.39,-38.89],[81.1,-33.5]];
  const westBack21=[[28,-39.06],[43,-38.86],[58,-39.10],[68.0,-39.15],[75.0,-38.85],[77.83,-38.70],[79.61,-38.0],[79.58,-33.7]];
  pavement(westWalk21,westBack21,.154,walkStone);
  edgeWall(westWalk21,.12,.154,curb);
  const eRoad21=[[90.3,-43.1],[89.64,-40.7],[88.64,-37.4],[87.2,-33.5]];
  const eBack21=[[92.15,-42.97],[91.81,-40.55],[90.40,-37.25],[89.13,-33.28]];
  pavement(eRoad21,eBack21,.155,pavers);
  edgeWall(eRoad21,.12,.155,curb);
  const stoneRill21=[[94.2,-56.1],[92.5,-50.2],[90.3,-43.1],[89.64,-40.7],[88.64,-37.4],[87.2,-33.5],[84.3,-20.4]];
  const rillOuter21=stoneRill21.map(([x,z])=>[x-.56,z-.10]);
  pavement(stoneRill21,rillOuter21,.125,walkStone);
  const eastBay21=[[89.14,-33.29],[90.39,-37.24],[91.81,-40.55],[96.66,-40.34],[98.15,-37.25],[96.80,-35.12],[94.4,-32.75],[91.04,-30.89],[89.24,-32.00]];
  groundPoly(eastBay21,.137,pavers);
  const grassBay21=[[89.99,-39.94],[91.18,-43.0],[92.54,-46.58],[94.85,-46.92],[96.07,-43.55],[95.48,-41.37],[93.82,-39.65],[92.31,-38.92]];
  groundPoly(grassBay21,.164,streetMaterial('grass_path_2',2.45,.46,0x939873));

  // Short, wedge-shaped retaining edge in front of the Kirchhof slope, separate from the tall wall behind.
  const pl21=[[81.62,-51.31,.064],[82.28,-52.52,.23],[82.80,-54.39,.35],[83.39,-56.56,.38],[84.09,-59.1,.35],[84.96,-62.05,.26],[85.85,-64.7,.07]];
  wallStrip(pl21,false);
  const inner21=pl21.map(([x,z])=>[x-.81,z-.16]);
  groundPoly([...pl21.map(([x,z])=>[x,z]),...inner21.reverse()],.171,streetMaterial('grass_path_2',1.31,.54,0x88936a));
  const lampSt=new T.Group();lampSt.name='Kirchhof · Kreuzungsleuchte mit Warnschild';streetGroup.add(lampSt);
  const lpX=91.29,lpZ=-36.87;lampSt.position.set(lpX,h(lpX,lpZ)+.16,lpZ);
  lampSt.rotation.y=-.23;
  piece(lampSt,new T.CylinderGeometry(.040,.059,4.76,14),galvSouth,.0,2.38,0);
  piece(lampSt,new T.CylinderGeometry(.077,.095,.35,12),galvSouth,.0,.175,0);
  const curveSt=new T.CatmullRomCurve3([[0,4.73,0],[0,4.96,0],[-.11,5.17,0],[-.30,5.22,0],[-.47,5.10,0],[-.53,4.86,0]].map(p=>new T.Vector3(...p)));
  lampSt.add(new T.Mesh(new T.TubeGeometry(curveSt,27,.027,9,false),galvSouth));
  piece(lampSt,new T.LatheGeometry([[0,.18],[.059,.155],[.105,.074],[.176,-.028],[.181,-.078],[.160,-.102]].map(p=>new T.Vector2(...p)),19),iron,-.528,4.80,0);
  const glassSt=piece(lampSt,new T.SphereGeometry(.151,16,11),yellowGlass,-.528,4.695,0);glassSt.scale.y=.48;

  const triangle21=(w,ht)=>{const s=new T.Shape();s.moveTo(-w*.5,0);s.lineTo(w*.5,0);s.lineTo(0,ht);s.closePath();return s;};
  const trafficRed21=new T.MeshStandardMaterial({color:0xc34234,roughness:.63,side:T.DoubleSide});
  const trafficWhite21=new T.MeshStandardMaterial({color:0xe9e8d9,roughness:.54,side:T.DoubleSide});
  const trafficBlack21=new T.MeshStandardMaterial({color:0x242724,roughness:.83});
  const sign21=new T.Group();sign21.name='Warnschild Kreuzung';sign21.position.set(-.04,2.31,.108);lampSt.add(sign21);
  const board21=new T.Mesh(new T.ExtrudeGeometry(triangle21(.714,.628),{depth:.029,bevelEnabled:false}),trafficRed21);sign21.add(board21);
  const enamel21=new T.Mesh(new T.ShapeGeometry(triangle21(.557,.483)),trafficWhite21);enamel21.position.set(0,.054,.032);sign21.add(enamel21);
  piece(sign21,new T.BoxGeometry(.061,.230,.010),trafficBlack21,0,.228,.039);
  piece(sign21,new T.BoxGeometry(.208,.053,.010),trafficBlack21,0,.194,.039);
  for(const yy of [2.41,2.64])piece(lampSt,new T.CylinderGeometry(.057,.057,.024,12),iron,0,yy,0);
  lampSt.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  // Individually shaped white dash strokes at the mouth, matching the reference's intermittent line.
  const marking=new T.MeshStandardMaterial({color:0xd9d8ca,roughness:.90,side:T.DoubleSide});
  const markLine21=[[71.9,-41.58],[74.11,-41.47],[76.1,-41.34],[77.92,-41.10]];
  for(let i=1;i<markLine21.length;i++){
   const [x0,z0]=markLine21[i-1],[x1,z1]=markLine21[i],dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz),nx=-dz/l*.081,nz=dx/l*.081;
   const a=[x0+dx*.17,z0+dz*.17],b=[x0+dx*.69,z0+dz*.69];
   groundPoly([[a[0]+nx,a[1]+nz],[b[0]+nx,b[1]+nz],[b[0]-nx,b[1]-nz],[a[0]-nx,a[1]-nz]],.128,marking);
  }
  const gutterX=87.34,gutterZ=-33.92,gutter21=new T.Group();streetGroup.add(gutter21);
  gutter21.position.set(gutterX,h(gutterX,gutterZ)+.134,gutterZ);gutter21.rotation.y=-.286;
  piece(gutter21,new T.BoxGeometry(.38,.022,.54),darkIron,0,0,0);
  for(let j=0;j<9;j++)piece(gutter21,new T.BoxGeometry(.339,.024,.021),metalwork,0,.012,(j-4)*.053);
  for(const x of [-.173,.173])piece(gutter21,new T.BoxGeometry(.028,.024,.52),metalwork,x,.012,0);

  // Six low evergreens and irregular boulders observed at the white gable's toe.
  const gravelMat=streetMaterial('rock_wall_02',1.45,.29,0x64645b);
  const frost=new T.MeshStandardMaterial({color:0x9ca5a1,roughness:.98});
  const gravelBed=[[98.66,-67.35],[98.93,-69.1],[99.21,-71.05],[99.55,-73.25],[99.79,-75.16],[100.16,-77.45],[100.89,-77.43],[100.54,-75.22],[100.23,-73.14],[99.91,-70.98],[99.65,-69.01],[99.40,-67.23]];
  groundPoly(gravelBed,.172,gravelMat);
  for(const [x,z,r0,aspect,angle] of [[99.20,-69.34,.31,1.44,.45],[99.25,-69.64,.18,1.03,1.79],[99.55,-71.52,.23,1.40,2.4],[100.23,-76.64,.40,1.23,1.14]]){
   const rock=new T.IcosahedronGeometry(r0,0),ps=rock.attributes.position;
   for(let j=0;j<ps.count;j++){const v=ps.getX(j),q=ps.getZ(j);ps.setXYZ(j,v*(1+.11*Math.sin(12*q)),ps.getY(j)*.82,q*aspect);}
   rock.computeVertexNormals();const obj=piece(streetGroup,rock,frost,x,h(x,z)+.23,z);obj.rotation.set(.16,angle,.24);obj.castShadow=true;
  }
  // Distinct silhouettes: an indexed nDOM tree by the path, and a second behind the church.
  // Lower plantings are illustrative, following the overall placement in the 2008 picture.
  const greenery=new T.Group();greenery.name='Kirchhof · individuelle Vegetation';streetGroup.add(greenery);
  const patches=[[43.8,-77.3,9.4,3.8,0x537031,211,5200],[62.8,-85.1,6.6,2.4,0x55713f,627,3900],
   [35.55,-56.21,1.98,.61,0x8b7b3b,3300,1860],[37.18,-55.54,1.67,.61,0x958644,3301,1450],[39.05,-56.63,1.83,.63,0x9a8b41,3302,1580],[39.02,-59.13,.77,.85,0x657040,3303,1230],[43.78,-66.28,.72,1.08,0x556a35,3304,1030],[44.98,-66.55,.62,.65,0x6a7645,3305,720],[44.3,-63.9,3.2,2.25,0x4c652e,301,2300],
   [77.0,-65.50,1.19,.88,0x5c7949,900,930],[78.45,-66.9,1.35,1.14,0x536d40,838,930],[78.55,-69.02,.92,.72,0x587048,946,790],[82.25,-76.30,.55,.49,0x5d7140,805,640],
   [58.0,-64.7,1.42,.84,0x51673e,171,800],[69.8,-65.1,2.24,1.14,0x6a4940,381,1280],
   [76.8,-64.8,1.52,1.1,0x576a36,733,970],[78.3,-62.2,1.26,.78,0x626e39,183,850],
   [79.9,-100.9,8.6,3.8,0x617c40,509,3900],[92.69,-98.72,11.4,4.35,0x486739,763,4800],[93.4,-52.7,11.9,4.65,0x566a34,1051,9200],
   [106.8,-56.63,3.42,1.27,0x666f35,2361,1650],[100.75,-58.29,1.21,.95,0x466331,704,970],[97.1,-54.4,.89,.76,0x667847,681,780],
   [84.15,-67.35,4.85,2.1,0x5c7738,975,3000],[76.5,-27.86,8.45,3.7,0x647b41,3001,5500],[75.54,-21.04,5.25,2.85,0x687947,3002,4200],[73.13,-19.05,1.45,1.52,0x566e36,3003,1200],[78.51,-24.39,1.1,1.02,0x727d47,3004,880],[87.19,-77.65,5.25,2.4,0x687d3b,2801,4200],[89.38,-83.42,4.15,1.92,0x637332,2802,3050],[90.12,-86.90,3.8,1.5,0x6a813d,2803,2470],
   [99.22,-67.95,.58,.42,0x465f31,893,460],[99.44,-70.43,.68,.48,0x49652e,879,570],[99.62,-71.91,.73,.49,0x435f32,131,530],
   [99.91,-74.12,.66,.47,0x526c37,148,570],[100.42,-75.78,.81,.55,0x446131,163,650],[100.66,-77.65,.85,.53,0x536931,175,690],
   [105.40,-97.8,.78,.62,0x4e6636,719,480],[105.81,-99.48,.72,.57,0x476634,722,410],[106.24,-101.36,.81,.63,0x4d6933,725,490],[106.83,-103.43,.88,.61,0x465f32,734,580],
   [34.5,67.0,8.7,1.12,0x4c6030,776,7200],[39.86,60.65,4.5,2.27,0x54723c,834,1800],
   [2.2,69.86,1.31,.86,0x536e39,262,1150],[2.76,67.94,1.22,.91,0x5b7346,281,1050],[4.31,65.5,1.39,.82,0x5b7440,383,970],
   [12.95,50.50,6.0,3.10,0x597044,1091,2400],[9.30,53.36,1.09,.75,0x4c622f,247,820],[15.7,51.82,1.14,.86,0x667347,371,870],
   [78.20,15.56,4.25,1.61,0x57763d,305,2900],[83.85,27.58,8.80,3.55,0x56733c,401,4900],
   [76.41,16.77,.60,.59,0x7d8b45,309,660],[77.13,15.42,.69,.52,0x748843,503,540],
   ...Array.from({length:18},(_,i)=>[79.35+i*.327,12.03-i*1.065,2.79+.31*Math.sin(i*1.72),.66+Math.sin(i*2.15)*.09,0x526d32,2201+i,990])];
  const twig=new T.MeshStandardMaterial({color:0x625441,roughness:.99});
  const foliage=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.9});
  const v=(x,y,z)=>new T.Vector3(x,y,z), tau=Math.PI*2;
  for(const [x,z,height,span,tint,seed,num] of patches){
   let s=seed>>>0;
   const rand=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
   const apronTree=seed>=2801&&seed<=2803;
   const y=apronTree?courtGrade32(x,z):h(x,z),g=new T.Group();g.position.set(x,y+.025,z);greenery.add(g);
   if(apronTree)g.name="Kirchhofvorplatz · Baum "+(seed-2800);
   const branches=[],root=v(0,0,0),tip=v((rand()-.5)*span*.34,height*.84,(rand()-.5)*span*.65);
   function branch(a,b,r0,r1){
    const len=a.distanceTo(b),m=new T.Mesh(new T.CylinderGeometry(r1,r0,len,6),twig);
    m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(v(0,1,0),b.clone().sub(a).normalize());m.castShadow=true;m.receiveShadow=true;g.add(m);
   }
   if(apronTree){
    const lean=seed===2802?1.06:seed===2803?.30:.10;
    tip.x-=lean;tip.z-=lean*.78;
    const knee=v(-lean*.28,height*.34,-lean*.13);
    branch(root,knee,height*.022,height*.016);branch(knee,tip,height*.017,height*.0038);
   }else branch(root,tip,height*.022,height*.0035);
   for(let j=0;j<13;j++){
    const t=.35+j*.045,a=tau*rand()+j*2.399,rr=span*(.32+.52*rand())*Math.sin(t*Math.PI*.85),p=root.clone().lerp(tip,t);
    const q=v(p.x+rr*Math.cos(a),Math.min(height,p.y+height*(.13+.21*rand())),p.z+rr*Math.sin(a));
    branch(p,q,height*(.009-.005*t),height*.0015);branches.push(q);
   }
   if(apronTree){
    // Aerial footprints only; silhouette and shoots are hand-reconstructed.
    const n=seed-2801, lobes=[
     [[-.43,.56,.11],[-.55,.70,-.19],[.32,.52,-.30],[.49,.65,.16],[-.10,.81,.26],[.14,.84,-.31],[.05,.91,.05],[-.44,.81,.31]],
     [[-.64,.56,-.11],[-.42,.66,-.42],[-.34,.83,-.32],[-.60,.91,-.44],[.12,.64,.04],[-.10,.78,.34],[-.56,.75,.19]],
     [[-.26,.63,-.26],[.30,.58,.14],[.37,.74,-.08],[-.19,.79,.34],[-.02,.92,-.10],[-.43,.68,.10]]
    ][n];
    const radius=[.36,.29,.34][n], leaf=[.115,.100,.094][n], depth=[.145,.136,.157][n];
    const pos=[],rgb=[],color=new T.Color(tint);
    for(let i=0;i<num;i++){
     const [a,b,c]=lobes[i%lobes.length],t=rand()*tau,u=2*rand()-1,f=Math.cbrt(rand()),rr=f*Math.sqrt(1-u*u);
     const px=span*(a+radius*rr*Math.cos(t)),py=height*(b+u*f*depth),pz=span*(c+radius*rr*Math.sin(t));
     const l=leaf*(.58+.90*rand()),w=l*(.36+.29*rand()),az=rand()*tau,tilt=(rand()-.48)*1.54;
     const dx=Math.cos(az),dz=Math.sin(az);
     const P=(u0,v0,bend)=>[px+u0*l*dx-v0*w*dz,py+u0*l*tilt+bend*l,pz+u0*l*dz+v0*w*dx];
     const pts=[P(-1,0,0),P(-.46,1,.04),P(.55,.71,-.09),P(1,0,-.17),P(.40,-.68,-.08),P(-.53,-.90,.03)];
     const light=(.77+rand()*.28)*(1+.19*(py/height-.6));
     for(const j of [0,1,2,0,2,3,0,3,4,0,4,5]){
      const [x0,y0,z0]=pts[j];const shade=light*(j===3?1.047:.98);
      pos.push(x0,y0,z0);rgb.push(color.r*shade,color.g*shade,color.b*shade);
     }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();
    const crown=new T.Mesh(geo,foliage);crown.name='Unregelmäßige Blattkrone';crown.castShadow=true;crown.receiveShadow=true;g.add(crown);
    continue;
   }
   const upright=seed===776||seed>=2201&&seed<2219||seed===2361||seed>=3300&&seed<=3302;
   if(upright){
    branches.length=0;
    for(let i=0;i<64;i++){
     const a=i*2.4,t=.07+.85*i/63,d=span*(seed===776?1-t:Math.pow(1-t,.63))*(.66+rand()*.53);
     branches.push(v(Math.cos(a)*d,height*t,Math.sin(a)*d));
    }
   }
   const roundCrown=seed===1051;
   if(roundCrown){
    // Visible solitary tree at the junction: overlapping three-dimensional crown lobes.
    // The total height is retained; the crown shape is an optical approximation.
    branches.length=0;
    for(const [x0,y0,z0,radius] of [[-.20,.77,.07,.63],[-.44,.63,-.17,.54],[.46,.65,-.04,.49],[.15,.88,-.25,.44],[-.14,.90,.30,.42],[.07,.67,.40,.48],[-.24,.63,-.42,.45]]){
     const rootC=v(x0*span,y0*height,z0*span);
     const mid=tip.clone().lerp(rootC,.27);branch(mid,rootC,height*.009,height*.0035);
     for(let j=0;j<20;j++){
      const u1=2*rand()-1,theta1=rand()*tau,d1=Math.cbrt(rand())*radius,cs=Math.sqrt(1-u1*u1);
      branches.push(rootC.clone().add(v(Math.cos(theta1)*cs*d1*span,u1*d1*height*.42,Math.sin(theta1)*cs*d1*span)));
     }
    }
    const barkRim=new T.Mesh(new T.CylinderGeometry(.223,.337,.89,16),twig);barkRim.position.set(.007,.425,-.004);barkRim.castShadow=true;g.add(barkRim);
   }
   const pos=[],rgb=[],color=new T.Color(tint);
   for(let i=0;i<num;i++){
    const p=branches[i%branches.length],a=rand()*tau,u=2*rand()-1,f=Math.cbrt(rand()),rr=Math.sqrt(1-u*u)*f;
    const spread=span*(roundCrown?.30:upright?.48:.20+.13*Math.sin(i%13)),px=p.x+rr*Math.cos(a)*spread,py=p.y+u*f*height*(roundCrown?.11:upright?.05:.22),pz=p.z+rr*Math.sin(a)*spread;
    if(py<height*(upright?.06:.22))continue;
    const L=(.085+.08*rand())*(roundCrown?1.56:height>4?1.35:1),W=L*(.34+rand()*.28),theta=tau*rand(),slope=(rand()-.40)*1.45;
    const dx=Math.cos(theta),dz=Math.sin(theta),offset=v(px,py,pz),axis=v(dx*L,slope*L,dz*L),side=v(-dz*W,0,dx*W);
    const leaf=[offset.clone().sub(axis),offset.clone().add(side),offset.clone().add(axis),offset.clone().sub(side),offset.clone().add(v(0,L*.21,0))];
    for(const j of [0,1,4,1,2,4,2,3,4,3,0,4]){
     const vtx=leaf[j];const light=(.78+f*.42)*(j===4?1.1:1)*(.75+(i%17)*.025);
     pos.push(vtx.x,vtx.y,vtx.z);rgb.push(color.r*light,color.g*light,color.b*light);
    }
   }
   const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geom.computeVertexNormals();
   const crown=new T.Mesh(geom,foliage);crown.castShadow=true;crown.receiveShadow=true;g.add(crown);
  }
  streetGroup.traverse(o=>{if(o.isMesh)o.receiveShadow=true;});
  lamp.traverse(o=>{if(o.isMesh)o.castShadow=true;});board.traverse(o=>{if(o.isMesh)o.castShadow=true;});

 }
 function streetStudy(){
   stopFlight();$('detail').textContent='';
   const portrait=innerWidth<innerHeight,x=portrait?51:45,z=portrait?-39:-38,y=h(x,z);
   camera.fov=portrait?91:62;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
   camera.position.set(x,y+1.79,z);controls.target.set(64,h(64,-68)+(portrait?9.8:8.7),-68);camera.lookAt(controls.target);
   controls.enableDamping=true;openPanel(false);startFlight();
 }
 $('mainView').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=87.0,z=-53.7,y=h(x,z);
  camera.fov=innerWidth<innerHeight?83:58;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+1.80,z);controls.target.set(99,y+2.55,-89);camera.lookAt(controls.target);
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('kirchhofView').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=91.0,z=-45.7,y=h(x,z);
  camera.fov=innerWidth<innerHeight?86:63;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+1.80,z);controls.target.set(70,y+6.85,-72);camera.lookAt(controls.target);
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('northView').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=106.8,z=-110.3,y=h(x,z);
  camera.fov=innerWidth<innerHeight?79:59;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+1.79,z);controls.target.set(123.1,y+4.30,-126.5);camera.lookAt(controls.target);
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 // Based on the two KartaView views; every opening in these two front walls is actual geometry.
 // Measured overall wall envelopes from LoD2. Unmeasured features are fitted to the visible photo.
 // Combine small opaque details within each facade. The geometry is unchanged; this
 // keeps one animated render submission from scaling with every mullion and shutter.
 function bakeStaticDetails(root){
  root.updateMatrixWorld(true);
  for(const anchor of [root,...root.children.filter(o=>o.isGroup)]){
   const inv=anchor.matrixWorld.clone().invert(),clusters=new Map();
   for(const node of [...anchor.children]){
    if(!node.isMesh||node.isInstancedMesh||Array.isArray(node.material)||node.material.transparent||!node.geometry.attributes.normal||!node.geometry.attributes.uv||node.geometry.attributes.color)continue;
    const k=node.material.uuid+':'+Number(node.castShadow)+Number(node.receiveShadow);
    if(!clusters.has(k))clusters.set(k,[]);clusters.get(k).push(node);
   }
   for(const group of clusters.values()){
    if(group.length<4)continue;
    const positions=[],normals=[],coords=[];
    for(const node of group){
     const xform=inv.clone().multiply(node.matrixWorld),reversed=xform.determinant()<0;
     const geometry=node.geometry.index?node.geometry.toNonIndexed():node.geometry.clone();
     geometry.applyMatrix4(xform);
     const {position,normal,uv}=geometry.attributes;
     for(let q=0;q<position.count;q+=3)for(const off of reversed?[0,2,1]:[0,1,2]){
      const i=q+off;positions.push(position.getX(i),position.getY(i),position.getZ(i));normals.push(normal.getX(i),normal.getY(i),normal.getZ(i));coords.push(uv.getX(i),uv.getY(i));
     }
     geometry.dispose();anchor.remove(node);
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));g.setAttribute('uv',new T.Float32BufferAttribute(coords,2));g.computeBoundingSphere();
    const m=new T.Mesh(g,group[0].material);m.castShadow=group[0].castShadow;m.receiveShadow=group[0].receiveShadow;anchor.add(m);
   }
  }
 }
 if(loci['St. Blasius']){
  const wallwork=new T.Group();wallwork.name='Hauptstraße · modellierte Fassaden';scene.add(wallwork);
  const chalk=streetMaterial('plastered_wall',2.45,.31,0xe5dfd1),warm=streetMaterial('plastered_wall',2.7,.26,0xdbd6c3);
  const stoneTrim=new T.MeshStandardMaterial({color:0xbab5a5,roughness:.92});
  const sillMat=new T.MeshStandardMaterial({color:0x9a9384,roughness:.96});
  const recess=new T.MeshStandardMaterial({color:0x545754,roughness:.95,side:T.DoubleSide});
  const pane=new T.MeshStandardMaterial({color:0x5d7071,roughness:.21,metalness:.15,side:T.DoubleSide});
  const roller=new T.MeshStandardMaterial({color:0x74746b,roughness:.78});
  const metal=new T.MeshStandardMaterial({color:0x424542,roughness:.7,metalness:.34});
  const timber2=new T.MeshStandardMaterial({color:0x938271,roughness:.93});
  const boxAt=(g,w,h,d,x,y,z,mat)=>{
   const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);
   m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;
  };
  function section(x,y,z,xe,ze){
   const g=new T.Group();g.position.set(x,y,z);g.rotation.y=-Math.atan2(ze-z,xe-x);
   wallwork.add(g);return g;
  }
  function opening(x,y,w,h,arch=false){
   const p=new T.Path(),l=x-w/2,r=x+w/2;
   p.moveTo(l,y);p.lineTo(r,y);p.lineTo(r,y+h-(arch?w/2:0));
   if(arch)p.absarc(x,y+h-w/2,w/2,0,Math.PI,false);
   else p.lineTo(l,y+h);
   p.lineTo(l,y);p.closePath();return p;
  }
  function shell(g,outline,windows,mat){
   const s=new T.Shape();outline.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();
   for(const [x,y,w,h,type] of windows)s.holes.push(opening(x,y,w,h,type==='arch'));
   const m=new T.Mesh(new T.ExtrudeGeometry(s,{steps:1,depth:.245,bevelEnabled:false,curveSegments:11}),mat);
   m.material.side=T.DoubleSide;
   // Meter-scale UVs: surface material, not a photograph of windows.
   const a=m.geometry.attributes.position,uv=[];
   for(let i=0;i<a.count;i++){uv.push(a.getX(i)/2.45,a.getY(i)/2.45);}
   m.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   m.castShadow=true;m.receiveShadow=true;g.add(m);
  }
  const nave=section(57.4,13.63,-67.97,72.48,-69.14);nave.scale.z=-1;
  const naveTrim=new T.MeshStandardMaterial({color:0xb8b3a5,roughness:.92});
  const naveGlass=new T.MeshStandardMaterial({color:0x47535a,roughness:.26,metalness:.18,side:T.DoubleSide});
  const naveWindows=[2.95,7.23,11.44].map(x=>[x,2.30,1.16,4.40,'arch']);
  shell(nave,[[0,0],[15.125,0],[15.125,8.26],[0,8.32]],naveWindows,chalk);
  for(const [x,y,w,ht] of naveWindows){
   const outline=new T.Shape(opening(x,y,w,ht,true).getPoints(18)),glass=new T.Mesh(new T.ShapeGeometry(outline),naveGlass);
   glass.position.z=.30;nave.add(glass);
   const inner=new T.Path(opening(x,y,w,ht,true).getPoints(18));
   const frame=new T.Shape(opening(x,y-.07,w+.22,ht+.19,true).getPoints(18));frame.holes.push(inner);
   const frameMesh=new T.Mesh(new T.ExtrudeGeometry(frame,{depth:.085,bevelEnabled:false,curveSegments:12}),naveTrim);
   frameMesh.position.z=-.064;frameMesh.castShadow=true;frameMesh.receiveShadow=true;nave.add(frameMesh);
   boxAt(nave,w+.24,.105,.28,x,y-.06,-.075,sillMat);
   boxAt(nave,.041,ht-w*.46,.049,x,y+(ht-w*.46)*.5,.231,metal);
   for(let j=1;j<=4;j++)boxAt(nave,w-.04,.027,.05,x,y+j*.79,.23,metal);
  }
  const gable=section(99.62,10.20,-66.57,101.56,-79.45);
  const vents=[[1.24,.025,1.3,2.25,'door'],[4.78,.74,.54,.91,'arch'],[9.05,.74,.48,.90,'arch'],
   [5.82,6.45,.32,1.83,'arch'],[6.58,6.45,.37,2.47,'arch'],[7.34,6.45,.31,1.98,'arch']];
  shell(gable,[[0,0],[13.02,0],[13.02,6.73],[6.34,11.46],[0,6.05]],vents,chalk);
  for(const [x,y,w,ht,type] of vents){
   if(type==='door'){
    boxAt(gable,w-.035,ht-.04,.085,x,y+ht/2,.27,metal);
    for(let i=1;i<13;i++)boxAt(gable,w-.11,.023,.024,x,y+.10+i*.147,.219,roller);
    boxAt(gable,.048,.17,.047,x+w*.35,y+1.01,.22,timber2);
    continue;
   }
   const back=opening(x,y,w,ht,true);const shape=new T.Shape(back.getPoints(12));
   const insert=new T.Mesh(new T.ShapeGeometry(shape),recess);insert.position.z=.288;gable.add(insert);
   boxAt(gable,w+.16,.08,.23,x,y-.023,-.053,sillMat);
  }
  boxAt(gable,2.25,.10,.26,6.59,6.43,-.055,sillMat);
  // Shallow mounted eave lantern offset from the facade, not copied onto the wall.
  const lantern=new T.Group();lantern.name='Wandleuchte Hauptstraße';lantern.position.set(12.45,4.87,-.04);gable.add(lantern);
  const neck=new T.CatmullRomCurve3([new T.Vector3(0,0,0),new T.Vector3(0,.15,-.29),new T.Vector3(0,.29,-.44),new T.Vector3(0,.14,-.63),new T.Vector3(0,-.10,-.66)]);
  lantern.add(new T.Mesh(new T.TubeGeometry(neck,16,.035,7,false),metal));
  const lshade=new T.Mesh(new T.LatheGeometry([[0,0],[.12,0],[.23,-.17],[.24,-.20],[.18,-.21]].map(a=>new T.Vector2(...a)),18),metal);
  lshade.position.set(0,-.09,-.66);lantern.add(lshade);
  const bulb=new T.Mesh(new T.SphereGeometry(.137,14,9),new T.MeshStandardMaterial({color:0xd9c298,roughness:.74}));
  bulb.scale.y=.7;bulb.position.set(0,-.29,-.66);lantern.add(bulb);

  const house=section(106.24,10.44,-95.26,108.92,-107.05),w=12.09,H=8.02;
  const windows=[];
  for(const [n,x] of [1.29,3.54,5.84,8.08,10.31].entries()){
   windows.push([x,1.30,1.03,1.63,n===3?'glass':'roller']);
   windows.push([x,4.63,1.13,1.74,n===1||n===4?'glass':'roller']);
  }
  shell(house,[[0,0],[w,0],[w,H],[0,H]],windows,warm);
  for(const [x,y,ww,hh,type] of windows){
   boxAt(house,ww+.245,.109,.195,x,y-.025,-.060,sillMat);
   boxAt(house,.088,hh+.14,.129,x-ww/2-.038,y+hh/2,-.038,stoneTrim);
   boxAt(house,.088,hh+.14,.129,x+ww/2+.038,y+hh/2,-.038,stoneTrim);
   boxAt(house,ww+.275,.123,.19,x,y+hh+.048,-.068,stoneTrim);
   boxAt(house,ww-.05,hh-.04,.036,x,y+hh/2,.282,type==='glass'?pane:roller);
   if(type==='glass'){
    boxAt(house,.048,hh,.058,x,y+hh/2,.236,sillMat);
    boxAt(house,ww,.046,.054,x,y+hh*.44,.235,sillMat);
   } else{
    for(let i=1;i<11;i++)boxAt(house,ww-.08,.016,.018,x,y+i*hh/12,.252,metal);
   }
  }
  for(const [y,height,width,mat] of [[.28,.27,.15,sillMat],[3.59,.18,.16,stoneTrim],[3.77,.074,.21,sillMat],[7.56,.19,.16,stoneTrim]]){
   boxAt(house,w+.005,height,width,w*.5,y,-width*.30,mat);
  }
  for(const side of [.28,w-.28])for(let i=0;i<17;i++){
   const bw=.38+(i%2?.13:0);boxAt(house,bw,.26,.09,side,.37+i*.419,-.040,stoneTrim);
  }
  const drain=new T.Mesh(new T.CylinderGeometry(.040,.049,7.52,10),metal);
  drain.position.set(.13,3.88,-.15);house.add(drain);
  // East elevation of the house opposite the older rendered frontage; verified by
  // roof footprint and the progression of the near-left facade in KartaView 1571501 #53.
  const westHome=section(99.93,10.49,-112.08,102.11,-124.3);westHome.scale.z=-1;
  westHome.name='Westseite Hauptstraße · modellierter Hausgiebel';
  const wdim=12.41,baseStucco=streetMaterial('plastered_wall',2.45,.31,0xe8e5de);
  const sage=new T.MeshStandardMaterial({color:0x5e655a,roughness:.93});
  const greenShutter=new T.MeshStandardMaterial({color:0x374b40,roughness:.81});
  const glassHome=new T.MeshPhysicalMaterial({color:0x526d7c,roughness:.26,clearcoat:.65,metalness:.16,side:T.DoubleSide});
  const casement=new T.MeshStandardMaterial({color:0xbcb8a9,roughness:.82});
  const hw=[];
  for(const [floor,y,ht] of [[0,2.52,1.51],[1,5.30,1.59],[2,8.14,1.52]]){
   for(const [j,x] of (floor===2?[2.70,4.90,7.14,9.24]:[1.42,3.55,5.63,7.81,10.01]).entries()){
    hw.push([x,y,.92+(j%3)*.035,ht,'glass']);
   }
  }
  hw.push([5.32,11.02,.58,1.07,'glass'],[6.69,11.02,.58,1.07,'glass']);
  shell(westHome,[[0,0],[wdim,0],[wdim,6.46],[6.12,14.20],[0,7.30]],hw,baseStucco);
  boxAt(westHome,wdim-.02,1.82,.095,wdim*.5,.92,-.041,sage);
  for(const [x,y,ww,hh] of hw){
   const l=x-ww/2,r=x+ww/2;
   boxAt(westHome,ww-.046,hh-.04,.022,x,y+hh/2,.287,glassHome);
   for(const edge of [l,r])boxAt(westHome,.081,hh,.058,edge,y+hh/2,.235,casement);
   for(const line of [y+.065,y+hh-.073,y+hh*.55])boxAt(westHome,ww,.056,.055,x,line,.223,casement);
   boxAt(westHome,.039,hh-.094,.053,x,y+hh/2,.228,casement);
   boxAt(westHome,ww+.18,.105,.27,x,y-.045,-.081,sillMat);
   if(y<10){
    for(const dir of [-1,1]){
     const xx=x+dir*(ww*.5+.219);
     boxAt(westHome,.409,hh-.06,.063,xx,y+hh/2,-.082,greenShutter);
     boxAt(westHome,.013,hh-.138,.018,xx,y+hh/2,-.121,metal);
     if(!touch)for(const iy of [-.32,.37])boxAt(westHome,.35,.025,.038,xx,y+hh/2+iy,-.122,metal);
    }
   }
  }
  for(const z of [.08,-.18])for(const [a,b] of [[[0,7.31,z],[6.12,14.22,z]],[[6.12,14.22,z],[12.41,6.47,z]]]){
   const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),C=A.clone().lerp(B,.5);
   const rake=boxAt(westHome,v.length(),.174,.094,C.x,C.y,C.z,casement);
   rake.rotation.z=Math.atan2(v.y,v.x);
  }
  const plinthDrain=new T.Mesh(new T.CylinderGeometry(.037,.045,7.03,9),metal);
  plinthDrain.position.set(.13,3.62,-.13);westHome.add(plinthDrain);
  // Finishing elements of the white gable building, observed separately from its wall surface.
  // Align each piece to the cadastral roof planes, never use a photo as a facade texture.
  const darkOak=new T.MeshStandardMaterial({color:0x695341,roughness:.94});
  const galvanized=new T.MeshStandardMaterial({color:0x5b5c55,roughness:.66,metalness:.49});
  const moduleGlass=new T.MeshPhysicalMaterial({color:0x263953,metalness:.32,roughness:.39,clearcoat:.77,clearcoatRoughness:.35});
  const moduleFrame=new T.MeshStandardMaterial({color:0x464e50,metalness:.57,roughness:.43});
  const conductor=new T.MeshStandardMaterial({color:0x95a3a8,metalness:.25,roughness:.58,transparent:true,opacity:.48});
  const V=(x,y,z)=>new T.Vector3(x,y,z);
  function tubular(parent,a,b,r0,r1,mat){
   const d=b.clone().sub(a),m=new T.Mesh(new T.CylinderGeometry(r1,r0,d.length(),11),mat);
   m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
  }
  function pvPlane(a,b,low){
   const along=b.clone().sub(a).normalize(),u=low.clone().sub(a);
   u.addScaledVector(along,-u.dot(along)).normalize();
   let n=along.clone().cross(u).normalize();if(n.y<0)n.negate();
   return {along,down:u,normal:n,from:(x,z,y=0)=>a.clone().addScaledVector(along,x).addScaledVector(u,z).addScaledVector(n,y)};
  }
  const southSlope=pvPlane(V(100.56,21.66,-72.84),V(132.52,21.66,-67.94),V(99.62,16.25,-66.57));
  const moduleBase=southSlope.from(1.44,.58,.118),solar=new T.Group();solar.name='Modellierte PV-Module auf der Südfläche';
  const bz=southSlope.along.clone().cross(southSlope.normal).normalize();
  solar.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(southSlope.along,southSlope.normal,bz));
  solar.position.copy(moduleBase);wallwork.add(solar);
  const shape=(g,m,n)=>{const a=new T.InstancedMesh(g,m,n);a.receiveShadow=true;solar.add(a);return a;};
  const cells=shape(new T.BoxGeometry(.887,.015,1.41),moduleGlass,30),frames=shape(new T.BoxGeometry(.94,.055,1.465),moduleFrame,30);
  const wiresV=shape(new T.BoxGeometry(.004,.004,1.38),conductor,120),wiresH=shape(new T.BoxGeometry(.88,.004,.004),conductor,150);
  frames.castShadow=true;
  const placeCell=new T.Matrix4(),sign=Math.sign(bz.dot(southSlope.down));
  for(let j=0;j<3;j++)for(let i=0;i<10;i++){
   const k=j*10+i,x=i*.978,z=j*1.52*sign;
   frames.setMatrixAt(k,placeCell.makeTranslation(x,.008,z));
   cells.setMatrixAt(k,placeCell.makeTranslation(x,.043,z));
   for(let q=1;q<=4;q++)wiresV.setMatrixAt(k*4+q-1,placeCell.makeTranslation(x-.441+q*.1765,.054,z));
   for(let q=1;q<=5;q++)wiresH.setMatrixAt(k*5+q-1,placeCell.makeTranslation(x,.054,z-.7+q*.232));
  }
  const eaves=[
   [V(99.62,16.25,-66.57),V(136.08,16.25,-60.98)],
   [V(101.56,16.93,-79.45),V(126.8,16.93,-75.59)]];
  for(const [a,b] of eaves){
   const v=b.clone().sub(a),mid=a.clone().lerp(b,.5);
   const vboard=boxAt(wallwork,v.length(),.27,.20,mid.x,mid.y-.065,mid.z+.02,darkOak);vboard.rotation.y=-Math.atan2(v.z,v.x);
   const shift=V(0,-.13,.14);tubular(wallwork,a.clone().add(shift),b.clone().add(shift),.087,.087,galvanized);
   for(let l=.06;l<.99;l+=.038){const q=a.clone().lerp(b,l).add(shift);tubular(wallwork,q.clone().add(V(0,-.133,0)),q.clone().add(V(0,.01,0)),.023,.023,galvanized);}
  }
  const eaveCorner=V(99.62,16.16,-66.46);
  const dropPath=new T.CatmullRomCurve3([eaveCorner,eaveCorner.clone().add(V(.13,-.31,-.23)),eaveCorner.clone().add(V(.154,-.60,-.32)),V(99.78,10.43,-66.78)]);
  const drop=new T.Mesh(new T.TubeGeometry(dropPath,26,.046,9,false),galvanized);drop.castShadow=true;wallwork.add(drop);
  for(const y of [11.15,12.58,14.01,15.10]){
   const band=new T.Mesh(new T.TorusGeometry(.047,.011,5,14),galvanized);
   band.position.set(99.78,y,-66.78);band.rotation.x=-Math.PI*.5;wallwork.add(band);
  }

  // Visible end of the south elevation of c21qr, including the balcony and covered entrance.
  // KartaView 1571501 #51: the eastern part is obstructed, so it remains undecorated.
  const side=section(106.24,10.44,-95.26,123.57,-91.25);side.scale.z=-1;
  side.name='Hauptstraße · südliche Seitenfassade und Balkon';
  const sw=17.788,sh=8.01;
  const landing=side.position.clone().add(new T.Vector3(5.82,0,-.8).applyEuler(side.rotation));
  const stepBase=h(landing.x,landing.z)-side.position.y+.16;
  const rise=Math.max(.31,Math.min(.54,.65-stepBase)),doorSill=stepBase+rise;
  const sideOpen=[[2.48,1.30,1.14,1.62,'roller'],[2.48,4.67,1.16,1.70,'roller'],
      [5.82,doorSill,1.06,2.30,'entry'],[5.82,3.98,1.09,2.11,'entry'],[8.02,1.29,.91,1.33,'glass']];
  shell(side,[[0,0],[sw,0],[sw,sh],[0,sh]],sideOpen,warm);
  const woodDoor=new T.MeshStandardMaterial({color:0x564f42,roughness:.8});
  const balconyAlloy=new T.MeshStandardMaterial({color:0x6d7773,roughness:.62,metalness:.37});
  const balconyGlazing=new T.MeshPhysicalMaterial({color:0xb8c5c6,roughness:.29,metalness:.05,opacity:.66,transparent:true,side:T.DoubleSide});
  const concrete=new T.MeshStandardMaterial({color:0xbab5a8,roughness:.96});
  const stepStone=new T.MeshStandardMaterial({color:0x979487,roughness:.94});
  for(const [x,y,a,b,kind] of sideOpen){
   const glassDoor=kind==='entry'&&y>2;
   const rear=kind==='roller'?roller:glassDoor||kind==='glass'?pane:woodDoor;
   boxAt(side,a-.033,b-.03,.042,x,y+b/2,.281,rear);
   for(const dir of [-1,1])boxAt(side,.091,b+.11,.188,x+dir*(a/2+.033),y+b*.5,-.043,stoneTrim);
   boxAt(side,a+.26,.12,.19,x,y+b+.04,-.070,stoneTrim);
   if(kind==='roller'){
    for(let i=1;i<12;i++)boxAt(side,a-.10,.017,.024,x,y+b*i/13,.252,metal);
   }else if(kind==='glass'||glassDoor){
    boxAt(side,.045,b-.05,.055,x,y+b*.51,.223,sillMat);
    boxAt(side,a-.04,.046,.048,x,y+b*.40,.223,sillMat);
   }else {
    boxAt(side,.065,.19,.072,x+a*.31,y+1.01,.229,balconyAlloy);
    boxAt(side,a*.73,b*.62,.017,x,y+b*.58,.257,pane);
   }
   if(kind!=='entry')boxAt(side,a+.228,.115,.294,x,y-.048,-.074,sillMat);
  }
  for(const [y,height,width,mat] of [[.28,.27,.15,sillMat],[3.58,.18,.16,stoneTrim],[3.76,.074,.21,sillMat],[7.56,.19,.16,stoneTrim]]){
   boxAt(side,sw,height,width,sw*.5,y,-width*.30,mat);
  }
  for(let i=0;i<17;i++)boxAt(side,.39+(i%2?.13:0),.259,.09,.247,.37+i*.419,-.040,stoneTrim);
  for(let i=0;i<5;i++){
   const x=.68+i*.567;boxAt(side,.53,.026,.13,x,2.99,-.029,stoneTrim);
  }
  const bx=6.79,bw2=3.14,frontZ=-1.24;
  boxAt(side,bw2+.12,.235,1.29,bx,3.84,-.64,concrete);
  boxAt(side,bw2+.14,.077,.135,bx,3.79,frontZ-.011,sillMat);
  for(const xx of [bx-bw2*.5,bx+bw2*.5]){
   boxAt(side,.062,.987,.061,xx,4.43,frontZ,balconyAlloy);
   boxAt(side,.058,.044,1.18,xx,4.90,-.67,balconyAlloy);
   boxAt(side,.027,.79,1.03,xx,4.39,-.654,balconyGlazing);
  }
  for(let j=0;j<4;j++)boxAt(side,.049,.99,.049,bx-bw2*.5+j*bw2/3,4.43,frontZ,balconyAlloy);
  for(let j=0;j<3;j++)boxAt(side,bw2/3-.055,.79,.027,bx-bw2*.5+(j+.50)*bw2/3,4.40,frontZ,balconyGlazing);
  for(const y of [4.06,4.907])boxAt(side,bw2+.074,.043,.063,bx,y,frontZ,balconyAlloy);
  // Three low steps reaching the recessed entry. They are solids rather than a ramp drawn on the floor.
  for(let j=0;j<3;j++){
   const height=rise*(j+1)/3;
   boxAt(side,1.36,height,.291,5.82,stepBase+height*.50,-.76+j*.267,stepStone);
  }
  boxAt(side,sw+.19,.218,.221,sw*.50,sh-.038,-.121,darkOak);
  tubular(side,V(-.05,7.88,-.30),V(sw+.012,7.866,-.30),.093,.093,galvanized);
  const downElbow=new T.CatmullRomCurve3([V(.15,7.88,-.31),V(.19,7.67,-.281),V(.24,7.48,-.148),V(.255,6.27,-.145),V(.254,.19,-.144)]);
  const rainpipe=new T.Mesh(new T.TubeGeometry(downElbow,26,.046,9,false),galvanized);
  rainpipe.castShadow=true;side.add(rainpipe);
  for(const y of [1.01,2.96,4.76,6.23]){
   const lap=new T.Mesh(new T.TorusGeometry(.049,.012,6,14),metal);lap.rotation.x=-Math.PI*.50;lap.position.set(.255,y,-.145);side.add(lap);
  }

  // Road-facing house across the junction: a small number of observed openings on the adjoining return.
  // Dimensions inferred from the 2019 photo and matched to the given LoD2 face, not to an atlas image.
  const westReturn=section(99.93,10.49,-112.08,82.69,-114.8);
  westReturn.name='Hauptstraße gegenüber · südlicher Eckbereich';
  const ww=17.453,wh=7.27;
  const returnOpen=[[1.66,2.52,1.58,1.27,'glass'],[5.72,.52,1.43,2.20,'entry'],[8.83,.41,2.37,2.33,'gate'],[12.42,1.32,1.04,1.25,'glass'],
                     ...[1.68,4.16,6.64,9.23,11.72].map((x,i)=>[x,5.25,1.23-i*.032,1.39+i*.018,'shutter'])];
  shell(westReturn,[[0,0],[ww,0],[ww,wh],[0,wh+.028]],returnOpen,baseStucco);
  // Lower wall plinths stop beside openings; no single opaque band over doors.
  for(const [a,b] of [[0,4.90],[6.51,7.59],[10.05,ww]])boxAt(westReturn,b-a,1.08,.087,(a+b)*.5,.54,-.038,sage);
  for(const [x,y,a,b,kind] of returnOpen){
   boxAt(westReturn,a-.061,b-.068,.029,x,y+b/2,.278,kind==='gate'?baseStucco:glassHome);
   for(const side of [-1,1])boxAt(westReturn,.069,b,.064,x+side*(a*.5-.027),y+b/2,.235,casement);
   for(const yy of [y+.031,y+b-.03])boxAt(westReturn,a,.055,.064,x,yy,.237,casement);
   if(kind==='gate'){
    for(let i=1;i<13;i++)boxAt(westReturn,a-.104,.014,.026,x,y+b*i/13,.252,casement);
   }else if(kind==='entry'){
    for(let i=1;i<4;i++)boxAt(westReturn,.038,b-.13,.063,x-a/2+i*a/4,y+b*.51,.219,greenShutter);
    boxAt(westReturn,a+.23,.112,.29,x,y-.044,-.068,sillMat);
   }else{
    boxAt(westReturn,.051,b-.065,.08,x,y+b/2,.222,casement);
    boxAt(westReturn,a-.059,.044,.061,x,y+b*.49,.235,casement);
    if(kind==='shutter'||x<2)
     for(const dir of [-1,1]){
      const xx=x+dir*(a*.5+.202);
      boxAt(westReturn,.380,b-.077,.066,xx,y+b/2,-.08,greenShutter);
      for(const d of [-.30,.32])boxAt(westReturn,.333,.022,.023,xx,y+b/2+d,-.124,metal);
     }
    boxAt(westReturn,a+.196,.092,.259,x,y-.041,-.056,sillMat);
   }
  }
  boxAt(westReturn,ww,.174,.26,ww*.5,wh-.052,-.15,greenShutter);
  tubular(westReturn,V(0,7.11,-.29),V(ww,7.097,-.29),.076,.076,galvanized);
  tubular(westReturn,V(.19,7.08,-.13),V(.185,.22,-.13),.04,.04,galvanized);
  const annex62=section(82.69,11.88,-114.80,74.32,-116.11);
  annex62.name='Hauptstraße · verglaster Nachbarflügel am Vorplatz';
  const w62=Math.hypot(8.37,1.31);
  const apertures62=[[1.53,.39,1.88,1.84],[1.53,2.64,2.00,1.70],[3.99,.23,.90,2.09],[5.60,1.20,.96,1.07]];
  shell(annex62,[[0,0],[w62,0],[w62,5.38],[0,5.57]],apertures62.map(o=>[...o,'glass']),baseStucco);
  for(const [x,y,a,b] of apertures62){
   boxAt(annex62,a-.062,b-.084,.040,x,y+b/2,.282,glassHome);
   for(const side of [-1,1])boxAt(annex62,.061,b,.070,x+side*(a/2-.030),y+b*.5,.221,casement);
   for(const yy of [y+.034,y+b-.036,y+b*.62])boxAt(annex62,a-.05,.054,.064,x,yy,.221,casement);
   for(let j=1;j<(x<2?3:2);j++)boxAt(annex62,.052,b-.115,.056,x-a/2+a*j/(x<2?3:2),y+b*.5,.209,casement);
   boxAt(annex62,a+.18,.077,.29,x,y-.033,-.074,sillMat);
  }
  boxAt(annex62,w62+.015,.142,.215,w62*.5,5.44,-.072,darkOak);

  // Southwestern street-side wall of the southern house; the roof remains the measured LoD2 shell.
  const sout=section(33.91,13.30,68.38,36.78,65.58);
  sout.name='Hauptstraße Südhöfe · Westwand';
  const swidth=Math.hypot(2.87,2.8);
  const aluminium=new T.MeshStandardMaterial({color:0x5b6468,roughness:.54,metalness:.29});
  const eavesWood=new T.MeshStandardMaterial({color:0x61636a,roughness:.87});
  const whiteLouver=new T.MeshStandardMaterial({color:0xd9d8cd,roughness:.94});
  const southOpen=[[1.97,.91,1.52,1.60,'glass'],[1.13,3.54,.99,1.29,'roller'],[2.62,3.55,.97,1.26,'roller']];
  shell(sout,[[0,0],[swidth,0],[swidth,6.19],[0,6.18]],southOpen,chalk);
  function shutWindow(group,x,y,w,a,k){
   boxAt(group,w-.07,a-.06,.043,x,y+a/2,.288,k==='roller'?whiteLouver:glassHome);
   for(const s of [-1,1])boxAt(group,.057,a,.067,x+s*(w*.5-.028),y+a/2,.224,whiteLouver);
   for(const q of [y+.031,y+a-.029])boxAt(group,w-.028,.058,.068,x,q,.229,whiteLouver);
   if(k==='roller'){
    for(let i=1;i<15;i++)boxAt(group,w-.118,.014,.025,x,y+i*a/15,.259,stoneTrim);
   }else{
    boxAt(group,.049,a-.076,.065,x,y+a*.5,.221,whiteLouver);
    boxAt(group,w-.06,.042,.062,x,y+a*.40,.229,whiteLouver);
   }
   boxAt(group,w+.17,.074,.29,x,y-.033,-.074,sillMat);
  }
  for(const a of southOpen)shutWindow(sout,...a);
  boxAt(sout,swidth+.06,.167,.234,swidth*.5,6.13,-.062,eavesWood);
  const localGround=(g,x,z)=>{
   const p=g.localToWorld(new T.Vector3(x,0,z));return h(p.x,p.z)-g.position.y+.16;
  };
  // Welded canopy with triangular fascia and a real pitched volume; no image projections.
  const sz0=-3.12,sz1=-.25,width0=4.16;
  const base=(localGround(sout,.2,sz0)+localGround(sout,3.98,sz0))*.5;
  const faceY=base+2.42,apexY=faceY+.90;
  const awning=new T.Shape();awning.moveTo(-.21,faceY);awning.lineTo(3.95,faceY);awning.lineTo(2.48,apexY);awning.lineTo(-.21,faceY);awning.closePath();
  const canopy=new T.Mesh(new T.ExtrudeGeometry(awning,{depth:sz1-sz0,bevelEnabled:false,steps:1}),aluminium);
  canopy.position.z=sz0;canopy.castShadow=true;canopy.receiveShadow=true;sout.add(canopy);
  boxAt(sout,width0,.068,.071,1.87,faceY,sz0-.03,eavesWood);
  for(const xx of [.22,3.68]){
   const b=localGround(sout,xx,sz0+.12);
   boxAt(sout,.071,faceY-b,.081,xx,(faceY+b)*.5,sz0+.12,aluminium);
   boxAt(sout,.19,.042,.20,xx,b+.023,sz0+.12,galvanized);
  }
  for(let xx=0;xx<3.94;xx+=.61){
   const f=xx<2.48?(xx+.21)/2.69:(3.95-xx)/1.47;
   boxAt(sout,.018,Math.max(.03,f*.90),.021,xx,faceY+f*.45,sz0-.012,galvanized);
  }
  const annex=section(39.27,13.30,63.12,44.95,57.54);
  annex.name='Hauptstraße Südhöfe · sichtbarer Fassadenanschluss';
  const annexW=Math.hypot(5.68,5.58);
  const annexOpen=[[2.05,.59,.98,2.09,'glass'],[3.71,1.03,1.1,1.3,'glass'],[3.73,3.15,1.08,1.41,'glass'],[5.46,3.15,.88,1.39,'roller']];
  shell(annex,[[0,0],[annexW,0],[annexW,6.18],[0,6.18]],annexOpen,chalk);
  for(const a of annexOpen)shutWindow(annex,...a);
  tubular(annex,V(.1,6.10,-.27),V(annexW,6.11,-.27),.066,.066,galvanized);
  tubular(annex,V(7.31,6.1,-.078),V(7.32,.2,-.08),.047,.047,galvanized);
  // White planted boundary seen behind the boulder, with shaped roof tiles along the cap.
  const lowWall=section(34.85,h(34.85,69.46)+.085,69.46,38.85,74.95);
  const lw=Math.hypot(4,5.49);
  boxAt(lowWall,lw,1.58,.265,lw/2,.79,0,chalk);
  const redClay=new T.MeshStandardMaterial({color:0x826253,roughness:.89});
  for(let k=0;k<Math.ceil(lw/.225);k++){
   const x=(k+.5)*lw/Math.ceil(lw/.225);
   const cap=boxAt(lowWall,.22,.07,.45,x,1.605,.005,redClay);cap.rotation.x=.135;
  }

  // KartaView 1577017/804, looking north. The exposed gable and first window axes only.
  const westCourt=section(-12.7,15.76,64.44,-2.8,71.53);westCourt.scale.z=-1;
  westCourt.name='Hauptstraße Südhöfe · Gegengiebel und Balkon';
  const wx=Math.hypot(9.9,7.09),roofLeft=6.28,roofPeak=10.66;
  const balconyY=2.65;
  const westOpen=[[3.22,balconyY,1.22,2.12,'glass'],[8.18,3.10,1.12,1.38,'glass']];
  const whitePlaster=streetMaterial('plastered_wall',2.45,.31,0xf1eee4);
  shell(westCourt,[[0,0],[wx,0],[wx,6.27],[wx*.5,roofPeak],[0,roofLeft]],westOpen,whitePlaster);
  for(const a of westOpen)shutWindow(westCourt,...a);
  const slate=new T.MeshStandardMaterial({color:0x454645,roughness:.82});
  const paleMetal=new T.MeshStandardMaterial({color:0xd9d8ce,roughness:.75,metalness:.22});
  const basePink=new T.MeshStandardMaterial({color:0xb8a394,roughness:.91});
  boxAt(westCourt,wx-.026,.58,.13,wx*.5,.31,-.047,basePink);
  for(const [a,b] of [[V(0,6.26,-.12),V(wx/2,10.70,-.12)],[V(wx/2,10.70,-.12),V(wx,6.28,-.12)]]){
   const d=b.clone().sub(a),c=a.clone().lerp(b,.5);
   const beams=boxAt(westCourt,d.length(),.174,.21,c.x,c.y,c.z,slate);
   beams.rotation.z=Math.atan2(d.y,d.x);
  }
  // Triangular dark vents sit below the roofline as visible volumes, not an image pasted onto the wall.
  for(const [x,sign] of [[3.52,1],[7.12,-1]]){
   const p=new T.Shape();p.moveTo(x,7.3);p.lineTo(x+.91*sign,7.3);p.lineTo(x+.91*sign,8.07);p.closePath();
   const w=new T.Mesh(new T.ExtrudeGeometry(p,{bevelEnabled:false,depth:.065}),slate);
   w.position.z=-.077;westCourt.add(w);
  }
  boxAt(westCourt,3.62,.25,1.28,2.8,balconyY-.13,-.61,basePink);
  for(const y of [balconyY+.12,balconyY+1.00])boxAt(westCourt,3.62,.060,.062,2.8,y,-1.22,paleMetal);
  for(const x of [1.01,2.23,3.44,4.59]){
   boxAt(westCourt,.052,1.04,.062,x,balconyY+.49,-1.22,paleMetal);
  }
  for(let i=0;i<18;i++){
   const x=1.16+i*.195;
   const s=boxAt(westCourt,.026,.64,.035,x,3.15,-1.22,paleMetal);s.rotation.z=(i%2?.69:-.69);
  }
  for(const x of [1.01,4.59]){
   boxAt(westCourt,.057,1.04,.061,x,balconyY+.49,-.112,paleMetal);
   boxAt(westCourt,.057,.044,1.12,x,balconyY+1.0,-.66,paleMetal);
  }
  const westSide=section(-2.8,15.76,71.53,7.29,57.53);westSide.scale.z=-1;
  const sideW=Math.hypot(10.09,14.0);
  const studyWindows=[[2.24,2.91,1.07,1.38,'glass'],[5.13,2.93,1.11,1.36,'roller']];
  shell(westSide,[[0,0],[sideW,0],[sideW,6.27],[0,6.27]],studyWindows,whitePlaster);
  for(const a of studyWindows)shutWindow(westSide,...a);
  boxAt(westSide,sideW-.08,.58,.13,sideW*.5,.31,-.047,basePink);
  tubular(westSide,V(.06,6.16,-.21),V(sideW-.05,6.16,-.21),.074,.074,galvanized);
  tubular(westSide,V(.34,6.10,-.12),V(.34,.26,-.12),.046,.046,galvanized);
  // Opposite the balcony, preserve the lower LGL volume and complete the visible upper gable.
  const eastGable=section(34.94,13.3,69.43,40.52,75.13);eastGable.scale.z=-1;
  eastGable.name='Hauptstraße Südhöfe · Giebel über dem Vorbau';
  const egw=Math.hypot(5.58,5.70),half=Math.hypot(2.44,2.48);
  const egOpen=[[2.48,4.68,.92,1.22,'roller'],[3.84,4.68,.94,1.22,'roller'],[5.22,4.68,.94,1.22,'roller']];
  shell(eastGable,[[0,3.84],[egw,3.84],[egw,6.85],[half,11.46],[0,7.75]],egOpen,whitePlaster);
  for(const a of egOpen)shutWindow(eastGable,...a);
  for(const [a,b] of [[V(0,7.76,-.11),V(half,11.48,-.11)],[V(half,11.48,-.11),V(egw,6.86,-.11)]]){
   const d=b.clone().sub(a),c=a.clone().lerp(b,.5),r=boxAt(eastGable,d.length(),.13,.205,c.x,c.y,c.z,slate);
   r.rotation.z=Math.atan2(d.y,d.x);
  }

  // The near building on KartaView 1571501/37 is a roofed, open bay, not a closed shed.
  // LGL ijNus supplies the footprint. Its coarse roof is replaced by the observed hipped roof.
  const pav=section(24.55,13.94,77.16,32.71,78.44);
  pav.name='Hauptstraße Südhöfe · offener Holzunterstand';
  const pl=Math.hypot(8.16,1.28),halfP=2.17;
  const paintedTimber=streetMaterial('plastered_wall',1.8,.29,0x787970);
  const warmWood=new T.MeshStandardMaterial({color:0x654e3a,roughness:.92});
  const darkWood=new T.MeshStandardMaterial({color:0x473b30,roughness:.96});
  const bolt=new T.MeshStandardMaterial({color:0x5e625c,roughness:.78,metalness:.34});
  const terracotta=streetMaterial('roof_tiles_14',1.75,.65,0xac7962);
  const Z=-halfP,eave=localGround(pav,4.0,Z)+2.50,ridge=eave+1.32,reach=.43;
  for(const [x,z] of [[.45,-.51],[pl-.45,-.51],[.45,-3.91],[pl-.45,-3.91]]){
   const y=localGround(pav,x,z);
   boxAt(pav,.37,.105,.36,x,y+.015,z,stoneTrim);
   boxAt(pav,.232,eave-y,.228,x,(eave+y)*.5+.035,z,paintedTimber);
   const inner=(x<pl*.5?1:-1);
   const foot=V(x,y+1.56,z),end=V(x+.72*inner,eave-.15,z);
   const d=end.clone().sub(foot),mid=foot.clone().lerp(end,.5);
   const brace=boxAt(pav,d.length(),.119,.143,mid.x,mid.y,mid.z,paintedTimber);brace.rotation.z=Math.atan2(d.y,d.x);
   const peg=new T.Mesh(new T.CylinderGeometry(.036,.036,.027,9),bolt);peg.rotation.x=Math.PI*.5;peg.position.set(x,y+1.60,z+.117);pav.add(peg);
  }
  for(const z of [-.51,-3.91])boxAt(pav,pl-.27,.24,.207,pl*.5,eave-.12,z,paintedTimber);
  for(const x of [.45,pl-.45])boxAt(pav,.24,.225,3.54,x,eave-.13,Z,paintedTimber);
  const corners=[V(-reach,eave,.41),V(pl+reach,eave,.41),V(pl+reach,eave,-4.75),V(-reach,eave,-4.75)];
  const ridges=[V(1.71,ridge,Z),V(pl-1.71,ridge,Z)];
  const hips=[[corners[0],corners[1],ridges[1],ridges[0]],[corners[1],corners[2],ridges[1]],[corners[2],corners[3],ridges[0],ridges[1]],[corners[3],corners[0],ridges[0]]];
  for(const [idx,vertices] of hips.entries()){
   const pos=[],uv=[];
   for(let j=1;j<vertices.length-1;j++){
    for(const v of [vertices[0],vertices[j],vertices[j+1]]){
     pos.push(v.x,v.y,v.z);uv.push((idx%2?v.z:v.x)/1.75,((v.y-eave)*1.78)/1.75);
    }
   }
   const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.computeVertexNormals();
   const roof=new T.Mesh(geom,terracotta);roof.castShadow=true;roof.receiveShadow=true;pav.add(roof);
   const a=vertices[0],b=vertices[1],d=b.clone().sub(a),c=a.clone().lerp(b,.5);
   const fascia=boxAt(pav,d.length(),.135,.121,c.x,c.y-.058,c.z,darkWood);
   fascia.rotation.y=-Math.atan2(d.z,d.x);
  }
  tubular(pav,ridges[0],ridges[1],.091,.091,redClay);
  for(const [i,p] of corners.entries())tubular(pav,p,ridges[i===0||i===3?0:1],.065,.065,redClay);
  const seatZ=-3.43,seatY=localGround(pav,4.0,seatZ)+.46;
  for(const x of [3.03,4.93]){
   boxAt(pav,.087,.48,.41,x,seatY-.203,seatZ,darkWood);
   boxAt(pav,.069,.51,.069,x,seatY+.22,seatZ-.19,darkWood);
  }
  for(let i=0;i<4;i++)boxAt(pav,2.38,.043,.095,3.98,seatY,seatZ-.15+i*.104,warmWood);
  for(let i=0;i<3;i++)boxAt(pav,2.38,.082,.038,3.98,seatY+.19+i*.103,seatZ-.196,warmWood);
  // Upper narrow guard in front of the blind is visible on the near gable in image 37.
  for(const x of [2.83,3.72])boxAt(eastGable,.034,.56,.042,x,5.25,-.17,galvanized);
  for(const y of [5.06,5.49])boxAt(eastGable,.99,.035,.043,3.275,y,-.172,galvanized);
  for(let i=0;i<9;i++)boxAt(eastGable,.018,.42,.024,2.9+i*.095,5.27,-.171,balconyAlloy);

  // The distinctive timber end bay in frames 48/814, set against the measured lower barn volume.
  const barn=section(100.06,13.50,-59.71,106.36,-62.25);barn.scale.z=-1;
  barn.name='Auf dem Weg zum Kirchhof · graues Scheunentor';
  const barnW=Math.hypot(6.30,2.54),doorX=3.36,doorW=4.75;
  const barnSiding=streetMaterial('plastered_wall',2.36,.27,0xa7a49b);
  const barnBase=streetMaterial('rock_wall_02',1.54,.56,0xa3a391);
  const boardMats=[0x99978c,0xa6a39a,0x878b84,0x93948c,0x9d9a8f,0x8c9089].map(c=>new T.MeshStandardMaterial({color:c,roughness:.94}));
  const battens=new T.MeshStandardMaterial({color:0x727870,roughness:.86});
  const threshold=localGround(barn,doorX,-.21);
  const doorY=Math.max(.08,threshold+.015),doorH=Math.min(3.19,3.32-doorY);
  shell(barn,[[0,-.55],[barnW,-.55],[barnW,3.19],[barnW*.52,4.92],[0,3.19]],[[doorX,doorY,doorW,doorH,'door']],barnSiding);
  const topAt=(x)=>3.19+(x<barnW*.52?x/(barnW*.52):(barnW-x)/(barnW*.48))*1.73;
  for(let i=0;i<39;i++){
   const x=.12+i*.175;
   const nearDoor=Math.abs(x-doorX)<doorW*.5;
   const top=topAt(x)-.02,low=nearDoor?(doorY+doorH+.011):Math.max(doorY-.055,.13);
   if(top>low)boxAt(barn,.167,top-low,.046,x,(low+top)*.5,-.025,boardMats[(i*19+Math.floor(i/4))%6]);
  }
  for(const s of [-1,1]){
   const x=doorX+s*doorW*.25;
   boxAt(barn,doorW*.5-.026,doorH-.042,.088,x,doorY+doorH*.5,.252,battens);
   for(let i=0;i<14;i++){
    const u=x+(i-6.5)*doorW/29.3;
    boxAt(barn,doorW/31,doorH-.07,.035,u,doorY+doorH*.5,.191,boardMats[(i*7+(s+1)*2)%6]);
   }
   for(const y of [doorY+.23,doorY+doorH*.51,doorY+doorH-.27])boxAt(barn,doorW*.5-.07,.059,.067,x,y,.169,battens);
   for(const y of [doorY+.30,doorY+doorH-.31]){
    boxAt(barn,.38,.045,.045,doorX+s*(doorW*.5-.23),y,.128,metal);
    boxAt(barn,.039,.096,.073,doorX+s*(doorW*.5-.031),y,.133,metal);
   }
  }
  boxAt(barn,doorW+.11,.108,.216,doorX,doorY+doorH+.022,-.079,battens);
  boxAt(barn,doorW+.24,.105,.401,doorX,doorY-.038,.02,barnBase);
  boxAt(barn,.064,.177,.045,doorX+.084,doorY+1.15,.152,metal);
  const vergeBarn=[[V(.48,3.35,-.18),V(3.45,4.87,-.18)],[V(3.45,4.87,-.18),V(6.39,3.37,-.18)]];
  const barnRoof=streetMaterial('roof_tiles_14',1.64,.58,0xa77b6c);
  for(const [a,b] of vergeBarn){
   const d=b.clone().sub(a),c=a.clone().lerp(b,.5);
   const verge=boxAt(barn,d.length(),.119,.28,c.x,c.y,c.z,battens);verge.rotation.z=Math.atan2(d.y,d.x);
   const strip=boxAt(barn,d.length()+.095,.138,4.73,c.x,c.y+.053,2.12,barnRoof);
   strip.rotation.z=verge.rotation.z;
  }
  boxAt(barn,.16,3.59,4.60,.07,1.37,2.19,barnSiding);
  boxAt(barn,.16,3.59,4.60,barnW-.06,1.37,2.19,barnSiding);

  // Visible panel field on the flank of the low barn roof (layout approximated).
  const barnSlope=pvPlane(V(115.93,16.17,-41.48),V(119.41,16.17,-63.53),V(105.61,13.38,-43.09));
  const barnSolar=new T.Group();barnSolar.name='Scheunendach · PV-Feld';
  const bzBarn=barnSlope.along.clone().cross(barnSlope.normal).normalize();
  barnSolar.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(barnSlope.along,barnSlope.normal,bzBarn));
  barnSolar.position.copy(barnSlope.from(1.05,1.05,.094));wallwork.add(barnSolar);
  const rowsBarn=4,colsBarn=15,nBarn=rowsBarn*colsBarn;
  const panelsBarn=new T.InstancedMesh(new T.BoxGeometry(1.17,.056,1.73),moduleFrame,nBarn);
  const glBarn=new T.InstancedMesh(new T.BoxGeometry(1.128,.012,1.686),moduleGlass,nBarn);
  const scaleBarn=Math.sign(bzBarn.dot(barnSlope.down));
  const mxBarn=new T.Matrix4();
  for(let j=0;j<rowsBarn;j++)for(let i=0;i<colsBarn;i++){
   const k=j*colsBarn+i,x=i*1.22,z=j*1.80*scaleBarn;
   panelsBarn.setMatrixAt(k,mxBarn.makeTranslation(x,.01,z));glBarn.setMatrixAt(k,mxBarn.makeTranslation(x,.042,z));
  }
  panelsBarn.receiveShadow=true;glBarn.receiveShadow=true;barnSolar.add(panelsBarn,glBarn);

  const hedgeWhite=streetMaterial('plastered_wall',2.45,.31,0xeeeae0);
  const concreteEdge=new T.MeshStandardMaterial({color:0xa7a69d,roughness:.92});
  const hedgeSide=section(87.98,10.84,22.28,94.07,1.65);
  hedgeSide.name='Hauptstraße · sichtbare Traufseite hinter der Hecke';
  const hs=Math.hypot(6.09,20.63);
  const sideRefs=[[4.74,4.24,1.06,1.51,'roller'],[8.72,4.24,1.18,1.51,'roller'],[13.12,4.14,.90,1.61,'glass'],[17.11,4.27,1.07,1.34,'roller']];
  shell(hedgeSide,[[0,0],[hs,0],[hs,6.87],[0,6.87]],sideRefs,hedgeWhite);
  for(const a of sideRefs)shutWindow(hedgeSide,...a);
  boxAt(hedgeSide,hs,.37,.089,hs*.5,.21,-.035,concreteEdge);
  tubular(hedgeSide,V(.06,6.72,-.22),V(hs-.07,6.73,-.22),.077,.077,galvanized);
  tubular(hedgeSide,V(.24,6.71,-.10),V(.23,.18,-.10),.042,.042,galvanized);
  // Only the two characteristic openings visible between the tree and the timber door are reproduced.
  const clinker=section(83.42,11.0,36.35,84.57,29.69);
  const clW=Math.hypot(1.15,6.66);
  clinker.name='Hauptstraße · sichtbarer Backsteinabschnitt';
  const brickBack=new T.MeshStandardMaterial({color:0x815b4b,roughness:.93});
  const brickColors=[0x8c4f39,0x93553e,0x91503c,0x9a5843,0x854d3a,0x9b624c].map(c=>new T.MeshStandardMaterial({color:c,roughness:.92}));
  const brickOpen=[[2.05,1.65,.91,1.23,'arch'],[4.06,1.66,.91,1.23,'arch']];
  shell(clinker,[[0,0],[clW,0],[clW,5.15],[0,5.16]],brickOpen,brickBack);
  for(const [x,y,w,ht] of brickOpen){
   const hole=new T.Shape(opening(x,y,w,ht,true).getPoints(18));
   const inset=new T.Mesh(new T.ShapeGeometry(hole),glassHome);inset.position.z=.288;clinker.add(inset);
   boxAt(clinker,.041,ht-.18,.065,x,y+(ht-.18)*.5,.233,casement);
   boxAt(clinker,w-.072,.042,.063,x,y+.55,.241,casement);
   boxAt(clinker,w+.18,.115,.281,x,y-.047,-.075,stoneTrim);
   for(let j=0;j<9;j++){
    const a=j*Math.PI/8,r=w*.5+.03;
    const stone=boxAt(clinker,.101,.153,.143,x+r*Math.cos(a),y+ht-w*.50+r*Math.sin(a),-.063,j%3===0?stoneTrim:brickColors[1]);
    stone.rotation.z=a-Math.PI*.5;
   }
  }
  for(let j=0;j<60;j++){
   const y=.09+j*.081;
   for(let k=0;k<Math.ceil(clW/.262);k++){
    const x=(k+(j%2?.25:.75))*.262;
    if(x<.11||x>clW-.11||brickOpen.some(([xx,yy,w,ht])=>Math.abs(x-xx)<w*.5+.131&&y>yy-.052&&y<yy+ht+.04))continue;
    boxAt(clinker,.252,.070,.045+(k%4)*.003,x,y,-.021,brickColors[(k*7+j*11+Math.floor(k/3))%6]);
   }
  }

  {
   // August 2023 Street View: pale plaster and the visible zinc drainage.
   // Preserve LoD2 masses/roof; foliage conceals further openings.
   const putz38=streetMaterial('plastered_wall',2.45,.31,0xf4f0e5);
   const zinc38=new T.MeshStandardMaterial({color:0x9ca6aa,roughness:.48,metalness:.50});
   function face38(a,b,label){
    const q=section(a[0],11,a[1],b[0],b[1]),w=Math.hypot(b[0]-a[0],b[1]-a[1]);
    q.name='Bachstraße · weißes Haus · '+label;
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute([0,0,.032,w,0,.032,w,b[2],.032,0,a[2],.032],3));
    geo.setAttribute('uv',new T.Float32BufferAttribute([0,0,w/2.45,0,w/2.45,b[2]/2.45,0,a[2]/2.45],2));
    geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();
    const m=new T.Mesh(geo,putz38);m.receiveShadow=true;q.add(m);return {q,w};
   }
   face38([93.38,31.15,5.15],[84.57,29.69,5.15],'Straßenseite');
   face38([92.91,33.64,5.15],[93.38,31.15,5.15],'Rücksprung');
   face38([97.03,35.87,4.04],[92.94,33.66,6.43],'Anbauecke');
   const {q,w}=face38([95.58,44.67,4.04],[97.03,35.87,4.04],'Traufe');
   const v=(x,y,d)=>new T.Vector3(x,y,d),x=w-.20;
   tubular(q,v(-.04,3.98,.14),v(w+.04,3.98,.14),.071,.071,zinc38);
   const bottom=Math.min(3.2,Math.max(.15,h(97.0,36.1)-10.88));
   const bend=new T.CatmullRomCurve3([v(x,3.98,.153),v(x,3.80,.145),v(x,3.64,.083),v(x,bottom,.083)],false,'centripetal');
   const pipe=new T.Mesh(new T.TubeGeometry(bend,18,.036,10,false),zinc38);
   pipe.name='Bachstraße · Zinkfallrohr';pipe.castShadow=true;q.add(pipe);
  }
  // Choir and the southeast chamfer of St. Blasius. Faces 11/32/36 of the LGL shell:
  // KartaView 1571501/47–48 documents a low brown entry, a tall arched window and a round oculus.
  const shChurch=streetMaterial('plastered_wall',2.45,.31,0xece9df);
  const lipChurch=new T.MeshStandardMaterial({color:0xc2c0b3,roughness:.90,side:T.DoubleSide});
  const sillChurch=new T.MeshStandardMaterial({color:0xb1a995,roughness:.90,side:T.DoubleSide});
  const glassChurch=new T.MeshPhysicalMaterial({color:0x546a82,roughness:.37,metalness:.1,clearcoat:.65,side:T.DoubleSide});
  const leadChurch=new T.MeshStandardMaterial({color:0x444c4f,roughness:.91,metalness:.18});
  const darkChurch=new T.MeshStandardMaterial({color:0x303938,roughness:.89,side:T.DoubleSide});
  const oakChurch=new T.MeshStandardMaterial({color:0x684d3e,roughness:.88});
  const edgeChurch=new T.MeshStandardMaterial({color:0x4d4641,roughness:.69,metalness:.25});
  const cho=section(74.97,13.63,-70.44,78.05,-70.68);cho.scale.z=-1;
  cho.name='St. Blasius · Rundbogenfenster am Chor';
  const wCho=Math.hypot(3.08,.24),chX=1.63,chY=2.61,chW=1.32,chH=4.26;
  shell(cho,[[0,0],[wCho,0],[wCho,8.22],[0,8.20]],[[chX,chY,chW,chH,'arch']],shChurch);
  const archGlass=new T.Mesh(new T.ShapeGeometry(new T.Shape(opening(chX,chY,chW,chH,true).getPoints(28))),glassChurch);
  archGlass.position.z=.491;cho.add(archGlass);
  function archTrim(g,x,y,w,ht,add,material,z){
   const outline=new T.Shape(opening(x,y-add*.40,w+add,ht+add,true).getPoints(22));
   outline.holes.push(opening(x,y,w,ht,true));
   const rim=new T.Mesh(new T.ExtrudeGeometry(outline,{depth:.054,bevelEnabled:false,curveSegments:18}),material);
   rim.position.z=z;rim.castShadow=true;rim.receiveShadow=true;g.add(rim);
  }
  archTrim(cho,chX,chY,chW,chH,.206,lipChurch,-.053);
  archTrim(cho,chX,chY+.035,chW-.10,chH-.10,.087,leadChurch,.407);
  boxAt(cho,chW+.26,.12,.34,chX,chY-.038,-.048,sillChurch);
  boxAt(cho,chW+.22,.046,.387,chX,chY+.015,-.069,sillChurch);
  for(const z of [.396,.436])boxAt(cho,.032,chH-.162,.029,chX,chY+chH/2,z,leadChurch);
  for(let i=1;i<13;i++){
   const height=i*.305;
   const width=height<chH-chW*.5?chW-.10:2*Math.sqrt(Math.max(0,Math.pow(chW*.5-.05,2)-Math.pow(height-(chH-chW*.5),2)));
   if(width>.11)boxAt(cho,width,.028,.026,chX,chY+height,.419,leadChurch);
  }
  // Lead diamonds fill the straight portion, clipped to the opening, not painted.
  for(let row=0;row<11;row++)for(let col=-2;col<=2;col++){
   const x=chX+col*.232,y=chY+.21+row*.296;
   for(const a of [-.61,.61]){
    const cell=boxAt(cho,.011,.201,.015,x,y,.438,leadChurch);cell.rotation.z=a;
   }
  }
  const corner=section(78.05,13.63,-70.68,80.35,-73.23);corner.scale.z=-1;
  corner.name='St. Blasius · rundes Chorfenster';
  const cW=Math.hypot(2.30,2.55),cx=cW*.51,cy=6.112,rr=.605;
  const cShape=new T.Shape();cShape.moveTo(0,0);cShape.lineTo(cW,0);cShape.lineTo(cW,8.39);cShape.lineTo(0,8.22);cShape.closePath();
  const circleHole=new T.Path();circleHole.absarc(cx,cy,rr,0,Math.PI*2,true);cShape.holes.push(circleHole);
  const oWall=new T.Mesh(new T.ExtrudeGeometry(cShape,{steps:1,depth:.245,bevelEnabled:false,curveSegments:28}),shChurch);
  const uvAt=oWall.geometry.attributes.position,partsUV=[];
  for(let i=0;i<uvAt.count;i++)partsUV.push(uvAt.getX(i)/2.45,uvAt.getY(i)/2.45);
  oWall.geometry.setAttribute('uv',new T.Float32BufferAttribute(partsUV,2));oWall.castShadow=true;oWall.receiveShadow=true;corner.add(oWall);
  const largeRim=new T.Mesh(new T.RingGeometry(rr,rr+.105,44),lipChurch);largeRim.position.set(cx,cy,-.017);corner.add(largeRim);
  const recessRing=new T.Mesh(new T.RingGeometry(rr-.108,rr,44),sillChurch);recessRing.position.set(cx,cy,.316);corner.add(recessRing);
  const discChurch=new T.Mesh(new T.CircleGeometry(rr-.105,44),glassChurch);discChurch.position.set(cx,cy,.408);corner.add(discChurch);
  for(const z of [.360,.375]){
   boxAt(corner,.029,2*rr-.202,.028,cx,cy,z,leadChurch);
   boxAt(corner,2*rr-.202,.028,.028,cx,cy,z,leadChurch);
  }

  const entrance23=section(72.39,13.63,-70.24,74.97,-70.44);entrance23.scale.z=-1;
  entrance23.name='St. Blasius · niedriger Choreingang';
  const wEnt=Math.hypot(2.58,.2),dxE=1.37,dwE=1.23,dyE=.27,dhE=1.94;
  shell(entrance23,[[0,0],[wEnt,0],[wEnt,8.12],[0,8.13]],[[dxE,dyE,dwE,dhE,'arch']],shChurch);
  const woodShape=new T.Shape(opening(dxE,dyE,dwE,dhE,true).getPoints(23));
  const woodInset=new T.Mesh(new T.ShapeGeometry(woodShape),oakChurch);woodInset.position.z=.348;entrance23.add(woodInset);
  archTrim(entrance23,dxE,dyE,dwE,dhE,.15,sillChurch,-.051);
  for(let i=1;i<8;i++){
   const x=dxE+(i-4)*.132,m=Math.abs(x-dxE),hh=dhE-dwE*.5+Math.sqrt(Math.pow(dwE*.5,2)-m*m);
   boxAt(entrance23,.018,hh-.075,.026,x,dyE+hh*.50,.309,edgeChurch);
  }
  boxAt(entrance23,dwE+.22,.115,.48,dxE,dyE-.058,-.139,sillChurch);
  boxAt(entrance23,dwE+.35,.135,.68,dxE,dyE-.175,-.213,sillChurch);
  boxAt(entrance23,.089,.092,.032,dxE+.43,dyE+.90,.272,edgeChurch);

  // The roofline and plinth connect the measured polygon faces; flashing follows each angle.
  for(const [part,w,top] of [[entrance23,wEnt,8.10],[cho,wCho,8.21],[corner,cW,8.32]]){
   for(const [y,ht,d] of [[top-.31,.091,.13],[top-.19,.092,.192],[top-.06,.078,.24]]){
    boxAt(part,w+.09,ht,d,w*.5,y,-d*.35,lipChurch);
   }
   boxAt(part,w+.05,.21,.115,w*.5,.135,-.025,sillChurch);
  }
  for(const [yy,ht,dep] of [[7.92,.082,.127],[8.045,.090,.173],[8.18,.065,.201]]){
   boxAt(nave,15.10,ht,dep,7.56,yy,-dep*.42,lipChurch);
  }
  boxAt(nave,15.10,.195,.122,7.56,.126,-.035,sillChurch);
  const eavesCho=[V(72.37,21.73,-70.10),V(74.97,21.78,-70.30),V(78.13,21.89,-70.55),V(80.48,22.0,-73.20),V(80.34,21.95,-76.81)];
  for(let j=1;j<eavesCho.length;j++)tubular(wallwork,eavesCho[j-1],eavesCho[j],.059,.063,edgeChurch);
  const chorusPipe=new T.CatmullRomCurve3([V(78.12,21.88,-70.54),V(78.09,21.66,-70.49),V(78.002,21.35,-70.57),V(78.005,14.01,-70.62)]);
  const dropCho=new T.Mesh(new T.TubeGeometry(chorusPipe,24,.043,8,false),edgeChurch);dropCho.castShadow=true;wallwork.add(dropCho);
  for(const y of [15.22,17.38,19.29,20.78])tubular(wallwork,V(78.008,y-.022,-70.62),V(78.008,y+.022,-70.62),.058,.058,edgeChurch);

  // Aug 2023 panorama: street-facing house with salmon plinth, closed
  // upper roller, steel side balcony and concrete retaining edge.
  const pink26=streetMaterial('plastered_wall',2.45,.42,0xba7c65);
  const chalk26=streetMaterial('plastered_wall',2.45,.36,0xf2eee6);
  const concrete26=streetMaterial('plastered_wall',2.45,.63,0x95948c);
  const steel26=new T.MeshStandardMaterial({color:0xb0b9b8,roughness:.65,metalness:.40});
  const darkSteel26=new T.MeshStandardMaterial({color:0x544d42,roughness:.73,metalness:.30});
  const shutter26=new T.MeshStandardMaterial({color:0xd9d3c4,roughness:.80});
  const wood26=streetMaterial('plastered_wall',2.45,.18,0x925c45);
  const east26=section(66.86,11.89,6.92,68.71,-4.79);east26.scale.z=-1;
  east26.name='Hauptstraße · Wohnhaus mit terrakottafarbenem Sockel';
  const w26=Math.hypot(1.85,11.71),split26=1.44;
  const main26=[[2.05,2.38,1.73,1.44,'glass'],[5.98,2.42,1.41,1.38,'glass'],[9.48,2.45,1.16,1.32,'glass'],
    [2.05,5.46,1.73,1.48,'glass'],[5.98,5.47,1.41,1.43,'glass'],[9.48,5.48,1.16,1.42,'roller']];
  const base26=[[2.00,.54,.88,.57,'glass'],[9.54,.06,1.34,1.34,'door']];
  shell(east26,[[0,split26],[w26,split26],[w26,7.73],[0,7.73]],main26,chalk26);
  shell(east26,[[0,0],[w26,0],[w26,split26],[0,split26]],base26,pink26);
  for(const a of [...main26,base26[0]])shutWindow(east26,...a);
  for(const [x,y,w,ht] of main26){
   boxAt(east26,w+.12,.105,.17,x,y+ht+.04,-.062,shutter26);
   if(x===2.05||x===5.98){
    for(let n=0;n<12;n++){
     const px=x-w*.44+(n+.5)*w*.88/12;
     boxAt(east26,w*.057,ht*(y>5?.82:.27),.015,px,y+ht*(y>5?.47:.22),.269,n%3===0?shutter26:chalk26);
    }
   }
  }
  const [doorX26,doorY26,doorW26,doorH26]=base26[1];
  boxAt(east26,doorW26-.06,doorH26-.033,.075,doorX26,doorY26+doorH26*.5,.248,wood26);
  for(let n=1;n<9;n++)boxAt(east26,.011,doorH26-.069,.026,doorX26-doorW26/2+n*doorW26/9,doorY26+doorH26*.5,.199,darkSteel26);
  boxAt(east26,.047,.10,.045,doorX26+.39,.71,.181,steel26);
  boxAt(east26,w26+.12,.11,.34,w26*.5,7.725,-.176,shutter26);
  tubular(east26,V(-.05,7.67,-.38),V(w26+.06,7.66,-.38),.081,.081,steel26);
  const pipe26=new T.CatmullRomCurve3([V(.16,7.65,-.38),V(.18,7.41,-.29),V(.23,7.16,-.105),V(.23,.24,-.105)]);
  const drop26=new T.Mesh(new T.TubeGeometry(pipe26,16,.049,8,false),steel26);
  drop26.castShadow=true;east26.add(drop26);
  for(const y of [1.73,4.14,6.38])tubular(east26,V(.23,y-.023,-.105),V(.23,y+.023,-.105),.068,.068,darkSteel26);
  // Snow guard has a pair of steel lines and individual uprights.
  for(const y of [7.85,8.06])tubular(east26,V(.11,y,-.022),V(w26-.11,y,-.022),.013,.013,steel26);
  for(let n=0;n<39;n++)boxAt(east26,.014,.235,.026,.13+n*(w26-.26)/38,7.953,-.025,steel26);
  const end26=section(57.4,11.89,5.42,66.86,6.92);end26.scale.z=-1;
  end26.name='Hauptstraße · Giebel mit seitlichem Stahlbalkon';
  const g26=Math.hypot(9.46,1.50),peak26=Math.hypot(4.75,.76);
  const side26=[[6.05,2.39,1.44,1.43,'glass'],[6.28,5.42,1.18,2.00,'glass'],[4.42,8.40,.76,1.28,'glass']];
  shell(end26,[[0,0],[g26,0],[g26,7.73],[peak26,12.01],[0,7.69]],side26,chalk26);
  for(const a of side26)shutWindow(end26,...a);
  boxAt(end26,3.54,.18,1.18,6.43,5.35,-.55,concrete26);
  for(const y of [5.50,6.44])boxAt(end26,3.54,.038,.06,6.43,y,-1.15,darkSteel26);
  for(let n=0;n<17;n++){
   const x=4.72+n*.212;
   boxAt(end26,.022,.92,.026,x,5.97,-1.15,darkSteel26);
   if(n%3===1){
    const loop=new T.Mesh(new T.TorusGeometry(.093,.010,6,12),darkSteel26);
    loop.position.set(x,5.98,-1.159);loop.castShadow=true;end26.add(loop);
   }
  }
  for(const x of [4.67,8.18]){
   for(const y of [5.50,6.44])boxAt(end26,.046,.045,1.12,x,y,-.56,darkSteel26);
   for(let n=0;n<5;n++)boxAt(end26,.025,.91,.023,x,5.97,-.12-n*.25,darkSteel26);
  }

  // Site boundary: free-standing concrete panels and welded wire mesh, not a projected image.
  const edgePts26=[[69.18,6.82],[67.80,9.85],[65.69,13.97],[63.61,18.42],[61.14,23.86],[59.23,28.10]];
  const edge26=new T.Group();edge26.name='Hauptstraße · gestufte Betonmauer mit Drahtgitter';wallwork.add(edge26);
  const at26=(x,z)=>h(x+.23,z+.11)+.04;
  for(let j=1;j<edgePts26.length;j++){
   const [ax,az]=edgePts26[j-1],[bx,bz]=edgePts26[j];
   const ya=at26(ax,az),yb=at26(bx,bz),len=Math.hypot(bx-ax,bz-az),topA=[.75,.88,1.08,1.09,1.01][j-1],topB=[.88,1.08,1.09,1.01,.80][j-1];
   const e=section(ax,ya,az,bx,bz);edge26.add(e);
   const rise=yb-ya;
   shell(e,[[.012,-.18],[len-.012,rise-.18],[len-.012,rise+topB],[.012,topA]],[],concrete26);
   const u=V(.016,topA+.014,.102),v=V(len-.016,rise+topB+.014,.102);
   const crown=boxAt(e,u.distanceTo(v),.068,.31,len*.5,(u.y+v.y)*.5,.10,concrete26);
   crown.rotation.z=Math.atan2(v.y-u.y,v.x-u.x);
   const bays=Math.ceil(len/1.82),topAt=f=>T.MathUtils.lerp(topA,rise+topB,f);
   for(let k=0;k<bays;k++){
    const l=k/bays,r=(k+1)/bays,off=.043/len;
    for(const dy of [.081,.16,.24,.32,.40,.48,.56,.63])
     tubular(e,V(len*(l+off),topAt(l+off)+dy,.12),V(len*(r-off),topAt(r-off)+dy,.12),dy===.081||dy===.63?.019:.005,.007,steel26);
    for(let m=0;m<=16;m++){
     const t=T.MathUtils.lerp(l+off,r-off,m/16),w=m===0||m===16?.032:.009;
     boxAt(e,w,.56,w,len*t,topAt(t)+.356,.12,steel26);
    }
   }
  }
  const shingle26=streetMaterial('rock_wall_02',1.33,.36,0xb9ac94);
  const gravel26=[[66.75,6.78],[68.85,6.93],[67.59,9.80],[65.46,13.35],[64.19,13.80],[63.35,11.05],[64.35,7.03]];
  const gc26=terrainCover(gravel26,.084,(x,z)=>[x/1.33,-z/1.33]);
  const bed26=new T.Mesh(gc26,shingle26);bed26.receiveShadow=true;edge26.add(bed26);
  // Each plant has a different crown profile and colored branch masses.
  const green26=[0x30452a,0x537248,0x667444,0x404c32,0x698350].map(c=>new T.MeshStandardMaterial({color:c,roughness:.94}));
  const plants26=[[64.1,10.3,1.18,3.82,1.10,1],[66.94,8.85,.56,2.14,.55,2],[68.11,4.91,.54,1.81,.68,3],[68.71,1.90,.74,2.13,.63,4],[69.32,-1.1,.68,1.46,.57,5]];
  for(const [x,z,r,ht,width,seed] of plants26){
   const b=h(x,z),g=new T.Group();g.position.set(x,b,z);edge26.add(g);
   for(let k=0;k<34;k++){
    const t=(k+.5)/34,angle=k*2.39996+seed*.7,rr=r*(1-.64*t)*(.35+.56*Math.sin(k*57+seed)**2);
    const m=new T.Mesh(new T.IcosahedronGeometry(1,1),green26[(seed+k*3)%green26.length]);
    m.position.set(Math.cos(angle)*rr,.22+ht*t,Math.sin(angle)*rr*width);
    m.scale.set(r*(.61-.37*t),ht*(.14-.06*t),r*(.58-.32*t)*width);
    m.rotation.set(.19*Math.sin(k),angle,.14*Math.cos(k));m.castShadow=true;m.receiveShadow=true;g.add(m);
   }
   bakeStaticDetails(g);
  }
  for(const g of edge26.children)if(g.isGroup)bakeStaticDetails(g);
  // Adjacent white house in the same August 2023 panorama. Rebuild only
  // the exposed gable and garden elevation; keep the LoD2 roof and rear.
  const white27=streetMaterial('plastered_wall',2.45,.31,0xefeee5);
  const base27=streetMaterial('plastered_wall',2.45,.31,0xadada5);
  const opposed27=section(51.31,13.84,12.93,57.39,18.22);opposed27.scale.z=1;
  opposed27.name='Hauptstraße · weißer Giebel am Vorgarten';
  const w27=Math.hypot(6.08,5.29),g27=4.05;
  const attic27=[[4.89,8.85,.58,.77,'glass']];
  shell(opposed27,[[0,0],[w27,0],[w27,6.78],[g27,11.14],[0,6.69]],attic27,white27);
  for(const a of attic27)shutWindow(opposed27,...a);
  boxAt(opposed27,w27,.52,.11,w27*.5,.266,-.045,base27);
  const fascia27=new T.MeshStandardMaterial({color:0x57534b,roughness:.89});
  for(const [a,b] of [[V(-.12,6.76,-.105),V(g27,11.21,-.105)],[V(g27,11.21,-.105),V(w27+.10,6.84,-.105)]]){
   const d=b.clone().sub(a),c=a.clone().lerp(b,.5),r=boxAt(opposed27,d.length(),.094,.25,c.x,c.y,c.z,fascia27);
   r.rotation.z=Math.atan2(d.y,d.x);
  }
  const garden27=section(57.39,13.84,18.22,50.78,25.87);garden27.scale.z=1;
  garden27.name='Hauptstraße · sechs Fenster zur Gartenseite';
  const wGarden27=Math.hypot(6.61,7.65);
  const gardenOpen27=[[1.66,1.96,.79,1.19,'glass'],[4.62,1.98,.90,1.24,'roller'],[7.87,2.01,.92,1.24,'glass'],
    [1.65,4.59,.78,1.27,'roller'],[4.62,4.61,.91,1.26,'glass'],[7.87,4.64,.91,1.24,'roller']];
  shell(garden27,[[0,0],[wGarden27,0],[wGarden27,6.78],[0,6.78]],gardenOpen27,white27);
  for(const a of gardenOpen27)shutWindow(garden27,...a);
  boxAt(garden27,wGarden27,.52,.11,wGarden27*.5,.266,-.045,base27);
  boxAt(garden27,wGarden27+.14,.105,.23,wGarden27*.5,6.73,-.13,fascia27);
  tubular(garden27,V(-.06,6.71,-.30),V(wGarden27+.07,6.70,-.30),.061,.061,steel26);
  const pipe27=new T.CatmullRomCurve3([V(.16,6.69,-.30),V(.19,6.49,-.21),V(.22,6.27,-.11),V(.22,.37,-.11)]);
  const pipeMesh27=new T.Mesh(new T.TubeGeometry(pipe27,17,.039,8,false),steel26);pipeMesh27.castShadow=true;garden27.add(pipeMesh27);
  // Google Street View, August 2023: long red south wall, paired barn doors
  // and a blank plaster road gable. Base, eaves and ridge are LoD2 vertices.
  // Visible north gable on the house bordering the courtyard. Pair of attic
  // windows, staggered floor windows and the lean-to entrance below.
  const gable31=section(59.26,11.89,-6.29,68.71,-4.79);
  gable31.name='Hofhaus · Giebel mit sechs Öffnungen';
  const w31=Math.hypot(9.45,1.50),ridge31=Math.hypot(4.75,.75);
  const g31=[[3.63,8.48,.93,1.24,'glass'],[5.72,8.45,1.01,1.27,'glass'],
    [3.15,5.37,1.18,1.24,'glass'],[6.73,5.34,1.38,1.33,'glass'],[6.65,2.38,1.27,1.37,'glass']];
  const cellar31=[6.62,.49,.79,.60,'glass'];
  shell(gable31,[[0,1.44],[w31,1.44],[w31,7.73],[ridge31,12.01],[0,7.69]],g31,chalk26);
  shell(gable31,[[0,0],[w31,0],[w31,1.44],[0,1.44]],[cellar31],pink26);
  const beigeMetal31=new T.MeshStandardMaterial({color:0xbab5a5,roughness:.72,metalness:.28});
  const fleece31=new T.MeshStandardMaterial({color:0xdbd6c6,roughness:.95});
  for(const a of [...g31,cellar31]){
   const [x,y,ww,hh]=a;shutWindow(gable31,...a);
   boxAt(gable31,ww+.10,.079,.13,x,y+hh+.048,-.040,beigeMetal31);
   for(let j=0;j<((y>7.5)?10:6);j++){
    const n=(y>7.5)?10:6;
    boxAt(gable31,ww*.032,hh*((y>7.5)?.88:.23),.019,x-ww*.42+ww*.84*j/(n-1),y+hh*((y>7.5)?.52:.79),.272,fleece31);
   }
  }
  for(const [x0,y0,x1,y1] of [[-.06,7.69,ridge31,12.01],[ridge31,12.01,w31+.08,7.72]]){
   const lip=boxAt(gable31,Math.hypot(x1-x0,y1-y0),.123,.192,(x0+x1)*.5,(y0+y1)*.5,-.102,shutter26);
   lip.rotation.z=Math.atan2(y1-y0,x1-x0);
  }
  const front31=section(61.90,11.89,-8.43,64.99,-7.95);
  front31.name='Hofhaus · Vorbau mit tiefem Fenster';
  const f31=Math.hypot(3.09,.48),glaze31=[2.09,2.14,.91,1.68,'glass'];
  shell(front31,[[0,0],[f31,0],[f31,4.80],[0,4.80]],[glaze31],chalk26);
  shutWindow(front31,...glaze31);
  const [fx,fy,fw,fh]=glaze31;
  boxAt(front31,fw-.063,.062,.047,fx,fy+fh*.58,.204,whiteLouver);
  boxAt(front31,fw+.16,.065,.331,fx,fy-.03,-.078,sillMat);
  boxAt(front31,f31+.12,.102,.268,f31/2,4.77,-.064,shutter26);
  tubular(front31,V(-.11,4.724,-.223),V(f31+.086,4.724,-.223),.048,.048,beigeMetal31);
  const frontPipe31=new T.CatmullRomCurve3([V(f31-.11,4.72,-.223),V(f31-.11,4.55,-.205),V(f31-.11,4.32,-.076),V(f31-.11,1.02,-.076)]);
  const fp31=new T.Mesh(new T.TubeGeometry(frontPipe31,21,.037,9,false),beigeMetal31);
  fp31.castShadow=true;front31.add(fp31);
  const door31=section(61.5,11.89,-5.94,61.9,-8.43);
  door31.name='Hofhaus · Seiteneingang mit Stufen';
  const dw31=Math.hypot(.40,2.49),doorX31=1.46,doorY31=1.75,doorW31=.96,doorH31=2.16;
  shell(door31,[[0,0],[dw31,0],[dw31,4.80],[0,5.54]],[[doorX31,doorY31,doorW31,doorH31,'door']],chalk26);
  const doorLeaf31=new T.MeshStandardMaterial({color:0xb1a78f,roughness:.79});
  boxAt(door31,doorW31-.082,doorH31-.076,.078,doorX31,doorY31+doorH31*.5,.204,doorLeaf31);
  for(const side of [-1,1])boxAt(door31,.068,doorH31,.118,doorX31+side*.463,doorY31+doorH31*.5,.128,shutter26);
  boxAt(door31,doorW31+.036,.074,.115,doorX31,doorY31+doorH31-.02,.13,shutter26);
  boxAt(door31,.127,.039,.096,doorX31-.291,doorY31+1.01,.106,darkSteel26);
  const porchBase31=streetMaterial('rock_wall_02',1.31,.53,0xab9f8c);
  const gl31=localGround(door31,doorX31,-1.11);
  const rise31=Math.max(.12,(doorY31-gl31)/4);
  for(let n=0;n<4;n++){
   const ht=(n+1)*rise31,z=-1.05+n*.277;
   boxAt(door31,1.23,ht+.06,.291,doorX31,gl31+ht*.5-.03,z,porchBase31);
  }
  const railX31=doorX31-.635;
  tubular(door31,V(railX31,gl31+rise31+.84,-1.16),V(railX31,gl31+rise31*4+.84,-.166),.027,.027,darkSteel26);
  for(const n of [0,2,3]){
   const y=gl31+(n+1)*rise31,z=-1.12+n*.291;
   tubular(door31,V(railX31,y,z),V(railX31,y+.82,z),.018,.018,darkSteel26);
  }
  // Aug 2023 Bachstraße panorama identifies the south wing as the red brick
  // farm building. Replace the former white balcony on this gable only.
  const bachBrick36=new T.Group();bachBrick36.name='Bachstraße · Backsteingiebel und Hoftore';wallwork.add(bachBrick36);
  const gable36=section(87.98,10.84,22.28,99.43,27.16),farm36=section(99.43,10.84,27.16,104.80,8.48);
  for(const g of [gable36,farm36]){g.scale.z=-1;bachBrick36.attach(g);}
  const gw36=Math.hypot(11.45,4.88),gp36=Math.hypot(5.75,2.45),fw36=Math.hypot(5.37,18.68);
  const redBase36=streetMaterial('plastered_wall',2.45,.42,0x844a43);
  const mortar36=new T.MeshStandardMaterial({color:0x8e7264,roughness:.98});
  const limestone36=streetMaterial('plastered_wall',2.45,.55,0xc6b39a);
  const cutWood36=new T.MeshStandardMaterial({color:0x826850,roughness:.94});
  const shadeWood36=new T.MeshStandardMaterial({color:0x524638,roughness:.94});
  const capWood36=new T.MeshStandardMaterial({color:0x9a7d61,roughness:.91});
  const brickVent36=[[3.54,.99,.47,.86,'arch'],[8.75,1.18,.58,.96,'arch']];
  const yardOpen36=[[2.30,.44,3.30,3.00,'arch'],[5.20,.46,.98,2.04,'arch'],[12.59,.49,4.32,3.82,'arch'],
   [3.65,4.48,.46,1.19,'arch'],[9.24,4.51,.44,1.13,'arch']];
  shell(gable36,[[0,0],[gw36,0],[gw36,6.87],[gp36,12.91],[0,6.90]],brickVent36,mortar36);
  shell(farm36,[[0,0],[fw36,0],[fw36,6.87],[0,6.87]],yardOpen36,mortar36);
  const tint36=[0x8f4e47,0x9d574e,0x99544b,0xa46457,0x8b4944,0xab6d5f,0x925247,0xa76358].map(x=>new T.Color(x));
  function lay36(g,w,top,holes,title){
   const list=[],t=new T.Object3D(),bh=.089,bw=.275;
   for(let j=0;j<148;j++)for(let i=0;i<Math.ceil(w/bw);i++){
    const x=(i+(j%2?.24:.74))*bw,y=.52+j*.099;
    if(x<.138||x>w-.138||y>top(x)-.047||holes.some(([u,v,s,t])=>Math.abs(x-u)<s*.5+.143&&y>v-.062&&y<v+t+.057))continue;
    t.position.set(x,y,-.012+.006*Math.sin(i*37+j*29));t.updateMatrix();
    list.push([t.matrix.clone(),tint36[(i*7+j*3+Math.floor(i/5)+2)%tint36.length]]);
   }
   const mesh=new T.InstancedMesh(new T.BoxGeometry(bw-.011,bh,.043),new T.MeshStandardMaterial({color:0xffffff,roughness:.94}),list.length);
   list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c);});
   mesh.name=title;mesh.receiveShadow=true;g.add(mesh);
  }
  lay36(gable36,gw36,x=>6.88+6.03*Math.min(x/gp36,(gw36-x)/(gw36-gp36)),brickVent36,'Bachstraße · einzelne Ziegel am Giebel');
  lay36(farm36,fw36,()=>6.86,yardOpen36,'Bachstraße · einzelne Ziegel an der Torwand');
  function archRim36(g,x,y,w,ht,n){
   const ro=w*.50+.043,cy=y+ht-w*.50;
   for(let j=0;j<n;j++){
    const a=.06+j*(Math.PI-.12)/(n-1),q=boxAt(g,Math.max(.061,w/n),w>2?.28:.15,.114,
      x+Math.cos(a)*ro,cy+Math.sin(a)*ro,-.047,j%3===0?limestone36:redBase36);
    q.rotation.z=a-Math.PI*.5;
   }
  }
  for(const [x,y,w,ht] of brickVent36){
   boxAt(gable36,w-.028,ht-.12,.078,x,y+ht*.48,.194,shadeWood36);
   boxAt(gable36,w+.145,.103,.219,x,y-.03,-.078,limestone36);
   for(const d of [-1,1])boxAt(gable36,.096,.44,.121,x+d*(w*.5+.041),y+.38,-.050,limestone36);
   archRim36(gable36,x,y,w,ht,7);
  }
  for(const [x,y] of [[gp36*.91,9.78],[gp36*.77,4.44],[gp36*.52,3.41]]){
   boxAt(gable36,y>8?.35:.041,y>8?.41:.20,.072,x,y,-.046,y>8?limestone36:shadeWood36);
  }
  for(let n=0;n<16;n++){
   const yy=.47+n*.313;
   boxAt(gable36,.37+(n%2)*.12,.292,.112,gw36-.19,yy,-.041,limestone36);
   boxAt(farm36,.37+(n%2)*.11,.292,.117,.18,yy,-.041,limestone36);
  }
  for(const [obj,w] of [[gable36,gw36],[farm36,fw36]]){
   boxAt(obj,w+.025,.50,.102,w*.5,.25,-.024,limestone36);
   if(obj===farm36){
    boxAt(obj,w+.045,.10,.15,w*.5,3.96,-.071,limestone36);
    for(let i=0;i<Math.floor(w/.244);i++){
     const x=.14+i*.244,di=boxAt(obj,.179,.091,.119,x,4.105,-.050,i%3===0?limestone36:redBase36);
     di.rotation.z=(i%2?.71:-.71);
    }
   }
  }
  for(const [k,[x,y,w,ht]] of yardOpen36.entries()){
   const isGate=k<3;
   const doorShape=new T.Shape(opening(x,y,w-.047,ht-.037,true).getPoints(22));
   const backing=new T.Mesh(new T.ShapeGeometry(doorShape),isGate?shadeWood36:darkSteel26);
   backing.position.z=.19;farm36.add(backing);archRim36(farm36,x,y,w,ht,w>2?21:8);
   if(isGate){
    const leaves=k===1?1:2,strip=w/leaves;
    const boardN=k===2?11:8;
    for(let leaf=0;leaf<leaves;leaf++){
     const xc=x-w*.5+strip*(leaf+.5);
     for(let q=0;q<boardN;q++){
      const xx=xc+((q+.5)/boardN-.5)*strip,dx=Math.abs(xx-x),
        top=ht-w*.50+Math.sqrt(Math.max(0,(w*.50)**2-dx**2))-.063;
      boxAt(farm36,strip/boardN-.010,top,.047,xx,y+top*.5,.124,q%3?cutWood36:capWood36);
     }
     for(const hh of [.13,.69]){
      const cross=boxAt(farm36,strip-.08,.103,.046,xc,y+ht*hh,.092,capWood36);
      cross.rotation.z=k===2?(leaf===0?.34:-.34):0;
     }
     for(const dx of [-.5,.5])boxAt(farm36,.083,ht-w*.30,.054,xc+dx*(strip-.105),y+(ht-w*.30)*.5,.086,capWood36);
     if(k===0)for(let q=0;q<6;q++){
      const px=xc+.20*(q-2.5);
      for(const tilt of [-.73,.73]){const m=boxAt(farm36,.034,.439,.052,px,y+2.01,.058,capWood36);m.rotation.z=tilt;}
     }
    }
    for(const dy of [.50,1.64])boxAt(farm36,.128,.050,.042,x-.115,y+dy,.057,darkSteel26);
   }else{
    for(let j=0;j<8;j++){
     const fin=boxAt(farm36,w-.065,.062,.105,x,y+.095+j*.117,.091,cutWood36);fin.rotation.x=.39;
    }
    boxAt(farm36,w+.087,.078,.147,x,y-.027,-.048,limestone36);
   }
  }
  tubular(farm36,V(-.04,6.77,-.215),V(fw36+.08,6.79,-.215),.064,.064,steel26);
  const rainPath36=new T.CatmullRomCurve3([V(.24,6.76,-.22),V(.23,6.55,-.26),V(.066,6.25,-.154),V(-.097,5.91,-.071),V(-.097,.41,-.071)]);
  const rainPipe36=new T.Mesh(new T.TubeGeometry(rainPath36,23,.045,10,false),steel26);farm36.add(rainPipe36);
  for(const [a,b] of [[V(-.08,6.88,-.108),V(gp36,12.98,-.108)],[V(gp36,12.98,-.108),V(gw36+.06,6.87,-.108)]]){
   const d=b.clone().sub(a),c=a.clone().lerp(b,.5),r=boxAt(gable36,d.length(),.27,.166,c.x,c.y,c.z,darkOak);r.rotation.z=Math.atan2(d.y,d.x);
   for(let i=1;i<Math.floor(d.length()/.30);i++){
    const q=a.clone().lerp(b,i*.30/d.length()),tick=boxAt(gable36,.093,.122,.104,q.x,q.y-.144,-.027,limestone36);
    tick.rotation.z=.44*(d.y>=0?1:-1);
   }
  }
  bakeStaticDetails(bachBrick36);
  const barn29=new T.Group();barn29.name='Hauptstraße · Scheune mit Solardach';wallwork.add(barn29);
  const a29=V(46.68,12.76,-26.19),b29=V(72.49,12.76,-27.87),c29=V(72.13,12.76,-39.45);
  const south29=section(a29.x,a29.y,a29.z,b29.x,b29.z);
  const east29=section(b29.x,b29.y,b29.z,c29.x,c29.z);
  for(const g of [south29,east29]){g.scale.z=-1;barn29.attach(g);}
  south29.name='Scheune · rote Traufwand mit Holztoren';east29.name='Scheune · weißer Straßengiebel';
  const sw29=a29.distanceTo(b29),ew29=b29.distanceTo(c29),plaster29=streetMaterial('plastered_wall',2.45,.38,0xe9e3d6);
  const render29=streetMaterial('plastered_wall',2.45,.51,0xa35340),base29=streetMaterial('plastered_wall',1.8,.52,0xa79e88);
  const bronze29=new T.MeshStandardMaterial({color:0x765844,roughness:.78,metalness:.43});
  const hinges29=new T.MeshStandardMaterial({color:0x4f443a,roughness:.83,metalness:.44});
  const relief29=new T.MeshStandardMaterial({color:0xffffff,roughness:.98});
  const colours29=[0x8c7557,0xa68a64,0x927c59,0xb29973,0x9d845e,0x7d694d,0xad9776,0xb7a682];
  const gates29=[[sw29-8.25,.25,5.08,4.23,1],[sw29-2.85,.29,2.95,2.84,0]];
  shell(south29,[[0,0],[sw29,0],[sw29,5.68],[0,5.62]],gates29,render29);
  shell(east29,[[0,0],[ew29,0],[ew29,4.75],[5.49,12.01],[0,5.68]],[],plaster29);
  boxAt(east29,ew29,.37,.09,ew29/2,.185,-.04,base29);
  boxAt(south29,sw29,.19,.09,sw29/2,.095,-.04,base29);
  for(let n=0;n<gates29.length;n++){
   const [x,y,w,ht,main]=gates29[n],g=new T.Group();g.name=main?'Breites Scheunentor mit Querbändern':'Kleines zweiflügeliges Scheunentor';south29.add(g);
   const count=main?28:20,spacing=w/count,planks=new T.InstancedMesh(new T.BoxGeometry(spacing-.010,ht-.05,.055),relief29,count);
   for(let i=0;i<count;i++){
    planks.setMatrixAt(i,new T.Matrix4().makeTranslation(x-w*.5+spacing*(i+.5),y+ht*.5,.16+.010*Math.sin(i*12.7)));
    planks.setColorAt(i,new T.Color(colours29[(i*5+n*3)%colours29.length]));
   }
   planks.castShadow=true;planks.receiveShadow=true;g.add(planks);
   const trim29=main?darkOak:timber2;
   for(const side of [-1,1]){
    boxAt(g,.118,ht+.06,.15,x+side*(w*.5+.036),y+ht*.5,-.029,trim29);
    for(const k of (main?[.15,.49,.79]:[.16,.83])){
     boxAt(g,w*.5-.042,main?.105:.064,.041,x+side*w*.25,y+ht*k,.119,trim29);
     boxAt(g,main?.48:.31,.066,.029,x+side*(w*.5-.155),y+ht*k,.087,hinges29);
    }
    const handle=tubular(g,V(x+side*.17,y+ht*.45,.072),V(x+side*.17,y+ht*.45+.19,.072),.014,.014,hinges29);
    handle.name='Drehgriff';
   }
   boxAt(g,w+.21,.16,.17,x,y+ht+.04,-.042,trim29);
   boxAt(g,w+.07,.11,.44,x,y-.048,-.11,base29);
   boxAt(g,.025,ht-.05,.028,x,y+ht*.5,.116,hinges29);
  }
  // Patchwork of painted render and worn red masonry takes its colour from
  // the view; repeatable blocks are batched instead of separate draw calls.
  const bricks29=[],pose29=new T.Object3D();
  const brickMat29=new T.MeshStandardMaterial({color:0xffffff,roughness:.98});
  for(let j=0;j<20;j++)for(let i=0;i<58;i++){
   const x=sw29-12.40+i*.215+(j%2)*.107,y=.33+j*.144;
   if(x>sw29-.12||gates29.some(([u,v,w,ht])=>Math.abs(x-u)<w*.5+.125&&y>v-.065&&y<v+ht+.07))continue;
   pose29.position.set(x,y,-.012);pose29.updateMatrix();
   bricks29.push([pose29.matrix.clone(),new T.Color([0xab5947,0xae5d4a,0xa1503f,0xb0624d,0xb46951,0x9f4d3e][(i*7+j*3)%6])]);
  }
  const brickField29=new T.InstancedMesh(new T.BoxGeometry(.204,.134,.029),brickMat29,bricks29.length);
  bricks29.forEach(([m,c],i)=>{brickField29.setMatrixAt(i,m);brickField29.setColorAt(i,c);});
  brickField29.receiveShadow=true;south29.add(brickField29);
  boxAt(east29,.74,.91,.095,4.35,.76,-.07,base29).name='Kleiner grauer Kasten vor dem Giebel';
  boxAt(east29,.64,.76,.045,4.35,.811,-.127,galvanized);
  for(let j=0;j<6;j++)boxAt(east29,.023,.69,.012,4.11+j*.095,.814,-.155,base29);
  // DOP20 fixes the eave alignment, not the rainwater hardware. The existing
  // gray/brown hardware placement is preserved; profile and retainers are inferred.
  const gutterA=V(a29.x,18.24,a29.z+.18),gutterB=V(b29.x,18.30,b29.z+.18);
  const channel38=new T.Group();channel38.name='Scheune · offene Dachrinne mit Endkappen';barn29.add(channel38);
  const side38=V(-(gutterB.z-gutterA.z),0,gutterB.x-gutterA.x).normalize();
  const axis38=gutterB.clone().sub(gutterA).normalize(),up38=side38.clone().cross(axis38);
  const point38=(p,r,i)=>{const a=i*Math.PI/14;return p.clone().addScaledVector(side38,Math.cos(a)*r).addScaledVector(up38,-Math.sin(a)*r);};
  const faces38=[];
  const tri38=(a,b,c)=>{faces38.push(...a.toArray(),...b.toArray(),...c.toArray());};
  const quad38=(a,b,c,d)=>{tri38(a,b,c);tri38(a,c,d);};
  const outer38=.087,inner38=.080;
  for(let i=0;i<14;i++){
   for(const [r,reverse] of [[outer38,false],[inner38,true]]){
    const a=point38(gutterA,r,i),b=point38(gutterB,r,i),c=point38(gutterB,r,i+1),d=point38(gutterA,r,i+1);
    if(reverse)quad38(d,c,b,a);else quad38(a,b,c,d);
   }
   for(const [p,sign] of [[gutterA,1],[gutterB,-1]]){
    const a=point38(p,outer38,i),b=point38(p,outer38,i+1);
    const q=p.clone().addScaledVector(axis38,sign*.007);
    quad38(a,b,point38(q,inner38,i+1),point38(q,inner38,i));
    tri38(p,a,b);tri38(q,point38(q,inner38,i+1),point38(q,inner38,i));
   }
  }
  for(const i of [0,14])quad38(point38(gutterA,outer38,i),point38(gutterA,inner38,i),point38(gutterB,inner38,i),point38(gutterB,outer38,i));
  const trough38=new T.BufferGeometry();
  trough38.setAttribute('position',new T.Float32BufferAttribute(faces38,3));trough38.computeVertexNormals();
  const zinc38=bronze29.clone();zinc38.side=T.DoubleSide;
  const skin38=new T.Mesh(trough38,zinc38);skin38.castShadow=true;skin38.receiveShadow=true;channel38.add(skin38);
  for(const i of [0,14])tubular(channel38,point38(gutterA,outer38,i),point38(gutterB,outer38,i),.006,.006,bronze29);
  const brackets38=new T.InstancedMesh(new T.TorusGeometry(.089,.008,5,14,Math.PI),bronze29,26);
  brackets38.name='Scheune · 26 Rinnenhalter';
  const bracketPose38=new T.Object3D();
  bracketPose38.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(side38,up38.clone().negate(),axis38));
  for(let i=0;i<26;i++){
   bracketPose38.position.copy(gutterA).lerp(gutterB,(i+.5)/26);
   bracketPose38.updateMatrix();brackets38.setMatrixAt(i,bracketPose38.matrix);
  }
  channel38.add(brackets38);
  const gutterPath29=new T.CatmullRomCurve3([gutterB,V(72.57,18.11,-27.55),V(72.72,17.90,-28.11),V(72.72,17.62,-28.21),V(72.72,13.07,-28.13)]);
  const pipe29=new T.Mesh(new T.TubeGeometry(gutterPath29,32,.053,10,false),bronze29);
  pipe29.castShadow=true;barn29.add(pipe29);
  for(const p of [13.21,14.61,16.05,17.48])boxAt(barn29,.15,.035,.16,72.71,p,-28.15,hinges29);

  const roof29=pvPlane(V(46.43,24.77,-31.69),V(72.32,24.77,-33.33),V(a29.x,18.38,a29.z));
  const solar29=new T.Group();solar29.name='Scheune · PV-Feld auf amtlicher Südfläche';barn29.add(solar29);
  const pvZ29=roof29.along.clone().cross(roof29.normal).normalize(),dir29=Math.sign(pvZ29.dot(roof29.down));
  solar29.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(roof29.along,roof29.normal,pvZ29));
  solar29.position.copy(roof29.from(1.74,1.11,.135));
  const pvCols29=21,pvRows29=4,pvCount29=pvCols29*pvRows29;
  const makePV29=(w,h,d,m,n)=>{const a=new T.InstancedMesh(new T.BoxGeometry(w,h,d),m,n);a.receiveShadow=true;solar29.add(a);return a;};
  const frame29=makePV29(1.015,.057,1.535,moduleFrame,pvCount29);
  const modules29=makePV29(.968,.015,1.486,moduleGlass,pvCount29);
  modules29.name='84 einzelne Solarmodule';
  const rail29=new T.MeshStandardMaterial({color:0x7b8b94,metalness:.53,roughness:.48});
  const gridVertical29=makePV29(.008,.003,1.476,rail29,pvCount29*4);
  const gridHorizontal29=makePV29(.961,.003,.008,rail29,pvCount29*5);
  for(let j=0;j<pvRows29;j++)for(let i=0;i<pvCols29;i++){
   const k=j*pvCols29+i,x=i*1.042,z=j*1.572*dir29;
   const tr=(x,y,z)=>new T.Matrix4().makeTranslation(x,y,z);
   frame29.setMatrixAt(k,tr(x,.016,z));modules29.setMatrixAt(k,tr(x,.047,z));
   for(let q=1;q<=4;q++)gridVertical29.setMatrixAt(k*4+q-1,tr(x-.482+q*.193,.057,z));
   for(let q=1;q<=5;q++)gridHorizontal29.setMatrixAt(k*5+q-1,tr(x,.057,z-.741+q*.247));
  }
  for(const g of [barn29,south29,east29])bakeStaticDetails(g);
  bakeStaticDetails(wallwork);
 }
 $('facadeView').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=89.2,z=-64.2,y=h(x,z);
  camera.fov=innerWidth<innerHeight?86:59;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+2.10,z);controls.target.set(101.6,y+4.05,-72.4);camera.lookAt(controls.target);
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('westCourtView').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=-5.15,z=74.61,y=h(x,z);
  camera.fov=innerWidth<innerHeight?83:60;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+1.79,z);controls.target.set(-7.12,y+3.50,68.25);camera.lookAt(controls.target);
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('southCourtView').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=7.1,z=83.7,y=h(x,z);
  camera.fov=innerWidth<innerHeight?86:62;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+1.79,z);controls.target.set(25.1,y+2.82,70.1);camera.lookAt(controls.target);
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('stairView').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=88.25,z=-70.63,y=h(x,z);
  camera.fov=innerWidth<innerHeight?83:58;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+1.79,z);controls.target.set(83.4,y+1.65,-73.95);camera.lookAt(controls.target);
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('choirView').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=85.2,z=-56.25,y=h(x,z);
  camera.fov=innerWidth<innerHeight?83:58;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+2.10,z);controls.target.set(76.8,y+5.88,-71.14);camera.lookAt(controls.target);
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('junctionView').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=81.22,z=-19.85,y=h(x,z);
  camera.fov=innerWidth<innerHeight?83:58;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+1.79,z);controls.target.set(92.1,y+2.84,-49.2);camera.lookAt(controls.target);
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('street26View').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=72.6,z=9.18,y=h(x,z);
  camera.fov=innerWidth<innerHeight?86:64;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+1.79,z);controls.target.set(65.6,h(65.6,2.8)+2.35,2.8);camera.lookAt(controls.target);
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('stairTopView').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=83.55,z=-68.80,y=h(x,z);
  camera.fov=innerWidth<innerHeight?87:65;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+3.46,z);controls.target.set(84.3,h(84.3,-73.90)+.37,-73.90);camera.lookAt(controls.target);
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 for(const [id,name] of [['bachBridgeView','Bachstraße'],['northBridgeView','Hintere Straße']]){
  const bridge=roads.find(r=>r.bridge&&r.name===name);
  if(!bridge){$(id).hidden=true;continue;}
  $(id).onclick=()=>{
   stopFlight();$('detail').textContent='';
   const [a,b]=bridge.points.map(xy),d=Math.hypot(a[0]-b[0],a[1]-b[1]);
   const x=a[0]+(a[0]-b[0])*5/d,z=a[1]+(a[1]-b[1])*5/d;
   camera.fov=innerWidth<innerHeight?83:60;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
   camera.position.set(x,h(x,z)+1.78,z);controls.target.set(b[0],h(...b)+.95,b[1]);camera.lookAt(controls.target);
   controls.enableDamping=true;openPanel(false);startFlight();
  };
 }

 $('houseDirectory49').onchange=()=>{
   const q=houseDirectory49[Number($('houseDirectory49').value)-1];if(!q)return;
   stopFlight();
   const [n,,x,z,H,road,detail]=q,y=h(x,z);
   camera.fov=innerWidth<innerHeight?75:57;camera.updateProjectionMatrix();controls.enableDamping=false;
   controls.target.set(x,y+H*.47,z);
   camera.position.set(x-14,y+H+12,z+16);camera.lookAt(controls.target);controls.update();
   controls.enableDamping=true;
   $('detail').textContent='Haus '+n+' · '+road+' · '+detail;
   openPanel(false);
 };
 $('eastHouses46View').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=240.3,z=-108.40;
  camera.fov=innerWidth<innerHeight?83:62;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,h(x,z)+1.85,z);controls.target.set(268,h(268,-111.5)+3.0,-112.2);camera.lookAt(controls.target);
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('eastGardenStair56View').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=287.4,z=-117.8,y=h(x,z);
  camera.fov=innerWidth<innerHeight?86:60;camera.updateProjectionMatrix();controls.enableDamping=false;
  controls.target.set(innerWidth<innerHeight?292.29:293.05,21.39,-108.26);
  camera.position.set(x,y+2.04,z);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('northVerge55View').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=284.6,z=-118.49,y=h(x,z);
  camera.fov=innerWidth<innerHeight?83:60;camera.updateProjectionMatrix();controls.enableDamping=false;
  controls.target.set(302.4,21.64,-130.2);
  camera.position.set(x,y+1.91,z);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('eastRow54View').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=284.6,z=-118.2,y=h(x,z);
  camera.fov=innerWidth<innerHeight?83:62;camera.updateProjectionMatrix();controls.enableDamping=false;
  controls.target.set(307.8,24.55,-119.65);
  camera.position.set(x,y+2.02,z);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('gardenCourt53View').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=247.4,z=-106.3,y=h(x,z);
  camera.fov=innerWidth<innerHeight?79:55;camera.updateProjectionMatrix();controls.enableDamping=false;
  controls.target.set(258.7,16.9,-99.1);
  camera.position.set(x,y+3.1,z);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('garageCourt52View').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=247.0,z=-106.15,y=h(x,z);
  camera.fov=innerWidth<innerHeight?75:59;camera.updateProjectionMatrix();controls.enableDamping=false;
  controls.target.set(251.7,15.38,-95.7);
  camera.position.set(x,y+2.2,z);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('solarRoof51View').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=246.1,z=-104.7,y=h(x,z);
  camera.fov=innerWidth<innerHeight?71:51;camera.updateProjectionMatrix();controls.enableDamping=false;
  controls.target.set(263.8,23.05,-101.25);
  camera.position.set(x,y+11.7,z);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('eastTimber50View').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=271.4,z=-113.4,y=h(x,z);
  camera.fov=innerWidth<innerHeight?79:63;camera.updateProjectionMatrix();controls.enableDamping=false;
  controls.target.set(285.5,20.44,-115.7);
  camera.position.set(x,y+1.79,z);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('terrainQAView').onclick=()=>{
  stopFlight();
  const x=108.8,z=33.45,y=h(x,z);
  camera.fov=innerWidth<innerHeight?86:59;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+1.93,z);controls.target.set(91.4,14.9,26.0);camera.lookAt(controls.target);
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('churchWestView').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=43.77,z=-44.47,y=h(x,z);
  camera.fov=innerWidth<innerHeight?86:62;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+1.79,z);controls.target.set(50.2,17.1,-69.1);camera.lookAt(controls.target);
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('churchPortalView').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=45.4,z=-54.7,y=h(x,z);
  camera.fov=innerWidth<innerHeight?83:58;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+1.84,z);controls.target.set(53.8,16.3,-63.9);camera.lookAt(controls.target);
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 const street97Camera=(near)=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=near?-43.44:narrow?-35.57:-30.61,z=near?-352.33:narrow?-349.75:-347.47,y=h(x,z);
  camera.fov=narrow?(near?85:81):(near?64:64);camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+(near?1.64:3.37),z);controls.target.set(near?-36.46:-27.19,near?11.87:13.97,near?-352.45:-360.18);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('staketenzaun97View').onclick=()=>street97Camera(false);
 $('strasseneinlauf97View').onclick=()=>street97Camera(true);
 const corner96Camera=(near)=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=near?-68.75:narrow?-70.32:-67.95,z=near?-362.93:narrow?-373.99:-371.65,y=h(x,z);
  camera.fov=narrow?(near?86:84):(near?66:65);camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+(near?1.87:3.85),z);controls.target.set(near?-71.54:-70.42,near?15.57:16.04,near?-356.22:-354.83);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('eckhaus96View').onclick=()=>corner96Camera(false);
 $('eingang96View').onclick=()=>corner96Camera(true);
 const garden95Camera=(near)=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=near?-78.10:narrow?-74.82:-73.44,z=near?-365.89:narrow?-361.52:-362.90,y=h(x,z);
  camera.fov=narrow?(near?88:82):(near?63:63);camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+(near?1.93:3.85),z);controls.target.set(near?-84.50:-82.90,near?13.75:14.77,near?-373.85:-379.56);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('vorgarten95View').onclick=()=>garden95Camera(false);
 $('pflaster95View').onclick=()=>garden95Camera(true);
 const solar94Camera=(near)=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=near?-78.62:narrow?-74.82:-73.44,z=near?-371.91:narrow?-361.52:-362.90,y=h(x,z);
  camera.fov=narrow?(near?85:81):(near?59:54);camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+(near?7.4:2.22),z);controls.target.set(near?-81.09:-74.41,near?17.39:15.10,near?-391.01:-389.38);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('solarhaus94View').onclick=()=>solar94Camera(false);
 $('solardach94View').onclick=()=>solar94Camera(true);
 const residence93Camera=(near)=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=near?-88.12:narrow?-76.52:-81.10,z=near?-356.75:narrow?-347.18:-348.52,y=h(x,z);
  camera.fov=narrow?(near?86:79):(near?64:58);camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+(near?1.83:5.35),z);controls.target.set(near?-102.83:-103.75,near?15.93:16.55,near?-360.40:-360.12);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('wohnhaus93View').onclick=()=>residence93Camera(false);
 $('walmdach93View').onclick=()=>residence93Camera(true);
 const white92Camera=(near)=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=near?-184.88:narrow?-176.31:-173.67,z=near?-316.97:narrow?-309.16:-307.85,y=h(x,z);
  camera.fov=narrow?(near?72:81):(near?48:54);camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+(near?2.36:3.85),z);controls.target.set(near?-198.67:-202.73,near?18.48:19.09,near?-326.81:-333.85);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('weisseHalle92View').onclick=()=>white92Camera(false);
 $('fenster92View').onclick=()=>white92Camera(true);
 const meadow91Camera=(near)=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=near?-164.28:narrow?-154.83:-155.92,z=near?-332.91:narrow?-315.04:-316.52,y=h(x,z);
  camera.fov=narrow?(near?88:82):(near?63:55);camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+(near?3.16:4.65),z);controls.target.set(near?-190.44:-195.37,near?19.23:19.09,near?-348.55:-349.18);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('holzgiebel91View').onclick=()=>meadow91Camera(false);
 $('fensterband91View').onclick=()=>meadow91Camera(true);
 const meadow90Camera=(wide)=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=wide?-135.16:-141.58,z=wide?-300.21:-289.93,y=h(x,z);
  camera.fov=narrow?(wide?76:79):(wide?58:64);camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+(wide?13.85:2.24),z);controls.target.set(wide?-152.27:-151.89,wide?15.49:15.74,wide?-328.3:-321.10);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('wiese90View').onclick=()=>meadow90Camera(false);
 $('wieseLuft90View').onclick=()=>meadow90Camera(true);
 const link89Camera=(near)=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=near?-145.67:narrow?-154.23:-147.85,z=near?-286.95:narrow?-265.83:-270.30,y=h(x,z);
  camera.fov=narrow?(near?88:82):(near?63:63);camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+(near?2.16:2.52),z);controls.target.set(near?-136.52:-132.46,near?19.68:17.44,near?-274.38:-285.62);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('gehweg89View').onclick=()=>link89Camera(false);
 $('werkstatt89View').onclick=()=>link89Camera(true);
 const house88Camera=(near)=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=near?-125.20:narrow?-134.54:-130.04,z=near?-307.85:narrow?-310.84:-310.62,y=h(x,z);
  camera.fov=narrow?(near?88:82):(near?63:63);camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+(near?2.16:2.52),z);controls.target.set(near?-114.56:-115.46,near?16.71:18.25,near?-302.33:-299.12);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('weissesHaus88View').onclick=()=>house88Camera(false);
 $('weisseGarage88View').onclick=()=>house88Camera(true);
 const house87Camera=(near)=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=near?-108.17:narrow?-114.6:-111.29,z=near?-337.49:narrow?-342.8:-339.61,y=h(x,z);
  camera.fov=narrow?(near?86:85):(near?63:63);camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+(near?1.95:2.22),z);controls.target.set(near?-98.45:-96.17,near?15.80:18.28,near?-330.92:-330.28);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('wohnfront87View').onclick=()=>house87Camera(false);
 $('einfahrt87View').onclick=()=>house87Camera(true);
 const hall86Camera=(detail)=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=detail?-150.7:narrow?-154.5:-158.37,z=detail?-273.20:narrow?-250.8:-258.64,y=h(x,z);
  camera.fov=narrow?(detail?91:80):(detail?64:53);camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+(detail?2.36:2.55),z);controls.target.set(detail?-160.45:-163.26,detail?18.99:18.80,detail?-286.95:-289.68);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('holzhalle86View').onclick=()=>hall86Camera(false);
 $('holztore86View').onclick=()=>hall86Camera(true);
 const berblinger85Camera=(detail)=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=detail?-166.19:-161.77,z=detail?-248.26:-242.78,y=h(x,z);
  camera.fov=narrow?(detail?82:83):(detail?58:65);camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+(detail?2.12:2.55),z);controls.target.set(detail?-163.5:-161.3,detail?18.56:17.52,detail?-261.50:-259.75);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('berblinger85View').onclick=()=>berblinger85Camera(false);
 $('berblingerLamp85View').onclick=()=>berblinger85Camera(true);
 const hall84Camera=(near)=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=near?-179.0:narrow?-152.8:-156.3,z=near?-252.0:narrow?-263.0:-258.3,y=h(x,z);
  camera.fov=narrow?(near?82:75):(near?55:53);camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+(near?1.86:2.17),z);controls.target.set(near?-204.75:-206.66,near?19.27:20.35,near?-259.41:-272.44);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('schnellHall84View').onclick=()=>hall84Camera(false);
 $('schnellStairs84View').onclick=()=>hall84Camera(true);
 const ulmerHall83Camera=(detail)=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=detail?-150.55:narrow?-137.06:-139.47,z=detail?-190.13:narrow?-168.97:-170.53,y=h(x,z);
  camera.fov=narrow?(detail?91:87):(detail?64:68);camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+(detail?2.12:2.41),z);controls.target.set(detail?-163.05:-162.19,detail?19.60:20.33,detail?-193.48:-187.84);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('ulmerHall83View').onclick=()=>ulmerHall83Camera(false);
 $('ulmerHallGates83View').onclick=()=>ulmerHall83Camera(true);
 $('ulmerHallRoof83View').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,cx=-152.20,cz=-165.12;
  camera.fov=narrow?76:60;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(cx,h(cx,cz)+33.4,cz);controls.target.set(-169.57,21.59,-186.19);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };

 const west82Camera=(detail)=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=detail?-98.99:narrow?-99.58:-101.89,z=detail?-174.36:narrow?-172.93:-172.94,y=h(x,z);
  camera.fov=narrow?(detail?91:87):(detail?64:69);camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+(detail?2.08:2.16),z);controls.target.set(detail?-104.88:-111.90,detail?19.12:18.55,detail?-184.12:-189.45);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('breiteWest82View').onclick=()=>west82Camera(false);
 $('breiteYield82View').onclick=()=>west82Camera(true);
 const glassGarden81Camera=(detail)=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=detail?-79.30:narrow?-81.15:-80.32,z=detail?-164.95:narrow?-180.24:-179.76,y=h(x,z);
  camera.fov=narrow?(detail?89:87):(detail?64:68);camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+(detail?1.98:2.11),z);controls.target.set(detail?-85.06:-82.11,detail?17.87:17.65,detail?-157.81:-166.58);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('breiteGlassGarden81View').onclick=()=>glassGarden81Camera(false);
 $('breiteGreenhouse81View').onclick=()=>glassGarden81Camera(true);
 const carport80Camera=(detail)=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=detail?-86.82:narrow?-82.68:-81.90,z=detail?-176.24:narrow?-181.39:-178.97,y=h(x,z);
  camera.fov=narrow?(detail?91:87):(detail?64:69);camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+(detail?2.02:2.17),z);controls.target.set(detail?-89.72:-89.02,detail?19.81:21.03,detail?-171.28:-168.55);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('breiteCarport80View').onclick=()=>carport80Camera(false);
 $('breiteEntry80View').onclick=()=>carport80Camera(true);
 const blueGarage79Camera=(detail)=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=detail?-58.1:-59.45,z=detail?-178.71:narrow?-185.5:-182.88,y=h(x,z);
  camera.fov=narrow?(detail?89:87):(detail?64:68);camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+(detail?1.87:2.17),z);controls.target.set(detail?-61.22:-65.05,detail?17.68:19.62,detail?-172.48:-169.46);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('breiteBlueGarage79View').onclick=()=>blueGarage79Camera(false);
 $('breiteWireGate79View').onclick=()=>blueGarage79Camera(true);
 const rearBarn78Camera=(detail)=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=detail?-48.2:narrow?-46.8:-46.56,z=detail?-170.32:narrow?-174.20:-175.58,y=h(x,z);
  camera.fov=narrow?(detail?91:87):(detail?64:70);camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+(detail?1.87:2.31),z);controls.target.set(detail?-42.15:-44.03,detail?17.45:21.36,detail?-163.14:-153.87);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('breiteRearBarn78View').onclick=()=>rearBarn78Camera(false);
 $('breiteWagon78View').onclick=()=>rearBarn78Camera(true);
 const farm77Camera=(detail)=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=detail?-49.35:narrow?-45.5:-48.7,z=detail?-179.80:narrow?-185.6:-185.12,y=h(x,z);
  camera.fov=narrow?(detail?91:87):(detail?64:70);camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+(detail?1.84:2.06),z);controls.target.set(detail?-46.51:-43.39,detail?18.49:20.55,detail?-173.16:-169.66);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('breiteFarm77View').onclick=()=>farm77Camera(false);
 $('breiteCow77View').onclick=()=>farm77Camera(true);
 const barn76Camera=(detail)=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=detail?-1.35:narrow?5.51:6.14,z=detail?-181.1:narrow?-186.48:-183.90,y=h(x,z);
  camera.fov=narrow?(detail?91:87):(detail?64:69);camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+(detail?2.03:2.08),z);controls.target.set(detail?-3.79:-5.11,detail?18.70:20.01,detail?-172.90:-172.00);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('breiteBarn76View').onclick=()=>barn76Camera(false);
 $('breiteBarnGate76View').onclick=()=>barn76Camera(true);
 const passage75Camera=(detail)=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=detail?25.62:23.67,z=detail?-174.95:narrow?-186.89:-182.45,y=h(x,z);
  camera.fov=narrow?(detail?91:88):(detail?64:69);camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+(detail?1.87:2.05),z);controls.target.set(detail?29.73:28.09,detail?17.59:19.1,detail?-167.20:-166.57);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('breitePassageHouse75View').onclick=()=>passage75Camera(false);
 $('breiteOpenPassage75View').onclick=()=>passage75Camera(true);
 const gravelHouse74Camera=(detail)=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=detail?22.5:narrow?24.3:23.4,z=detail?-178.15:narrow?-188.9:-185.60,y=h(x,z);
  camera.fov=narrow?(detail?91:87):(detail?64:70);camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+(detail?2.16:2.08),z);controls.target.set(detail?15.05:12.45,detail?19.14:19.69,detail?-168.01:-173.8);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('breiteGravelHouse74View').onclick=()=>gravelHouse74Camera(false);
 $('breiteGlassBalcony74View').onclick=()=>gravelHouse74Camera(true);
 $('breiteRow73View').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=narrow?44.64:47.63,z=narrow?-197.42:-196.05,y=h(x,z);
  camera.fov=narrow?92:71;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+2.39,z);controls.target.set(40.61,17.34,-184.84);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('breiteTimberPorch73View').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=narrow?46.28:45.68,z=narrow?-194.44:-192.05,y=h(x,z);
  camera.fov=narrow?78:60;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+1.97,z);controls.target.set(44.18,17.30,-183.73);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('breiteBalcony72View').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=narrow?44.8:46.34,z=narrow?-186.95:-188.30,y=h(x,z);
  camera.fov=narrow?85:63;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+2.03,z);controls.target.set(43.06,17.43,-199.25);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('breiteOrangeGarage71View').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=narrow?61.38:60.37,z=narrow?-192.02:-195.15,y=h(x,z);
  camera.fov=narrow?81:64;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+2.47,z);controls.target.set(46.80,17.92,-206.35);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('breiteSolar70View').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=narrow?68.5:75.1,z=narrow?-191.8:-194.15,y=h(x,z);
  camera.fov=narrow?90:70;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+2.35,z);controls.target.set(76.50,19.1,-215.3);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('breiteGable70View').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=narrow?59.4:57.0,z=narrow?-194.8:-195.9,y=h(x,z);
  camera.fov=narrow?81:59;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+2.18,z);controls.target.set(45.65,18.31,-203.1);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('breitePorch69View').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=narrow?53.85:52.0,z=narrow?-198.80:-193.8,y=h(x,z);
  camera.fov=narrow?92:69;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+2.14,z);controls.target.set(narrow?57.05:58.25,16.75,narrow?-185.6:-184.7);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('breiteCourts68View').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=narrow?76.0:74.40,z=narrow?-199.1:-199.16,y=h(x,z);
  camera.fov=narrow?86:71;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+2.10,z);controls.target.set(46.80,h(46.80,-191.45)+1.55,-191.45);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('breiteGardens68View').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=narrow?58.8:59.7,z=narrow?-197.03:-197.2,y=h(x,z);
  camera.fov=narrow?85:63;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+3.0,z);controls.target.set(51.30,h(51.3,-189.1)+.57,-189.1);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('breiteUphill67View').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=narrow?87.8:90,z=narrow?-202.3:-202.8,y=h(x,z);
  camera.fov=narrow?84:68;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+2.01,z);controls.target.set(52,h(52,-192.3)+1.62,-192.3);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('breiteCorner66View').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=narrow?136.8:134.20,z=narrow?-214.10:-209.30,y=h(x,z);
  camera.fov=narrow?85:63;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+1.93,z);controls.target.set(narrow?116.38:119.9,14.87,narrow?-198.65:-197.48);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('garageBreite65View').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=narrow?123.60:123.18,z=narrow?-210.10:-209.33,y=h(x,z);
  camera.fov=narrow?87:63;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+1.91,z);controls.target.set(112.84,12.86,-218.61);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('breite64View').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=narrow?133.0:134.2,z=narrow?-208.53:-207.90,y=h(x,z);
  camera.fov=narrow?88:69;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+2.10,z);controls.target.set(122.85,h(122.85,-214.40)+1.08,-214.40);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('apronLane63View').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=narrow?76.44:79.22,z=narrow?-110.36:-110.23,y=h(x,z);
  camera.fov=narrow?88:70;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+2.10,z);controls.target.set(69.15,h(69.15,-119.1)+.57,-119.10);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('apronHouse62View').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const narrow=innerWidth<innerHeight,x=narrow?96.66:98.5,z=narrow?-99.12:-101.10,y=h(x,z);
  camera.fov=narrow?88:69;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+2.10,z);controls.target.set(91.4,16.3,-113.24);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('churchApron61View').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=99.38,z=-103.58,y=h(x,z),tx=89.8,tz=-103.15;
  camera.fov=innerWidth<innerHeight?86:64;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+2.36,z);controls.target.set(tx,h(tx,tz)+1.08,tz);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('churchDrive60View').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=98.12,z=-94.40,y=h(x,z),tx=86.2,tz=-95.85;
  camera.fov=innerWidth<innerHeight?86:66;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+2.03,z);controls.target.set(tx,h(tx,tz)+1.62,tz);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('churchNorth59View').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=77.9,z=-95.55,y=h(x,z),tx=70.05,tz=-87.5;
  camera.fov=innerWidth<innerHeight?90:67;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+2.36,z);controls.target.set(tx,h(tx,tz)+2.83,tz);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('churchGravel58View').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=76.1,z=-101.50,y=h(x,z),tx=67.1,tz=-92.4;
  camera.fov=innerWidth<innerHeight?86:60;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+2.35,z);controls.target.set(tx,h(tx,tz)+1.55,tz);camera.lookAt(controls.target);controls.update();
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('churchGroundView').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=95.4,z=-85.2,y=h(x,z);
  camera.fov=innerWidth<innerHeight?85:63;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+2.01,z);controls.target.set(84.5,h(84.5,-82.0)+1.62,-82.0);camera.lookAt(controls.target);
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('forecourtView').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=94.4,z=-68.1,y=h(x,z),tx=87.8,tz=-78.9;
  camera.fov=innerWidth<innerHeight?86:64;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+1.79,z);controls.target.set(tx,h(tx,tz)+1.85,tz);camera.lookAt(controls.target);
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('houseGableView').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=75.1,z=-15.3,y=h(x,z);
  camera.fov=innerWidth<innerHeight?86:57;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+1.79,z);controls.target.set(65.4,17.41,-6.01);camera.lookAt(controls.target);
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('yardView').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=81.8,z=-16.6,y=h(x,z);
  camera.fov=innerWidth<innerHeight?86:64;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+1.79,z);controls.target.set(65.9,h(65.9,-16.7)+1.08,-16.7);camera.lookAt(controls.target);
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('barnView').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=78.7,z=-13.6,y=h(x,z);
  camera.fov=innerWidth<innerHeight?86:64;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+1.79,z);controls.target.set(65.5,17.9,-27.6);camera.lookAt(controls.target);
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('whiteGable27View').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=67.1,z=18.7,y=h(x,z);
  camera.fov=innerWidth<innerHeight?83:59;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+1.79,z);controls.target.set(54.95,18.9,17.4);camera.lookAt(controls.target);
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('hedgeView').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=66.3,z=21.4,y=h(x,z);
  camera.fov=innerWidth<innerHeight?86:62;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+1.79,z);controls.target.set(90.5,y+4.05,19.5);camera.lookAt(controls.target);
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('southView').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=77.25,z=-.35,y=h(x,z);
  camera.fov=innerWidth<innerHeight?79:60;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+1.79,z);controls.target.set(95.6,y+3.37,-38.7);camera.lookAt(controls.target);
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('blockView').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=110.9,z=-108.0,y=h(x,z);
  camera.fov=innerWidth<innerHeight?86:61;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+1.85,z);controls.target.set(100.1,y+5.25,-118.4);camera.lookAt(controls.target);
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('cornerView').onclick=()=>{
  stopFlight();$('detail').textContent='';
  const x=101.2,z=-84.7,y=h(x,z);
  camera.fov=innerWidth<innerHeight?83:60;camera.updateProjectionMatrix();controls.enableDamping=false;controls.update();
  camera.position.set(x,y+1.88,z);controls.target.set(112.6,y+3.45,-96.8);camera.lookAt(controls.target);
  controls.enableDamping=true;openPanel(false);startFlight();
 };
 $('streetStudy').hidden=!loci['St. Blasius'];$('streetStudy').onclick=streetStudy;

 function churchSouth(){stopFlight();$('detail').textContent='';const portrait=innerWidth<innerHeight,x=portrait?67:55,z=portrait?-41:-39,y=h(x,z);camera.fov=portrait?89:57;camera.updateProjectionMatrix();camera.position.set(x,Math.max(y+3.9,h(61,-73)+3.2),z);controls.target.set(63,23,-73);controls.update();openPanel(false);}
 $('churchCompare').hidden=!loci['St. Blasius'];
 $('churchCompare').onclick=()=>{churchSouth();$('churchPhoto').src=churchPhoto;$('churchInfo').hidden=false;};
 $('closeChurch').onclick=()=>$('churchInfo').hidden=true;
 addEventListener('keydown',e=>{if(e.key==='Escape')$('churchInfo').hidden=true;});
 $('church').onclick=()=>{if(loci['St. Blasius'])churchSouth();};
 $('church').hidden=!loci['St. Blasius'];
 for(const source of sources??[]){const li=document.createElement('li'),a=document.createElement('a');a.textContent=source.name;try{const u=new URL(source.url);if(u.protocol==='https:'){a.href=u.href;a.target='_blank';a.rel='noopener';}}catch{}li.append(a);$('sources').append(li);}

 const dur=closestSegment(waterways.filter(x=>x.name==='Dürnach'),0,0);
 $('river').hidden=!dur;$('river').onclick=()=>{if(dur){lookAtLocation(dur.x,dur.z,true);openPanel(false);}};
 const mapCanvas=$('map2d'),mCtx=mapCanvas.getContext('2d'),back=document.createElement('canvas');
 back.width=mapCanvas.width;back.height=mapCanvas.height;const bg=back.getContext('2d'),mmW=back.width,mmH=back.height,pad=9;
 const mini=(x,z)=>[pad+(x-left)/(right-left)*(mmW-2*pad),pad+(z-top)/(bottom-top)*(mmH-2*pad)];
 bg.fillStyle='#192e2a';bg.fillRect(0,0,mmW,mmH);
 for(const [items,color,width] of [[roads,'#a4a99a',.8],[waterways,'#77c1ca',1.45]]){
  bg.strokeStyle=color;bg.lineWidth=width;bg.beginPath();
  for(const r of items){r.points.forEach((v,i)=>{const [x,z]=mini(...xy(v));if(i)bg.lineTo(x,z);else bg.moveTo(x,z);});}bg.stroke();
 }
 bg.font='11px system-ui';bg.fillStyle='#f0deaf';
 for(const [name,loc] of [['St. Blasius',loci['St. Blasius']],['Dürnach',dur&&[dur.x,dur.z]]]){
  if(!loc)continue;const [x,z]=mini(...loc);bg.beginPath();bg.arc(x,z,3.8,0,Math.PI*2);bg.fill();bg.fillText(name,x+6,z-6);
 }
 function showMap(on){$('minimap').hidden=!on;$('mapToggle').setAttribute('aria-expanded',String(on));}
 $('mapToggle').onclick=()=>showMap($('minimap').hidden);$('mapClose').onclick=()=>showMap(false);
 mapCanvas.onclick=e=>{const rect=mapCanvas.getBoundingClientRect(),rx=(e.clientX-rect.x)/rect.width*mmW,ry=(e.clientY-rect.y)/rect.height*mmH;
  const x=T.MathUtils.lerp(left,right,T.MathUtils.clamp((rx-pad)/(mmW-2*pad),0,1)),z=T.MathUtils.lerp(top,bottom,T.MathUtils.clamp((ry-pad)/(mmH-2*pad),0,1));
  if(flight){camera.position.set(x,h(x,z)+32,z);pitch=-.18;}else lookAtLocation(x,z);
  $('detail').textContent='';showMap(false);
 };
 function drawMap(){mCtx.drawImage(back,0,0);const [sx,sz]=mini(camera.position.x,camera.position.z);const x=T.MathUtils.clamp(sx,4,mmW-4),z=T.MathUtils.clamp(sz,4,mmH-4);
  camera.getWorldDirection(f);mCtx.save();mCtx.translate(x,z);mCtx.rotate(Math.atan2(f.x,-f.z));
  mCtx.beginPath();mCtx.moveTo(0,-9);mCtx.lineTo(5,6);mCtx.lineTo(0,3);mCtx.lineTo(-5,6);mCtx.closePath();mCtx.strokeStyle='#13211f';mCtx.lineWidth=3;mCtx.stroke();mCtx.fillStyle='#ffd38e';mCtx.fill();mCtx.restore();
 }
 let down=null;const ray=new T.Raycaster();renderer.domElement.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);renderer.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera);$('detail').textContent=(()=>{const hit=ray.intersectObjects(meshes)[0];return hit?(hit.object.userData.label??labels[hit.object.userData.owners?.[hit.faceIndex]]??''):''})();});

 let flight=false,boost=false,yaw=0,pitch=0,rise=0,lower=0,drag=null;
 const movePad=stick('move'),lookPad=stick('look');
 const f=new T.Vector3(),r=new T.Vector3(),move=new T.Vector3(),up=new T.Vector3(0,1,0),euler=new T.Euler(0,0,0,'YXZ');
 function stick(id){
   const el=$(id),knob=el.firstElementChild,state={x:0,y:0},limit=45; let pointer=null;
   function calc(e){const rect=el.getBoundingClientRect(),x=(e.clientX-rect.x-rect.width/2)/limit,y=(e.clientY-rect.y-rect.height/2)/limit,d=Math.max(1,Math.hypot(x,y));state.x=x/d;state.y=y/d;knob.style.transform='translate('+state.x*limit*.66+'px,'+state.y*limit*.66+'px)';}
   function end(e){if(pointer===null||(e&&e.pointerId!==pointer))return;pointer=null;state.x=state.y=0;knob.style.transform='';}
   el.addEventListener('pointerdown',e=>{if(pointer!==null)return;pointer=e.pointerId;el.setPointerCapture(pointer);calc(e);});
   el.addEventListener('pointermove',e=>{if(e.pointerId===pointer)calc(e);});
   for(const name of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(name,end);
   state.clear=()=>end(null);return state;
 }
 function hold(id,fn){
  const el=$(id);let pointer=null;
  el.onpointerdown=e=>{if(pointer!==null)return;pointer=e.pointerId;el.setPointerCapture(pointer);fn(1);};
  function end(e){if(pointer===null||(e&&e.pointerId!==pointer))return;pointer=null;fn(0);}
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(ev,end);
  return ()=>end();
 }
 const clearRise=hold('rise',v=>rise=v),clearLower=hold('lower',v=>lower=v);
 $('boost').onclick=()=>{boost=!boost;$('boost').setAttribute('aria-pressed',String(boost));};
 function stopFlight(){if(flight){camera.getWorldDirection(f);controls.target.copy(camera.position).addScaledVector(f,70);}flight=false;controls.enabled=true;$('flight').hidden=true;$('altimeter').hidden=true;document.body.classList.remove('flying');$('fly').setAttribute('aria-pressed','false');$('hint').textContent='Ziehen · Zoomen · WASD';movePad.clear();lookPad.clear();clearRise();clearLower();drag=null;}
 function startFlight(){euler.setFromQuaternion(camera.quaternion,'YXZ');yaw=euler.y;pitch=euler.x;flight=true;controls.enabled=false;$('flight').hidden=false;$('altimeter').hidden=false;document.body.classList.add('flying');openPanel(false);$('fly').setAttribute('aria-pressed','true');$('hint').textContent=touch?'Fliegen links · Umsehen rechts':'WASD · Q/E hoch/runter · Maus ziehen';updatePanoramaLink();}
 $('fly').onclick=()=>flight?stopFlight():startFlight();
 renderer.domElement.addEventListener('pointerdown',e=>{if(flight&&!drag){renderer.domElement.setPointerCapture(e.pointerId);drag=[e.pointerId,e.clientX,e.clientY];}});
 renderer.domElement.addEventListener('pointermove',e=>{if(flight&&drag?.[0]===e.pointerId){yaw-=(e.clientX-drag[1])*.004;pitch-=(e.clientY-drag[2])*.004;drag=[e.pointerId,e.clientX,e.clientY];}});
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])renderer.domElement.addEventListener(ev,e=>{if(drag?.[0]===e.pointerId)drag=null;});
 const keys=new Set();addEventListener('keydown',e=>{if(!/^[wasdqe]$/i.test(e.key)||e.ctrlKey||e.altKey||e.metaKey)return;keys.add(e.key.toLowerCase());});addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',()=>{keys.clear();movePad.clear();lookPad.clear();clearRise();clearLower();drag=null;});
 const panoramaRoads=roads.filter(r=>!r.bridge&&!/path|cycleway|footway|track|steps|service|pedestrian/.test(r.kind));
 const viewVector=new T.Vector3(),googleLink=$('streetViewHere');
 const updatePanoramaLink=()=>{
   const agl=camera.position.y-h(camera.position.x,camera.position.z);
   const p=!flight&&agl>30?controls.target:camera.position;
   const near=closestSegment(panoramaRoads,p.x,p.z);if(!near)return;
   const lat=(origin[1]-near.z/R).toFixed(6),lon=(origin[0]+near.x/(R*co)).toFixed(6);
   camera.getWorldDirection(viewVector);
   const heading=(Math.round(Math.atan2(viewVector.x,-viewVector.z)*180/Math.PI)+360)%360;
   const pitch=agl>28?0:Math.round(T.MathUtils.clamp(Math.asin(viewVector.y)*180/Math.PI,-22,35));
   const u=new URL('https://www.google.com/maps/@');
   u.search=new URLSearchParams({api:'1',map_action:'pano',viewpoint:lat+','+lon,heading:String(heading),pitch:String(pitch)});
   googleLink.href=u.href;googleLink.title='Google Street View bei '+(near.name||'der nächsten Straße')+' öffnen';
 };
 googleLink.addEventListener('pointerdown',updatePanoramaLink);
 googleLink.addEventListener('click',updatePanoramaLink);
 googleLink.addEventListener('focus',updatePanoramaLink);
 reset();
 let last=performance.now(),frame=0;
 renderer.setAnimationLoop(now=>{
  const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;
  camera.getWorldDirection(f);f.y=0;f.normalize();r.crossVectors(f,up).normalize();
  if(flight){
   yaw-=lookPad.x*dt*1.9;pitch=T.MathUtils.clamp(pitch-lookPad.y*dt*1.5,-1.45,1.45);camera.rotation.set(pitch,yaw,0,'YXZ');
   const curve=v=>Math.sign(v)*Math.pow(Math.max(0,Math.abs(v)-.08)/.92,1.55);const lateral=curve(movePad.x)+Number(keys.has('d'))-Number(keys.has('a')),forward=curve(-movePad.y)+Number(keys.has('w'))-Number(keys.has('s'));
   move.set(0,0,0).addScaledVector(f,forward).addScaledVector(r,lateral);if(move.lengthSq()>1)move.normalize();const vertical=rise-lower+Number(keys.has('q'))-Number(keys.has('e'));const agl=camera.position.y-h(camera.position.x,camera.position.z),speed=boost?120:T.MathUtils.clamp(7+agl*.57,7,44);move.multiplyScalar(dt*speed);move.y=vertical*dt*T.MathUtils.clamp(speed*.42,4,29);camera.position.add(move);
   camera.position.x=T.MathUtils.clamp(camera.position.x,left,right);camera.position.z=T.MathUtils.clamp(camera.position.z,top,bottom);camera.position.y=T.MathUtils.clamp(camera.position.y,h(camera.position.x,camera.position.z)+1.55,1100);
  }else{
   if(keys.size){move.set(0,0,0).addScaledVector(f,+keys.has('w')-keys.has('s')).addScaledVector(r,+keys.has('d')-keys.has('a'));if(move.lengthSq()){const oldground=h(camera.position.x,camera.position.z),walking=camera.position.y-oldground<12;move.normalize().multiplyScalar(dt*(walking?8:135));if(walking)move.y=h(camera.position.x+move.x,camera.position.z+move.z)-oldground;camera.position.add(move);controls.target.add(move);}}
   controls.update();
  }
  if(++frame%7===0){
   updatePanoramaLink();
   $('compass').style.transform='rotate('+T.MathUtils.radToDeg(flight?yaw:controls.getAzimuthalAngle())+'deg)';
   if(flight){$('heightAGL').textContent=Math.round(camera.position.y-h(camera.position.x,camera.position.z))+' m';$('heightMSL').textContent=Math.round(camera.position.y+base)+' m NHN';}
   if(!$('minimap').hidden)drawMap();
  }
  const nearGround=camera.position.y-h(camera.position.x,camera.position.z)<28;
  const xEye=camera.position.x,zEye=camera.position.z;
  const nextShadow=nearGround&&xEye>-45&&xEye<141
   ?(zEye>35?2:zEye>-24&&xEye>40?1:0):0;
  if(nextShadow!==shadowSector){
   shadowSector=nextShadow;
   const targets=[[62,15,-67],[77,15,0],[27,15,65]];
   sun.target.position.fromArray(targets[shadowSector]);
   sun.position.copy(sun.target.position).add(new T.Vector3(-89,89,61));
   sun.updateMatrixWorld();sun.target.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;
  }
  renderer.render(scene,camera);
 });
}
