import {MOUTHS,GESTURES} from '../performance.mjs';
import {EXPRESSION_IDS} from '../expression-model.mjs';
import cast from './cast.json' with {type:'json'};

export const speechForms=Object.freeze({
 rest:MOUTHS.closed, a:MOUTHS.open, o:MOUTHS.round, u:MOUTHS.small, i:MOUTHS.wide,
 seal:{mouth:'M178 266 Q217 260 261 265 Q223 279 178 266Z',mouthFill:true,teeth:false},
 lip:{mouth:'M178 250Q218 244 264 249L252 270Q214 287 188 269Z',mouthFill:true,teeth:true},
 consonant:{mouth:'M179 261 Q224 249 259 263 Q225 277 179 261Z',mouthFill:true,teeth:false},
});
// The two newer moustache profiles share a lower, role-specific mouth anchor.
// Preserve the original coordinates of every other role, including the accepted V2.6 cast.
export const mouthOffsetY=role=>role==='semenych'||role==='mihalych'?15:0;
export const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
export function acting(role,frame,expression='neutral',gesture='rest',strength=1){
 if(!Object.hasOwn(cast,role)||!Number.isInteger(frame)||frame<0||
  ![...EXPRESSION_IDS,'sarcasm'].includes(expression)||!Object.hasOwn(GESTURES,gesture)||
  !Number.isFinite(strength)||strength<0||strength>1)throw Error('Invalid character cue');
 const seed=cast[role].voice.seed%97;
 const t=(frame+seed)/30, breath=Math.sin(t*3);
 const [l,r]=GESTURES[gesture];
 const blink=Math.min(1,Math.abs((frame+seed*3)%119-68)/3);
 const ironic=expression==='sarcasm';
 return {ironic,motion:{expression:ironic?'neutral':expression,gesture,blink,
  headTilt:Math.sin(t*2)*2+(ironic?-6:gesture==='question'?5:0)*strength,
  bodyTilt:Math.sin(t*1.6)+strength*(gesture==='explain'?-2:gesture==='question'?2:0),
  bob:breath*3-(gesture==='shrug'?strength*11:0),leftArm:l*strength,rightArm:r*strength,mouth:null}};
}
