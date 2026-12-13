import {reviewCaptions,asSrt} from '../src/v2/review-captions.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {compileCandidate,shrugWeight} from '../src/v2/mfa-candidate.mjs';
import spec from '../src/v2/style-probe.json' with {type:'json'};
import lock from '../src/v2/qwen-dialogue-lock.json' with {type:'json'};

function fixture() {
  let cursor = 0;
  const timeline = spec.beats.map((b,index) => {
    const take = lock.takes.find(t => t.index === index);
    const length = take ? Math.ceil(take.samples/800) : 0;
    const start = cursor;
    cursor += Math.max(b.end-b.start,length+10);
    return {...b,start,end:cursor,sourceStart:b.start,sourceEnd:b.end,
      audioStart:take ? start+5 : null,audioEnd:take ? start+5+length : null};
  });
  const takes = lock.takes.map(t => {
    const offset = t.index === 4 ? 1.91 : 0;
    const words = t.text.split(' ').map((label,i)=>({
      label:label.toLowerCase().replace(/[,!?]/g,'').replace('ё','е'),
      startSeconds:offset+i/4,endSeconds:offset+(i+1)/4,
    }));
    return {...t,words,phones:words.map((w,i)=>({...w,label:['a','o','m','i'][i]}))};
  });
  return {timeline,takes};
}

test('speech and phrase clocks follow output PCM, including the breath before the punchline',()=>{
  const {timeline,takes}=fixture();
  const frames=compileCandidate(timeline,takes);
  assert.equal(frames.length,464);
  assert.deepEqual(frames[95],{mouth:'open',caption:'Петрович,'});
  assert.deepEqual(frames[111],{mouth:'closed',caption:'я программу'});
  assert.equal(frames[118].caption,'оптимизировал!');
  assert.equal(frames[187].caption,'А чертёж');
  assert.ok(frames.slice(239,424).every(f=>f.mouth==='closed'&&!f.caption));
  assert.deepEqual(frames[424],{mouth:'open',caption:'А он тоже нужен?'});
  assert.equal(frames[432].mouth,'round');
  assert.equal(frames[450].mouth,'wide');
  assert.deepEqual(frames.at(-1),{mouth:'closed',caption:''});
});

test('reject unrecognized phones, broken clocks, substitutions and partial takes',()=>{
  for (const corrupt of [
    t=>t.pop(), t=>t.reverse(), t=>t[1].sha256='wrong', t=>t[0].words[1].label='нет',
    t=>t[0].phones[1].label='?', t=>t[1].phones[0].endSeconds=NaN,
    t=>t[2].words[0].startSeconds=-1, t=>t[0].phones[1].startSeconds=0,
    t=>t[0].phones=[], t=>t[1].words[3].endSeconds=2,
  ]) {
    const {timeline,takes}=fixture();
    corrupt(takes);
    assert.throws(()=>compileCandidate(timeline,takes));
  }
  const {timeline,takes}=fixture();
  timeline[4].audioEnd--;
  assert.throws(()=>compileCandidate(timeline,takes));
});

test('shrug waits for the final question and stays within the authored pose',()=>{
  const {timeline,takes}=fixture();
  const frames=compileCandidate(timeline,takes);
  assert.equal(shrugWeight(frames,400),0);
  assert.equal(shrugWeight(frames,424),0.5);
  assert.equal(shrugWeight(frames,430),1);
});

test('warehouse review preserves captions and shifts only speech after the cut',()=>{
  const {timeline,takes}=fixture();
  const cues=reviewCaptions({adaptiveTimeline:timeline,mfaCandidate:takes});
  assert.equal(cues.length,6);
  assert.equal(cues[0].start,95);
  assert.equal(cues.at(-1).start,394);
  assert.match(asSrt(cues),/00:00:13,133 --> /);
  assert.equal(cues.at(-1).text,'А он тоже нужен?');
});
