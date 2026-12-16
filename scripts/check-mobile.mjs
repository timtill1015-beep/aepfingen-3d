import fs from 'node:fs';
import assert from 'node:assert/strict';
const src = fs.readFileSync(process.argv[2] || './aepfingen-3d/viewer.js', 'utf8');
const read = (a,b) => src.slice(src.indexOf(a), src.indexOf(b));
function element() {
  const handlers = new Map(), captures = [];
  return {captures, setPointerCapture:id=>captures.push(id), addEventListener:(name,fn)=>handlers.set(name,fn),
   fire(name,pointerId,clientX=0,clientY=0){(this['on'+name]||handlers.get(name))?.({pointerId,clientX,clientY});}};
}
const el=element(), canvas=element();
const {clear, value, look}=new Function('$','renderer',`
 let rise=0,flight=true,yaw=0,pitch=0,drag=null;
 ${read(' function hold(id,fn){',' const clearRise=')}
 const clear=hold('rise',v=>rise=v);
 ${read(" renderer.domElement.addEventListener('pointerdown',e=>{if(flight&&!drag)",' const keys=new Set();')}
 return {clear,value:()=>rise,look:()=>[yaw,pitch]};`)(()=>el,{domElement:canvas});
el.fire('pointerdown',1); el.fire('pointerdown',2); el.fire('pointercancel',2);
assert.equal(value(),1); assert.deepEqual(el.captures,[1]);
el.fire('lostpointercapture',1); assert.equal(value(),0);
el.fire('pointerdown',3); clear(); assert.equal(value(),0);
el.fire('pointerdown',4); el.fire('lostpointercapture',3); assert.equal(value(),1);
canvas.fire('pointerdown',1); canvas.fire('pointerdown',2); canvas.fire('pointerup',2);
assert.deepEqual(canvas.captures,[1]);
canvas.fire('pointermove',1,10,5); assert.deepEqual(look(),[-.04,-.02]);
canvas.fire('pointercancel',1); canvas.fire('pointermove',1,30,30); assert.deepEqual(look(),[-.04,-.02]);
console.log('PASS: pointer ownership, cancellation and reset for look and vertical hold');
