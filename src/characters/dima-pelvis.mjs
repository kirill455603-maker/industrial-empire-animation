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
      fill:'M-70 83 Q0 77 70 83 Q77 94 78 111 L78 150 L8 150 Q0 138 -8 150 L-78 150 L-78 111 Q-77 94 -70 83Z',
      outline:'M-70 83 Q-77 94 -78 111 L-78 150 M70 83 Q77 94 78 111 L78 150 M-8 150 Q0 138 8 150',
      leftJoin:[-78,150],rightJoin:[78,150]
    };
  }
  if(view!=='side')throw new Error('Unsupported pelvis view');
  const leftJoin=thighEdge(7,nearAngle,-1,35),rightJoin=thighEdge(7,nearAngle,1,35);
  // Cover the rounded roots of both legs; the open lower boundary coincides
  // with the rotating near thigh, so no horizontal line crosses its fabric.
  const sides=`M-43 83 Q-51 99 -48 114 Q-46 125 ${fmt(leftJoin)} M44 83 Q49 97 46 109 Q43 123 ${fmt(rightJoin)}`;
  return {fill:`M-43 83 Q0 78 44 83 Q49 97 46 109 Q43 123 ${fmt(rightJoin)} L${fmt(leftJoin)} Q-46 125 -48 114 Q-51 99 -43 83Z`,
    outline:sides,leftJoin,rightJoin};
}
