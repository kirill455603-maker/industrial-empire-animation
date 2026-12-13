export type WorkshopAsset={id:string;kind:string;plane:'background'|'midground'|'foreground';x:number;y:number;width:number;height:number;state?:string};
export function workshopPlan():WorkshopAsset[];
export function validateWorkshop(scene?:unknown):boolean;
