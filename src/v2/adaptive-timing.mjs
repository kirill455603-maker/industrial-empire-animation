import spec from './style-probe.json' with {type:'json'};
// Output clock -> authored shot clock; no retiming of audio.
export function validateAdaptiveTimeline(timeline){
 if(!Array.isArray(timeline)||timeline.length!==spec.beats.length)throw new Error('Invalid adaptive timeline');
 let cursor=0;
 for(let i=0;i<timeline.length;i++){
  const t=timeline[i],b=spec.beats[i];
  if(!t||t.start!==cursor||!Number.isInteger(t.end)||t.end-t.start<b.end-b.start||t.sourceStart!==b.start||t.sourceEnd!==b.end||t.speaker!==b.speaker||t.text!==b.text)throw new Error('Invalid adaptive shot '+i);
  if(b.speaker===null){
   if(t.end-t.start!==b.end-b.start||t.audioStart!==null||t.audioEnd!==null)throw new Error('Invalid silent shot');
  }else if(!Number.isInteger(t.audioStart)||!Number.isInteger(t.audioEnd)||t.audioStart<t.start+5||t.audioEnd>t.end-5||t.audioEnd<=t.audioStart){
   throw new Error('Invalid adaptive speech window');
  }
  cursor=t.end;
 }
 if(cursor>spec.duration+30*60)throw new Error('Adaptive scene exceeds draft bound');
 return cursor;
}
export function adaptiveFrameAt(frame,timeline){
 const total=validateAdaptiveTimeline(timeline);
 if(!Number.isInteger(frame)||frame<0||frame>=total)throw new RangeError('Invalid adaptive frame');
 const t=timeline.find(s=>frame>=s.start&&frame<s.end);
 const source=t.sourceStart+Math.floor((frame-t.start)*(t.sourceEnd-t.sourceStart-1)/(t.end-t.start-1));
 const speaking=t.audioStart!==null&&frame>=t.audioStart&&frame<t.audioEnd;
 return {source,caption:speaking?t.text:'',speaker:speaking?t.speaker:null};
}
