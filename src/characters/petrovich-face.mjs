// Independent facial track for the 58-year-old turner, in head artwork coordinates.
const shapes=[{w:22.5,upper:6,lower:6,fill:0,teeth:0},{w:15,upper:-11,lower:17,fill:1,teeth:0},{w:10,upper:-10,lower:13,fill:1,teeth:0},{w:7,upper:-7,lower:9,fill:1,teeth:0},{w:19,upper:-4,lower:7,fill:1,teeth:1},{w:15,upper:0,lower:0,fill:0,teeth:0},{w:14,upper:-3,lower:6,fill:1,teeth:.8},{w:16,upper:-5,lower:8,fill:1,teeth:0}];
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const ramp=(f,a,b)=>ease((f-a)/(b-a)),pulse=(f,a,b,c,d)=>ramp(f,a,b)*(1-ramp(f,c,d));
const mix=(a,b,t)=>Object.fromEntries(Object.keys(a).map(k=>[k,a[k]+(b[k]-a[k])*t]));
export function facePose(view,f){
 if(!['front','side'].includes(view)||!Number.isFinite(f))throw Error('Invalid Petrovich face track');
 const open=1-Math.max(pulse(f,15,19,21,26),pulse(f,64,68,70,75));
 const sarcasm=view==='front'?pulse(f,24,34,49,61):0;
 let mouth={...shapes[0]};
 if(view==='front'){
  for(let i=1;i<shapes.length;i++){const b=i*11;if(f<b-3)break;mouth=mix(shapes[i-1],shapes[i],ramp(f,b-3,b+3));}
  if(f>=82)mouth=mix(shapes[7],shapes[0],ramp(f,82,89));
 }
 return {open,sarcasm,gazeX:view==='front'?2.6*pulse(f,5,12,16,27)-2.5*pulse(f,44,51,55,66):3+.7*Math.sin(2*Math.PI*f/60),gazeY:.55*Math.sin(2*Math.PI*f/90),mouth};
}
export function eyeGeometry(x,view,pose){
 const y=view==='front'?121:120,w=view==='front'?17.5:16.5;
 const mid=y+2*(1-pose.open),top=mid-12*pose.open*(1-.28*pose.sarcasm),bottom=mid+12*pose.open*(1-.28*pose.sarcasm);
 return {top,bottom,mid,path:`M${x-w} ${mid} Q${x} ${top} ${x+w} ${mid} Q${x} ${bottom} ${x-w} ${mid} Z`};
}
export function mouthGeometry(view,pose){
 const side=view==='side',x=side?236:181.5,y=side?169:171,w=side?12:pose.mouth.w;
 const lift=side?2:3+5*pose.sarcasm;
 return {x,y,w,path:`M${x-w} ${y} Q${x} ${y+pose.mouth.upper} ${x+w} ${y-lift} Q${x} ${y+pose.mouth.lower} ${x-w} ${y} Z`};
}
