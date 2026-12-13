"""Create a hash-bound, review-only A/B listening package from CI130/CI132."""
import html
import io
import json
from pathlib import Path
import sys
import wave
from library_mix import read_zip,review_pairs,sha

ROOT=Path(__file__).resolve().parents[1]
CRITERIA=('textAndStress','intonation','ending','characterVoice','mixClarity')
PRIORITY={5,12,10,14}

def wav(raw,channels,rate):
    b=io.BytesIO()
    with wave.open(b,'wb') as w:
        w.setparams((channels,2,rate,0,'NONE','not compressed'));w.writeframes(raw)
    result=b.getvalue()
    with wave.open(io.BytesIO(result),'rb') as w:
        if w.readframes(w.getnframes())!=raw:raise ValueError('WAV write mismatch')
    return result

def build(speech_zip,mix_zip,out):
    base=ROOT/'src/v2/library'
    plan=json.loads((base/'mix-plan.json').read_bytes())
    lock=json.loads((base/'audio-review-lock.json').read_bytes())
    if (lock['publicationApproved'] is not False or plan['publicationApproved'] is not False):
        raise ValueError('Review only')
    with read_zip(speech_zip,plan['speech']['zipSHA256']) as z:
        timeline=z.read('library-articulation/timeline.json')
        speech=z.read('library-articulation/dialogue-preview.wav')
    if sha(timeline)!=plan['speech']['timelineSHA256']:raise ValueError('Timeline hash mismatch')
    with read_zip(mix_zip,lock['mix']['zipSHA256']) as z:
        master=z.read('library-mix/mix-preview.wav')
        mix_report=json.loads(z.read('library-mix/mix-report.json'))
    if (mix_report['previewSHA256']!=lock['mix']['wavSHA256'] or
        mix_report['publicationApproved'] is not False or mix_report['status']!='REVIEW_PENDING'):
        raise ValueError('Invalid mix report')
    clock=json.loads(timeline)
    pairs=review_pairs(clock,speech,master,expected_speech_sha=plan['speech']['wavSHA256'],expected_mix_sha=lock['mix']['wavSHA256'])
    script=json.loads((base/'pilot-lines.json').read_bytes())
    if len(pairs)!=14 or len({p['actor'] for p in pairs})!=8 or [(p['index'],p['actor'],p['text']) for p in pairs]!=[(p['index'],p['actor'],p['text']) for p in script]:
        raise ValueError('Pilot dialogue identity mismatch')
    cast=json.loads((base/'cast.json').read_bytes())
    out.mkdir(parents=True,exist_ok=True)
    if any(out.iterdir()):raise ValueError('Review output must be empty')
    files={}
    def write(name,data):
        (out/name).write_bytes(data);files[name]=sha(data)
    write('timeline.json',timeline)
    write('full-speech.wav',speech);write('full-mix.wav',master)
    rows=[];records=[]
    for p in pairs:
        stem=f"{p['index']:02}-{p['actor']}"
        a,b=stem+'-speech.wav',stem+'-mix.wav'
        write(a,wav(p['speechPCM'],1,24000));write(b,wav(p['mixPCM'],2,48000))
        record={k:p[k] for k in ('index','actor','text','startSample','endSample','sourceSHA256')}
        record.update(priority=p['index'] in PRIORITY,speechFile=a,speechSHA256=files[a],mixFile=b,mixSHA256=files[b],
                      speechPCMSHA256=sha(p['speechPCM']),mixPCMSHA256=sha(p['mixPCM']),
                      checks={k:'PENDING' for k in CRITERIA},notes='')
        records.append(record)
        name=html.escape(cast[p['actor']]['name'])
        rows.append(f'<section><h2>{p["index"]:02}. {name}'+(' · приоритет' if record['priority'] else '')+
                    f'</h2><p>{html.escape(p["text"])}</p><small>{p["startSample"]/24000:.3f}–{p["endSample"]/24000:.3f} с</small>'+
                    f'<div class="pair"><div>Исходная речь<audio controls preload="none" src="{a}"></audio></div>'+
                    f'<div>В миксе<audio controls preload="none" src="{b}"></audio></div></div></section>')
    manifest=dict(schemaVersion=1,status='REVIEW_PENDING',publicationApproved=False,
                  timelineSHA256=files['timeline.json'],speechSHA256=files['full-speech.wav'],mixSHA256=files['full-mix.wav'],
                  sampleRate=24000,mixSampleRate=48000,lines=records,
                  overall={'mixBalance':'PENDING','transitions':'PENDING','rights':'PENDING'},reviewer=None)
    write('review.json',(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n').encode())
    page='''<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>V2.7 · проверка озвучки</title><style>body{font:16px system-ui,sans-serif;max-width:760px;margin:0 auto;padding:20px;background:#f2eee7;color:#302b2b}section{border-bottom:1px solid #c9c0b3;padding:16px 0}h2{font-size:18px}audio{display:block;width:100%;margin:8px 0}.pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:16px}small{color:#625b50}</style><h1>Проверка озвучки V2.7</h1><p>14 реплик · 8 героев. Черновик, не для публикации. Сравните произношение, интонацию, окончания, голос и разборчивость. Все оценки пока PENDING; запишите решение в review.json, привязанное к SHA-256 файлов.</p><section><h2>Полный контекст</h2>Речь<audio controls preload="none" src="full-speech.wav"></audio>Микс<audio controls preload="none" src="full-mix.wav"></audio></section>'''+''.join(rows)+'</html>'
    write('index.html',page.encode())
    (out/'SHA256SUMS').write_text(''.join(f'{digest}  {name}\n' for name,digest in sorted(files.items())),encoding='utf-8')
    print(f'Exact audio review: {len(records)} pairs; {len(files)} hashed files; REVIEW_PENDING')

if __name__=='__main__':build(*map(Path,sys.argv[1:]))
