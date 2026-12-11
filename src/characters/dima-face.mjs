// Continuous 2D face tracks for the existing six-second prototype.
const names=['rest','a','o','u','ie','mbp','fv','consonants'];
const open=(halfWidth,ry,teethOpacity=0)=>({halfWidth,cornerY:0,upper:-2*ry,lower:2*ry,fillOpacity:1,teethOpacity});
const shapes={rest:{halfWidth:12,cornerY:-2,upper:6,lower:6,fillOpacity:0,teethOpacity:0},a:open(12,13),o:open(8,10),u:open(5,7),ie:open(17,4,1),mbp:{halfWidth:11,cornerY:0,upper:0,lower:0,fillOpacity:0,teethOpacity:0},fv:open(12,4,1),consonants:open(12,4)};
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const ramp=(f,a,b)=>ease((f-a)/(b-a));
const pulse=(f,a,b,c,d)=>ramp(f,a,b)*(1-ramp(f,c,d));
const mix=(a,b,t)=>Object.fromEntries(Object.keys(a).map(k=>[k,a[k]+(b[k]-a[k])*t]));
export function facePose(view,f){
 if(!Number.isFinite(f)||!['front','side'].includes(view))throw new Error('Invalid face track');
 const eyeOpen=1-Math.max(pulse(f,15,18,21,24),pulse(f,60,63,66,69));
 const surprise=view==='front'?pulse(f,26,32,45,51):0;
 let mouth=shapes.rest;
 if(view==='front'){
  for(let i=1;i<names.length;i++){
   const boundary=i*90/names.length;
   if(f<boundary-2.5)break;
   mouth=mix(shapes[names[i-1]],shapes[names[i]],ramp(f,boundary-2.5,boundary+2.5));
  }
  if(f>=84)mouth=mix(shapes.consonants,shapes.rest,ramp(f,84,89));
 }
 // Small deliberate shifts of attention, separate from the eyelid track.
 const gazeX=view==='front'?(1.5-2.8*pulse(f,5,11,15,24)+1.4*pulse(f,48,55,59,70))*(1-surprise):3+.65*Math.sin(2*Math.PI*f/45);
 const gazeY=.8*Math.sin(2*Math.PI*f/60)*(1-.5*surprise);
 return {eyeOpen,surprise,gazeX,gazeY,mouth:{...mouth}};
}

// A single opaque opening clips the full-size pupil; the curves coincide when shut.
export function eyeGeometry(x,{eyeOpen,surprise}){
 const cornerY=96-eyeOpen,center=cornerY+6*(1-eyeOpen),radius=(10+4*surprise)*eyeOpen;
 const top=center-2*radius,bottom=center+2*radius;
 return {top,bottom,cornerY,path:`M${x-13} ${cornerY} Q${x} ${top} ${x+13} ${cornerY} Q${x} ${bottom} ${x-13} ${cornerY} Z`};
}
// Standing breath only. Preserve the accepted profile gait exactly.
export function breathingPose(view,f){
 if(!Number.isFinite(f)||!['front','side'].includes(view))throw new Error('Invalid breathing track');
 const breath=view==='front'?(1-Math.cos(2*Math.PI*f/75))/2:0;
 return {x:1+.008*breath,y:1+.012*breath};
}
// Match the jacket's rotate(lean) scale(x,y), with the hip as origin.
export function upperBodyPoint(x,y,lean,breath){
 const a=lean*Math.PI/180,dx=x*breath.x,dy=(y-111)*breath.y;
 return [dx*Math.cos(a)-dy*Math.sin(a),111+dx*Math.sin(a)+dy*Math.cos(a)];
}
