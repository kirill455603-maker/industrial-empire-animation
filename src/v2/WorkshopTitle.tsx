import {interpolate} from 'remotion';
import spec from './style-probe.json';

const {ink,accent}=spec.palette;

export const WorkshopTitle=({frame}:{frame:number})=>{
  const angle=interpolate(frame,[0,8,16,25,55,89],[-6,3,-2,0.5,-1,0.5]);
  return <g transform={`rotate(${angle} 540 0)`} stroke={ink} strokeWidth={10}>
    <path d="M253 -50V205 M827 -50V205" />
    <rect x={98} y={179} width={900} height={344} rx={32} fill={ink}/>
    <rect x={90} y={164} width={900} height={344} rx={32} fill="#fff1cd"/>
    <path d="M95 324H985V475Q985 503 958 503H122Q95 503 95 475Z" fill={accent} stroke="none"/>
    {[130,950].map(x=><g key={x}>
      <circle cx={x} cy={205} r={13} fill="#9ba8a5" strokeWidth={6}/>
      <path d={`M${x-6} 211l12 -12`} strokeWidth={4}/>
    </g>)}
    <g fill={ink} textAnchor="middle" fontWeight={900} strokeWidth={3}>
      <text x={540} y={287} fontSize={112} textLength={630} lengthAdjust="spacingAndGlyphs">ОПЫТНЫЙ</text>
      <text x={540} y={448} fontSize={114} textLength={820} lengthAdjust="spacingAndGlyphs">СПЕЦИАЛИСТ</text>
    </g>
  </g>;
};
