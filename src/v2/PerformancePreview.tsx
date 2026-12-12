import {AbsoluteFill,Audio,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {Worker} from './StyleProbe';
import {WorkshopPlane,WorkshopGrain} from './Workshop';
import {samplePerformance,MOUTHS,type MouthId} from './performance.mjs';
import spec from './style-probe.json';
import {adaptiveFrameAt,validateAdaptiveTimeline,type AdaptiveShot} from './adaptive-timing.mjs';
import {sceneLayout} from './framing.mjs';
import {compileCaptions,captionAt,type CaptionCue} from './captions.mjs';

export const PerformancePreview=({voiceFrames,mouthFrames,voiceSource="espeak",sceneMix=false,frameStep=2,dialogueLines,adaptiveTimeline}:{voiceFrames?:number[];mouthFrames?:MouthId[];voiceSource?:"espeak"|"piper"|"qwen";sceneMix?:boolean;frameStep?:1|2;dialogueLines?:CaptionCue[];adaptiveTimeline?:AdaptiveShot[]})=>{
 const outputFrame=useCurrentFrame()*frameStep;
 const adaptive=adaptiveTimeline?adaptiveFrameAt(outputFrame,adaptiveTimeline):null;
 if(adaptive&&(voiceSource!=="qwen"||sceneMix||frameStep!==1||mouthFrames))throw new Error('Invalid adaptive draft configuration');
 const frame=adaptive?.source??outputFrame,performance=samplePerformance(frame);
 const {width}=useVideoConfig(),uiScale=width/540;
 const voiced=voiceFrames!==undefined&&voiceFrames.length===(adaptiveTimeline?validateAdaptiveTimeline(adaptiveTimeline):450);
 if(adaptive&&!voiced)throw new Error('Missing adaptive audio track');
 if(mouthFrames&&(mouthFrames.length!==450||mouthFrames.some(m=>!Object.hasOwn(MOUTHS,m))))throw new Error('Invalid aligned mouth track');
 if(voiced&&voiceSource==="piper"&&!mouthFrames)throw new Error('Missing native Piper mouth track');
 if(voiced&&performance.speaker){
  const level=adaptive?(adaptive.speaker?voiceFrames![outputFrame]??0:0):Math.max(voiceFrames![frame]??0,voiceFrames![Math.min(frame+frameStep-1,449)]??0);
  performance.actors[performance.speaker].mouth=mouthFrames?mouthFrames[frame]:level>=3?'wide':level===2?'open':level===1?'small':'closed';
 }
 const {camera,actors:placements}=sceneLayout(frame);
 const caption=adaptive?adaptive.caption:sceneMix?captionAt(frame,compileCaptions(dialogueLines??[])):performance.text;
 const highlight=caption.includes('оптимизировал')?'оптимизировал':caption.includes('чертёж')?'чертёж':caption.includes('нужен')?'нужен':'';
 const split=highlight?caption.indexOf(highlight):-1;
 return <AbsoluteFill style={{background:spec.palette.paper,color:spec.palette.ink,fontFamily:'sans-serif'}}>
 {voiced?<Audio src={staticFile(adaptive?"v2-generated/dialogue-qwen-adaptive.wav":sceneMix?"v2-generated/scene-mix.wav":voiceSource==="piper"?"v2-generated/dialogue-piper.wav":"v2-generated/dialogue.wav")}/>:null}
 <svg width="100%" height="100%" viewBox="0 0 1080 1920">
 <g transform={`translate(${camera.x} ${camera.y}) scale(${camera.scale})`}>
 <WorkshopPlane plane="background"/>
 <WorkshopPlane plane="midground"/>
 {placements.map(({actor,x,y,scale})=><g key={actor} transform={`translate(${x} ${y}) scale(${scale})`}><Worker older={actor==='petrovich'} motion={performance.actors[actor]}/></g>)}
 <WorkshopPlane plane="foreground"/>
 </g>
 <WorkshopGrain/>
 </svg>
 <div style={{position:'absolute',top:'3.3%',left:'5.5%',right:'5.5%',fontWeight:900,fontSize:18*uiScale,letterSpacing:uiScale}}>INDUSTRIAL EMPIRE · V2</div>
 <div style={{position:'absolute',top:'6%',left:'5.5%',fontSize:25*uiScale,fontWeight:800}}>Опытный специалист</div>
 {caption?<div style={{position:'absolute',top:'80%',left:'7.5%',right:'7.5%',background:spec.palette.ink,color:'#fff6e8',padding:`${12*uiScale}px ${15*uiScale}px`,fontWeight:900,fontSize:27*uiScale,textAlign:'center',lineHeight:1.15,transform:'rotate(-1deg)'}}>{split<0?caption:<>{caption.slice(0,split)}<span style={{color:spec.palette.accent}}>{highlight}</span>{caption.slice(split+highlight.length)}</>}</div>:null}
 <div style={{position:'absolute',bottom:'3%',left:'5.5%',fontSize:12*uiScale,color:'#fff6e8'}}>{adaptive?'QWEN · АРТИКУЛЯЦИЯ ПРИБЛИЗИТЕЛЬНАЯ · НЕ ПРИНЯТО':sceneMix?'ТЕСТОВАЯ СЦЕНА · НЕ ПРИНЯТО':voiced?'ПРОБА СИНТЕЗА · НЕ ПРИНЯТО':'АНИМАТИК · БЕЗ ОЗВУЧКИ · НЕ ПРИНЯТО'}</div>
 </AbsoluteFill>;
};
