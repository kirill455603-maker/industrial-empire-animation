// Artwork geometry in the existing torso coordinate system, not an additional bone.
export const HIP_Y=111;
export const THIGH_OUTER_RADIUS=35;
const rad=a=>a*Math.PI/180;
const fmt=p=>p.map(x=>Number(x.toFixed(5))).join(' ');
export function thighEdge(hipX,angle,edge,depth){
  const a=rad(angle),x=edge*THIGH_OUTER_RADIUS;
  return [hipX+x*Math.cos(a)-depth*Math.sin(a),HIP_Y+x*Math.sin(a)+depth*Math.cos(a)];
}
export function pelvisGeometry(view,nearAngle=0){
  if(view==='front'){
    // Keep the outside edges flush with the 70px outlined thighs.
    return {
      fill:'M-70 83 Q0 77 70 83 Q77 94 78 111 L78 150 L8 150 C8 134 -8 134 -8 150 L-78 150 L-78 111 Q-77 94 -70 83Z',
      outline:'M-70 83 Q-77 94 -78 111 L-78 150 M70 83 Q77 94 78 111 L78 150 M-8 150 C-8 134 8 134 8 150',
      leftJoin:[-78,150],rightJoin:[78,150]
    };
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
