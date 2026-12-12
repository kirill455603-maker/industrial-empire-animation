import spec from './style-probe.json' with {type:'json'};
// Authored demonstration cues, NOT phoneme alignment or audio analysis.
export const MOUTHS=Object.freeze({
 closed:Object.freeze({mouth:'M181 270 Q220 277 258 268',mouthFill:false,teeth:false}),
 open:Object.freeze({mouth:'M177 250 Q220 240 263 250 Q257 300 220 301 Q183 300 177 250Z',mouthFill:true,teeth:false}),
 round:Object.freeze({mouth:'M220 246 C190 246 190 299 220 300 C250 299 250 246 220 246Z',mouthFill:true,teeth:false}),
 wide:Object.freeze({mouth:'M169 257 Q220 244 271 257 Q259 287 220 288 Q181 286 169 257Z',mouthFill:true,teeth:false}),
 small:Object.freeze({mouth:'M200 259 Q220 249 240 259 Q239 282 220 283 Q201 282 200 259Z',mouthFill:true,teeth:false})
});
export const GESTURES=Object.freeze({
 rest:Object.freeze([0,0]),explain:Object.freeze([0,-40]),question:Object.freeze([38,0]),shrug:Object.freeze([27,-27])
});
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const shots=[
 {shot:'two',dima:['neutral','rest'],petrovich:['neutral','rest']},
 {shot:'dima',dima:['confidence','explain'],petrovich:['neutral','rest']},
 {shot:'petrovich',dima:['confused','rest'],petrovich:['annoyed','question']},
 {shot:'reaction',dima:['surprise','rest'],petrovich:['neutral','rest']},
 {shot:'dima',dima:['confused','shrug'],petrovich:['annoyed','rest']}
];
const visemes=['closed','wide','open','small','round','closed','open','wide','small','round'];
function sampleActor(id,frame,beat,shot){
 const local=frame-beat.start,duration=beat.end-beat.start,active=beat.speaker===id&&local>=5&&local<duration-6;
 const [expression,gesture]=shot[id];
 const envelope=smooth(local/12)*smooth((duration-1-local)/12);
 const [left,right]=GESTURES[gesture];
 const blinkAt=id==='dima'?[37,156,307,407]:[64,214,330];
 let blink=1;
 for(const at of blinkAt){const distance=Math.abs(frame-at);if(distance<=3)blink=Math.min(blink,smooth(distance/3));}
 const sway=Math.sin(frame*.075+(id==='petrovich'?1.5:0));
 return {expression,gesture,blink,headTilt:(expression==='confused'? -5:expression==='surprise'?3:active?2:0)*envelope+sway*.7,
 bodyTilt:(id==='dima'?2:-1.3)*sway*envelope,bob:1.6*Math.sin(frame*.11+(id==='petrovich'?1:0)),
 leftArm:left*envelope||0,rightArm:right*envelope||0,
 mouth:active?visemes[Math.floor((local-5)/5)%visemes.length]:null};
}
export function samplePerformance(frame){
 if(!Number.isInteger(frame)||frame<0||frame>=spec.duration)throw new RangeError('Invalid V2 source frame');
 const index=spec.beats.findIndex(beat=>frame>=beat.start&&frame<beat.end),beat=spec.beats[index],shot=shots[index];
 return {shot:shot.shot,speaker:beat.speaker,text:beat.text,actors:{dima:sampleActor('dima',frame,beat,shot),petrovich:sampleActor('petrovich',frame,beat,shot)}};
}
