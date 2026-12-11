import {getCharacterProfile} from './character-profiles.mjs';
import {sampleWalk,sampleGesture} from './rig-motion.mjs';
const actions=Object.freeze({front:Object.freeze(['standing-gesture']),side:Object.freeze(['walking'])});
export function listActions(id,view){const p=getCharacterProfile(id);if(!p.views.includes(view)||!Object.hasOwn(actions,view))throw new RangeError('Unsupported view: '+String(view));return actions[view];}
export function sampleAction(id,view,action,frame){
 if(!Number.isFinite(frame)||frame<0)throw new RangeError('Invalid action frame');
 if(!listActions(id,view).includes(action))throw new RangeError('Unsupported action: '+String(action));
 const p=getCharacterProfile(id);return action==='walking'?sampleWalk(p,frame):sampleGesture(p,frame);
}
