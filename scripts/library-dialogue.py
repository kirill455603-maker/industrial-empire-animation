"""Assemble an exact, unmixed review-only dialogue track on the pilot clock."""
import argparse
import hashlib
import io
import json
from pathlib import Path
import re
import wave

RATE=24000
SPF=800

def assemble(plan,source,output):
    frames=plan.get('frames')
    if (plan.get('status')!='REVIEW_PENDING' or plan.get('publicationApproved') is not False or
            plan.get('fps')!=30 or plan.get('sampleRate')!=RATE or type(frames) is not int or not 0<frames<=1800):
        raise ValueError('Invalid review timeline')
    lines=plan.get('lines')
    if not isinstance(lines,list) or not lines:
        raise ValueError('Missing dialogue')
    pcm=bytearray(frames*SPF*2)
    last=0
    for i,line in enumerate(lines,1):
        actor=line.get('actor','')
        a,b,n=line['startSample'],line['endSample'],line['samples']
        if (line['index']!=i or not re.fullmatch(r'[a-z]+',actor) or
                any(type(x) is not int for x in (a,b,n,line['startFrame'],line['endFrame'])) or
                not last<=a<b<=frames*SPF or b-a!=n or a!=line['startFrame']*SPF or
                line['endFrame']!=(b+SPF-1)//SPF):
            raise ValueError('Invalid or overlapping dialogue window')
        data=(source/'corpus'/actor/f'{i:02}-{actor}.wav').read_bytes()
        if hashlib.sha256(data).hexdigest()!=line['sourceSHA256']:
            raise ValueError('Source WAV hash mismatch')
        with wave.open(io.BytesIO(data),'rb') as w:
            if (w.getnchannels(),w.getsampwidth(),w.getframerate(),w.getnframes(),w.getcomptype())!=(1,2,RATE,n,'NONE'):
                raise ValueError('Source PCM mismatch')
            samples=w.readframes(n)
        if len(samples)!=2*n:
            raise ValueError('Truncated PCM')
        pcm[2*a:2*b]=samples
        last=b
    output.parent.mkdir(parents=True,exist_ok=True)
    with wave.open(str(output),'wb') as w:
        w.setparams((1,2,RATE,0,'NONE','not compressed'));w.writeframes(pcm)

def main():
    p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('plan',type=Path);p.add_argument('output',type=Path);a=p.parse_args()
    data=a.plan.read_bytes()
    if hashlib.sha256(data).hexdigest()!='eda032d590a0fb8a9aa0918cb1244c9984b72746d7e41119571e702107a1208d':
        raise ValueError('Unpinned pilot review plan')
    assemble(json.loads(data),a.source,a.output)
    print('Exact dialogue PCM: 60s; no gain, trimming, stretching or effects. Review only.')

if __name__=='__main__':main()
