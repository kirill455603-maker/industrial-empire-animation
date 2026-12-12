import {compileCandidate} from './mfa-candidate.mjs';
import story from './warehouse.json' with {type:'json'};

export function reviewCaptions(props) {
  const {edit,frames}=story;
  const track=compileCandidate(props.adaptiveTimeline,props.mfaCandidate);
  if(track.length!==frames || edit.in<=edit.out ||
     props.adaptiveTimeline.some(s=>s.speaker && s.audioStart<edit.in && s.audioEnd>edit.out))
    throw new Error('Review cut crosses audio');
  if(track.slice(edit.out,edit.in).some(c=>c.caption||c.mouth!=='closed'))
    throw new Error('Review cut crosses dialogue');
  track.splice(edit.out,edit.in-edit.out);
  const cues=[];
  for(const [frame,{caption}] of track.entries()){
    if(!caption)continue;
    const prev=cues.at(-1);
    if(prev && prev.text===caption && prev.end===frame)prev.end++;
    else cues.push({start:frame,end:frame+1,text:caption});
  }
  if(cues.map(c=>c.text).join(' ')!==props.adaptiveTimeline.filter(s=>s.speaker).map(s=>s.text).join(' '))
    throw new Error('Missing caption text');
  return cues;
}
function clock(frame) {
  const ms=Math.round(frame*1000/30);
  return new Date(ms).toISOString().slice(11,23).replace('.',',');
}
export function asSrt(cues) {
  return cues.map(({start,end,text},i)=>[i+1,clock(start)+' --> '+clock(end),text,''].join('\n')).join('\n');
}
