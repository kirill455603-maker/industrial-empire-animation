"""Build a self-contained, hash-bound listening aid for an MFA candidate."""
import argparse
import base64
import hashlib
import importlib.util
import json
import math
import re
from pathlib import Path
import wave

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('mfa_probe', ROOT / 'scripts/v2-mfa-probe.py')
mfa = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mfa)

def sha(data):
    return hashlib.sha256(data).hexdigest()

def read_long_textgrid(data, duration):
    """Read the exact long TextGrid contract emitted by the pinned MFA probe.
    No extra parser dependency for the lightweight smoke job. Fail closed on
    unsupported tiers, malformed rows, counts or clocks.
    """
    lines = iter(line.strip() for line in data.decode('utf-8-sig').splitlines() if line.strip())

    def expect(expected):
        if next(lines, None) != expected:
            raise ValueError('Invalid TextGrid structure: expected ' + expected)

    def field(name):
        line = next(lines, '')
        prefix = name + ' = '
        if not line.startswith(prefix):
            raise ValueError('Invalid TextGrid field: ' + name)
        return line[len(prefix):]

    def quoted(name):
        value = field(name)
        if not re.fullmatch(r'"(?:[^"]|"")*"', value):
            raise ValueError('Invalid TextGrid string: ' + name)
        return value[1:-1].replace('""', '"')

    def clock():
        lo, hi = float(field('xmin')), float(field('xmax'))
        if not (math.isfinite(lo) and math.isfinite(hi) and
                abs(lo) <= .001 and abs(hi - duration) <= .001):
            raise ValueError('TextGrid clock mismatch')

    expect('File type = "ooTextFile"')
    expect('Object class = "TextGrid"')
    clock()
    expect('tiers? <exists>')
    if int(field('size')) != 2:
        raise ValueError('Expected exactly two TextGrid tiers')
    expect('item []:')
    tiers = {}
    for i in range(1, 3):
        expect(f'item [{i}]:')
        if quoted('class') != 'IntervalTier':
            raise ValueError('Expected interval tier')
        name = quoted('name').lower()
        kind = name.rsplit(' - ', 1)[-1]
        if kind not in ('words', 'phones') or kind in tiers:
            raise ValueError('Unexpected or duplicate TextGrid tier')
        clock()
        count = int(field('intervals: size'))
        if count <= 0:
            raise ValueError('Empty TextGrid tier')
        entries = []
        for j in range(1, count + 1):
            expect(f'intervals [{j}]:')
            lo, hi = float(field('xmin')), float(field('xmax'))
            entries.append((lo, hi, quoted('text')))
        tiers[kind] = entries
    if next(lines, None) is not None:
        raise ValueError('Trailing TextGrid data')
    return tiers['words'], tiers['phones']

def verified_alignment(source, lock_path):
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
        grid_bytes = grid.read_bytes()
        if sha(data) != item['sha256'] or sha(grid_bytes) != t['textGridSHA256']:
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
        grid_words, grid_phones = read_long_textgrid(grid_bytes, duration)
        actual_words, actual_phones = mfa.validate_alignment(grid_words, grid_phones, item['text'], duration)
        if words != actual_words or phones != actual_phones:
            raise ValueError('Report intervals differ from hashed TextGrid')
        result.append(dict(index=item['index'], actor=item['actor'], text=item['text'], sha256=item['sha256'],
                           gridSHA256=t['textGridSHA256'], words=words, phones=phones,
                           audio=base64.b64encode(data).decode('ascii')))
    return dict(reportSHA256=sha(report_bytes), takes=result)


def build(source, lock_path):
    verified = verified_alignment(source, lock_path)
    payload = base64.b64encode(json.dumps(verified, ensure_ascii=False).encode()).decode()
    return HTML.replace('PAYLOAD_PLACEHOLDER', payload)

HTML = '''<!doctype html><html lang="ru"><meta charset="utf-8"><title>MFA — проверка кандидата</title>
<style>body{font:16px system-ui;max-width:1000px;margin:2em auto;padding:0 1em;color:#222}section{border-top:1px solid #999;padding:1em 0}button{margin:2px;padding:7px}small{overflow-wrap:anywhere}audio{display:block;width:100%;margin:1em 0}</style>
<h1>Проверка фонемного выравнивания</h1><p>Голоса сгенерированы искусственным интеллектом. Кандидат MFA, не подтверждение точности или прав. Прослушайте полные реплики и отдельные интервалы; кнопки добавляют по 100 мс контекста. Исходные WAV не изменены. Итоговая проверка, рендер и приёмка остаются открыты.</p><main></main>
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
    parser.add_argument("--prepared", "--audition", action="store_true")
    args = parser.parse_args()
    result = build(args.source, args.source/'voice-lock.json' if args.prepared else ROOT / 'src/v2/qwen-dialogue-lock.json')
    args.output.write_text(result, encoding='utf-8')

if __name__ == '__main__':
    main()
