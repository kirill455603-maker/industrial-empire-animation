// Implements the decision rules in CI_CD.md Q5/Q6, not automated artistic judgement.
export const WEIGHTS=Object.freeze({"story":15,"graphics":15,"animation":15,"voices":10,"sound":10,"sync":10,"technical":10,"captions":5,"marketing":5,"canon":5});
export const BLOCKERS=Object.freeze(["decodableVideo","technicalProfile","graphicsPresent","visualDefects","audioSync","captions","canon","gameClaims","rights","logoAndCTA","exportPackage","previousGates"]);
export const VISUAL_CHECKS=Object.freeze(["style","recognition","anatomy","equipment","composition","movement","layers","lighting","captions","artifacts","continuity","palette"]);
export const SCRIPT_CHECKS=Object.freeze(['canon','gameClaims','copyright','feasibility','completeness','duration','originality','rules']);
const statuses=new Set(['pass','fail','pending']);
function fields(value,keys,label){
 if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).length!==keys.length||keys.some(k=>!Object.hasOwn(value,k)))throw new Error('Invalid '+label);
}
function evidence(value,label){
 if(typeof value!=='string'||!value.trim())throw new Error('Missing evidence: '+label);
}
function reviewChecks(value,keys,label){
 fields(value,keys,label);
 for(const key of keys){
  const r=value[key];
  if(!r||!statuses.has(r.status))throw new Error('Invalid check: '+key);
  evidence(r.evidence,key);
 }
 return keys.filter(k=>value[k].status!=='pass');
}
export function evaluateReview(report){
 if(!report||report.schemaVersion!==1||typeof report.episodeId!=='string'||!report.episodeId.trim())throw new Error('Invalid review identity');
 if(!report.source||!/^[a-f0-9]{40}$/.test(report.source.commit)||!/^[a-f0-9]{64}$/.test(report.source.videoSHA256)||!Number.isInteger(report.source.runId)||report.source.runId<=0)throw new Error('Invalid artifact identity');
 fields(report.scores,Object.keys(WEIGHTS),'scores');
 for(const [key,max] of Object.entries(WEIGHTS)){
  const s=report.scores[key];
  if(!s||!(s.score===null||Number.isInteger(s.score)&&s.score>=0&&s.score<=max))throw new Error('Invalid score: '+key);
  evidence(s.evidence,key);
 }
 const missingScores=Object.keys(WEIGHTS).filter(k=>report.scores[k].score===null);
 const total=missingScores.length?null:Object.values(report.scores).reduce((a,s)=>a+s.score,0);
 const blockers=reviewChecks(report.checks,BLOCKERS,'blockers');
 const visual=reviewChecks(report.visual,VISUAL_CHECKS,'visual checks');
 const script=report.scriptGate;
 if(!script||!(script.score===null||Number.isInteger(script.score)&&script.score>=0&&script.score<=100)||!statuses.has(script.status))throw new Error('Invalid script gate');
 evidence(script.evidence,'script gate');
 if(script.status==='pass'&&(script.score===null||script.score<85))throw new Error('Script gate below threshold');
 // Historical probes predate the eight-item Q8 breakdown.
 if(Object.hasOwn(report,'scriptChecks') || Object.hasOwn(report,'scriptScores')){
  const unresolved=reviewChecks(report.scriptChecks,SCRIPT_CHECKS,'script checks');
  const expected=unresolved.some(k=>report.scriptChecks[k].status==='fail')?'fail':
    unresolved.length?'pending':script.score>=85?'pass':'fail';
  if(script.status!==expected)throw new Error('Script checks contradict gate');
 }
 const scriptPassed=script.status==='pass'&&script.score>=85;
 const ready=total!==null&&total>=90&&blockers.length===0&&visual.length===0&&scriptPassed;
 const failed=Object.values(report.checks).some(c=>c.status==='fail')||Object.values(report.visual).some(c=>c.status==='fail')||script.status==='fail';
 const status=ready?'READY':total!==null&&total<75?'REJECTED':failed||total!==null&&total<90?'REWORK':'REVIEW_PENDING';
 return {status,total,missingScores,blockers,visual,scriptPassed};
}
