// Connected garment silhouette; the existing upper/lower bone transforms remain authoritative.
import type {CSSProperties} from 'react';
const ink='#292832';
const point=(length:number,angle:number)=>[-length*Math.sin(angle*Math.PI/180),length*Math.cos(angle*Math.PI/180)];
export const ContinuousGarment=({kind,bend,far}:{kind:'arm'|'leg';bend:number;far:boolean})=>{
  const arm=kind==='arm', a=arm?70:91,b=arm?58:87;
  const [x,y]=point(arm?b-10:b,bend);
  const width=arm?43:65;
  const color=arm?(far?'#34546d':'#47779c'):(far?'#34546d':'#3e607b');
  const light=far?'#486b83':'#648baa';
  const d=`M0 ${arm?8:0} L0 ${a} L${x} ${a+y}`;
  const style:CSSProperties={position:'absolute',left:-180,top:-55,overflow:'visible',zIndex:0};
  return <svg viewBox="-180 -55 360 330" width={360} height={330} style={style} aria-hidden="true">
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={ink} strokeWidth={width+5}/>
      <path d={d} stroke={color} strokeWidth={width}/>
      <path d={`M${-width*.28} 9 Q${-width*.34} ${a*.43} ${-width*.3} ${a-12}`} stroke={light} strokeWidth={2.8} opacity=".82"/>
      <path d={`M${width*.24} 12 Q${width*.36} ${a*.55} ${width*.28} ${a-9}`} stroke={far?'#263f52':'#34546d'} strokeWidth={4} opacity=".65"/>
      {!arm?<g stroke={ink} strokeWidth={2.3} fill={color}>
        <path d="M-12 25 Q0 23 14 25 L13 51 Q1 57 -13 51Z"/>
        <path d="M-12 29 Q0 32 13 29" fill="none"/><path d="M-9 49 Q0 52 9 49" stroke="#648baa" strokeWidth={1.7} fill="none"/>
      </g>:<path d="M-12 21 Q0 24 13 20" stroke={ink} strokeWidth={1.8} opacity=".32"/>}
      <g transform={`translate(0 ${a}) rotate(${bend})`}>
        <path d={`M${-width*.27} 9 Q${-width*.33} ${b*.53} ${-width*.23} ${b-13}`} stroke={light} strokeWidth={2.8} opacity=".65"/>
        <path d={`M${-width*.22} 7 Q0 13 ${width*.18} 7`} stroke={ink} strokeWidth={2} opacity=".38"/>
        <path d={`M${width*.28} 19 Q${width*.36} ${b*.53} ${width*.26} ${b-18}`} stroke="#28485f" strokeWidth={3.5} opacity=".56"/>
        <path d={`M${-width*.18} ${b-24} Q0 ${b-20} ${width*.19} ${b-24}`} stroke="#648baa" strokeWidth={2} opacity=".5"/>
        <rect x={-width/2+1} y={b-15} width={width-2} height={15} rx={4} fill="#34546d" stroke={ink} strokeWidth={2.6}/>
      </g>
    </g>
  </svg>;
};
