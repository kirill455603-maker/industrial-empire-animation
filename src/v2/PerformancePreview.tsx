import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {Worker} from './StyleProbe';
import {samplePerformance} from './performance.mjs';
import spec from './style-probe.json';

export const PerformancePreview=()=>{
 const frame=useCurrentFrame()*2,performance=samplePerformance(frame);
 const two=performance.shot==='two',older=performance.shot==='petrovich',reaction=performance.shot==='reaction';
 const zoom=reaction?1.72+(frame-270)/90*.32:1.8;
 const highlight=performance.text.includes('оптимизировал')?'оптимизировал':performance.text.includes('чертёж')?'чертёж':performance.text.includes('нужен')?'нужен':'';
 const split=highlight?performance.text.indexOf(highlight):-1;
 return <AbsoluteFill style={{background:spec.palette.paper,color:spec.palette.ink,fontFamily:'sans-serif'}}>
 <svg width="100%" height="100%" viewBox="0 0 1080 1920">
 <defs><pattern id="v2grain" width="79" height="67" patternUnits="userSpaceOnUse"><path d="M4 13h2m21 19h1m36 17h3M51 5h1M13 57h2" stroke="#695442" strokeWidth="2" opacity=".13" strokeLinecap="round"/></pattern></defs>
 <rect width="1080" height="1920" fill="#dfbd98"/>
 <rect y="235" width="1080" height="1250" fill="#82908b"/>
 <path d="M0 620H1080M0 1110H1080" stroke="#536663" strokeWidth="15" opacity=".6"/>
 <g stroke="#52605d" strokeWidth="10"><rect x="92" y="338" width="338" height="274" rx="8" fill="#d2c8a9"/><path d="M261 340V612M92 475H430"/><rect x="720" y="680" width="265" height="480" rx="12" fill="#647777"/><path d="M740 925H968M740 1020H968" fill="none"/><rect x="794" y="736" width="117" height="87" fill="#a5aca0"/></g>
 {two?<><g transform="translate(22 630) scale(1.15)"><Worker motion={performance.actors.dima}/></g><g transform="translate(530 618) scale(1.17)"><Worker older motion={performance.actors.petrovich}/></g></>:<g transform={`translate(${540-220*zoom} ${reaction?490:360}) scale(${zoom})`}><Worker older={older} motion={older?performance.actors.petrovich:performance.actors.dima}/></g>}
 <path d="M0 1450 Q540 1438 1080 1450V1920H0Z" fill="#9c7d60" stroke={spec.palette.ink} strokeWidth="9"/>
 <rect width="1080" height="1920" fill="url(#v2grain)" pointerEvents="none"/>
 </svg>
 <div style={{position:'absolute',top:'3.3%',left:'5.5%',right:'5.5%',fontWeight:900,fontSize:18,letterSpacing:1}}>INDUSTRIAL EMPIRE · V2</div>
 <div style={{position:'absolute',top:'6%',left:'5.5%',fontSize:25,fontWeight:800}}>Опытный специалист</div>
 {performance.text?<div style={{position:'absolute',top:'80%',left:'7.5%',right:'7.5%',background:spec.palette.ink,color:'#fff6e8',padding:'12px 15px',fontWeight:900,fontSize:27,textAlign:'center',lineHeight:1.15,transform:'rotate(-1deg)'}}>{split<0?performance.text:<>{performance.text.slice(0,split)}<span style={{color:spec.palette.accent}}>{highlight}</span>{performance.text.slice(split+highlight.length)}</>}</div>:null}
 <div style={{position:'absolute',bottom:'3%',left:'5.5%',fontSize:12,color:'#fff6e8'}}>АНИМАТИК · БЕЗ ОЗВУЧКИ · НЕ ПРИНЯТО</div>
 </AbsoluteFill>;
};
