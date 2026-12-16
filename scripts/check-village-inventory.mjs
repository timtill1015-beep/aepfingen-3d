import {readFileSync} from 'node:fs';
import {resolve,dirname,join} from 'node:path';

const input=resolve(process.argv[2] || 'aepfingen-3d/data/village.json');
const d=JSON.parse(readFileSync(input,'utf8'));
const docsPath=join(dirname(dirname(input)),'DETAIL-REKONSTRUKTION.md');
let docs='';try{docs=readFileSync(docsPath,'utf8')}catch(e){if(e.code!=='ENOENT')throw e;}
const S=200,R=111195,co=Math.cos(d.origin[1]*Math.PI/180);
const xy=([lon,lat])=>[(lon-d.origin[0])*R*co,(d.origin[1]-lat)*R];
const {bounds:b,cols,rows,heights}=d.terrain;
if(heights.length!==cols*rows||!heights.every(Number.isFinite))throw Error('Invalid coarse terrain grid');
const [west,north]=xy([b[0],b[3]]),[east,south]=xy([b[2],b[1]]);
const dx=(east-west)/(cols-1),dz=(south-north)/(rows-1),det=d.terrainDetail;
if(det&&(det.heights.length!==det.cols*det.rows||!det.heights.every(Number.isFinite)))throw Error('Invalid fine terrain grid');
const fine=det?[west+dx*det.i0,north+dz*det.j0,west+dx*det.i1,north+dz*det.j1]:null;
const overlap=(a,b,c,d)=>Math.max(0,Math.min(b,d)-Math.max(a,c));
const cells=new Map;
for(let j=Math.floor(north/S);j<Math.ceil(south/S);j++)for(let i=Math.floor(west/S);i<Math.ceil(east/S);i++){
 const minX=Math.max(west,i*S),maxX=Math.min(east,(i+1)*S),minZ=Math.max(north,j*S),maxZ=Math.min(south,(j+1)*S);
 const area=(maxX-minX)*(maxZ-minZ),fineArea=fine?overlap(minX,maxX,fine[0],fine[2])*overlap(minZ,maxZ,fine[1],fine[3]):0;
 cells.set(`${i},${j}`,{sector:`${i},${j}`,center:[(minX+maxX)/2,(minZ+maxZ)/2],areaM2:Math.round(area),coarseTerrain:true,fineTerrainPercent:+(100*fineArea/area).toFixed(1),lod2:0,osmBuildings:0,estimatedTrees:0,roadM:0});
}
const find=([x,z])=>x>=west&&x<=east&&z>=north&&z<=south?cells.get(`${Math.floor(x/S)},${Math.floor(z/S)}`):undefined;
const outside={lod2:0,osmBuildings:0,estimatedTrees:0};
const add=(k,p)=>{const c=find(p);if(c)c[k]++;else outside[k]++;};
const midpoint=pts=>{let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;for(const [x,z] of pts){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,z);b=Math.max(b,z);}return [(l+r)/2,(t+b)/2];};
let nRoofs=0;
for(const [, , ,parts] of d.city){
 const points=[];
 for(const [kind,rings] of parts){if(kind===2)nRoofs++;for(const ring of rings)for(let k=0;k<ring.length;k+=3)points.push([ring[k],ring[k+2]]);}
 add('lod2',midpoint(points));
}
for(const {points} of d.buildings)add('osmBuildings',midpoint(points.map(xy)));
for(const p of d.trees)add('estimatedTrees',xy(p));
let roadOutside=0;
for(const road of d.roads){
 const pts=road.points.map(xy);
 for(let k=1;k<pts.length;k++){
  const [x0,z0]=pts[k-1],[x1,z1]=pts[k],a=x1-x0,b=z1-z0,len=Math.hypot(a,b);
  if(!len)continue;
  const ts=[0,1];
  for(const [v,w,lo,hi] of [[x0,a,west,east],[z0,b,north,south]])if(w){
   for(const g of [lo,hi]){const t=(g-v)/w;if(t>0&&t<1)ts.push(t);}
   for(let g=Math.ceil(Math.max(lo,Math.min(v,v+w))/S)*S;g<Math.min(hi,Math.max(v,v+w));g+=S){const t=(g-v)/w;if(t>0&&t<1)ts.push(t);}
  }
  ts.sort((a,b)=>a-b);
  for(let i=1;i<ts.length;i++){const t=(ts[i]+ts[i-1])/2,length=(ts[i]-ts[i-1])*len,c=find([x0+t*a,z0+t*b]);if(c)c.roadM+=length;else roadOutside+=length;}
 }
}
const sectors=[...cells.values()];
const n=f=>sectors.filter(f).length;
const round=n=>+n.toFixed(1);
const result={
 input,sectorGrid:{meters:S,axes:'X Osten, Z Süden, Indizes ab Viewer-Ursprung; angeschnittene Randsektoren enthalten',total:sectors.length,withLoD2:n(c=>c.lod2>0),withAnyBuildings:n(c=>c.lod2+c.osmBuildings>0),withRoads:n(c=>c.roadM>0),withEstimatedTrees:n(c=>c.estimatedTrees>0),withAnyFineTerrain:n(c=>c.fineTerrainPercent>0),withFullFineTerrain:n(c=>c.fineTerrainPercent===100)},
 layers:{
  lod2:{records:d.city.length,roofSurfaces:nRoofs,meaning:'Amtliche Gebäudehüllen; keine Aussage über Fassade, Renderunterdrückung oder innere Vollständigkeit.'},
  osmBuildings:{records:d.buildings.length,meaning:'Ergänzende OSM-Grundrisse; keine Deduplizierung gegen LoD2 geprüft.'},
  roads:{records:d.roads.length,insideTerrainCenterlineM:round(sectors.reduce((n,c)=>n+c.roadM,0)),outsideTerrainCenterlineM:round(roadOutside),meaning:'OSM-Mittellinien ohne Aussage über Bord, Gehweg, tatsächliche Straßenbreite oder doppelte Wege.'},
  trees:{records:d.trees.length,meaning:'nDOM-basierte Schätzobjekte; keine art- oder standortgenaue Baumaufnahme.'},
  terrain:{product:d.terrain.product,grid:[cols,rows],spacingM:[round(dx),round(dz)],fineGrid:det?[det.cols,det.rows]:null,fineSpacingM:det?[round(dx/det.f),round(dz/det.f)]:null,fineAreaPercent:fine?round(100*(fine[2]-fine[0])*(fine[3]-fine[1])/((east-west)*(south-north))):0,meaning:'Rasterdeckung beweist keine lückenfreie Rendering-Oberfläche und keine Zentimetergenauigkeit.'}
 },
 outsideTerrain:outside,
 handcrafted:{status:'Flächenanteil nicht ermittelbar: village.json enthält keine räumlichen Provenienzpolygone der handgebauten Geometrie in viewer.js.',documentedSections:[...docs.matchAll(/^#{1,4}\s+(0\.\d+)[^\n]*/gm)].map(m=>m[0].replace(/^#+\s+/,'')).slice(-7),meaning:'Ein beschriebener Detailschwerpunkt gilt nicht als vollständig abgenommener Straßenabschnitt.'},
 nextQA:['Kirchhof rasterweise abfliegen und sichtbare Materiallücken aus Bodenhöhe plus schräg von oben prüfen.','Straßensektoren mit vielen LoD2-Hüllen außerhalb des Nahrasters als Nächstes durchgehen; vor Ort unbelegte Details trennen.','Erfasste Quellen, Detailflächen, unverifizierte Rückseiten und Abnahmezustand künftig als Geometrie-Metadaten katalogisieren.'],
 sectors:sectors.map(c=>({...c,center:c.center.map(round),roadM:round(c.roadM)}))
};
console.log(JSON.stringify(result,null,2));
