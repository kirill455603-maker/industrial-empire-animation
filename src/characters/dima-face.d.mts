export type MouthShape={halfWidth:number;cornerY:number;upper:number;lower:number;fillOpacity:number;teethOpacity:number};
export function facePose(view:'front'|'side',f:number):{eyeOpen:number;surprise:number;gazeX:number;gazeY:number;mouth:MouthShape};
export type BreathScale={x:number;y:number};
export function eyeGeometry(x:number,pose:{eyeOpen:number;surprise:number}):{top:number;bottom:number;cornerY:number;path:string};
export function breathingPose(view:'front'|'side',f:number):BreathScale;
export function upperBodyPoint(x:number,y:number,lean:number,breath:BreathScale):[number,number];
