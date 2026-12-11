export type FacePose={open:number;sarcasm:number;gazeX:number;gazeY:number;mouth:{w:number;upper:number;lower:number;fill:number;teeth:number}};
export function facePose(view:'front'|'side',f:number):FacePose;
export function eyeGeometry(x:number,view:'front'|'side',pose:FacePose):{top:number;bottom:number;mid:number;path:string};
export function mouthGeometry(view:'front'|'side',pose:FacePose):{x:number;y:number;w:number;path:string};
