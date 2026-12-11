// Brow lift, inward slope, eye opening, mouth curvature and cheek tint.
const emotions = {
  neutral: [0, 0, 9, 2, 0],
  joy: [2, 0, 7, 9, .18],
  laughter: [4, 0, 3, 10, .25],
  sarcasm: [1, 0, 6, 5, 0],
  anger: [-2, 8, 6, -6, .16],
  irritation: [-1, 5, 5, -4, 0],
  surprise: [8, 0, 11, 0, 0],
  fear: [7, -5, 11, -4, 0],
  sadness: [2, -7, 7, -7, 0],
  thoughtful: [-2, 3, 7, 0, 0],
  discontent: [-3, 2, 6, -5, 0],
  fatigue: [-2, 0, 3, -1, 0],
  embarrassment: [3, -3, 7, 3, .35],
  confusion: [2, 4, 8, -2, 0],
  confidence: [1, 1, 8, 6, 0],
  suspicion: [-3, 4, 4, 1, 0],
};

// Mouth half-width and the upper and lower curve controls.
const visemes = {
  rest: [12, 0, 0], a: [12, -9, 12], o: [8, -9, 10], u: [5, -6, 7],
  ie: [15, -3, 5], mbp: [10, 0, 0], fv: [12, -1, 5, 1], consonants: [11, -3, 6],
};

const restOpening = {laughter: 8, surprise: 5, fear: 4};

const clamp = (n, low, high) => Math.max(low, Math.min(n, high));
const mix = (a, b, t) => t === 0 ? a : t === 1 ? b : a + (b - a) * t;

export function demoBlink(frame) {
  return Math.max(0, 1 - Math.abs(frame - 20) / 4, 1 - Math.abs(frame - 64) / 4);
}

// A review cue exercises every mouth group in either view without audio.
export function sampleFaceReviewControls(frame, names, emotion, duration=90) {
  const cue=frame*names.length/duration;
  const index=Math.min(names.length-1,Math.floor(cue));
  const returning=frame>=duration-6;
  const progress=Math.min(1,returning?(frame-(duration-6))/4:(cue-index)*2.5);
  return {emotion,viseme:returning?'rest':names[index],
    previousViseme:names[returning?index:Math.max(0,index-1)],
    blend:progress*progress*(3-2*progress),blink:demoBlink(frame),gaze:1.4*Math.sin(frame/10)};
}

export function faceGeometry(view, {emotion = 'neutral', previousEmotion = emotion, emotionBlend = 1, viseme = 'rest', previousViseme = viseme, blend = 1, blink = 0, gaze = 0} = {}) {
  if (view !== 'front' && view !== 'side') throw new Error('Invalid face view');
  if (!Object.hasOwn(emotions, emotion) || !Object.hasOwn(emotions, previousEmotion)) throw new Error('Unknown emotion');
  if (!Object.hasOwn(visemes, viseme) || !Object.hasOwn(visemes, previousViseme)) throw new Error('Unknown viseme');
  const [browLift, browSlope, eyeHeight, smile, blush] = emotions[previousEmotion].map(
    (n, i) => mix(n, emotions[emotion][i], clamp(emotionBlend, 0, 1)),
  );
  const t = clamp(blend, 0, 1);
  const [width, upper, lower] = visemes[previousViseme].slice(0, 3).map((n, i) => mix(n, visemes[viseme][i], t));
  const resting = mix(Number(previousViseme === 'rest'), Number(viseme === 'rest'), t);
  const expressionOpening = mix(restOpening[previousEmotion] ?? 0, restOpening[emotion] ?? 0, clamp(emotionBlend, 0, 1)) * resting;
  const teeth = mix(visemes[previousViseme][3] ?? 0, visemes[viseme][3] ?? 0, t);
  const closure = clamp(blink, 0, 1);
  return {
    browLift, browSlope, blush, eyeHeight: eyeHeight * (1 - closure),
    gaze: (view === 'side' ? 3 : 1) + clamp(gaze, -3, 3),
    mouth: {width: width * (view === 'side' ? .74 : 1), upper: upper + smile - expressionOpening, lower: lower + smile + expressionOpening, teeth},
  };
}
