import {readFileSync} from 'node:fs';
import {evaluateReview} from '../src/v2/review-gate.mjs';
const path=process.argv[2]??'docs/reviews/v2-ci84.json';
const report=JSON.parse(readFileSync(path,'utf8'));
console.log(JSON.stringify({episodeId:report.episodeId,source:report.source,...evaluateReview(report)},null,2));
