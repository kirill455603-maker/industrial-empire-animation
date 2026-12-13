"""Verify the exact source archives and slice the CI132 master without resampling."""
import hashlib
import io
import json
from pathlib import Path
import sys
import wave
import zipfile

def sha(data):return hashlib.sha256(data).hexdigest()

def verified_zip(path,digest):
    if sha(path.read_bytes())!=digest:raise ValueError('Archive hash mismatch')
    return zipfile.ZipFile(path)

def main():
    speech,mix,out=map(Path,sys.argv[1:])
    out.mkdir(parents=True,exist_ok=True)
    with verified_zip(speech,'58b90d3fb8570226d9a9b5592cb007d60bc1a836816fe55dac0126436569c478') as z:
        timeline=z.read('library-articulation/timeline.json')
    if sha(timeline)!='eda032d590a0fb8a9aa0918cb1244c9984b72746d7e41119571e702107a1208d':raise ValueError('Timeline hash mismatch')
    with verified_zip(mix,'8f38b1830b8f75d327edb06110c23658fa956776fdbc0e94c71b80e41cfd7281') as z:
        data=z.read('library-mix/mix-preview.wav')
        report=json.loads(z.read('library-mix/mix-report.json'))
    if (sha(data)!='4753a9d75276f620dddf31a4202c0ff1822da2258279d745b5e357ef066daa9d' or
        report['previewSHA256']!=sha(data) or report['status']!='REVIEW_PENDING' or report['publicationApproved'] is not False):
        raise ValueError('Master mismatch')
    with wave.open(io.BytesIO(data),'rb') as w:
        if (w.getnchannels(),w.getsampwidth(),w.getframerate(),w.getnframes(),w.getcomptype())!=(2,2,48000,2880000,'NONE'):
            raise ValueError('Invalid master format')
        w.setpos(5*48000);raw=w.readframes(8*48000)
    if len(raw)!=384000*4:raise ValueError('Truncated excerpt')
    with wave.open(str(out/'excerpt.wav'),'wb') as w:
        w.setparams((2,2,48000,0,'NONE','not compressed'));w.writeframes(raw)
    (out/'timeline.json').write_bytes(timeline)
    print('Exact excerpt:',sha((out/'excerpt.wav').read_bytes()),'384000 samples/channel')

if __name__=='__main__':main()
