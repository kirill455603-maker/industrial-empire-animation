import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {Worker} from '../StyleProbe';
import {WorkshopGrain} from '../Workshop';
import {Location} from './Location';
import {Prop} from './Props';
import {acting,ease,type Viseme,type Mood} from './acting.mjs';
import type {Role} from './Costume';
import cast from './cast.json';
import {warehouseLeftContact} from './contact.mjs';

type ReviewCue={
 sourceFrame:number;shot:number;speaker:Role|null;caption:string;
 lineStartFrame:number|null;lineEndFrame:number|null;
 mouths:Partial<Record<Role,Viseme>>;actions:Record<string,number>;
};
export type WarehouseProbeProps={frames:ReviewCue[]};

function Character({role,cue,x,y,scale}:{role:'viktor'|'semenych';cue:ReviewCue;x:number;y:number;scale:number}){
 const active=cue.speaker===role;
 const strength=active&&cue.lineStartFrame!==null&&cue.lineEndFrame!==null?
  ease(Math.min((cue.sourceFrame-cue.lineStartFrame)/12,(cue.lineEndFrame-1-cue.sourceFrame)/12)):0;
 const mood:Mood=role==='viktor'?(cue.sourceFrame<240?'confidence':cue.sourceFrame<330?'confused':'annoyed'):(active?'sarcasm':'neutral');
 const pose=acting(role,cue.sourceFrame,mood,active&&cue.shot===4?'explain':'rest',strength*.65);
 const contact=role==='semenych'&&cue.shot===5&&cue.sourceFrame>365&&cue.sourceFrame<389?
  warehouseLeftContact(cue.sourceFrame,cue.actions.lid??0,{x,y,scale,width:cast[role].width,bob:pose.motion.bob,bodyTilt:pose.motion.bodyTilt}):undefined;
 return <g transform={`translate(${x} ${y}) scale(${scale})`}>
  <Worker role={role} protection="shop" leftContact={contact} {...pose} viseme={cue.mouths[role]??'rest'}/>
 </g>;
}

function Caption({text}:{text:string}){
 const lines:string[]=[];
 for(const word of text.split(' ')){
  if(!lines.length||lines[lines.length-1].length+word.length+1>27)lines.push(word);
  else lines[lines.length-1]+=' '+word;
 }
 return text?<g fontFamily="sans-serif" fontWeight="bold" textAnchor="middle">
  <rect x="95" y={1585-46*(lines.length-1)} width="890" height={100+46*(lines.length-1)} rx="22" fill="#302b2b" opacity=".96"/>
  {lines.map((line,i)=><text key={i} x="540" y={1650-46*(lines.length-1-i)} fontSize="48" fill="#f3d9a1">{line}</text>)}
 </g>:null;
}

// A bounded V2.7 compatibility probe, not the episode builder or final pilot.
export function WarehouseProbe({frames}:WarehouseProbeProps){
 const frame=useCurrentFrame();
 const cue=frames[frame];
 if(frames.length!==240||!cue||cue.sourceFrame!==frame+150||![3,4,5].includes(cue.shot))throw Error('Missing warehouse review clock');
 const close=cue.shot===4;
 return <AbsoluteFill style={{background:'#9eada4'}}>
  <svg width="100%" height="100%" viewBox="0 0 1080 1920">
   <Location place="warehouse" frame={cue.sourceFrame} pan={0}
    items={<>
      <g stroke="#493b30" strokeWidth="9" strokeLinejoin="round">
        <path d="M25 1214H1055L1120 1350H-40Z" fill="#c49863"/>
        <path d="M-40 1350H1120V1920H-40Z" fill="#8c694d"/>
        <path d="M-40 1350H1120V1395H-40Z" fill="#dfb47b"/>
        <path d="M20 1505H1060M20 1790H1060" stroke="#674e3e" opacity=".52"/>
      </g>
      <g transform={cue.shot===5?'translate(462 1136) scale(1.22)':'translate(396 1160) scale(1.08)'}>
        <Prop id="crate" progress={cue.actions.lid??0}/>
      </g>
    </>}>
    {close?<Character role="semenych" cue={cue} x={209} y={408} scale={1.42}/>:<>
     <Character role="viktor" cue={cue} x={60} y={630} scale={1.04}/>
     <Character role="semenych" cue={cue} x={570} y={630} scale={1.04}/>
    </>}
   </Location>
   <WorkshopGrain/>
   <Caption text={cue.caption}/>
   <text x="55" y="1850" fontSize="27" fontFamily="sans-serif" fill="#f3dfb2">V2.7 · ПРОБА · {cue.sourceFrame}</text>
  </svg>
 </AbsoluteFill>;
}
