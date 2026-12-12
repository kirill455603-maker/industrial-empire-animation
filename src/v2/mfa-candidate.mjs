import lock from './qwen-dialogue-lock.json' with {type:'json'};
import {validateAdaptiveTimeline} from './adaptive-timing.mjs';

// Russian MFA labels observed in CI106. Use the existing five drawings.
// A new label needs review instead of silently falling back to energy.
const shapes = new Map(Object.entries({
  closed: ['pʲ','p','mː','m','mʲ'],
  round: ['o','u','ʊ','ɵ'],
  open: ['a','ɐ'],
  wide: ['e','i','ɪ','ɨ','j'],
  small: ['t̪','tʲ','r','rʲ','ə','vʲ','v','tɕ','ɡ','zʲ','ɫ','ʂ','s̪','n̪','ʐ'],
}).flatMap(([shape, labels]) => labels.map(label => [label, shape])));

// Exclusive word ends. Keep the final question together: the boundary
// between "А" and "он" is uncertain, and splitting it would flash for 3 frames.
const phrases = {1:[1,3,4], 2:[2,4], 4:[4]};
const normalize = text => text.toLowerCase().replaceAll('ё','е').replace(/[,!?]/g,'');

function checkTier(items, seconds) {
  if (!Array.isArray(items) || !items.length) throw new Error('Empty MFA tier');
  let last = 0;
  for (const {startSeconds:a, endSeconds:b} of items) {
    if (!Number.isFinite(a) || !Number.isFinite(b) || a < last || b <= a || b > seconds)
      throw new Error('Invalid MFA interval');
    last = b;
  }
}

export function compileCandidate(timeline, takes) {
  const count = validateAdaptiveTimeline(timeline);
  const frames = Array.from({length:count}, () => ({mouth:'closed', caption:''}));
  if (!Array.isArray(takes) || takes.length !== lock.takes.length) throw new Error('Incomplete MFA candidate');
  for (const [i, expected] of lock.takes.entries()) {
    const take = takes[i], shot = timeline[expected.index];
    const duration = expected.samples / 24000;
    if (!take || take.index !== expected.index || take.actor !== shot.speaker ||
        take.text !== shot.text || take.sha256 !== expected.sha256 ||
        shot.audioEnd - shot.audioStart !== Math.ceil(expected.samples / 800))
      throw new Error('MFA take mismatch');
    const {words,phones} = take;
    checkTier(words, duration);
    checkTier(phones, duration);
    const tokens = shot.text.split(' ');
    if (tokens.length !== words.length || tokens.some((w,j) => normalize(w) !== normalize(words[j].label)))
      throw new Error('MFA transcript mismatch');
    // Sample at the centre of each 30 fps output frame. The camera's
    // stretched source clock must never move a consonant or a caption.
    const at = seconds => shot.audioStart + Math.ceil(seconds * 30 - 0.5);
    for (const p of phones) {
      const mouth = shapes.get(p.label);
      if (!mouth) throw new Error('Unmapped MFA phone: '+p.label);
      for (let f=at(p.startSeconds); f<at(p.endSeconds); f++) frames[f].mouth = mouth;
    }
    let from = 0;
    for (const to of phrases[take.index]) {
      const caption = tokens.slice(from,to).join(' ');
      const end = to < words.length ? at(words[to].startSeconds)
        : Math.min(shot.end, at(words[to-1].endSeconds)+5);
      for (let f=at(words[from].startSeconds); f<end; f++) frames[f].caption = caption;
      from = to;
    }
  }
  return frames;
}

// Anticipate the phrase by six frames. Keep the existing release and
// shoulder limits, so the actor can breathe before lifting both arms.
export function shrugWeight(frames, frame) {
  const onset = frames.findLastIndex((cue,i) => cue.caption && !frames[i-1]?.caption);
  const x = Math.min(1, Math.max(0, (frame - onset + 6) / 12));
  return x*x*(3-2*x);
}
