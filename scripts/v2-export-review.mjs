import {readFileSync,writeFileSync} from 'node:fs';
import {reviewCaptions,asSrt} from '../src/v2/review-captions.mjs';
const folder='out/warehouse/';
const cues=reviewCaptions(JSON.parse(readFileSync(folder+'props.json','utf8')));
writeFileSync(folder+'captions.srt',asSrt(cues));
writeFileSync(folder+'captions.json',JSON.stringify(cues,null,2));
