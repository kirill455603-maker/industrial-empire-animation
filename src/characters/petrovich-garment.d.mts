export function garmentGeometry(kind:'arm'|'leg',joint:readonly number[],distal:readonly number[],bend:number):{path:string;joint:number[];tip:number[];end:number[];width:number;inset:number};
export function pelvisGeometry(view:'front'|'side',rightAngle?:number,leftAngle?:number):{leftJoin:number[];leftInner:number[];rightJoin:number[];rightInner:number[];fill:string;outline:string};
