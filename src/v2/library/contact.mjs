// Optional left-hand contact for the existing fixed-view rig.
// All transforms use the exact same pivots and lengths as Worker / Arm.
const L1=Math.hypot(8,112),L2=100;
const rotate=(x,y,r)=>({x:x*Math.cos(r)-y*Math.sin(r),y:x*Math.sin(r)+y*Math.cos(r)});
const radians=d=>d*Math.PI/180;
function checkPose(p){
 if(!p||![p.x,p.y,p.scale,p.width,p.bob,p.bodyTilt].every(Number.isFinite)||p.scale<=0||p.width<=0)throw Error('Invalid contact pose');
}
export function crateLidTransform(t){
 if(!Number.isFinite(t)||t<0||t>1)throw Error('Invalid lid progress');
 return 'translate(0 '+(-40*(1-t))+') rotate('+(-6*(1-t))+' 140 60)';
}
export function crateLidPoint(t){
 crateLidTransform(t);
 const p=rotate(108-140,33-60,radians(-6*(1-t)));
 return {x:p.x+140,y:p.y+60-40*(1-t)};
}
export function shoulderToWorld(point,p){
 checkPose(p);
 const a=rotate(223+(point.x+112-223)*p.width-225,point.y+370-650,radians(p.bodyTilt));
 return {x:p.x+p.scale*(225+a.x),y:p.y+p.scale*(650+a.y+p.bob)};
}
export function worldToShoulder(point,p){
 checkPose(p);
 const a=rotate((point.x-p.x)/p.scale-225,(point.y-p.y)/p.scale-p.bob-650,-radians(p.bodyTilt));
 return {x:223+(225+a.x-223)/p.width-112,y:650+a.y-370};
}
export function contactArmGeometry(target,blend){
 if(!target||![target.x,target.y,blend].every(Number.isFinite)||blend<0||blend>1)throw Error('Invalid contact target');
 const wrist={x:-8+(target.x+8)*blend,y:212+(target.y-49-212)*blend};
 const d=Math.hypot(wrist.x,wrist.y);
 if(d> L1+L2+1e-8||d<Math.abs(L1-L2)||d===0)throw Error('Unreachable contact target');
 const along=(L1*L1-L2*L2+d*d)/(2*d);
 const height=Math.sqrt(Math.max(0,L1*L1-along*along));
 const elbow={x:(wrist.x*along-wrist.y*height)/d,y:(wrist.y*along+wrist.x*height)/d};
 return {bend:0,elbow,wrist,path:'M0 0 L'+elbow.x+' '+elbow.y+' L'+wrist.x+' '+wrist.y};
}
export function warehouseLeftContact(frame,lid,pose){
 if(!Number.isSafeInteger(frame)||frame<365||frame>389)throw Error('Invalid contact frame');
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 const p=crateLidPoint(smooth(lid));
 return {target:worldToShoulder({x:462+p.x*1.22,y:1136+p.y*1.22},pose),
  blend:smooth((frame-365)/7)*smooth((389-frame)/4)};
}
