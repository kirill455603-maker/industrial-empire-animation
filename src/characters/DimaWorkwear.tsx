// Draw the garment over the original rig, preserving existing joint positions.
import {pelvisGeometry,PELVIS_STROKE} from './dima-pelvis.mjs';
type View='front'|'side';
const ink='#292832',blue='#47779c',pants='#3e607b';
export const DimaPelvis=({view,angle,leftAngle=0}:{view:View;angle:number;leftAngle?:number})=>{
  const g=pelvisGeometry(view,angle,leftAngle);
  const front=view==='front';
  return <svg viewBox="-110 65 220 140" width={220} height={140} style={{position:'absolute',left:-110,top:65,overflow:'visible',zIndex:0}} aria-hidden="true">
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d={g.fill} fill={pants}/>
      <path d={g.outline} fill="none" stroke={ink} strokeWidth={PELVIS_STROKE} strokeLinecap="butt"/>
      {front?<g fill="none">
        <path d="M-65 99 Q-57 118 -36 121 M65 99 Q57 118 36 121" stroke="#28485f" strokeWidth={2.8}/>
        <path d="M0 105 L0 132 Q2 139 8 140" stroke="#28485f" strokeWidth={2.5}/>
        <path d="M-55 124 Q-47 128 -39 126 M55 124 Q47 128 39 126" stroke="#648baa" strokeWidth={2.4} opacity=".7"/>
      </g>:<g fill="none" strokeLinecap="round">
        <path d="M-36 104 Q-26 116 -13 117 M12 100 Q23 107 29 120" stroke="#28485f" strokeWidth={2.6}/>
        <path d="M-17 127 Q-7 130 2 126" stroke="#648baa" strokeWidth={2.4} opacity=".6"/>
      </g>}
      <path d={front?'M-71 88 Q0 93 71 88 L72 102 Q0 108 -72 102Z':'M-43 87 Q0 91 44 87 L45 101 Q0 105 -44 101Z'} fill="#34546d" stroke={ink} strokeWidth={2.8}/>
      {front?<rect x={-10} y={91} width={20} height={12} rx={3} fill="#bba477" stroke={ink} strokeWidth={2.2}/>:null}
    </g>
  </svg>;
};
export const DimaJacket=({view,lean,breath={x:1,y:1}}:{view:View;lean:number;breath?:{x:number;y:number}})=>{
 const front=view==='front';
 return <svg viewBox="-105 -100 210 235" width={210} height={235} style={{position:'absolute',left:-105,top:-100,overflow:'visible',zIndex:0,transform:`rotate(${lean}deg) scale(${breath.x},${breath.y})`,transformOrigin:'105px 211px'}} aria-hidden="true">
  <g stroke={ink} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round">
   {front?<g>
    <path d="M-43 -78 Q0 -88 43 -78 Q65 -72 77 -51 Q87 -28 80 -2 L66 66 Q72 82 70 92 Q0 99 -70 92 L-66 66 -80 -2 Q-88 -28 -77 -51 Q-65 -72 -43 -78Z" fill={blue}/>
    <path d="M-43 -76 Q-63 -58 -63 -22 L-55 62 -59 91 -70 92 -66 66 -80 -2 Q-87 -28 -77 -51 Q-65 -72 -43 -76Z" fill="#34546d" stroke="none"/>
    <path d="M43 -76 Q61 -63 65 -40 L69 -6 57 58 61 88 70 92 66 66 80 -2 Q87 -28 77 -51 Q65 -72 43 -76Z" fill="#638cab" stroke="none"/>
    <path d="M-43 -76 L-20 -39 0 -59 20 -39 43 -76 M0 -57 L0 89" fill="none"/>
    {[-29,29].map(x=><g key={x}>
      <path d={`M${x-19} -12 Q${x} -15 ${x+19} -12 L${x+18} 17 Q${x} 23 ${x-18} 17Z`} fill="#527fa3" strokeWidth={2.8}/>
      <path d={`M${x-19} -5 Q${x} -1 ${x+19} -5`} fill="none" strokeWidth={2.4}/>
      <circle cx={x} cy={-4} r={2.5} fill="#d0bd93" strokeWidth={1.4}/>
    </g>)}
    <path d="M-61 57 Q-43 63 -30 59 M58 50 Q47 57 32 55 M-55 77 Q-42 81 -26 76 M54 76 Q40 80 28 76" fill="none" stroke="#34546d" strokeWidth={2.3} opacity=".85"/>
    <path d="M-61 29 Q-57 39 -56 49 M57 29 Q52 38 51 46" fill="none" stroke="#86a4b9" strokeWidth={2.1} opacity=".65"/>
    <path d="M-67 85 Q0 91 67 85" fill="none" strokeWidth={2.6}/>
   </g>:<g>
    <path d="M-26 -80 Q2 -89 28 -76 Q47 -65 51 -33 L43 70 Q47 81 45 93 L-45 93 Q-51 79 -42 62 L-50 -24 Q-48 -62 -26 -80Z" fill={blue}/>
    <path d="M15 -76 Q38 -64 42 -35 L34 65 40 90 45 93 43 70 51 -33 Q47 -65 28 -76Z" fill="#34546d" stroke="none"/>
    <path d="M-24 -69 L-8 -40 15 -59" fill="none"/>
    <path d="M-35 -7 Q-16 -10 3 -6 L2 27 Q-17 32 -34 26Z" fill="#527fa3" strokeWidth={2.8}/>
    <path d="M-35 2 Q-16 5 3 2" fill="none" strokeWidth={2.4}/>
    <circle cx={-16} cy={3} r={2.5} fill="#d0bd93" strokeWidth={1.4}/>
    <path d="M-35 57 Q-21 62 -7 58 M37 62 Q23 67 13 63 M-37 80 Q-13 85 11 80" fill="none" stroke="#34546d" strokeWidth={2.3}/>
    <path d="M-42 86 Q0 90 43 86" fill="none" strokeWidth={2.6}/>
   </g>}
  </g>
 </svg>;
};
