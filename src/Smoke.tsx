import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

export const Smoke = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const progress = interpolate(frame, [0, durationInFrames - 1], [0, 1],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{backgroundColor: '#182331', color: '#edf4fa',
      fontFamily: 'sans-serif', justifyContent: 'center', alignItems: 'center', gap: 48}}>
      <div style={{fontSize: 64, fontWeight: 700, textAlign: 'center'}}>Industrial Empire</div>
      <div style={{fontSize: 38}}>Infrastructure smoke test</div>
      <div style={{width: 720, height: 24, backgroundColor: '#3e4b59', borderRadius: 12}}>
        <div style={{width: progress * 720, height: 24, backgroundColor: '#85c5a5', borderRadius: 12}} />
      </div>
      <div style={{fontSize: 32, fontVariantNumeric: 'tabular-nums'}}>Frame {frame + 1} / {durationInFrames}</div>
    </AbsoluteFill>
  );
};
