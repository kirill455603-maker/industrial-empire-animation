import test from 'node:test';
import assert from 'node:assert/strict';
import {legPose,CYCLE,TRAVEL,STANCE,GROUND,UPPER,LOWER,bootSupport} from '../src/characters/petrovich-motion.mjs';
const rad=a=>a*Math.PI/180;
test('world ankle velocity is continuous at toe-off and heel strike for both legs',()=>{
 const h=.0001;
 for(const shift of [0,.5])for(const cycle of [1,2])for(const phase of [0,STANCE]){
  const f=(cycle+phase-shift)*CYCLE;
  const world=t=>TRAVEL*t/CYCLE+legPose(t,shift).x;
  const before=(world(f)-world(f-h))/h,after=(world(f+h)-world(f))/h;
  assert.ok(Math.abs(before-after)<.001,`velocity discontinuity at ${phase}: ${before} / ${after}`);
 }
});
test('swing stays reachable with unchanged support, boot pitch and 20px lift',()=>{
 for(const shift of [0,.5])for(let f=0;f<120;f+=.125){
  const l=legPose(f,shift),a=rad(l.thigh),b=rad(l.thigh+l.knee);
  assert.ok(Math.abs(-UPPER*Math.sin(a)-LOWER*Math.sin(b)-l.x)<1e-7);
  assert.ok(Math.abs(UPPER*Math.cos(a)+LOWER*Math.cos(b)-l.y)<1e-7);
  assert.ok(l.y+l.bob+bootSupport(l.pitch)<=GROUND+1e-7);
  assert.ok(l.lift>=0&&l.lift<=20.000001&&l.pitch>=-6.000001&&l.pitch<=7.000001);
  if(l.inStance)assert.equal(l.lift,0);
 }
});
