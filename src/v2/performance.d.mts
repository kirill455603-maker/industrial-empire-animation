import type {ExpressionId} from './expression-model.mjs';
export type MouthId='closed'|'open'|'round'|'wide'|'small';
export type GestureId='rest'|'explain'|'question'|'shrug';
export type PerformancePose={expression:ExpressionId;gesture:GestureId;blink:number;headTilt:number;bodyTilt:number;bob:number;leftArm:number;rightArm:number;mouth:MouthId|null};
export const MOUTHS:Readonly<Record<MouthId,Readonly<{mouth:string;mouthFill:boolean;teeth:boolean}>>>;
export const GESTURES:Readonly<Record<GestureId,readonly [number,number]>>;
export function samplePerformance(frame:number):{shot:'two'|'dima'|'petrovich'|'reaction';speaker:'dima'|'petrovich'|null;text:string;actors:Record<'dima'|'petrovich',PerformancePose>};
