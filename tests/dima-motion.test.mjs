import test from 'node:test';
import assert from 'node:assert/strict';
import {legPose,sidePose,frontPose,WALK_CYCLE,STEP_TRAVEL,GROUND_Y,LEG_UPPER,LEG_LOWER} from '../src/characters/dima-motion.mjs';
const eps=1e-7;
const sole=(leg,px)=>{const a=leg.pitch*Math.PI/180;return [leg.x+px*Math.cos(a)-38*Math.sin(a),leg.y+px*Math.sin(a)+38*Math.cos(a)+leg.bob];};
test('heel-to-toe gait reaches ankle target, stays above floor and preserves support',()=>{
  for(const shift of [0,.5]){
    let previous=null,minKnee=180,stanceKneeSum=0,stanceCount=0,heel=false,toe=false,flat=false;
    for(let frame=0;frame<90;frame+=.125){
      const leg=legPose(frame,shift),pose=sidePose(frame);
      const a=leg.thigh*Math.PI/180,b=(leg.thigh+leg.knee)*Math.PI/180;
      assert.ok(Math.abs(-LEG_UPPER*Math.sin(a)-LEG_LOWER*Math.sin(b)-leg.x)<eps);
      assert.ok(Math.abs(LEG_UPPER*Math.cos(a)+LEG_LOWER*Math.cos(b)-leg.y)<eps);
      assert.ok(leg.knee>=0 && leg.knee<100);
      assert.ok(Math.abs(leg.thigh+leg.knee+leg.foot-leg.pitch)<eps);
      const [cx,cy]=sole(leg,leg.contactX),world=pose.x+1.95*cx;
      for(const px of [-24,59])assert.ok(sole(leg,px)[1]<=GROUND_Y+eps,'sole below ground');
      if(leg.inStance){
        assert.ok(Math.abs(cy-GROUND_Y)<eps);
        minKnee=Math.min(minKnee,leg.knee);
        stanceKneeSum+=leg.knee;stanceCount++;
        assert.ok(leg.knee<40,'excessive stance knee bend');
        heel ||= leg.pitch < -5;
        toe ||= leg.pitch > 5;
        flat ||= leg.pitch===0;
        if(previous?.inStance&&leg.phase>previous.phase&&leg.contactX===previous.contactX)assert.ok(Math.abs(world-previous.world)<eps);
      }
      if(previous){
        assert.ok(Math.hypot(leg.x-previous.x,leg.y-previous.y)<2,'ankle path jumps');
        assert.ok(Math.abs(leg.pitch-previous.pitch)<2,'foot pitch jumps');
      }
      previous={...leg,world};
    }
    assert.ok(heel&&toe&&flat,'missing stance phase');
    assert.ok(minKnee<14,'support leg remains too bent');
    assert.ok(stanceKneeSum/stanceCount<19,'average stance bend too high');
  }
  assert.ok(Math.abs(sidePose(WALK_CYCLE).x-sidePose(0).x-STEP_TRAVEL*1.95)<eps);
});
test('body lean is periodic, small and forward-facing',()=>{
  for(let f=0;f<90;f++){assert.ok(sidePose(f).bodyLean>0&&sidePose(f).bodyLean<4);assert.ok(Math.abs(sidePose(f).bodyLean-sidePose(f+WALK_CYCLE).bodyLean)<eps);}
});
test('gesture eases in and out instead of starting raised',()=>{
  assert.equal(frontPose(0).angles.rightUpperArm,-8);
  assert.equal(frontPose(89).angles.rightUpperArm,-8);
  assert.ok(frontPose(35).angles.rightUpperArm<-30);
  for(let f=0;f<90;f++)assert.ok(Object.values(frontPose(f).angles).every(Number.isFinite));
});

test('longer step keeps the complete walking body within the portrait frame',()=>{
  assert.equal(STEP_TRAVEL,145);
  for(let f=0;f<90;f+=.125){
    const pose=sidePose(f);
    // Conservative 100px envelope around the torso for head and arm silhouettes.
    assert.ok(pose.x-100*1.95>0 && pose.x+100*1.95<1080);
    for(const [shift,hipX] of [[0,-13],[.5,7]]){
      const leg=legPose(f,shift),a=leg.pitch*Math.PI/180;
      for(const px of [-24,59]) {
        const world=pose.x+1.95*(hipX+leg.x+px*Math.cos(a)-38*Math.sin(a));
        assert.ok(world>0 && world<1080,'boot outside portrait frame');
      }
    }
  }
});
