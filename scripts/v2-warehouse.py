"""Build the alternate warehouse cut from the same reviewed CI106 package."""
import argparse
import array
import hashlib
import json
import math
from pathlib import Path
import random
import subprocess
import sys
import wave

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'out/warehouse'
RATE = 24000
STORY = json.loads((ROOT / 'src/v2/warehouse.json').read_text())
DIALOGUE = 'c39fc6a4539d05551d8a56d1630b7cf8496b750f3f5ecf469fec8cfc46a5630b'


def run(*args, **kwargs):
    return subprocess.run(args, cwd=ROOT, check=True, **kwargs)


def mix(wav, shots):
    if hashlib.sha256(wav.read_bytes()).hexdigest() != DIALOGUE:
        raise ValueError('This mix requires the unmodified CI104 dialogue')
    with wave.open(str(wav)) as w:
        samples = array.array('h', w.readframes(w.getnframes()))
    if sys.byteorder != 'little':
        samples.byteswap()
    if len(samples) != STORY['frames']*800:
        raise ValueError('Wrong scene duration')
    rng = random.Random(17)
    # Match the three deliveries without cutting the lead-in to the last line.
    for i, sample in enumerate(samples):
        t = i/RATE
        gain = 1 if i < shots[2]['start']*800 else 1.75 if i < shots[4]['start']*800 else 1.92
        fade = min(1, t/.15, (len(samples)-i)/RATE/.3)
        samples[i] = round(sample*gain + fade*(70*math.sin(math.tau*53*t)+55*math.sin(math.tau*107*t)))

    def effect(frame, notes, noise, decay):
        for j in range(RATE//2):
            t = j/RATE
            hit = noise*rng.uniform(-1, 1)*math.exp(-t*48)
            tone = sum(amp*math.sin(math.tau*f*t) for f,amp in notes)
            samples[frame*800+j] += round(min(1,t/.002)*(tone*math.exp(-t*decay)+hit))

    for i, frame in enumerate(STORY['arrivals']):
        effect(frame, [(345+47*i,2000),(958,1250),(1670,1000)], 3900, 14)
    effect(STORY['arrivals'][-1]+4, [(784,2400),(1568,460)], 0, 7)
    effect(STORY['arrivals'][-1]+10, [(1046,2400)], 0, 7)
    effect(STORY['orderStart'], [], 1700, 15)
    effect(STORY['stamp'], [(93,5100),(160,2200)], 4800, 22)
    if sys.byteorder != 'little':
        samples.byteswap()
    return samples.tobytes()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--mfa', type=Path, required=True)
    parser.add_argument('--prepare-only', action='store_true')
    args = parser.parse_args()
    run(sys.executable, '-B', 'scripts/v2-qwen-adaptive.py', '--mfa', str(args.mfa.resolve()))
    base = ROOT/'out/v2-qwen-adaptive'
    props = json.loads((base/'props.json').read_text())
    audio = mix(base/'dialogue.wav', props['adaptiveTimeline'])
    OUT.mkdir(parents=True, exist_ok=True)
    target = ROOT/'public/v2-generated/warehouse.wav'
    run('ffmpeg', '-v','error','-y','-f','s16le','-ar',str(RATE),'-ac','1','-i','pipe:0',
        '-af', 'pan=stereo|c0=c0|c1=c0,loudnorm=I=-14:TP=-2:LRA=7,aresample=48000,apad,'
        f'atrim=end_sample={STORY["frames"]*1600},asetpts=N/SR/TB', str(target), input=audio)
    (OUT/'props.json').write_text(json.dumps({**props,'warehouseCut':True},ensure_ascii=False))
    if args.prepare_only:
        return
    video = OUT/'warehouse.mp4'
    run('npx','--no-install','remotion','render','src/index.ts','V2QwenAdaptiveDraft',str(video),
        '--props=out/warehouse/props.json','--codec=h264','--audio-codec=aac','--audio-bitrate=192k',
        '--enforce-audio-track','--concurrency=2')
    probe = run('ffprobe','-v','error','-show_streams','-of','json',str(video),capture_output=True)
    streams = json.loads(probe.stdout)['streams']
    v = next(s for s in streams if s['codec_type']=='video')
    a = next(s for s in streams if s['codec_type']=='audio')
    if ((v['codec_name'],v['width'],v['height'],v['r_frame_rate'],int(v['nb_frames'])) !=
            ('h264',1080,1920,'30/1',STORY['frames']) or a['codec_name']!='aac' or
            abs(float(a['duration'])-STORY['frames']/30)>.05):
        raise ValueError('Unexpected video profile')
    result = run('ffmpeg','-hide_banner','-xerror','-nostats','-i',str(video),'-af',
                 'loudnorm=print_format=json','-f','null','-',capture_output=True,text=True)
    metrics = json.JSONDecoder().raw_decode(result.stderr[result.stderr.rindex('{'):])[0]
    if not (abs(float(metrics['input_i'])+14)<=1.5 and float(metrics['input_tp'])<=-1):
        raise ValueError(f'Check mix before review: {metrics}')
    (OUT/'review.json').write_text(json.dumps(dict(status='REVIEW_PENDING',publicationApproved=False,
        frames=STORY['frames'],sha256=hashlib.sha256(video.read_bytes()).hexdigest(),
        sourceDialogue=DIALOGUE, loudness=metrics),indent=2))


if __name__ == '__main__':
    main()
