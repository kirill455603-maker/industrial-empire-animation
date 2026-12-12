// Low-resolution luma diagnostics for this authored, continuously animated scene.
// Not optical flow, anatomical inspection, or a subjective motion rating.
import spec from './style-probe.json' with {type:'json'};
export const TEMPORAL_PROFILE=Object.freeze({width:135,height:240,flatStdDev:2,nearStillMAD:.05,nearStillTransitions:15,unexpectedMAD:10});
const round=x=>Math.round(x*10000)/10000;
export function inspectTemporal(bytes,{width=TEMPORAL_PROFILE.width,height=TEMPORAL_PROFILE.height,duration=spec.duration,beats=spec.beats}={}){
 const size=width*height;
 if(!Number.isSafeInteger(size)||width<=0||height<=0||!Number.isInteger(duration)||duration<2||!(bytes instanceof Uint8Array)||bytes.length!==size*duration)throw new Error('Invalid decoded frame buffer');
 let cursor=0;
 for(const beat of beats){if(beat.start!==cursor||!Number.isInteger(beat.end)||beat.end<=cursor||beat.end>duration)throw new Error('Invalid temporal timeline');cursor=beat.end;}
 if(cursor!==duration)throw new Error('Incomplete temporal timeline');
 const cuts=new Set(beats.slice(1).map(b=>b.start)),cutMeasurements=[],flatFrames=[],nearStillRuns=[],unexpectedTransitions=[],deltas=[];
 let stillStart=null,minimumStdDev=Infinity;
 const closeRun=end=>{if(stillStart!==null&&end-stillStart>=TEMPORAL_PROFILE.nearStillTransitions)nearStillRuns.push({startFrame:stillStart-1,endFrame:end-1,transitions:end-stillStart});stillStart=null;};
 for(let f=0;f<duration;f++){
  let sum=0,squares=0,difference=0;
  const offset=f*size;
  for(let i=0;i<size;i++){const value=bytes[offset+i];sum+=value;squares+=value*value;if(f)difference+=Math.abs(value-bytes[offset+i-size]);}
  const mean=sum/size,sd=Math.sqrt(Math.max(0,squares/size-mean*mean));
  minimumStdDev=Math.min(minimumStdDev,sd);
  if(sd<TEMPORAL_PROFILE.flatStdDev)flatFrames.push(f);
  if(!f)continue;
  const mad=difference/size;
  if(cuts.has(f)){closeRun(f);cutMeasurements.push({frame:f,mad:round(mad)});continue;}
  deltas.push({frame:f,mad:round(mad)});
  if(mad<TEMPORAL_PROFILE.nearStillMAD){if(stillStart===null)stillStart=f;}else closeRun(f);
  if(mad>TEMPORAL_PROFILE.unexpectedMAD)unexpectedTransitions.push({frame:f,mad:round(mad)});
 }
 closeRun(duration);
 const maximumWithinShotMAD=Math.max(0,...deltas.map(d=>d.mad));
 return {frames:duration,thresholds:TEMPORAL_PROFILE,minimumStdDev:round(minimumStdDev),maximumWithinShotMAD,cutMeasurements,flatFrames,nearStillRuns,unexpectedTransitions,diagnosticsPassed:!flatFrames.length&&!nearStillRuns.length&&!unexpectedTransitions.length,artisticReview:'pending'};
}
