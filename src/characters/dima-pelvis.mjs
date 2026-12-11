// Artwork geometry in the existing torso coordinate system, not an additional bone.
export const HIP_Y=111;
// Outline centre: 33.25 + 1.75 stroke = existing thigh outer radius of 35.
export const THIGH_OUTER_RADIUS=35;
export const PELVIS_STROKE=3.5;
export const PELVIS_EDGE_RADIUS=THIGH_OUTER_RADIUS-PELVIS_STROKE/2;
const rad=a=>a*Math.PI/180;
const fmt=p=>p.map(x=>Number(x.toFixed(5))).join(' ');
export function thighEdge(hipX,angle,edge,depth){
  const a=rad(angle),x=edge*PELVIS_EDGE_RADIUS;
  return [hipX+x*Math.cos(a)-depth*Math.sin(a),HIP_Y+x*Math.sin(a)+depth*Math.cos(a)];
}
export function pelvisGeometry(view,nearAngle=0,leftAngle=0){
  if(view==='front'){
    const leftJoin=thighEdge(-43,leftAngle,-1,39),rightJoin=thighEdge(43,nearAngle,1,39);
    const li=thighEdge(-43,leftAngle,1,39),ri=thighEdge(43,nearAngle,-1,39);
    const lc=thighEdge(-43,leftAngle,-1,21),rc=thighEdge(43,nearAngle,1,21);
    const lic=thighEdge(-43,leftAngle,1,23),ric=thighEdge(43,nearAngle,-1,23);
    const left=`C-76.25 99 ${fmt(lc)} ${fmt(leftJoin)}`;
    const right=`C76.25 99 ${fmt(rc)} ${fmt(rightJoin)}`;
    return {fill:`M-70 83 Q0 77 70 83 ${right} L${fmt(ri)} C${fmt(ric)} ${fmt(lic)} ${fmt(li)} L${fmt(leftJoin)} C${fmt(lc)} -76.25 99 -70 83Z`,
      outline:`M-70 83 ${left} M70 83 ${right} M${fmt(li)} C${fmt(lic)} ${fmt(ric)} ${fmt(ri)}`,leftJoin,rightJoin};
  }
  if(view!=='side')throw new Error('Unsupported pelvis view');
  const leftJoin=thighEdge(7,nearAngle,-1,35),rightJoin=thighEdge(7,nearAngle,1,35);
  // Cover the rounded roots of both legs; the open lower boundary coincides
  // with the rotating near thigh, so no horizontal line crosses its fabric.
  // Match the near thigh tangent at the join; smooth cubic instead of a kink.
  const a=rad(nearAngle),axis=[-Math.sin(a),Math.cos(a)];
  const leftControl=leftJoin.map((v,i)=>v-18*axis[i]);
  const rightControl=rightJoin.map((v,i)=>v-18*axis[i]);
  // One cubic per outer edge, with the endpoint tangent parallel to the thigh.
  const left=`C-51 99 ${fmt(leftControl)} ${fmt(leftJoin)}`;
  const right=`C49 99 ${fmt(rightControl)} ${fmt(rightJoin)}`;
  return {fill:`M-43 83 Q0 78 44 83 ${right} L${fmt(leftJoin)} C${fmt(leftControl)} -51 99 -43 83Z`,
    outline:`M-43 83 ${left} M44 83 ${right}`,leftJoin,rightJoin,leftControl,rightControl};
}
