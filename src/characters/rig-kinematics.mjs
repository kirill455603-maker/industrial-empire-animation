// Shared two-bone IK in rig-local pixels, x right/y down; angles in radians.
// Clamp unreachable targets exactly as the original prototypes did.
export function solveTwoBone(x,y,upper,lower,kneeSign=1){
 if(![x,y,upper,lower].every(Number.isFinite)||upper<=0||lower<=0||![-1,1].includes(kneeSign))throw new RangeError('Invalid two-bone geometry');
 const cosine=Math.max(-1,Math.min(1,(x*x+y*y-upper**2-lower**2)/(2*upper*lower)));
 const knee=kneeSign*Math.acos(cosine);
 const thigh=Math.atan2(-x,y)-Math.atan2(lower*Math.sin(knee),upper+lower*Math.cos(knee));
 return {thigh,knee};
}
