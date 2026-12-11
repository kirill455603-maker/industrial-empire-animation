import {solveTwoBone} from './rig-kinematics.mjs';
const tau=2*Math.PI,rad=a=>a*Math.PI/180,deg=a=>a*180/Math.PI;
const smooth=t=>t*t*(3-2*t),ramp=t=>smooth(Math.max(0,Math.min(1,t)));
// Maximum projected contour including the round outline. Shared by any contour-based boot.
export function contourSupport(contact,pitch){
 const a=rad(pitch),p=([x,y])=>x*Math.sin(a)+y*Math.cos(a);
 const q=(a,b,c)=>{const t=(a-b)/(a-2*b+c);return t>0&&t<1?Math.max(a,c,(1-t)**2*a+2*(1-t)*t*b+t*t*c):Math.max(a,c);};
 return contact.strokeRadius+Math.max(...contact.points.map(p),...contact.curves.map(c=>q(...c.map(p))));
}
export function sampleLeg(profile,frame,shift=0){
 const g=profile.parameters.gait,phase=((frame/g.cycle+shift)%1+1)%1,bob=g.bob*Math.cos(tau*2*(frame/g.cycle-(g.bobPhase ?? .05)));
 const inStance=phase<g.stance,t=inStance?phase/g.stance:(phase-g.stance)/(1-g.stance),half=g.travel*g.stance/2;
 const baseX=inStance?half*(1-2*t):half*(2*smooth(t)-1)-(g.hermite?g.travel*(1-g.stance)*t*(1-t)*(1-2*t):0);
 const pitch=inStance?(t<.22?g.heelPitch*(1-smooth(t/.22)):t>.78?g.toePitch*smooth((t-.78)/.22):0):g.toePitch-(g.toePitch-g.heelPitch)*smooth(t);
 const contactX=inStance?(t<.22?g.heelX:t>.78?g.toeX:0):g.toeX-(g.toeX-g.heelX)*smooth(t);
 const a=rad(pitch),lift=inStance?0:g.lift*Math.sin(Math.PI*t)**2,c=g.contact;
 const x=c.kind==='point'?baseX+contactX-(contactX*Math.cos(a)-c.y*Math.sin(a)):baseX+contactX*(1-Math.cos(a))+c.y*Math.sin(a);
 const y=c.kind==='point'?g.ankle-bob-lift+c.y-(contactX*Math.sin(a)+c.y*Math.cos(a)):g.ankle+c.groundOffset-bob-lift-contourSupport(c,pitch);
 const {thigh,knee}=solveTwoBone(x,y,g.upper,g.lower);
 const angle=c.kind==='point'?v=>v*(180/Math.PI):deg;
 return {phase,inStance,x,y,bob,contactX,...(c.kind==='point'?{contactY:c.y}:{}),lift,thigh:angle(thigh),knee:angle(knee),foot:pitch-angle(thigh+knee),pitch};
}
export function sampleWalk(profile,frame){
 const g=profile.parameters.gait,l=sampleLeg(profile,frame),r=sampleLeg(profile,frame,.5),a=tau*frame/g.cycle,swing=Math.cos(a),lean=g.lean+g.leanWave*Math.cos(2*a-.3);
 return {x:g.startX+frame/g.cycle*g.travel*profile.scale,hipShift:0,bob:l.bob,lean,angles:{leftThigh:l.thigh,leftShin:l.knee,leftFoot:l.foot,rightThigh:r.thigh,rightShin:r.knee,rightFoot:r.foot,leftUpperArm:g.arm*swing,rightUpperArm:-g.arm*swing,leftForearm:g.elbow+g.elbowWave*swing,rightForearm:g.elbow-g.elbowWave*swing,head:-lean+g.headWave*Math.sin(2*a-.5)}};
}
export function sampleGesture(profile,frame){
 const g=profile.parameters.gait,p=profile.parameters.gesture;
 const lift=ramp((frame-p.rise[0])/p.rise[1])*(1-ramp((frame-p.fall[0])/p.fall[1]));
 const emphasis=Math.sin(tau*(frame-p.emphasis[0])/p.emphasis[1])*lift;
 const hipShift=lift===0?0:p.hip*lift+p.hipEmphasis*emphasis,bob=p.bobBase+p.bob*lift+p.bobWave[0]*Math.sin(tau*frame/p.bobWave[1]);
 const lean=lift===0?0:p.lean*lift+p.leanEmphasis*emphasis;
 const angles={};
 for(const [i,side,sign] of [[0,'left',-1],[1,'right',1]]){
  const dx=p.ankleX[i],authored=Math.atan2(-dx,g.upper),upper=Math.hypot(dx,g.upper),lower=g.lower;
  const pose=hipShift===0&&bob===0?{thigh:0,knee:0}:solveTwoBone(dx-hipShift,g.upper+lower-bob,upper,lower,sign);
  const neutral=hipShift===0&&bob===0,angle=g.contact.kind==='point'?v=>v*(180/Math.PI):deg;
  angles[side+'Thigh']=neutral?0:angle(pose.thigh-authored);angles[side+'Shin']=neutral?0:angle(pose.knee+authored);angles[side+'Foot']=neutral?0:angle(-(pose.thigh+pose.knee));
 }
 for(const [bone,[base,amp,em]] of Object.entries(p.angles))angles[bone]=base+amp*lift+em*emphasis;
 angles.head+=p.headWave[0]*Math.sin(tau*frame/p.headWave[1])-(p.compensateHead?lean:0);
 return {x:540,hipShift,bob,lean,angles};
}
