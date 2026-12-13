"""Review-only declarative audio mixing on the original sample clock."""
from array import array
import hashlib
import io
import json
import math
from pathlib import Path
import subprocess
import wave
import zipfile

RATE=24000
FPS=30
SPF=RATE//FPS


def envelope(count, spans, attack, release, floor):
    if not (0<=floor<=1 and attack>0 and release>0):
        raise ValueError('Invalid ducking parameters')
    out=array('d',[1])*count
    for a,b in spans:
        if not 0<=a<b<=count:
            raise ValueError('Invalid speech span')
        for i in range(max(0,a-attack),min(count,b+release)):
            k=max(0,(a-i)/attack,(i-b)/release)
            out[i]=min(out[i],floor+(1-floor)*k)
    return out


def render(count,spf,bank,cues,spans,floor):
    duck=envelope(count,spans,spf*3,spf*8,floor)
    out=array('d',[0])*count
    for cue in cues:
        key=cue['id'];a=cue['startFrame'];b=cue['endFrame'];gain=cue['gainDb'];loop=cue['loop'];d=cue['duck']
        if (key not in bank or type(a) is not int or type(b) is not int or not 0<=a<b<=count//spf or
                not isinstance(gain,(int,float)) or not math.isfinite(gain) or not -60<=gain<=0 or type(loop) is not bool or type(d) is not bool):
            raise ValueError('Invalid audio cue')
        samples=bank[key];start=a*spf;n=(b-a)*spf
        if not samples or (not loop and not 0<=n-len(samples)<spf):
            raise ValueError('Invalid one-shot window')
        g=10**(gain/20)
        for j in range(n if loop else len(samples)):
            i=start+j
            # Short fades only for looped beds; one-shots keep their original envelopes.
            fade=min(1,j/(spf*0.5),(n-1-j)/(spf*0.5)) if loop else 1
            out[i]+=samples[j%len(samples)]*g*fade*(duck[i] if d else 1)
    return out


def sha(data):return hashlib.sha256(data).hexdigest()


def pcm(data, count=None):
    with wave.open(io.BytesIO(data),'rb') as w:
        n=w.getnframes()
        if (w.getnchannels(),w.getsampwidth(),w.getframerate(),w.getcomptype())!=(1,2,RATE,'NONE') or (count is not None and n!=count):
            raise ValueError('Invalid source PCM')
        raw=w.readframes(n)
    if len(raw)!=2*n:raise ValueError('Truncated PCM')
    from struct import iter_unpack
    return array('d',(v[0]/32768 for v in iter_unpack('<h',raw)))


def read_zip(path,expected):
    if sha(path.read_bytes())!=expected:raise ValueError('Archive hash mismatch')
    return zipfile.ZipFile(path)



