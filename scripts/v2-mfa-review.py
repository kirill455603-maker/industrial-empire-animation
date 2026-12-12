"""Build a self-contained, hash-bound listening aid for an MFA candidate."""
import argparse
import base64
import hashlib
import importlib.util
import json
from pathlib import Path
import wave

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('mfa_probe', ROOT / 'scripts/v2-mfa-probe.py')
mfa = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mfa)

def sha(data):
    return hashlib.sha256(data).hexdigest()

def build(source, lock_path):
    lock_bytes = lock_path.read_bytes()
    lock = json.loads(lock_bytes)
    report_bytes = (source / 'report.json').read_bytes()
    report = json.loads(report_bytes)
    if (report.get('status') != 'TECHNICAL_ALIGNMENT_CANDIDATE' or
        report.get('publicationApproved') is not False or report.get('qualityReview') != 'pending' or
        report.get('selectionSHA256') != sha(lock_bytes)):
        raise ValueError('Untrusted alignment report')
    takes = report.get('takes', [])
    selected = lock['takes']
    if len(takes) != len(selected) or len({t['index'] for t in takes}) != len(selected):
        raise ValueError('Incomplete alignment')
    by_index = {t['index']: t for t in takes}
    result = []
    for item in selected:
        t = by_index[item['index']]
        if t['actor'] != item['actor'] or t['sourceSHA256'] != item['sha256']:
            raise ValueError('Take metadata mismatch')
        wav = source / 'corpus' / item['actor'] / item['file']
        grid = source / 'textgrids' / item['actor'] / (Path(item['file']).stem + '.TextGrid')
        data = wav.read_bytes()
        if sha(data) != item['sha256'] or sha(grid.read_bytes()) != t['textGridSHA256']:
            raise ValueError('Source hash mismatch')
        with wave.open(str(wav), 'rb') as audio:
            if (audio.getnchannels(), audio.getsampwidth(), audio.getframerate(), audio.getnframes()) != (1, 2, 24000, item['samples']):
                raise ValueError('Invalid source audio')
        duration = item['samples'] / 24000
        if t['durationSeconds'] != duration:
            raise ValueError('Duration mismatch')
        def entries(key):
            return [(v['startSeconds'], v['endSeconds'], v['label']) for v in t[key]]
        words, phones = mfa.validate_alignment(entries('words'), entries('phones'), item['text'], duration)
        result.append(dict(index=item['index'], actor=item['actor'], text=item['text'], sha256=item['sha256'],
                           gridSHA256=t['textGridSHA256'], words=words, phones=phones,
                           audio=base64.b64encode(data).decode('ascii')))
    payload = base64.b64encode(json.dumps(dict(reportSHA256=sha(report_bytes), takes=result), ensure_ascii=False).encode()).decode()
    return HTML.replace('PAYLOAD_PLACEHOLDER', payload)

HTML = '''<!doctype html><html lang="ru"><meta charset="utf-8"><title>MFA — проверка кандидата</title>
<style>body{font:16px system-ui;max-width:1000px;margin:2em auto;padding:0 1em;color:#222}section{border-top:1px solid #999;padding:1em 0}button{margin:2px;padding:7px}small{overflow-wrap:anywhere}audio{display:block;width:100%;margin:1em 0}</style>
<h1>Проверка фонемного выравнивания</h1><p>Кандидат MFA, не подтверждение точности или прав. Прослушайте полные реплики и отдельные интервалы; кнопки добавляют по 100 мс контекста. Исходные WAV не изменены. Итоговая проверка, рендер и приёмка остаются открыты.</p><main></main>
<script>
const data=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob('PAYLOAD_PLACEHOLDER'),c=>c.charCodeAt(0))));
const main=document.querySelector('main');
function el(tag,text,parent){const e=document.createElement(tag);e.textContent=text;parent.appendChild(e);return e}
el('small','SHA-256 отчёта: '+data.reportSHA256,main);
for(const t of data.takes){const s=el('section','',main);el('h2',t.index+' — '+t.actor+': '+t.text,s);el('small','WAV SHA-256: '+t.sha256+'; TextGrid SHA-256: '+t.gridSHA256,s);const a=document.createElement('audio');a.controls=true;a.src='data:audio/wav;base64,'+t.audio;s.appendChild(a);let stop=null;a.addEventListener('timeupdate',()=>{if(stop!==null&&a.currentTime>=stop){a.pause();stop=null}});
for(const [title,items] of [['Слова',t.words],['Фонемы',t.phones]]){el('h3',title,s);const line=el('div','',s);for(const p of items){const b=el('button',p.label+' '+p.startSeconds.toFixed(2)+'–'+p.endSeconds.toFixed(2),line);b.onclick=()=>{a.pause();a.currentTime=Math.max(0,p.startSeconds-.1);stop=p.endSeconds+.1;a.play()}}}}
</script></html>'''

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--source', type=Path, required=True)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    result = build(args.source, ROOT / 'src/v2/qwen-dialogue-lock.json')
    args.output.write_text(result, encoding='utf-8')

if __name__ == '__main__':
    main()
