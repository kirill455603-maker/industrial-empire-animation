export const HIP_Y:number;
export const THIGH_OUTER_RADIUS:number;
export const PELVIS_STROKE:number;
export const PELVIS_EDGE_RADIUS:number;
export function thighEdge(hipX:number,angle:number,edge:number,depth:number):number[];
export function pelvisGeometry(view:'front'|'side',nearAngle?:number,leftAngle?:number):{fill:string;outline:string;leftJoin:number[];rightJoin:number[];leftControl?:number[];rightControl?:number[]};
