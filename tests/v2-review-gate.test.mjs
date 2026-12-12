import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateReview,WEIGHTS,BLOCKERS,VISUAL_CHECKS} from '../src/v2/review-gate.mjs';
import review from '../docs/reviews/v2-ci84.json' with {type:'json'};
import ci112 from '../docs/reviews/v2-ci112-acceptance.json' with {type:'json'};

const complete=()=>{
 const r=structuredClone(review);
 for(const [k,max] of Object.entries(WEIGHTS))r.scores[k]={score:max,evidence:'synthetic test'};
 for(const k of BLOCKERS)r.checks[k]={status:'pass',evidence:'synthetic test'};
 for(const k of VISUAL_CHECKS)r.visual[k]={status:'pass',evidence:'synthetic test'};
 r.scriptGate={score:85,status:'pass',evidence:'synthetic test'};
 return r;
};
test('real CI84 review remains unaccepted; unknown criteria never become zero or passing',()=>{
 const r=evaluateReview(review);
 assert.equal(r.total,null);assert.equal(r.status,'REWORK');assert.equal(r.missingScores.length,10);
 assert.ok(r.blockers.includes('rights'));assert.ok(r.blockers.includes('logoAndCTA'));assert.equal(r.scriptPassed,false);
 assert.equal(Object.values(WEIGHTS).reduce((a,b)=>a+b),100);
});
test('all required evidence and thresholds are enforced independently',()=>{
 const r=complete();assert.equal(evaluateReview(r).status,'READY');
 r.scores.story.score=5;assert.equal(evaluateReview(r).total,90);assert.equal(evaluateReview(r).status,'READY');
 r.scores.story.score=4;assert.equal(evaluateReview(r).status,'REWORK');
 r.scores.story.score=0;r.scores.graphics.score=0;assert.equal(evaluateReview(r).status,'REJECTED');
 for(const k of BLOCKERS){const x=complete();x.checks[k].status='pending';assert.notEqual(evaluateReview(x).status,'READY');}
 for(const k of VISUAL_CHECKS){const x=complete();x.visual[k].status='pending';assert.notEqual(evaluateReview(x).status,'READY');}
 const x=complete();x.scriptGate={score:84,status:'pending',evidence:'synthetic test'};assert.notEqual(evaluateReview(x).status,'READY');
 x.scriptGate.status='pass';assert.throws(()=>evaluateReview(x));
});
test('invalid scores, missing evidence and missing checks cannot bypass the gate',()=>{
 for(const change of [r=>delete r.checks.rights,r=>r.scores.animation.score=16,r=>r.scores.story.score=NaN,r=>r.checks.rights.evidence='',r=>r.source.videoSHA256='unknown',r=>delete r.visual.movement]){
  const r=complete();change(r);assert.throws(()=>evaluateReview(r));
 }
});

// The current artifact-bound assessment must be internally consistent.
// A future evidence-backed approval may update its scores and status.
test('CI112 assessment preserves the script breakdown and never treats incomplete evidence as READY',()=>{
 const r=evaluateReview(ci112);
 const limits={dramaturgy:15,humor:15,dialogue:10,character:10,canon:10,industrialAccuracy:10,gameAccuracy:10,feasibility:10,pace:5,marketing:5};
 assert.deepEqual(Object.keys(ci112.scriptScores).sort(),Object.keys(limits).sort());
 let sum=0;
 for(const [key,max] of Object.entries(limits)){
  const {score,evidence}=ci112.scriptScores[key];
  assert.ok(Number.isInteger(score)&&score>=0&&score<=max,key);
  assert.ok(typeof evidence==='string'&&evidence.trim().length>0,key);
  sum+=score;
 }
 assert.equal(sum,ci112.scriptGate.score);
 assert.equal(ci112.source.runId,49030783781);
 assert.equal(ci112.source.artifactId,16640264928);
 assert.equal(ci112.source.videoSHA256,'3ab0bd55031bf5ac5e16be59f69a985adffe103b1519472eef95ddf87256cf75');
 if(r.missingScores.length||r.blockers.length||r.visual.length||!r.scriptPassed){
  assert.notEqual(r.status,'READY');
  assert.equal(ci112.publicationApproved,false);
 }
 const incomplete=structuredClone(ci112);
 incomplete.checks.rights={status:'pending',evidence:'regression: voice clearance unavailable'};
 incomplete.scores.voices={score:null,evidence:'regression: listening review unavailable'};
 const blocked=evaluateReview(incomplete);
 assert.equal(blocked.total,null);
 assert.ok(blocked.blockers.includes('rights'));
 assert.ok(blocked.missingScores.includes('voices'));
 assert.notEqual(blocked.status,'READY');
});
