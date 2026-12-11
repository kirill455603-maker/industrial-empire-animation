import test from 'node:test';
import assert from 'node:assert/strict';
import {legPose,walkPose,upperPoint,CYCLE,TRAVEL,STANCE,GROUND,UPPER,LOWER,SCALE,bootSupport} from '../src/characters/petrovich-motion.mjs';
const eps=1e-7,rad=a=>a*Math.PI/180;
test('profile gait preserves reachable ankle targets and support without floor penetration',()=>{
 for(const shift of [0,.5]){
  let prev=null,heel=false,toe=false,flat=false,minKnee=180,maxKnee=0;
  for(let f=0;f<120;f+=.125){
   const l=legPose(f,shift),p=walkPose(f),a=rad(l.thigh),b=rad(l.thigh+l.knee);
   assert.ok(Math.abs(-UPPER*Math.sin(a)-LOWER*Math.sin(b)-l.x)<eps,'unreachable x');
   assert.ok(Math.abs(UPPER*Math.cos(a)+LOWER*Math.cos(b)-l.y)<eps,'unreachable y');
   assert.ok(Math.abs(l.thigh+l.knee+l.foot-l.pitch)<eps);
   const floor=l.y+l.bob+bootSupport(l.pitch);
   assert.ok(floor<=GROUND+eps,'penetration');
   if(l.inStance){
    assert.ok(Math.abs(floor-GROUND)<eps,'support');
    heel||=l.pitch<-4;toe||=l.pitch>4;flat||=l.pitch===0;
    minKnee=Math.min(minKnee,l.knee);maxKnee=Math.max(maxKnee,l.knee);
    const world=p.x+SCALE*(l.x+l.contactX*Math.cos(rad(l.pitch))-43*Math.sin(rad(l.pitch)));
    if(prev?.inStance&&l.phase>prev.phase&&l.contactX===prev.contactX)assert.ok(Math.abs(world-prev.world)<eps,'nominal contact slips');
    prev={...l,world};
   }else prev=l;
  }
  assert.ok(heel&&toe&&flat);assert.ok(minKnee<20&&maxKnee<48,`${minKnee},${maxKnee}`);
 }
 assert.ok(CYCLE>45&&TRAVEL<145&&STANCE>.6);
});
test('walking is periodic with opposite arm swing and stable torso-relative joints',()=>{
 assert.ok(walkPose(0).angles.leftUpperArm>0&&walkPose(0).angles.rightUpperArm<0);
 for(let f=0;f<90;f+=.125){
  const p=walkPose(f),q=walkPose(f+CYCLE),n=walkPose(f+.125);
  assert.ok(Math.abs(q.x-p.x-SCALE*TRAVEL)<eps);
  for(const k of Object.keys(p.angles)){assert.ok(Math.abs(p.angles[k]-q.angles[k])<eps);assert.ok(Math.abs(p.angles[k]-n.angles[k])<2.5,k);}
  assert.ok(p.x-100*SCALE>0&&p.x+155*SCALE<1080);
  assert.deepEqual(upperPoint(0,72,p.lean),[0,72]);
 }
});
