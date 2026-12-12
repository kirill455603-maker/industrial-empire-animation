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


def review_audio(raw, shots):
    edit = STORY['edit']
    a, b = edit['out'], edit['in']
    if not (0 < a < b < STORY['frames']) or any(
        t['speaker'] and t['audioStart'] < b and t['audioEnd'] > a for t in shots):
        raise ValueError('Edit would remove dialogue')
    # Only the procedural room tone crosses this cut. Its integer frequencies
    # repeat after exactly one second; do not time-stretch or trim the voices.
    if b-a != 30:
        raise ValueError('Room tone requires a one-second edit')
    data = raw[:a*1600] + raw[b*1600:]
    tail = array.array('h', [0]) * (edit['card']*800)
    for frame, freq in [(2,392),(8,494),(14,587),(20,784)]:
        for i in range(RATE):
            t = i/RATE
            tail[frame*800+i] += round(1450*min(1,t/.004)*math.exp(-t*7)*
                (math.sin(math.tau*freq*t)+.25*math.sin(math.tau*freq*2*t)))
    if sys.byteorder != 'little':
        tail.byteswap()
    return data+tail.tobytes()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--mfa', type=Path, required=True)
    parser.add_argument('--prepare-only', action='store_true')
    parser.add_argument('--review', action='store_true')
    args = parser.parse_args()
    run(sys.executable, '-B', 'scripts/v2-qwen-adaptive.py', '--mfa', str(args.mfa.resolve()))
    base = ROOT/'out/v2-qwen-adaptive'
    props = json.loads((base/'props.json').read_text())
    audio = mix(base/'dialogue.wav', props['adaptiveTimeline'])
    if args.review:
        audio = review_audio(audio, props['adaptiveTimeline'])
    frames = len(audio)//1600
    OUT.mkdir(parents=True, exist_ok=True)
    target = ROOT/'public/v2-generated'/('review.wav' if args.review else 'warehouse.wav')
    run('ffmpeg', '-v','error','-y','-f','s16le','-ar',str(RATE),'-ac','1','-i','pipe:0',
        '-af', 'pan=stereo|c0=c0|c1=c0,loudnorm=I=-14:TP=-2:LRA=7,aresample=48000,apad,'
        f'atrim=end_sample={frames*1600},asetpts=N/SR/TB', str(target), input=audio)
    (OUT/'props.json').write_text(json.dumps({**props,'warehouseCut':True},ensure_ascii=False))
    if args.review:
        run('node','scripts/v2-export-review.mjs')
    if args.prepare_only:
        return
    video = OUT/('review.mp4' if args.review else 'warehouse.mp4')
    composition = 'V2WarehouseReview' if args.review else 'V2QwenAdaptiveDraft'
    run('npx','--no-install','remotion','render','src/index.ts',composition,str(video),
        '--props=out/warehouse/props.json','--codec=h264','--audio-codec=aac','--audio-bitrate=192k',
        '--enforce-audio-track','--concurrency=2')
    probe = run('ffprobe','-v','error','-show_streams','-of','json',str(video),capture_output=True)
    streams = json.loads(probe.stdout)['streams']
    v = next(s for s in streams if s['codec_type']=='video')
    a = next(s for s in streams if s['codec_type']=='audio')
    if ((v['codec_name'],v['width'],v['height'],v['r_frame_rate'],int(v['nb_frames'])) !=
            ('h264',1080,1920,'30/1',frames) or a['codec_name']!='aac' or
            int(a['sample_rate'])!=48000 or int(a['channels'])!=2 or
            abs(float(a['duration'])-frames/30)>.05):
        raise ValueError('Unexpected video profile')
    result = run('ffmpeg','-hide_banner','-xerror','-nostats','-i',str(video),'-af',
                 'loudnorm=print_format=json','-f','null','-',capture_output=True,text=True)
    metrics = json.JSONDecoder().raw_decode(result.stderr[result.stderr.rindex('{'):])[0]
    if not (abs(float(metrics['input_i'])+14)<=1.5 and float(metrics['input_tp'])<=-1):
        raise ValueError(f'Check mix before review: {metrics}')
    (OUT/'review.json').write_text(json.dumps(dict(status='REVIEW_PENDING',publicationApproved=False,
        frames=frames,sha256=hashlib.sha256(video.read_bytes()).hexdigest(),
        sourceDialogue=DIALOGUE, loudness=metrics),indent=2))

    if args.review:
        run('ffmpeg','-v','error','-y','-i',str(video),'-vf',
            f"select=eq(n\\,{STORY['edit']['cover']})",'-frames:v','1',str(OUT/'cover.png'))
        (OUT/'description.txt').write_text(
            'Сто из ста · Industrial Empire\n\nДима выполнил план на сто процентов. '
            'Осталось сверить одну строчку в заказе.\n\n'
            'Следи за заводскими буднями!\n#IndustrialEmpire #ЗаводскиеБудни #Анимация\n'
            'Синтетические голоса. Сюжет и заказ вымышлены.\n', encoding='utf-8')
        names=['review.mp4','review.json','cover.png','captions.srt','captions.json','description.txt','props.json']
        (OUT/'checksums.sha256').write_text(''.join(
            hashlib.sha256((OUT/name).read_bytes()).hexdigest()+'  '+name+'\n' for name in names))


if __name__ == '__main__':
    main()
