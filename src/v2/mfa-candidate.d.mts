import type {AdaptiveShot} from './adaptive-timing.mjs';
import type {MouthId} from './performance.mjs';
type Interval = {startSeconds:number; endSeconds:number; label:string};
export type CandidateTake = {
  index:number; actor:string; text:string; sha256:string; words:Interval[]; phones:Interval[];
};
export function compileCandidate(timeline:AdaptiveShot[],takes:CandidateTake[]):{mouth:MouthId;caption:string}[];
export function shrugWeight(frames:ReturnType<typeof compileCandidate>,frame:number):number;
