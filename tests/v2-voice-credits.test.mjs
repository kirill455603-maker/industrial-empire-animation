import test from 'node:test';
import assert from 'node:assert/strict';
import {compileVoiceCredits} from '../src/v2/voice-credits.mjs';
import lock from '../src/v2/piper-voices.lock.json' with {type:'json'};
import manifest from '../src/v2/voice-credits.json' with {type:'json'};
const fixture=()=>{
 const provenance=Object.fromEntries(Object.entries(lock.voices).map(([k,v])=>[k,{...v,revision:lock.revision}]));
 const voice={publicationApproved:false,engine:'piper-tts '+lock.version,sha256:'a'.repeat(64),provenance};
 const mix={publicationApproved:false,dialogueSHA256:voice.sha256,mixSHA256:'b'.repeat(64),voiceProvenance:structuredClone(provenance)};
 const evidence={publicationApproved:false,source:{videoSHA256:'c'.repeat(64)}};
 const cards=Object.fromEntries(Object.entries(lock.voices).map(([k,v])=>[k,v.cardSHA256]));
 return [voice,mix,evidence,cards,structuredClone(manifest)];
};
test('credits include the inherited CC BY attribution and never grant publication approval',()=>{
 const r=compileVoiceCredits(...fixture());
 assert.equal(r.publicationApproved,false);
 assert.equal(r.rightsReview,'pending');
 assert.equal(r.videoSHA256,'c'.repeat(64));
 assert.equal(r.entries.length,2);
 for(const s of ['Hi-Fi Multi-Speaker English TTS Dataset','Cori Samuel','https://www.openslr.org/109/','https://creativecommons.org/licenses/by/4.0/','RDH','REVIEW ONLY'])assert.ok(r.text.includes(s),s);
});
test('missing credits, changed model bytes and mismatched media lineage fail closed',()=>{
 for(const change of [
  x=>delete x[4].voices.dima,x=>x[4].voices.dima.attributionRequired=false,
  x=>x[4].voices.dima.licenseURL='',x=>x[4].voices.dima.baseReader='',
  x=>x[0].provenance.dima.modelSHA256='0'.repeat(64),x=>x[1].voiceProvenance.petrovich.revision='other',
  x=>x[3].dima='0'.repeat(64),x=>x[1].dialogueSHA256='d'.repeat(64),
  x=>x[2].source.videoSHA256='missing',x=>x[4].publicationApproved=true
 ]){const x=fixture();change(x);assert.throws(()=>compileVoiceCredits(...x));}
});
