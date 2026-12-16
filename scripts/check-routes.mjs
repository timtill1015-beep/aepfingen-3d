import assert from 'node:assert/strict';

// Only modelled, visible surfaces qualify. The orthophoto terrain, paint,
// skirts and the skirts' shadows cannot hide a missing walkable surface.
export function checkRoutes(T,scene){
 scene.updateMatrixWorld(true);
 const by=name=>{const m=scene.getObjectByName(name);assert(m,name);return m;};
 const visibility=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;};
 const meshes=g=>{const list=[];g.traverse(m=>{if(m.isMesh)list.push(m);});return list;};
 const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
 function hit(x,z,targets,minNormal=.55){
  ray.ray.origin.set(x,150,z);
  return ray.intersectObjects(targets.filter(visibility),false).find(v=>
   v.face.normal.clone().transformDirection(v.object.matrixWorld).y>=minNormal);
 }
 const stair=by('St. Blasius · Kirchhofaufgang');
 const low=by('Kirchhof · ebener Anschluss am Treppenfuß');
 const top=by('Kirchhof · durchgehendes oberes Podest');
 const link=by('Kirchhof · Weg vom oberen Podest zur Kirche');
 const walk=by('Kirchhof · Weg zwischen Kirche und oberem Podest');
 const side=by('Kirchhof · äußerer Gehweg');
 const toe=by('Kirchhof · Streifen am Mauerfuß');
 const stitch=(t,s=0)=>{const p=stair.localToWorld(new T.Vector3(t,0,s));return [p.x,p.z];};
 const cap=meshes(stair);
 const pav=by('Hof · graues Verbundpflaster');
 const drive=by('Hof · Asphaltanschluss an die Hauptstraße');
 const grass=by('Scheunengiebel · gebogene Grünzunge');
 const road=by('Bachstraße · Asphalt bis zur Hauptstraße');
 const fence=by('Bachstraße · hofseitiger Metallzaun');
 const rails=meshes(fence);
 const counts={};
 function route(label,line,targets,margin,jump,barriers=[],allowed=()=>true){
  let samples=0;
  for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[u,v]=line[i],len=Math.hypot(u-x,v-z);
   const n=Math.ceil(len/.12);
   for(const side of [-margin,0,margin]){
    let prev=null;
    for(let j=0;j<=n;j++){
     const a=x+(u-x)*j/n-(v-z)/len*side,b=z+(v-z)*j/n+(u-x)/len*side;
     const at=label+': '+a.toFixed(2)+', '+b.toFixed(2);
     const floor=hit(a,b,targets);
     assert(floor,at+' keine passende Oberfläche');
     const y=floor.point.y;
     assert(!prev||Math.abs(y-prev.point.y)<=jump||allowed(floor,prev),at+' abrupter Höhenwechsel '+(prev?Math.abs(y-prev.point.y).toFixed(3):''));
     if(barriers.length)assert(!hit(a,b,barriers,.1),at+' blockiert');
     prev=floor;samples++;
    }
   }
  }
  counts[label]=samples;
 }
 const stairs=()=>route('Kirchhof',[[88.15,-71.75],stitch(-1.3),stitch(.15),stitch(6.18),
  [80.45,-74.40],[80.48,-73.60],[80.37,-72.64],[79.75,-71.64],[79.05,-70.55],[78.24,-69.70],[77.36,-69.38],[76.71,-69.42]],
  [side,toe,low,...cap,top,link,walk],.24,.085,[],(a,b)=>
   (cap.includes(a.object)||cap.includes(b.object))&&Math.abs(a.point.y-b.point.y)<=.205);
 const yards=()=>{
  route('Hof Pflaster–Asphalt',[[72.90,-14.42],[76.35,-14.42],[78.41,-14.42]],[pav,drive],.26,.085,[],()=>false);
  route('Hof Pflaster–Grün',[[65.1,-14.8],[65.1,-17.24],[65.1,-19.35]],[pav,grass],.26,.085,[],()=>false);
 };
 const bach=()=>route('Bachstraße',[[74,22],[77,23],[81,24.5],[86,26],[91,28],[98,30.1],[107,33.5]],
   [road],1.6,.085,rails,()=>false);
 const trees=()=>{
  for(let n=1;n<=3;n++){
   const tree=by('Kirchhofvorplatz · Baum '+n);
   const bed=by(n===1?'Kirchhof · Erdbeet für den Solitärbaum':'Grüninsel am Kirchhofvorplatz');
   const p=tree.getWorldPosition(new T.Vector3());
   for(const [x,z] of [[0,0],[.12,0],[-.12,0],[0,.12],[0,-.12]]){
    const floor=hit(p.x+x,p.z+z,[bed]);
    assert(floor&&Math.abs(p.y-floor.point.y)<.13,'Kirchhofbaum '+n+' nicht im vorgesehenen Beet');
   }
  }
 };
 stairs();yards();bach();trees();
 // Prove the tests actually detect missing or misplaced geometry. Restore the
 // running scene in finally, even if a test unexpectedly succeeds.
 function mutation(label,apply,restore,check,expected){
  try{apply();scene.updateMatrixWorld(true);assert.throws(check,expected,label);}
  finally{restore();scene.updateMatrixWorld(true);}
 }
 mutation('Podest entfernt',()=>{top.visible=false;link.visible=false;},()=>{top.visible=true;link.visible=true;},stairs,/Kirchhof:/);
 mutation('Asphaltstück fehlt',()=>{drive.visible=false;},()=>{drive.visible=true;},yards,/Hof Pflaster–Asphalt:/);
 const offset=fence.position.clone();
 mutation('Zaun auf Fahrbahn',()=>{fence.position.z+=9.1;},()=>fence.position.copy(offset),bach,/Bachstraße:.*blockiert/);
 const tree=by('Kirchhofvorplatz · Baum 1'),pos=tree.position.clone();
 mutation('Baum auf Mauer',()=>{tree.position.x-=1.55;tree.position.y+=.59;},()=>tree.position.copy(pos),trees,/Kirchhofbaum 1/);
 console.log('Streckenprüfung:',JSON.stringify(counts),'plus 3 Baumstandorte; 4 absichtliche Fehler erkannt.');
}
