// Profile dimensions from the immutable Petrovich rig, not Dima's dimensions.
export const CYCLE=60,TRAVEL=112,STANCE=.65,UPPER=91,LOWER=101,SCALE=1.95;
export const ANKLE=190,GROUND=ANKLE+44.75;
const tau=2*Math.PI,rad=a=>a*Math.PI/180,deg=a=>a*180/Math.PI;
const smooth=t=>t*t*(3-2*t),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
// Maximum projected y of the actual profile boot path, including round 1.75px stroke.
export function bootSupport(pitch){
 const a=rad(pitch),p=([x,y])=>x*Math.sin(a)+y*Math.cos(a);
 const q=(a,b,c)=>{const t=(a-b)/(a-2*b+c);return t>0&&t<1?Math.max(a,c,(1-t)**2*a+2*(1-t)*t*b+t*t*c):Math.max(a,c);};
 return 1.75+Math.max(...[[-26,0],[26,0],[63,21],[61,43],[-31,43],[-37,29]].map(p),q(p([63,21]),p([77,35]),p([61,43])),q(p([-31,43]),p([-43,38]),p([-37,29])));
}
export function legPose(frame,shift=0){
 const phase=((frame/CYCLE+shift)%1+1)%1,bob=1.2*Math.cos(tau*2*(frame/CYCLE-.05));
 const inStance=phase<STANCE,t=inStance?phase/STANCE:(phase-STANCE)/(1-STANCE),half=TRAVEL*STANCE/2;
 // Match the stance derivative at both ends of swing (cubic Hermite).
 const baseX=inStance?half*(1-2*t):half*(2*smooth(t)-1)-TRAVEL*(1-STANCE)*t*(1-t)*(1-2*t);
 const pitch=inStance?(t<.22?-6*(1-smooth(t/.22)):t>.78?7*smooth((t-.78)/.22):0):7-13*smooth(t);
 const contactX=inStance?(t<.22?-31:t>.78?61:0):61-92*smooth(t);
 const a=rad(pitch),lift=inStance?0:20*Math.sin(Math.PI*t)**2;
 const x=baseX+contactX*(1-Math.cos(a))+43*Math.sin(a),y=GROUND-bob-lift-bootSupport(pitch);
 const knee=Math.acos(clamp((x*x+y*y-UPPER**2-LOWER**2)/(2*UPPER*LOWER),-1,1));
 const thigh=Math.atan2(-x,y)-Math.atan2(LOWER*Math.sin(knee),UPPER+LOWER*Math.cos(knee));
 return {phase,inStance,bob,x,y,pitch,contactX,lift,thigh:deg(thigh),knee:deg(knee),foot:pitch-deg(thigh+knee)};
}
export function walkPose(frame){
 const l=legPose(frame),r=legPose(frame,.5),a=tau*frame/CYCLE,swing=Math.cos(a),lean=2.8+.9*Math.cos(2*a-.3);
 return {x:310+frame/CYCLE*TRAVEL*SCALE,bob:l.bob,lean,angles:{leftThigh:l.thigh,leftShin:l.knee,leftFoot:l.foot,rightThigh:r.thigh,rightShin:r.knee,rightFoot:r.foot,leftUpperArm:18*swing,rightUpperArm:-18*swing,leftForearm:-18+6*swing,rightForearm:-18-6*swing,head:-lean+Math.sin(2*a-.5)}};
}
export function upperPoint(x,y,lean){const a=rad(lean);return [x*Math.cos(a)-(y-72)*Math.sin(a),72+x*Math.sin(a)+(y-72)*Math.cos(a)];}
