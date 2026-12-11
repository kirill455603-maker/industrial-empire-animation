export function handPose(side:'left'|'right',frame:number):number;
export function handGeometry(open:number):{path:string;crease:string;wrist:number[][];fingers:{x:number;half:number;tip:number;valley:number}[];thumb:{x:number;y:number}};
