export type MouthShape={halfWidth:number;cornerY:number;upper:number;lower:number;fillOpacity:number;teethOpacity:number};
export function facePose(view:'front'|'side',f:number):{eyeOpen:number;surprise:number;mouth:MouthShape};
