import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {batchEntries} from './CharacterBatchSheet';
import {BatchFace} from './BatchFace';
import {demoBlink} from './batch-face.mjs';
import contract from './rig-contract.json';
import {RigRenderer,RigLayerImage} from './RigRenderer';
import {sampleBatchRig} from './rig-render.mjs';
import {sourceFrame,PROTOTYPE_CLOCK} from './prototype-clock.mjs';
import type {View} from './rig-render-contract';

const demoEmotions = {
  viktor: 'confidence', alexander: 'thoughtful', mikhailych: 'irritation',
  anna: 'joy', semyonych: 'sarcasm', elena: 'suspicion',
};

function demoControls(frame:number,emotion:string){
 const cue = frame * contract.visemes.length / PROTOTYPE_CLOCK.split;
 const index = Math.min(contract.visemes.length - 1, Math.floor(cue));
 const returning = frame >= 84;
 const progress = Math.min(1, returning ? (frame - 84) / 4 : (cue - index) * 2.5);
 return {emotion, viseme:returning ? 'rest' : contract.visemes[index],
  previousViseme:contract.visemes[returning ? index : Math.max(0, index - 1)],
  blend:progress * progress * (3 - 2 * progress), blink:demoBlink(frame), gaze:1.4 * Math.sin(frame / 10)};
}

export const CharacterBatchMotion=({frameStep=1,run=false}:{frameStep?:1|2;run?:boolean}={})=>{
 const frame=sourceFrame(useCurrentFrame(),frameStep),view:View=!run&&frame<PROTOTYPE_CLOCK.split?'front':'side',local=frame%PROTOTYPE_CLOCK.split;
 const scale=.76;
 return <AbsoluteFill style={{background:'#c7d0cd',fontFamily:'sans-serif',color:'#292832',padding:30}}>
  <div style={{fontWeight:800,fontSize:30,height:60}}>INDUSTRIAL EMPIRE · {run?'RUN':view==='front'?'GESTURE':'WALK'} · PROTOTYPE</div>
  <div style={{display:'grid',gridTemplateColumns:'repeat(2, 1fr)',gap:14}}>
   {batchEntries.map(({id,name,manifest})=>{
    const a=sampleBatchRig(manifest,view,local,run?'running':undefined);
    return <div key={manifest.characterId} style={{height:592,position:'relative',background:'#e7e4d9',borderRadius:18,overflow:'hidden'}}>
     <div style={{position:'absolute',top:14,left:20,right:20,fontSize:26,fontWeight:700}}>{name}</div>
     <div style={{position:'absolute',top:512,left:0,right:0,height:2,background:'#839395'}}/>
     <div style={{position:'absolute',left:(view==='front'?251:92)+a.x*scale,top:512+a.y*scale,transform:`scale(${scale})`,transformOrigin:'0 0'}}><RigRenderer manifest={a.manifest} view={view} pose={a.pose} offsetFor={a.offsetFor} renderContent={node=>node.bone==='head'?<BatchFace id={id} view={view} layer={node.layer} controls={run?{emotion:demoEmotions[id],blink:demoBlink(local)}:demoControls(local,demoEmotions[id])}/>:<RigLayerImage layer={node.layer}/>}/></div>
     <div style={{position:'absolute',bottom:14,left:20,fontSize:19}}>{run?'Бег':view==='front'?'Жест':'Ходьба'} · {frame+1}/{run?45:180}</div>
    </div>;
   })}
  </div>
 </AbsoluteFill>;
};
