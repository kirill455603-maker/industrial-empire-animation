import test from 'node:test';
import assert from 'node:assert/strict';
import {inspectProfile,reviewFrames} from '../src/v2/review-evidence.mjs';
const profile=()=>({format:{format_name:'mov,mp4,m4a,3gp,3g2,mj2'},streams:[
 {codec_type:'video',codec_name:'h264',width:1080,height:1920,r_frame_rate:'30/1',nb_frames:'450',duration:'15.000'},
 {codec_type:'audio',codec_name:'aac',channels:2,sample_rate:'48000',duration:'15.019',bit_rate:'191123'}]});
const loud={input_i:'-14.21',input_tp:'-1.48'};
test('review samples beginning middle and end of all five editorial beats',()=>{
 assert.deepEqual(reviewFrames(),[0,44,89,90,134,179,180,224,269,270,314,359,360,404,449]);
 for(const beats of [[{start:1,end:450}],[{start:0,end:90}],[{start:0,end:2},{start:2,end:450}]]){
  assert.throws(()=>reviewFrames(beats));
 }
});
test('technical profile measures the final stream and keeps bitrate a target, not a fictional exact CBR requirement',()=>{
 const r=inspectProfile(profile(),loud);
 assert.equal(r.technicalChecksPassed,true);
 assert.equal(r.measurements.audioBitRate,191123);
 assert.equal(r.audioBitRateTarget,192000);
 for(const mutate of [p=>p.streams[0].width=540,p=>p.streams[0].duration='14.2',p=>p.streams[1].channels=1,p=>p.streams[1].sample_rate='44100',p=>p.format.format_name='matroska']){
  const p=profile();mutate(p);assert.equal(inspectProfile(p,loud).technicalChecksPassed,false);
 }
 assert.equal(inspectProfile(profile(),{...loud,input_tp:'-0.8'}).technicalChecksPassed,false);
});
test('missing evidence, invalid measurements or extra streams are rejected',()=>{
 for(const mutate of [p=>delete p.streams[1].bit_rate,p=>p.streams[1].duration='N/A',p=>p.streams.push({...p.streams[1]}),p=>p.streams[1].bit_rate='0']){
  const p=profile();mutate(p);assert.throws(()=>inspectProfile(p,loud));
 }
 assert.throws(()=>inspectProfile(profile(),{input_i:'-inf',input_tp:'-1.5'}));
});
