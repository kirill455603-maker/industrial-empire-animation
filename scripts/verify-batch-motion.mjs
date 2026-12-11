import {execFileSync} from 'node:child_process';
const file=process.argv[2]??'out/character-batch-motion.mp4';
const info=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_streams','-show_format','-of','json',file],{encoding:'utf8'}));
const v=info.streams.find(s=>s.codec_type==='video'),a=info.streams.find(s=>s.codec_type==='audio');
if(!v||v.codec_name!=='h264'||v.width!==1080||v.height!==1920||v.avg_frame_rate!=='30/1'||Number(v.nb_read_frames)!==180||a?.codec_name!=='aac'||!Number.isFinite(Number(info.format.duration))||Math.abs(Number(info.format.duration)-6)>.15)throw Error('Invalid character review video profile: '+file);
execFileSync('ffmpeg',['-v','error','-xerror','-i',file,'-f','null','-'],{stdio:'inherit'});
console.log(file+': 1080x1920, 30 fps, 180 frames, H264/AAC, full decode');
