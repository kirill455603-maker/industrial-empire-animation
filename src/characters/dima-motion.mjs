// Deterministic two-segment gait, in the local pixel coordinate space of rig 1.0.
export const WALK_CYCLE=45;
export const STANCE=.6;
export const STEP_TRAVEL=145;
export const STANDING_ANKLE_Y=176;
export const GROUND_Y=STANDING_ANKLE_Y+38;
export const LEG_UPPER=91;
export const LEG_LOWER=87;
const tau=Math.PI*2;
const radToDeg=180/Math.PI;
const mod=(n,m)=>((n%m)+m)%m;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=t=>t*t*(3-2*t);
export function legPose(frame,shift=0){
  const phase=mod(frame/WALK_CYCLE+shift,1);
  const bob=1.3*Math.cos(tau*2*(frame/WALK_CYCLE-.05));
  const inStance=phase<STANCE;
  const t=inStance?phase/STANCE:(phase-STANCE)/(1-STANCE);
  const half=STEP_TRAVEL*STANCE/2;
  const baseX=inStance?half*(1-2*t):half*(2*smooth(t)-1);
  const lift=inStance?0:24*Math.sin(Math.PI*t)**2;
  // Screen coordinates: negative pitch raises toes, positive pitch raises heel.
  const pitch=inStance?(t<.22?-8*(1-smooth(t/.22)):t>.78?10*smooth((t-.78)/.22):0):10-18*smooth(t);
  const contactX=inStance?(t<.22?-24:t>.78?59:0):59-83*smooth(t);
  const contactY=38;
  const p=pitch*Math.PI/180;
  const x=baseX+contactX-(contactX*Math.cos(p)-contactY*Math.sin(p));
  const y=STANDING_ANKLE_Y-bob-lift+contactY-(contactX*Math.sin(p)+contactY*Math.cos(p));
  const knee=Math.acos(clamp((x*x+y*y-LEG_UPPER**2-LEG_LOWER**2)/(2*LEG_UPPER*LEG_LOWER),-1,1));
  const thigh=Math.atan2(-x,y)-Math.atan2(LEG_LOWER*Math.sin(knee),LEG_UPPER+LEG_LOWER*Math.cos(knee));
  return {phase,inStance,x,y,bob,contactX,contactY,lift,thigh:thigh*radToDeg,knee:knee*radToDeg,foot:pitch-(thigh+knee)*radToDeg,pitch};
}
export function sidePose(frame){
  const l=legPose(frame,0),r=legPose(frame,.5);
  // Heel strike is phase zero; the opposite shoulder leads the stride.
  const phase=tau*frame/WALK_CYCLE;
  const swing=Math.cos(phase);
  const bodyLean=2.4+1.3*Math.cos(2*phase-.3);
  return {x:255+frame/WALK_CYCLE*STEP_TRAVEL*1.95,hipShift:0,bob:l.bob,bodyLean,
    angles:{leftThigh:l.thigh,leftShin:l.knee,leftFoot:l.foot,
      rightThigh:r.thigh,rightShin:r.knee,rightFoot:r.foot,
      leftUpperArm:26*swing,rightUpperArm:-26*swing,
      leftForearm:-23+8*swing,rightForearm:-23-8*swing,
      head:-bodyLean+1.5*Math.sin(2*phase-.5)}};
}
export function frontPose(frame){
  const ramp=(a,b)=>smooth(clamp((frame-a)/(b-a),0,1));
  const raise=ramp(5,22)*(1-ramp(66,86));
  const emphasis=Math.sin(tau*(frame-22)/28)*raise;
  // Shift toward the non-gesturing leg; solve each projected leg against a fixed ankle.
  const hipShift=raise===0?0:-8*raise+emphasis;
  const bob=.4+1.1*raise+.12*Math.sin(tau*frame/75);
  const x=-hipShift,y=LEG_UPPER+LEG_LOWER-bob;
  const bend=Math.acos(clamp((x*x+y*y-LEG_UPPER**2-LEG_LOWER**2)/(2*LEG_UPPER*LEG_LOWER),-1,1));
  const legs={};
  for(const [side,sign] of [['left',-1],['right',1]]){
    const knee=sign*bend;
    const thigh=Math.atan2(-x,y)-Math.atan2(LEG_LOWER*Math.sin(knee),LEG_UPPER+LEG_LOWER*Math.cos(knee));
    legs[side+'Thigh']=thigh*radToDeg;
    legs[side+'Shin']=knee*radToDeg;
    legs[side+'Foot']=-(thigh+knee)*radToDeg;
  }
  return {x:540,hipShift,bob,bodyLean:raise===0?0:-2.7*raise+.65*emphasis,
    angles:{...legs,rightUpperArm:-8-39*raise-6*emphasis,rightForearm:-10-39*raise-8*emphasis,
      rightHand:6*emphasis,leftUpperArm:7+3*raise,leftForearm:5+4*raise,head:-3*raise+1.5*emphasis}};
}
