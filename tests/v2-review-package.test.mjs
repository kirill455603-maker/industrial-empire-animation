import test from 'node:test';
import assert from 'node:assert/strict';
import {compileReviewPackage} from '../src/v2/review-package.mjs';
import {compileCaptions} from '../src/v2/captions.mjs';
import {reviewFrames} from '../src/v2/review-evidence.mjs';
import spec from '../src/v2/style-probe.json' with {type:'json'};
const fixture=()=>{
 const id={sourceCommit:'a'.repeat(40),checkoutCommit:'b'.repeat(40),runId:1,videoSHA256:'c'.repeat(64)};
 const lines=spec.beats.filter(b=>b.speaker).map(b=>({speaker:b.speaker,text:b.text,startFrame:b.start+5,endFrame:b.start+30}));
 return [
 {scope:'TECHNICAL_EVIDENCE_ONLY',publicationApproved:false,decoded:true,technicalChecksPassed:true,temporal:{diagnosticsPassed:true},source:id,images:reviewFrames().map(f=>({frame:f,file:'frame-'+String(f).padStart(3,'0')+'.png',sha256:'d'.repeat(64)}))},
 {scope:'DIALOGUE_TECHNICAL_ONLY',publicationApproved:false,videoSHA256:id.videoSHA256,diagnosticsPassed:true,tracks:{trackChecksPassed:true,captions:compileCaptions(lines)},script:{structuralChecksPassed:true}},
 {scope:'REVIEW_CREDITS_ONLY',publicationApproved:false,rightsReview:'pending',videoSHA256:id.videoSHA256,dialogueSHA256:'e'.repeat(64),mixSHA256:'f'.repeat(64),text:'review credits'},
 {dialogueLines:lines}
 ];
};
test('review package preserves the exact artifact and timed subtitles without granting approval',()=>{
 const r=compileReviewPackage(...fixture());
 assert.equal(r.metadata.publicationApproved,false);
 assert.equal(r.metadata.status,'REVIEW_PENDING');
 assert.equal(r.cover.frame,44);
 assert.equal(r.metadata.coverCandidate.approved,false);
 assert.ok(r.metadata.openChecks.includes('voiceRights'));
 assert.ok(r.metadata.openChecks.includes('approvedLogoAndCTA'));
 assert.ok(r.srt.includes('00:00:03,100 --> 00:00:04,200'));
 assert.ok(r.srt.includes('А он тоже нужен?'));
});
test('failed or unrelated evidence, unsafe frame paths and caption drift are rejected',()=>{
 for(const change of [x=>x[0].temporal.diagnosticsPassed=false,x=>x[1].videoSHA256='0'.repeat(64),x=>x[2].publicationApproved=true,x=>x[2].rightsReview='pass',x=>x[0].images[1].file='../cover.png',x=>x[0].images.pop(),x=>x[3].dialogueLines[0].endFrame++,x=>x[1].tracks.trackChecksPassed=false]){
  const x=fixture();change(x);assert.throws(()=>compileReviewPackage(...x));
 }
});
