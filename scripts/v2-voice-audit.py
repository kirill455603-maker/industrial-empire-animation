"""Isolated voice audition. No automatic change to locked takes or release rights."""
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import wave

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'out/voice-audit'
MODEL = 'supertone-oss-archive/supertonic-3'
CLIENT = 'df0f9686dac7fbbde391b759e2ee5286a3737622'


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def sources():
    from huggingface_hub import HfApi, hf_hub_download, snapshot_download
    info = HfApi().model_info(MODEL)
    revision = info.sha
    if not re.fullmatch('[a-f0-9]{40}', revision):
        raise ValueError('Missing revision')
    docs = {Path(s.rfilename).name:s.rfilename for s in info.siblings if '/' not in s.rfilename}
    license_name = next(n for n in docs if n.lower() in ('license','license.md','license.txt'))
    for name in (license_name,'README.md'):
        path = Path(hf_hub_download(repo_id=MODEL,filename=name,revision=revision))
        (OUT/name).write_bytes(path.read_bytes())
    license_text = (OUT/license_name).read_text().lower()
    if 'openrail' not in license_text or 'output' not in license_text:
        raise ValueError('Review license before generating samples')
    model_dir = Path(snapshot_download(repo_id=MODEL,revision=revision,
                     allow_patterns=['onnx/*','voice_styles/*.json','LICENSE*','README.md']))
    return revision, model_dir


def main():
    OUT.mkdir(parents=True,exist_ok=True)
    revision, folder = sources()
    import numpy as np
    from supertonic import TTS
    engine = TTS(model='supertonic-3',model_dir=folder,auto_download=False)
    report = dict(status='AUDITION_ONLY',publicationApproved=False,model=MODEL,
                  revision=revision,client=CLIENT,runId=os.environ.get('GITHUB_RUN_ID'),
                  files={str(p.relative_to(folder)):digest(p) for p in sorted(folder.rglob('*')) if p.is_file()},
                  samples=[])
    dialogue = json.loads((ROOT/'src/v2/qwen-dialogue-lock.json').read_text())['takes']
    for number in range(1,6):
        voice = f'M{number}'
        style = engine.get_voice_style(voice_name=voice)
        for t in dialogue:
            actor, index = t['actor'], t['index']
            speed = 1.10 if actor=='dima' else .94
            seed = 1200 + index
            np.random.seed(seed)
            pcm,_ = engine.synthesize(text=t['text'],lang='ru',voice_style=style,
                                      speed=speed,total_steps=10,verbose=False)
            if not np.isfinite(pcm).all() or pcm.size==0:
                raise ValueError('Invalid PCM')
            target = OUT / f'{voice}-{index}.wav'
            engine.save_audio(pcm,str(target))
            with wave.open(str(target),'rb') as w:
                duration = w.getnframes()/w.getframerate()
                if not .25 < duration < 10 or w.getnchannels()!=1 or w.getsampwidth()!=2:
                    raise ValueError('Unexpected audio format')
                samples = np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(float)
                peak = float(np.max(np.abs(samples)))
                if peak < 200:
                    raise ValueError('Silent audition')
            report['samples'].append(dict(voice=voice,index=index,actor=actor,text=t['text'],
                seed=seed, speed=speed, seconds=duration, peak=peak, file=target.name,sha256=digest(target)))
    (OUT/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
    (OUT/'runtime.txt').write_bytes(subprocess.check_output([sys.executable,'-m','pip','freeze']))


if __name__ == '__main__':
    main()
