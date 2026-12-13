"""Build review-only voice matrix from exact CI130 PCM, no TTS or time stretching."""
import hashlib
import io
import json
from pathlib import Path
import subprocess
import sys
import wave
import zipfile

def sha(b):return hashlib.sha256(b).hexdigest()

def main():
    source,out=map(Path,sys.argv[1:])
    if sha(source.read_bytes())!='58b90d3fb8570226d9a9b5592cb007d60bc1a836816fe55dac0126436569c478':
        raise ValueError('Archive hash mismatch')
    out.mkdir(parents=True,exist_ok=True)
    with zipfile.ZipFile(source) as z:
        timeline=z.read('library-articulation/timeline.json')
        audio=z.read('library-articulation/dialogue-preview.wav')
    if sha(audio)!='39483fa6e1f21898b02acc9a7f806f175c5b0f2d13894ad01caa9ca0744bf24d':
        raise ValueError('Speech hash mismatch')
    (out/'timeline.json').write_bytes(timeline)
    subprocess.run(['node','scripts/library-voice-matrix.mjs',str(out/'timeline.json'),str(out/'props.json')],check=True)
    matrix=json.loads((out/'props.json').read_bytes())
    raw=bytearray(matrix['frames']*800*2)
    with wave.open(io.BytesIO(audio),'rb') as w:
        if (w.getnchannels(),w.getsampwidth(),w.getframerate(),w.getnframes(),w.getcomptype())!=(1,2,24000,1440000,'NONE'):
            raise ValueError('Invalid source PCM')
        for c in matrix['clips']:
            a,b=c['sourceStartSample'],c['sourceEndSample']
            w.setpos(a)
            pcm=w.readframes(b-a)
            start=c['speechStartFrame']*800*2
            end=start+len(pcm)
            if len(pcm)!=(b-a)*2 or end>c['speechEndFrame']*800*2:raise ValueError('Invalid clip PCM')
            raw[start:end]=pcm
    with wave.open(str(out/'speech.wav'),'wb') as w:
        w.setparams((1,2,24000,0,'NONE','not compressed'));w.writeframes(raw)
    with wave.open(str(out/'speech.wav'),'rb') as w:
        if w.getnframes()!=930*800:raise ValueError('Matrix audio clock changed')
        result=w.readframes(w.getnframes())
    with wave.open(io.BytesIO(audio),'rb') as w:
        last=0
        for c in matrix['clips']:
            a,b=c['sourceStartSample'],c['sourceEndSample']
            start=c['speechStartFrame']*1600;end=start+(b-a)*2
            w.setpos(a)
            if any(result[last:start]) or result[start:end]!=w.readframes(b-a):raise ValueError('Matrix PCM mismatch')
            last=end
        if any(result[last:]):raise ValueError('Unexpected tail')
    print('Exact PCM for all 8 clips, 744000 samples, 31 seconds',sha((out/'speech.wav').read_bytes()))

if __name__=='__main__':main()
