import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {END_CARD,sampleEndCard} from './end-card.mjs';
import spec from './style-probe.json';

export const V2EndCard=({branded=false,pilotFrame}:{branded?:boolean;pilotFrame?:number})=>{
 const f=useCurrentFrame();
 const pilot=pilotFrame!==undefined;
 if(pilot&&(!Number.isInteger(pilotFrame)||pilotFrame<0||pilotFrame>=150))throw Error('Pilot card out of range');
 const state=sampleEndCard(pilot?Math.min(89,pilotFrame):f);
 const {ink,paper,accent,steel}=spec.palette;
 return <AbsoluteFill style={{background:pilot?'#172827':paper,color:pilot?'#ffebc9':ink,fontFamily:'sans-serif'}}>
 <svg width="100%" height="100%" viewBox="0 0 1080 1920" aria-hidden="true">
 <rect x="68" y="188" width="944" height="1544" rx="38" fill={pilot?'#253f41':'#d9c09f'} stroke={pilot?accent:ink} strokeWidth="8"/>
 <rect x="92" y="212" width="896" height="1496" rx="26" fill={pilot?'#1e3536':'#e9cda6'} stroke={steel} strokeWidth="3"/>
 <g fill={steel} opacity=".35">
 {[0,1,2,3,4,5].map(i=><path key={i} d={`M124 ${300+i*42}h52 M904 ${300+i*42}h52`} stroke={steel} strokeWidth="7" strokeLinecap="round"/>)}
 </g>
 <g transform={`translate(540 578) rotate(${state.gearAngle})`} stroke={ink} strokeWidth="12" strokeLinejoin="round">
 {Array.from({length:8},(_,i)=><rect key={i} x="-35" y="-180" width="70" height="69" rx="9" fill={steel} transform={`rotate(${i*45})`}/>)}
 <circle r="144" fill={steel}/><circle r="102" fill={accent}/><circle r="48" fill={paper}/>
 </g>
 <path d={`M${540-state.underlineWidth/2} 1084h${state.underlineWidth}`} stroke={accent} strokeWidth="12" strokeLinecap="round"/>
 </svg>
 <div style={{position:'absolute',top:810,left:120,right:120,textAlign:'center',fontWeight:900,fontSize:104,lineHeight:0.98,letterSpacing:1}}>INDUSTRIAL<br/>EMPIRE</div>
 <div style={{position:'absolute',top:1118,left:100,right:100,textAlign:'center',fontSize:58,fontWeight:800}}>{END_CARD.subtitle}</div>
 <div style={{position:'absolute',top:1310,left:142,right:142,background:pilot?'#142726':ink,color:'#fff6e8',textAlign:'center',fontWeight:800,fontSize:48,lineHeight:1.15,borderRadius:26,padding:'35px 20px'}}}>{pilot?'Подпишись, чтобы не пропустить новые серии.':END_CARD.cta}</div>
 <div style={{position:'absolute',bottom:225,left:100,right:100,textAlign:'center',fontSize:pilot?37:23,fontWeight:700,color:pilot?accent:ink}}>{pilot?'Построй свою промышленную империю.':branded?'INDUSTRIAL EMPIRE · СТО ИЗ СТА':'ЭСКИЗ ЗАСТАВКИ · НЕ УТВЕРЖДЕНО'}</div>
 </AbsoluteFill>;
};
