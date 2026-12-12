import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const script=fileURLToPath(new URL('../scripts/audit-character-batch.mjs',import.meta.url));
test('current repository passes the base asset audit without claiming production readiness',()=>{
 const report=JSON.parse(execFileSync(process.execPath,[script],{encoding:'utf8'}));
 assert.equal(report.summary.characters,8);assert.equal(report.summary.requiredBaseLayers,240);assert.equal(report.summary.invalid,0);assert.equal(report.productionReadyVerified,false);
 for(const id of ['dima','petrovich']){const c=report.characters.find(c=>c.id===id);assert.equal(c.status,'BASE_LAYERS_VERIFIED');assert.equal(c.verifiedBaseLayers,30);}
 assert.ok(report.characters.every(c=>c.requiredEmotions.length===16&&c.requiredPoses.length===12&&c.requiredVisemes.length===8));
});
