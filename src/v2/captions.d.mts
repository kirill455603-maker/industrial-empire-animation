export type CaptionCue={speaker:'dima'|'petrovich';text:string;startFrame:number;endFrame:number};
export function compileCaptions(lines:CaptionCue[]):CaptionCue[];
export function captionAt(frame:number,captions:CaptionCue[]):string;
