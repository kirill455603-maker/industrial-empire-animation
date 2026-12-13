// Use native composition FPS while sampling the same authored 30 FPS timeline.
export const PROTOTYPE_CLOCK=Object.freeze({fps:30,frames:180,split:90});
export const DRAFT_CLOCK=Object.freeze({fps:15,frames:90,step:2});
export function sourceFrame(frame,step=1){
 if(!Number.isSafeInteger(frame)||frame<0||(step!==1&&step!==DRAFT_CLOCK.step)||frame*step>=PROTOTYPE_CLOCK.frames)throw new RangeError('Invalid prototype frame or step');
 return frame*step;
}
