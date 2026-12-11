// Discrete cut-out states; wrist pivot and handedness do not change.
export const HAND_POSES=Object.freeze(['relaxed','open','fist']);
export function handPose(view,bone,frame){
  if(view!=='front'&&view!=='side')throw new Error('Unsupported view');
  if(bone!=='leftHand'&&bone!=='rightHand')throw new Error('Unsupported hand');
  if(!Number.isFinite(frame))throw new Error('Invalid frame');
  // Keep the walking posture stable; the near hand is loosely closed.
  if(view==='side')return bone==='rightHand'?'fist':'relaxed';
  if(bone==='leftHand')return 'relaxed';
  if(frame>=20&&frame<48)return 'open';
  if(frame>=48&&frame<66)return 'fist';
  return 'relaxed';
}
