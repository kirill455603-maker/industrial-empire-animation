import spec from './style-probe.json' with {type:'json'};

export function reviewFrames(beats=spec.beats,duration=spec.duration){
 let cursor=0;
 const frames=[];
 for(const beat of beats){
  if(beat.start!==cursor||!Number.isInteger(beat.end)||beat.end-beat.start<3||beat.end>duration)throw new Error('Invalid review timeline');
  frames.push(beat.start,Math.floor((beat.start+beat.end-1)/2),beat.end-1);
  cursor=beat.end;
 }
 if(cursor!==duration)throw new Error('Incomplete review timeline');
 return frames;
}
const finite=value=>value!==null&&value!==undefined&&value!==''&&Number.isFinite(Number(value));
export function inspectProfile(profile,loudness){
 const streams=profile?.streams;
 if(!Array.isArray(streams))throw new Error('Missing stream metadata');
 const v=streams.filter(s=>s.codec_type==='video'),a=streams.filter(s=>s.codec_type==='audio');
 if(v.length!==1||a.length!==1)throw new Error('Expected one video and one audio stream');
 const video=v[0],audio=a[0];
 for(const [name,value] of Object.entries({videoDuration:video.duration,audioDuration:audio.duration,bitRate:audio.bit_rate,sampleRate:audio.sample_rate,integratedLUFS:loudness?.input_i,truePeakDBTP:loudness?.input_tp})){
  if(!finite(value))throw new Error('Missing or invalid measurement '+name);
 }
 const measurements={width:video.width,height:video.height,fps:video.r_frame_rate,frames:Number(video.nb_frames),videoCodec:video.codec_name,audioCodec:audio.codec_name,sampleRate:Number(audio.sample_rate),channels:audio.channels,videoDuration:Number(video.duration),audioDuration:Number(audio.duration),audioBitRate:Number(audio.bit_rate),integratedLUFS:Number(loudness.input_i),truePeakDBTP:Number(loudness.input_tp)};
 if(measurements.audioBitRate<=0)throw new Error('Invalid measured audio bitrate');
 const checks={
  video:video.codec_name==='h264'&&video.width===spec.width&&video.height===spec.height&&video.r_frame_rate===spec.fps+'/1'&&Number(video.nb_frames)===spec.duration,
  duration:Math.abs(measurements.videoDuration-spec.duration/spec.fps)<=.04&&Math.abs(measurements.audioDuration-spec.duration/spec.fps)<=.15,
  audio:audio.codec_name==='aac'&&audio.channels===2&&Number(audio.sample_rate)===48000,
  loudness:Math.abs(measurements.integratedLUFS+14)<=1.5&&measurements.truePeakDBTP<=-1,
  container:typeof profile.format?.format_name==='string'&&profile.format.format_name.split(',').includes('mp4')
 };
 return {measurements,checks,technicalChecksPassed:Object.values(checks).every(Boolean),audioBitRateTarget:192000};
}
