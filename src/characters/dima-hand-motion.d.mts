export type HandPose='relaxed'|'open'|'fist';
export type HandBone='leftHand'|'rightHand';
export const HAND_POSES:readonly HandPose[];
export function handPose(view:'front'|'side',bone:HandBone,frame:number):HandPose;
