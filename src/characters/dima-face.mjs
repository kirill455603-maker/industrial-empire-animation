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
 return {eyeOpen,surprise,mouth:{...mouth}};
}