def review_pairs(clock,speech,master,*,expected_speech_sha,expected_mix_sha):
    """Return exact review-only PCM pairs on the original half-open sample windows."""
    import re
    if sha(speech)!=expected_speech_sha or sha(master)!=expected_mix_sha:
        raise ValueError('Review audio hash mismatch')
    frames=clock.get('frames')
    if (clock.get('status')!='REVIEW_PENDING' or clock.get('publicationApproved') is not False or
        clock.get('fps')!=FPS or clock.get('sampleRate')!=RATE or type(frames) is not int or frames<=0):
        raise ValueError('Invalid review clock')
    count=frames*SPF
    def read(data,channels,rate,n):
        try:
            with wave.open(io.BytesIO(data),'rb') as w:
                if (w.getnchannels(),w.getsampwidth(),w.getframerate(),w.getnframes(),w.getcomptype())!=(channels,2,rate,n,'NONE'):
                    raise ValueError('Invalid review PCM format or duration')
                raw=w.readframes(n)
        except (wave.Error,EOFError) as e:
            raise ValueError('Invalid review WAV') from e
        if len(raw)!=n*channels*2:raise ValueError('Truncated review PCM')
        return raw
    voice=read(speech,1,RATE,count)
    stereo=read(master,2,2*RATE,2*count)
    lines=clock.get('lines')
    if not isinstance(lines,list) or not lines:raise ValueError('Missing review dialogue')
    pairs=[];last=0
    for index,line in enumerate(lines,1):
        a,b,n,s,e=(line.get(k) for k in ('startSample','endSample','samples','startFrame','endFrame'))
        actor=line.get('actor');text=line.get('text');source=line.get('sourceSHA256')
        if (type(line.get('index')) is not int or line['index']!=index or
            not isinstance(actor,str) or not re.fullmatch(r'[a-z]+',actor) or
            not isinstance(text,str) or not text.strip() or
            not isinstance(source,str) or not re.fullmatch(r'[0-9a-f]{64}',source) or
            any(type(x) is not int for x in (a,b,n,s,e)) or
            not last<=a<b<=count or b-a!=n or a!=s*SPF or e!=(b+SPF-1)//SPF):
            raise ValueError('Invalid review line or window')
        if any(voice[2*last:2*a]) or not any(voice[2*a:2*b]):
            raise ValueError('Unexpected speech outside window or silent line')
        pairs.append(dict(index=index,actor=actor,text=text,startSample=a,endSample=b,
                          sourceSHA256=source,speechPCM=voice[2*a:2*b],mixPCM=stereo[8*a:8*b]))
        last=b
    if any(voice[2*last:]):raise ValueError('Unexpected speech tail')
    return pairs


def build(plan,speech_zip,sound_zip,out):
    if plan['publicationApproved'] is not False or plan['status']!='REVIEW_PENDING' or plan['fps']!=FPS or plan['sampleRate']!=RATE:
        raise ValueError('Invalid review mix plan')
    with read_zip(speech_zip,plan['speech']['zipSHA256']) as z:
        timeline=z.read('library-articulation/timeline.json');speech=z.read('library-articulation/dialogue-preview.wav')
    if sha(timeline)!=plan['speech']['timelineSHA256'] or sha(speech)!=plan['speech']['wavSHA256']:
        raise ValueError('Speech hash mismatch')
    clock=json.loads(timeline);count=clock['frames']*SPF
    if clock['status']!='REVIEW_PENDING' or clock['publicationApproved'] is not False or clock['fps']!=FPS or clock['sampleRate']!=RATE or clock['frames']!=plan['frames']:
        raise ValueError('Invalid timeline')
    with read_zip(sound_zip,plan['sound']['zipSHA256']) as z:
        manifest=json.loads(z.read('library/sound/sounds.json'));bank={}
        if manifest['publicationApproved'] is not False or manifest['rate']!=RATE:raise ValueError('Invalid sound manifest')
        for c in manifest['cues']:
            key=c['id']
            if key in bank or c['file']!=key+'.wav' or not key.isascii() or not key.isalpha():raise ValueError('Invalid cue ID')
            data=z.read('library/sound/'+c['file'])
            if sha(data)!=c['sha256']:raise ValueError('Cue hash mismatch')
            bank[key]=pcm(data,c['samples'])
        if len(bank)!=19:raise ValueError('Incomplete library')
    voice=pcm(speech,count);spans=[];gains=[];last=0
    for line in clock['lines']:
        a,b=line['startSample'],line['endSample']
        if not last<=a<b<=count or b-a!=line['samples'] or a!=line['startFrame']*SPF or any(voice[last:a]):raise ValueError('Invalid speech window')
        rms=math.sqrt(sum(v*v for v in voice[a:b])/(b-a))
        if rms<=0:raise ValueError('Silent line')
        db=max(-6,min(6,-21-20*math.log10(rms)))
        for i in range(a,b):voice[i]*=10**(db/20)
        gains.append(dict(index=line['index'],actor=line['actor'],gainDb=round(db,3)))
        spans.append((a,b));last=b
    if any(voice[last:]):raise ValueError('Unexpected speech tail')
    other=render(count,SPF,bank,plan['cues'],spans,.25)
    mixed=array('d',(v+s for v,s in zip(voice,other)))
    peak=max(map(abs,mixed));headroom=min(1,.9/peak) if peak else 1
    from struct import pack
    out.mkdir(parents=True,exist_ok=True)
    raw=out/'premix.wav'
    with wave.open(str(raw),'wb') as w:
        w.setparams((1,2,RATE,0,'NONE','not compressed'))
        w.writeframes(b''.join(pack('<h',round(x*headroom*32767)) for x in mixed))
    master=out/'mix-preview.wav'
    subprocess.run(['ffmpeg','-v','error','-y','-i',str(raw),'-af','aformat=channel_layouts=stereo,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000','-c:a','pcm_s16le',str(master)],check=True,timeout=60)
    with wave.open(str(master),'rb') as w:
        if (w.getnchannels(),w.getsampwidth(),w.getframerate(),w.getnframes())!=(2,2,48000,count*2):raise ValueError('Master clock changed')
    measure=subprocess.run(['ffmpeg','-hide_banner','-i',str(master),'-af','loudnorm=I=-14:TP=-1:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True,check=True,timeout=60).stderr
    metrics=json.loads(measure[measure.rfind('{'):measure.rfind('}')+1]);lufs=float(metrics['input_i']);tp=float(metrics['input_tp'])
    if not -15<=lufs<=-13 or tp>-1:raise ValueError(f'Preview loudness outside target: {lufs}, {tp}')
    report=dict(status='REVIEW_PENDING',publicationApproved=False,frames=clock['frames'],samples=count*2,voiceGains=gains,premixHeadroomDb=round(20*math.log10(headroom),3),integratedLUFS=lufs,truePeakDbTP=tp,previewSHA256=sha(master.read_bytes()),cueCount=len(plan['cues']))
    (out/'mix-report.json').write_text(json.dumps(report,indent=2)+'\n')
    print(json.dumps(report))


if __name__=='__main__':
    import sys
    p,a,b,o=map(Path,sys.argv[1:]);build(json.loads(p.read_bytes()),a,b,o)
