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
 const li=thighSide(view,'left',leftAngle,1,15),ri=thighSide(view,'right',rightAngle,-1,15);
 const start=front?[-71,65]:[-54,65],finish=front?[69,65]:[59,65];
 const lc=`C${fmt([start[0],78])} ${fmt(leftControl)} ${fmt(leftJoin)}`;
 const rc=`C${fmt([finish[0],78])} ${fmt(rightControl)} ${fmt(rightJoin)}`;
 const crotch=front?`L${fmt(rightInner)} C${fmt(ri)} ${fmt(li)} ${fmt(leftInner)}`:'';
 return {leftJoin,leftInner,rightJoin,rightInner,fill:`M${fmt(start)} Q0 57 ${fmt(finish)} ${rc} ${crotch} L${fmt(leftJoin)} C${fmt(leftControl)} ${fmt([start[0],78])} ${fmt(start)} Z`,outline:`M${fmt(start)} ${lc} M${fmt(finish)} ${rc}${front?` M${fmt(leftInner)} C${fmt(li)} ${fmt(ri)} ${fmt(rightInner)}`:''}`};
}
