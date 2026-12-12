import test from 'node:test';
import assert from 'node:assert/strict';
import {solveTwoBone} from '../src/characters/rig-kinematics.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
test('shared solver reconstructs reachable targets for both character proportions and bend directions',()=>{
 for(const [upper,lower] of [[91,87],[91,101],[Math.hypot(-1,91),101]])for(const sign of [-1,1])for(let a=-.5;a<=.5;a+=.1)for(let k=.05;k<1.6;k+=.1){
  const knee=sign*k,x=-upper*Math.sin(a)-lower*Math.sin(a+knee),y=upper*Math.cos(a)+lower*Math.cos(a+knee);
  const p=solveTwoBone(x,y,upper,lower,sign);
  near(-upper*Math.sin(p.thigh)-lower*Math.sin(p.thigh+p.knee),x);
  near(upper*Math.cos(p.thigh)+lower*Math.cos(p.thigh+p.knee),y);
  near(p.thigh,a);near(p.knee,knee);
 }
});
test('shared solver preserves legacy clamping and sign at unreachable targets',()=>{
 for(const [upper,lower] of [[91,87],[91,101]])for(const sign of [-1,1])for(const x of [-25,0,25])for(const y of [0,20,170,200,400]){
  const knee=sign*Math.acos(Math.max(-1,Math.min(1,(x*x+y*y-upper**2-lower**2)/(2*upper*lower))));
  const thigh=Math.atan2(-x,y)-Math.atan2(lower*Math.sin(knee),upper+lower*Math.cos(knee));
  assert.deepEqual(solveTwoBone(x,y,upper,lower,sign),{thigh,knee});
 }
});
test('invalid geometry fails before producing a broken pose',()=>{
 for(const args of [[NaN,10,91,87],[0,Infinity,91,87],[0,10,0,87],[0,10,91,-1],[0,10,91,87,0]])assert.throws(()=>solveTwoBone(...args),RangeError);
});
