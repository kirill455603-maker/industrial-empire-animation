import {handMorph} from './dima-hand-morph.mjs';
export const DimaMorphHand=({frame}:{frame:number})=>{
  const g=handMorph(frame);
  return <svg viewBox="0 0 54 61" width={54} height={61} style={{position:'absolute',left:-27,top:-8,zIndex:0,overflow:'visible'}} aria-hidden="true">
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d={g.outline} fill="#e5b597" stroke="#292832" strokeWidth={3.6}/>
      <path d={g.lines} fill="none" stroke="#a56c58" strokeWidth={1.8}/>
      <path d={g.thumb} fill="none" stroke="#a56c58" strokeWidth={2.1}/>
      <path d={g.highlight} fill="none" stroke="#f4ccad" strokeWidth={2.4}/>
    </g>
  </svg>;
};
