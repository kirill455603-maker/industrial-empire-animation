export const PROTOTYPE_CLOCK:Readonly<{fps:30;frames:180;split:90}>;
export const DRAFT_CLOCK:Readonly<{fps:15;frames:90;step:2}>;
export function sourceFrame(frame:number,step?:1|2):number;
