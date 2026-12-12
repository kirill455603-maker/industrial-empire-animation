import {AbsoluteFill,Audio,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {Worker} from './StyleProbe';
import {WorkshopPlane,WorkshopGrain} from './Workshop';
import {samplePerformance,MOUTHS,type MouthId} from './performance.mjs';
import spec from './style-probe.json';
import {compileCaptions,captionAt,type CaptionCue} from './captions.mjs';

export const PerformancePreview=({voiceFrames,mouthFrames,voiceSource="espeak",sceneMix=false,frameStep=2,dialogueLines}:{voiceFrames?:number[];mouthFrames?:MouthId[];voiceSource?:"espeak"|"piper";sceneMix?:boolean;frameStep?:1|2;dialogueLines?:CaptionCue[]})=>{
 const frame=useCurrentFrame()*frameStep,performance=samplePerformance(frame);
 const {width}=useVideoConfig(),uiScale=width/540;
 const voiced=voiceFrames!==undefined&&voiceFrames.length===450;
 if(mouthFrames&&(mouthFrames.length!==450||mouthFrames.some(m=>!Object.hasOwn(MOUTHS,m))))throw new Error('Invalid aligned mouth track');
 if(voiced&&voiceSource==="piper"&&!mouthFrames)throw new Error('Missing native Piper mouth track');
 if(voiced&&performance.speaker){
  const level=Math.max(voiceFrames![frame]??0,voiceFrames![Math.min(frame+frameStep-1,449)]??0);
  performance.actors[performance.speaker].mouth=mouthFrames?mouthFrames[frame]:level>=3?'wide':level===2?'open':level===1?'small':'closed';
 }
 const two=performance.shot==='two',older=performance.shot==='petrovich',reaction=performance.shot==='reaction';
 const zoom=reaction?1.72+(frame-270)/90*.32:1.48;
 const caption=sceneMix?captionAt(frame,compileCaptions(dialogueLines??[])):performance.text;
 const highlight=caption.includes('оптимизировал')?'оптимизировал':caption.includes('чертёж')?'чертёж':caption.includes('нужен')?'нужен':'';
 const split=highlight?caption.indexOf(highlight):-1;
 return <AbsoluteFill style={{background:spec.palette.paper,color:spec.palette.ink,fontFamily:'sans-serif'}}>
 {voiced?<Audio src={staticFile(sceneMix?"v2-generated/scene-mix.wav":voiceSource==="piper"?"v2-generated/dialogue-piper.wav":"v2-generated/dialogue.wav")}/>:null}
 <svg width="100%" height="100%" viewBox="0 0 1080 1920">
 <WorkshopPlane plane="background"/>
 <WorkshopPlane plane="midground"/>
 {two?<><g transform="translate(22 630) scale(1.15)"><Worker motion={performance.actors.dima}/></g><g transform="translate(530 618) scale(1.17)"><Worker older motion={performance.actors.petrovich}/></g></>:<g transform={`translate(${540-220*zoom} ${reaction?490:360}) scale(${zoom})`}><Worker older={older} motion={older?performance.actors.petrovich:performance.actors.dima}/></g>}
 <WorkshopPlane plane="foreground"/>
 <WorkshopGrain/>
 </svg>
 <div style={{position:'absolute',top:'3.3%',left:'5.5%',right:'5.5%',fontWeight:900,fontSize:18*uiScale,letterSpacing:uiScale}}>INDUSTRIAL EMPIRE · V2</div>
 <div style={{position:'absolute',top:'6%',left:'5.5%',fontSize:25*uiScale,fontWeight:800}}>Опытный специалист</div>
 {caption?<div style={{position:'absolute',top:'80%',left:'7.5%',right:'7.5%',background:spec.palette.ink,color:'#fff6e8',padding:`${12*uiScale}px ${15*uiScale}px`,fontWeight:900,fontSize:27*uiScale,textAlign:'center',lineHeight:1.15,transform:'rotate(-1deg)'}}>{split<0?caption:<>{caption.slice(0,split)}<span style={{color:spec.palette.accent}}>{highlight}</span>{caption.slice(split+highlight.length)}</>}</div>:null}
 <div style={{position:'absolute',bottom:'3%',left:'5.5%',fontSize:12*uiScale,color:'#fff6e8'}}>{sceneMix?'ТЕСТОВАЯ СЦЕНА · НЕ ПРИНЯТО':voiced?'ПРОБА СИНТЕЗА · НЕ ПРИНЯТО':'АНИМАТИК · БЕЗ ОЗВУЧКИ · НЕ ПРИНЯТО'}</div>
 </AbsoluteFill>;
};
