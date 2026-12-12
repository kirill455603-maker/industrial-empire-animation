import type {PerformancePose} from './performance.mjs';
export const SAFE_X:number;
export type ActorId='dima'|'petrovich';
export type ActorPlacement={actor:ActorId;x:number;y:number;scale:number};
export function actorBounds(id:ActorId,pose:PerformancePose):{minX:number;maxX:number;minY:number;maxY:number};
export function frameActors(frame:number):ActorPlacement[];
export type SceneCamera={x:number;y:number;scale:number};
export function sceneLayout(frame:number):{camera:SceneCamera;actors:ActorPlacement[]};
