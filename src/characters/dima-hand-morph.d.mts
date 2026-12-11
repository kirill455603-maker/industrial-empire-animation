import type {HandPose} from './dima-hand-motion.mjs';
export function handTransition(frame:number):{from:HandPose;to:HandPose;t:number};
export function handMorph(frame:number):{outline:string;lines:string;thumb:string;highlight:string;points:number[][];fistWeight:number};
