export type AdaptiveShot={start:number;end:number;sourceStart:number;sourceEnd:number;speaker:'dima'|'petrovich'|null;text:string;audioStart:number|null;audioEnd:number|null};
export function validateAdaptiveTimeline(timeline:AdaptiveShot[]):number;
export function adaptiveFrameAt(frame:number,timeline:AdaptiveShot[]):{source:number;caption:string;speaker:'dima'|'petrovich'|null};
