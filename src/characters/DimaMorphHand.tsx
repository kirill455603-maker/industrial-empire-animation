import {handMorph} from './dima-hand-morph.mjs';
import type {HandBone} from './dima-hand-motion.mjs';
export const DimaMorphHand=({frame,view,bone}:{frame:number;view:'front'|'side';bone:HandBone})=>{
  const g=handMorph(frame,view,bone),far=view==='side'&&bone==='leftHand';
  return <svg viewBox="0 0 54 61" width={54} height={61} style={{position:'absolute',left:-27,top:-8,zIndex:0,overflow:'visible'}} aria-hidden="true">
    <g transform={g.edge==='left'?'translate(54 0) scale(-1 1)':undefined} strokeLinecap="round" strokeLinejoin="round">
      <path d={g.outline} fill={far?'#dca88b':'#e5b597'} stroke="#292832" strokeWidth={3.6}/>
      <path d={g.lines} fill="none" stroke="#a56c58" strokeWidth={1.8} opacity={1-g.fistWeight}/>
      <path d={g.thumb} fill="none" stroke="#a56c58" strokeWidth={2.1} opacity={1-g.fistWeight}/>
      <path d={g.knuckles} fill="none" stroke="#a56c58" strokeWidth={1.8} opacity={g.fistWeight}/>
      <path d={g.thumbPad} fill={far?'#ebbc9e':'#f4ccad'} stroke="#a56c58" strokeWidth={2} opacity={g.fistWeight}/>
      <path d={g.highlight} fill="none" stroke={far?'#ebbc9e':'#f4ccad'} strokeWidth={2.4}/>
    </g>
  </svg>;
};
