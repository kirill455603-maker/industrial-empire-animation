// Workwear geometry uses Petrovich's own immutable rig coordinates.
const rad=a=>a*Math.PI/180;
const rotate=([x,y],a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
const fmt=p=>p.map(x=>Number(x.toFixed(5))).join(' ');
export function garmentGeometry(kind,joint,distal,bend){
 const a=rad(bend),length=Math.hypot(...distal),width=kind==='arm'?43:55,inset=kind==='arm'?19:25;
 const delta=rotate(distal,a),tip=joint.map((v,i)=>v+delta[i]);
 const end=joint.map((v,i)=>v+delta[i]*(1-inset/length));
 return {path:`M0 0 L${fmt(joint)} L${fmt(end)}`,joint:[...joint],tip,end,width,inset};
}
function thighSide(view,side,angle,edge,depth){
 const front=view==='front',left=side==='left';
 const x=front?(left?-43:34):(left?-20:16);
 // The front-left shin joint is one pixel left of its hip axis.
 const a=rad(angle)+(front&&left?Math.atan2(1,91):0);
 const p=rotate([edge*27.5,depth],a);
 return [x+p[0],72+p[1]];
}
export function pelvisGeometry(view,rightAngle=0,leftAngle=0){
 const front=view==='front',leftJoin=thighSide(view,'left',leftAngle,-1,33),leftInner=thighSide(view,'left',leftAngle,1,33),rightJoin=thighSide(view,'right',rightAngle,1,33),rightInner=thighSide(view,'right',rightAngle,-1,33);
 const leftControl=thighSide(view,'left',leftAngle,-1,15),rightControl=thighSide(view,'right',rightAngle,1,15);
 const li=thighSide(view,'left',leftAngle,1,24),ri=thighSide(view,'right',rightAngle,-1,24);
 const start=front?[-71,65]:[-54,65],finish=front?[69,65]:[59,65];
 const lc=`C${fmt([start[0],78])} ${fmt(leftControl)} ${fmt(leftJoin)}`;
 const rc=`C${fmt([finish[0],78])} ${fmt(rightControl)} ${fmt(rightJoin)}`;
 const crotch=front?`L${fmt(rightInner)} C${fmt(ri)} ${fmt(li)} ${fmt(leftInner)}`:'';
 return {leftJoin,leftInner,rightJoin,rightInner,leftInnerControl:li,rightInnerControl:ri,fill:`M${fmt(start)} Q0 57 ${fmt(finish)} ${rc} ${crotch} L${fmt(leftJoin)} C${fmt(leftControl)} ${fmt([start[0],78])} ${fmt(start)} Z`,outline:`M${fmt(start)} ${lc} M${fmt(finish)} ${rc}${front?` M${fmt(leftInner)} C${fmt(li)} ${fmt(ri)} ${fmt(rightInner)}`:''}`};
}

// Profile fabric is split by depth: the far hip sits over its own thigh but
// behind the near thigh. Both panels terminate tangent to the correct leg.
export function profileHipGeometry(side,angle){
 if(!['left','right'].includes(side)||!Number.isFinite(angle))throw Error('Invalid profile hip');
 const far=side==='left';
 const start=far?[-54,65]:[-24,65],finish=far?[15,65]:[59,65];
 const leftJoin=thighSide('side',side,angle,-1,33),rightJoin=thighSide('side',side,angle,1,33);
 const leftControl=thighSide('side',side,angle,-1,15),rightControl=thighSide('side',side,angle,1,15);
 const lc=`C${fmt([start[0],78])} ${fmt(leftControl)} ${fmt(leftJoin)}`;
 const rc=`C${fmt([finish[0],78])} ${fmt(rightControl)} ${fmt(rightJoin)}`;
 return {leftJoin,rightJoin,leftControl,rightControl,zIndex:far?-3:0,color:far?'#465b68':'#526b79',
  fill:`M${fmt(start)} Q${(start[0]+finish[0])/2} 57 ${fmt(finish)} ${rc} L${fmt(leftJoin)} C${fmt(leftControl)} ${fmt([start[0],78])} ${fmt(start)} Z`,
  outline:`M${fmt(start)} ${lc} M${fmt(finish)} ${rc}`};
}

// Closed fabric silhouette: smooth knee, shoe-oriented hem. Coordinates are
// in the thigh's local system, so the existing hip and gait stay unchanged.
export function trouserGeometry(joint,distal,bend,foot){
 const norm=p=>p.map(x=>x/Math.hypot(...p)),add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(p,k)=>p.map(x=>x*k);
 const u=norm(joint),v=norm(rotate(distal,rad(bend))),nu=[u[1],-u[0]],nv=[v[1],-v[0]];
 const ankle=add(joint,rotate(distal,rad(bend))),angle=rad(bend+foot),shoe=p=>add(ankle,rotate(p,angle));
 const dot=u[0]*v[0]+u[1]*v[1],miter=mul(add(nu,nv),27.5/(1+dot));
 const edges=[-1,1].map(sign=>{
  const hip=mul(nu,sign*27.5),control=add(joint,mul(miter,sign));
  const before=add(control,mul(u,-22)),after=add(control,mul(v,22));
  const calf=add(after,mul(v,31)),approach=shoe([sign*23,-17]),hem=shoe([sign*23,8]);
  return {hip,before,control,after,calf,approach,hem};
 });
 const [l,r]=edges,capL=add(l.hip,mul(u,-27.5)),capR=add(r.hip,mul(u,-27.5));
 const path=`M${fmt(l.hip)} L${fmt(l.before)} Q${fmt(l.control)} ${fmt(l.after)} C${fmt(l.calf)} ${fmt(l.approach)} ${fmt(l.hem)} Q${fmt(shoe([0,11]))} ${fmt(r.hem)} C${fmt(r.approach)} ${fmt(r.calf)} ${fmt(r.after)} Q${fmt(r.control)} ${fmt(r.before)} L${fmt(r.hip)} C${fmt(capR)} ${fmt(capL)} ${fmt(l.hip)} Z`;
 return {path,hem:[l.hem,r.hem],edges};
}
