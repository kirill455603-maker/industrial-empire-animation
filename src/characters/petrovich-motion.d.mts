export const CYCLE:number,TRAVEL:number,STANCE:number,UPPER:number,LOWER:number,SCALE:number,ANKLE:number,GROUND:number;
export function bootSupport(pitch:number):number;
export function legPose(frame:number,shift?:number):{phase:number;inStance:boolean;bob:number;x:number;y:number;pitch:number;contactX:number;lift:number;thigh:number;knee:number;foot:number};
export function walkPose(frame:number):{x:number;bob:number;lean:number;angles:Record<string,number>};
export function upperPoint(x:number,y:number,lean:number):[number,number];
