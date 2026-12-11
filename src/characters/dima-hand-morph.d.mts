import type {HandPose,HandBone} from './dima-hand-motion.mjs';
type View='front'|'side';
type State={from:HandPose;to:HandPose;t:number};
export function handTransition(frame:number):State;
export function handState(view:View,bone:HandBone,frame:number):State;
export function thumbEdge(view:View,bone:HandBone):'left'|'right';
export function handMorph(frame:number,view?:View,bone?:HandBone):{outline:string;lines:string;thumb:string;highlight:string;points:number[][];fistWeight:number;thumbPad:string;knuckles:string;edge:'left'|'right'};
