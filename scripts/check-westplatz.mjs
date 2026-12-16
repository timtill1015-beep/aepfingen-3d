import assert from 'node:assert/strict';
export function checkWestplatz(lib,scene){
 scene.updateMatrixWorld(true);
 const by=name=>{const mesh=scene.getObjectByName(name);assert(mesh,name);return mesh;};
 const asphalt=by('Westplatz · asphaltierter Kirchzugang');
 const blocks=by('Westplatz · helles Betonpflaster');
 const grass=by('Westplatz · Randstreifen der Kirchenwiese');
 const ray=new lib.Raycaster(new lib.Vector3(),new lib.Vector3(0,-1,0));
 function hit(x,z,obj){ray.ray.origin.set(x,150,z);return ray.intersectObject(obj,false)[0]?.point.y;}
 let count=0,maxMismatch=0,maxSlope=0;
 function check(points,left,right){
  for(let i=1;i<points.length;i++){
   const [a,b]=points[i-1],[u,v]=points[i],dx=u-a,dz=v-b,len=Math.hypot(dx,dz),n=Math.ceil(len/.13);
   for(let j=1;j<n;j++){
    const t=j/n,x=a+dx*t,z=b+dz*t;
    const ex=-dz/len*.001,ez=dx/len*.001;
    const A=hit(x+ex,z+ez,left)??hit(x-ex,z-ez,left);
    const B=hit(x+ex,z+ez,right)??hit(x-ex,z-ez,right);
    assert(Number.isFinite(A)&&Number.isFinite(B),'Westplatz: Naht nicht beidseitig geschlossen '+x+','+z);
    maxMismatch=Math.max(maxMismatch,Math.abs(A-B));
    const dx2=-dz/len*.06,dz2=dx/len*.06;
    const lo=hit(x+dx2,z+dz2,left)??hit(x-dx2,z-dz2,left);
    const hi=hit(x+dx2,z+dz2,right)??hit(x-dx2,z-dz2,right);
    assert(Number.isFinite(lo)&&Number.isFinite(hi),'Westplatz: Proben neben Naht fehlen');
    maxSlope=Math.max(maxSlope,Math.abs(hi-lo));count++;
   }
  }
 }
 check([[43.86,-51.08],[45.06,-56.62],[46.37,-61.34],[47.13,-64.23],[47.74,-67.75]],blocks,asphalt);
 check([[54.75,-50.35],[52.79,-54.43],[52.19,-60.03],[54.12,-61.01],[55.67,-61.28],[57.21,-61.94],[57.74,-63.38],[57.37,-64.44],[55.21,-64.25],[53.66,-64.15],[53.65,-67.55]],asphalt,grass);
 assert(maxMismatch<.008,'Westplatz: Nahtstufe höher als 8 mm: '+maxMismatch);
 assert(maxSlope<.075,'Westplatz: Höhenwechsel auf 12 cm zu steil: '+maxSlope);
 console.log('Westplatz: '+count+' Dreierproben, Naht max. '+(maxMismatch*1000).toFixed(2)+' mm, Übergang max. '+(maxSlope*1000).toFixed(2)+' mm');
}
