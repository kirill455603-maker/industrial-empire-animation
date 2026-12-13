import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {Worker} from '../StyleProbe';
import {WorkshopGrain} from '../Workshop';
import {Location,type Place} from './Location';
import {acting,ease,type Viseme,type Mood} from './acting.mjs';
import type {Role,Protection} from './Costume';
import type {GestureId} from '../performance.mjs';
import cast from './cast.json';

type Clip={index:number;actor:Role;scene:Place;sourceStartFrame:number;sourceStartSample:number;sourceEndSample:number;
 outputStartFrame:number;speechStartFrame:number;speechEndFrame:number;outputEndFrame:number;mouthFrames:Viseme[]};
export type VoiceMatrixProps={clips:Clip[]};
const moods:Record<Role,Mood>={viktor:'confidence',semenych:'sarcasm',dima:'confused',petrovich:'sarcasm',mihalych:'annoyed',alexander:'neutral',anna:'confused',elena:'annoyed'};
const gestures:Record<Role,GestureId>={viktor:'explain',semenych:'rest',dima:'question',petrovich:'shrug',mihalych:'explain',alexander:'explain',anna:'question',elena:'question'};
export function VoiceMatrix({clips}:VoiceMatrixProps){
 const f=useCurrentFrame();
 const c=clips.find(x=>f>=x.outputStartFrame&&f<x.outputEndFrame);
 if(clips.length!==8||!c)throw Error('Missing voice matrix clip');
 const local=f-c.speechStartFrame,active=local>=0&&local<c.mouthFrames.length;
 const clock=c.sourceStartFrame+local;
 const strength=active?ease(Math.min(local/12,(c.mouthFrames.length-1-local)/12))*.65:0;
 const protection:Protection=c.scene==='accounts'?'none':c.scene==='yard'?'helmet':'shop';
 const pose=acting(c.actor,clock,moods[c.actor],gestures[c.actor],strength);
 return <AbsoluteFill style={{background:'#9eada4'}}>
  <svg width="100%" height="100%" viewBox="0 0 1080 1920">
   <Location place={c.scene} frame={clock}/>
   <rect x="70" y="413" width="940" height="1000" rx="24" fill="#d9c6a5" stroke="#302b2b" strokeWidth="9" opacity=".97"/>
   <svg x="83" y="426" width="914" height="974" viewBox="-130 -22 700 674" preserveAspectRatio="xMidYMax meet">
    <Worker role={c.actor} protection={protection} {...pose} viseme={active?c.mouthFrames[local]:'rest'}/>
   </svg>
   <rect x="70" y="1435" width="940" height="240" rx="18" fill="#302b2b"/>
   <g fontFamily="sans-serif" textAnchor="middle" fill="#f3dfb2">
    <text x="540" y="1517" fontSize="52" fontWeight="bold">{cast[c.actor].name}</text>
    <text x="540" y="1588" fontSize="33">{active?'Речь • '+c.mouthFrames[local]:'Пауза'} · реплика {c.index}</text>
    <text x="540" y="1640" fontSize="29">Исходный кадр {clock}</text>
    <text x="540" y="1830" fontSize="30" fill="#302b2b">V2.7 · ДИНАМИЧЕСКАЯ МАТРИЦА · REVIEW</text>
   </g>
   <WorkshopGrain/>
  </svg>
 </AbsoluteFill>;
}
