import test from 'node:test';
import assert from 'node:assert/strict';
import * as face from '../src/characters/dima-face.mjs';
test('eyes have a continuous opaque aperture and close onto a single lid curve',()=>{
 assert.equal(typeof face.eyeGeometry,'function');
 for(const view of ['front','side']){
  let prior;
  for(let f=0;f<89;f+=.125){
   const p=face.facePose(view,f),g=face.eyeGeometry(75,p);
   assert.ok(g.top<=g.bottom && g.bottom-g.top<=56+1e-8);
   assert.ok(!/NaN|Infinity/.test(g.path));
   if(p.eyeOpen===0)assert.equal(g.top,g.bottom);
   if(prior)for(const k of ['top','bottom','cornerY'])assert.ok(Math.abs(g[k]-prior[k])<2.1);
   prior=g;
  }
  const g=face.eyeGeometry(75,face.facePose(view,19.5));
  assert.equal(g.top,102);assert.equal(g.bottom,102);
 }
});
test('gaze moves gently in both views without exceeding the eye aperture',()=>{
 for(const view of ['front','side']){
  let prior,min=Infinity,max=-Infinity;
  for(let f=0;f<90;f+=.125){
   const p=face.facePose(view,f);
   assert.ok(Number.isFinite(p.gazeX)&&Math.abs(p.gazeX)<=4.5);
   assert.ok(Number.isFinite(p.gazeY)&&Math.abs(p.gazeY)<=1.2);
   if(prior){assert.ok(Math.abs(p.gazeX-prior.gazeX)<.3);assert.ok(Math.abs(p.gazeY-prior.gazeY)<.15);}
   min=Math.min(min,p.gazeX);max=Math.max(max,p.gazeX);prior=p;
  }
  assert.ok(max-min>.8,'static gaze');
 }
});
test('breathing is small, periodic, rooted at hip and does not change walking transforms',()=>{
 assert.equal(typeof face.breathingPose,'function');
 assert.equal(typeof face.upperBodyPoint,'function');
 for(let f=0;f<90;f+=.125){
  const p=face.breathingPose('front',f),q=face.breathingPose('front',f+75);
  assert.ok(p.x>=1&&p.x<=1.009&&p.y>=1&&p.y<=1.013);
  assert.ok(Math.abs(p.x-q.x)<1e-10&&Math.abs(p.y-q.y)<1e-10);
  assert.deepEqual(face.upperBodyPoint(0,111,3,p),[0,111]);
  const pt=face.upperBodyPoint(40,-60,3,p);
  const theta=3*Math.PI/180;
  assert.ok(Math.abs(Math.hypot(pt[0],pt[1]-111)-Math.hypot(40*p.x,171*p.y))<1e-8);
  const side=face.breathingPose('side',f);
  assert.deepEqual(side,{x:1,y:1});
  assert.deepEqual(face.upperBodyPoint(40,-60,3,side),[40*Math.cos(theta)+171*Math.sin(theta),111+40*Math.sin(theta)-171*Math.cos(theta)]);
 }
 assert.ok(face.breathingPose('front',37.5).y>1.01);
});
