import spec from './style-probe.json' with {type:'json'};
// Speech window is measured from the generated dialogue PCM, not a phoneme alignment.
export function compileCaptions(lines){
 const beats=spec.beats.filter(b=>b.speaker!==null);
 if(!Array.isArray(lines)||lines.length!==beats.length)throw new Error('Invalid dialogue records');
 return lines.map((line,i)=>{
  const beat=beats[i];
  if(line.speaker!==beat.speaker||line.text!==beat.text||
   !Number.isInteger(line.startFrame)||!Number.isInteger(line.endFrame)||
   line.startFrame<beat.start||line.endFrame>beat.end||line.endFrame<=line.startFrame)
   throw new Error('Invalid dialogue timing '+i);
  return {speaker:beat.speaker,text:beat.text,startFrame:Math.max(beat.start,line.startFrame-2),endFrame:Math.min(beat.end,line.endFrame+6)};
 });
}
export function captionAt(frame,captions){
 if(!Number.isInteger(frame)||frame<0||frame>=spec.duration)throw new RangeError('Invalid caption frame');
 return captions.find(c=>frame>=c.startFrame&&frame<c.endFrame)?.text??'';
}
