export const WALK_CYCLE:number;
export const STANCE:number;
export const STEP_TRAVEL:number;
export const LEG_UPPER:number;
export const LEG_LOWER:number;
export function legPose(frame:number,shift?:number):{phase:number;inStance:boolean;x:number;y:number;bob:number;contactX:number;contactY:number;lift:number;thigh:number;knee:number;foot:number;pitch:number};
export function sidePose(frame:number):{x:number;bob:number;bodyLean:number;angles:Record<string,number>};
export function frontPose(frame:number):{x:number;bob:number;bodyLean:number;angles:Record<string,number>};
