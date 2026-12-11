// Deterministic two-segment gait, in the local pixel coordinate space of rig 1.0.
export const WALK_CYCLE=45;
export const STANCE=.6;
export const STEP_TRAVEL=110;
export const LEG_UPPER=91;
export const LEG_LOWER=87;
const tau=Math.PI*2;
const radToDeg=180/Math.PI;
const mod=(n,m)=>((n%m)+m)%m;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=t=>t*t*(3-2*t);
export function legPose(frame,shift=0){
  const phase=mod(frame/WALK_CYCLE+shift,1);
  const bob=3*Math.cos(tau*2*frame/WALK_CYCLE);
  const inStance=phase<STANCE;
  const t=inStance?phase/STANCE:(phase-STANCE)/(1-STANCE);
  const x=inStance?33-66*t:-33+66*smooth(t);
  const lift=inStance?0:26*Math.sin(Math.PI*t)**2;
  const y=169-bob-lift;
  const knee=Math.acos(clamp((x*x+y*y-LEG_UPPER**2-LEG_LOWER**2)/(2*LEG_UPPER*LEG_LOWER),-1,1));
  const thigh=Math.atan2(-x,y)-Math.atan2(LEG_LOWER*Math.sin(knee),LEG_UPPER+LEG_LOWER*Math.cos(knee));
  const pitch=inStance?0:-9*Math.sin(tau*t);
  return {phase,inStance,x,y,bob,thigh:thigh*radToDeg,knee:knee*radToDeg,foot:pitch-(thigh+knee)*radToDeg,pitch};
}
export function sidePose(frame){
  const l=legPose(frame,0),r=legPose(frame,.5);
  const swing=Math.sin(tau*frame/WALK_CYCLE);
  return {x:326+frame/WALK_CYCLE*STEP_TRAVEL*1.95,bob:l.bob,
    angles:{leftThigh:l.thigh,leftShin:l.knee,leftFoot:l.foot,
      rightThigh:r.thigh,rightShin:r.knee,rightFoot:r.foot,
      leftUpperArm:14*swing,rightUpperArm:-14*swing,
      leftForearm:-12-7*Math.max(0,swing),rightForearm:-12-7*Math.max(0,-swing),
      head:1.8*Math.sin(tau*frame/WALK_CYCLE-.5)}};
}
export function frontPose(frame){
  const ramp=(a,b)=>smooth(clamp((frame-a)/(b-a),0,1));
  const raise=ramp(5,22)*(1-ramp(66,86));
  const emphasis=Math.sin(tau*(frame-22)/28)*raise;
  return {x:540,bob:1.5*Math.sin(tau*frame/75),
    angles:{rightUpperArm:-8-39*raise-6*emphasis,rightForearm:-10-39*raise-8*emphasis,
      rightHand:6*emphasis,leftUpperArm:7+3*raise,leftForearm:5+4*raise,head:-3*raise+1.5*emphasis}};
}
