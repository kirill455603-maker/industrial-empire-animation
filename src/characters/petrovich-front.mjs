// Frontal stance: translate the pelvis, then solve each leg to its original ankle.
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const deg=180/Math.PI;
function plantedLeg(dx,sign,hipShift,bob){
 const upper=Math.hypot(dx,91),lower=101,authored=Math.atan2(-dx,91),x=dx-hipShift,y=192-bob;
 if(hipShift===0&&bob===0)return {thigh:0,shin:0,foot:0};
 const knee=sign*Math.acos(Math.max(-1,Math.min(1,(x*x+y*y-upper*upper-lower*lower)/(2*upper*lower))));
 const thigh=Math.atan2(-x,y)-Math.atan2(lower*Math.sin(knee),upper+lower*Math.cos(knee));
 return {thigh:(thigh-authored)*deg,shin:(knee+authored)*deg,foot:-(thigh+knee)*deg};
}
export function frontPose(frame){
 if(!Number.isFinite(frame))throw Error('Invalid front pose');
 const lift=smooth((frame-8)/20)*(1-smooth((frame-62)/22));
 const emphasis=lift*Math.sin(2*Math.PI*(frame-28)/34);
 const hipShift=-5.8*lift+.55*emphasis,bob=1.15*lift,lean=-1.7*lift+.3*emphasis;
 const l=plantedLeg(-1,-1,hipShift,bob),r=plantedLeg(0,1,hipShift,bob);
 return {hipShift,bob,lean,angles:{leftThigh:l.thigh,leftShin:l.shin,leftFoot:l.foot,rightThigh:r.thigh,rightShin:r.shin,rightFoot:r.foot,rightUpperArm:-22*lift,rightForearm:-34*lift,leftUpperArm:3*lift,head:-3*lift+Math.sin(frame*Math.PI/45)-lean}};
}
