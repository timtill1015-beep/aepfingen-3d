import {readFileSync} from 'node:fs';
const path=process.argv[2]||'aepfingen-3d/data/village.json';
const {origin,bounds,roads}=JSON.parse(readFileSync(path,'utf8'));
const [lon,lat]=origin, sx=111195*Math.cos(lat*Math.PI/180), sz=111195;
const xy=([x,z])=>[(x-lon)*sx,(lat-z)*sz];
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const normal=(a,b)=>[(a[1]-b[1])/dist(a,b),(b[0]-a[0])/dist(a,b)];
const area=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const segDist=(p,a,b)=>{
 const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz)));
 return dist(p,[a[0]+t*dx,a[1]+t*dz]);
};
const rr=roads.map((r,id)=>{
 const points=[],gps=[];
 for(const raw of r.points){const p=xy(raw);if(!points.length||dist(p,points.at(-1))>.008){points.push(p);gps.push(raw);}}
 return {...r,id,points,gps};
});
const major=r=>/^(residential|tertiary|secondary|secondary_link|unclassified)$/.test(r.kind);
const bad=[],overlaps=[],seen=new Map(),edges=[];
let count=0;
for(const r of rr){
 const {points:p,id}=r;
 if(p.length<2||!p.every(x=>x.every(Number.isFinite))||!(r.width>0)){bad.push({id,issue:'invalid input'});continue;}
 for(let i=1;i<p.length;i++){
  const a=p[i-1],b=p[i],k=[a.join(','),b.join(',')].sort().join(';');
  if(seen.has(k))overlaps.push({id,segment:i,other:seen.get(k),name:r.name,bridge:!!r.bridge});else seen.set(k,id);
  edges.push({r,a,b});
 }
 if(r.bridge)continue;
 const w=r.width/2, ribs=p.map(([x,z],i)=>{
  const a=normal(p[Math.max(i-1,0)],p[i||1]),b=normal(p[Math.min(i,p.length-2)],p[Math.min(i+1,p.length-1)]);
  const mx=a[0]+b[0],mz=a[1]+b[1],l=Math.hypot(mx,mz),ux=l>.0001?mx/l:b[0],uz=l>.0001?mz/l:b[1];
  const scale=Math.min(1.85*w,w/Math.max(.54,ux*b[0]+uz*b[1]),Math.max(w,Math.min(i?dist(p[i],p[i-1]):Infinity,i+1<p.length?dist(p[i],p[i+1]):Infinity)*.73));
  return [[x+ux*scale,z+uz*scale],[x-ux*scale,z-uz*scale]];
 });
 for(let i=1;i<ribs.length;i++){
  const [a,b]=ribs[i-1],[c,d]=ribs[i];count++;
  const signed=[area(a,c,b),area(b,c,d)];
  if(signed.some(x=>x>=-1e-5))bad.push({id,name:r.name,kind:r.kind,segment:i,at:r.gps[i],issue:'folded/reversed or degenerate ribbon quad',signedArea2:signed.map(x=>+x.toFixed(5))});
 }
}
const nearest=[];
for(const r of rr.filter(r=>r.name&&major(r)&&!r.bridge&&r.points.length>1)){
 for(const i of [0,r.points.length-1]){
  const p=r.points[i],at=r.gps[i];
  if(Math.min(...[xy(bounds.slice(0,2))[0]-p[0],xy(bounds.slice(2))[0]-p[0],xy(bounds.slice(0,2))[1]-p[1],xy(bounds.slice(2))[1]-p[1]].map(Math.abs))<12)continue;
  const candidates=edges.filter(e=>e.r!==r&&major(e.r)&&!e.r.bridge).map(e=>({...e,d:segDist(p,e.a,e.b)})).sort((a,b)=>a.d-b.d);
  const c=candidates[0];
  const joined=rr.filter(q=>q!==r&&q.points.some(qp=>dist(qp,p)<=.10)).map(q=>({id:q.id,kind:q.kind,bridge:!!q.bridge}));
  if(c && c.d>.10 && c.d<=12)nearest.push({id:r.id,name:r.name,at,other:c.r.name,otherId:c.r.id,currentNetworkLinks:joined,meters:+c.d.toFixed(2),ribbonClearanceApprox:+(c.d-c.r.width/2).toFixed(2)});
 }
}
const named=['Hauptstraße','Schulstraße','Bachstraße','Bahnhofstraße','Biberacher Straße','Sulminger Straße'].map(name=>{
 const matches=rr.filter(r=>r.name===name), ids=new Set(matches.map(r=>r.id));
 return {name,ways:matches.length,vertices:matches.reduce((n,r)=>n+r.points.length,0),folds:bad.filter(b=>ids.has(b.id)).length,nearEndpoints:nearest.filter(n=>ids.has(n.id)).length};
});
console.log(JSON.stringify({data:path,roads:rr.length,segments:edges.length,drapedQuads:count,named,bad,exactDuplicateSegments:overlaps,nearEndpointCandidates:nearest.sort((a,b)=>a.meters-b.meters),notes:['Identical line segments only; intersecting junction ribbons can be intentional.','Near interior endpoints are screening candidates, NOT missing roads. currentNetworkLinks lists shared vertices, including bridge and track links excluded from the like-road near-endpoint screen.','No elevation, rendered tile coverage, orthophoto or church override checks.']},null,2));
