"""Prepare the original V2.7 WAVs for a review-only MFA candidate."""
import json
from pathlib import Path
import shutil
import wave

from voice_selection import digest


LIBRARY = Path(__file__).resolve().parents[1] / 'src/v2/library'


def load_report(folder, source):
    path = folder / 'report.json'
    if digest(path) != source['reportSHA256']:
        raise ValueError(f'Unpinned voice report: {folder}')
    report = json.loads(path.read_bytes())
    if (report['runId'] != str(source['runId']) or
            report['status'] != 'TECHNICAL_PROBE_COMPLETE' or
            report['publicationApproved'] is not False or
            digest(folder / 'MODEL_CARD.md') != report['modelCardSHA256']):
        raise ValueError(f'Invalid source metadata: {folder}')
    return report


def verify_take(folder, row, line):
    expected_file = f"{line['index']:02}-{line['actor']}.wav"
    if any(row[key] != line[key] for key in ('index', 'actor', 'text', 'slotSeconds')):
        raise ValueError(f"Script mismatch at line {line['index']}")
    path = folder / expected_file
    if row['file'] != expected_file or digest(path) != row['sha256']:
        raise ValueError(f'WAV mismatch: {expected_file}')
    with wave.open(str(path), 'rb') as audio:
        samples = audio.getnframes()
        if (audio.getnchannels(), audio.getsampwidth(), audio.getframerate()) != (1, 2, 24000):
            raise ValueError(f'Invalid WAV format: {expected_file}')
    if samples <= 0 or samples / 24000 != row['durationSeconds']:
        raise ValueError(f'Invalid WAV duration: {expected_file}')
    return path, samples


def prepare(source_dir, output):
    lock = json.loads((LIBRARY / 'dialogue-lock.json').read_bytes())
    script = json.loads((LIBRARY / 'pilot-lines.json').read_bytes())
    design = json.loads((LIBRARY / 'design-lock.json').read_bytes())
    lines = {line['index']: line for line in script}
    plan = [index for source in lock['sources'].values() for index in source['lines']]
    if lock['publicationApproved'] is not False or sorted(plan) != list(range(1, 15)) or sorted(lines) != sorted(plan) or len(script) != len(plan):
        raise ValueError('Expected exactly one selected WAV for every pilot line')

    takes = []
    for folder_name, source in lock['sources'].items():
        folder = source_dir / folder_name
        report = load_report(folder, source)
        for index in source['lines']:
            matches = [row for row in report['samples'] if row['index'] == index]
            if len(matches) != 1:
                raise ValueError(f'Missing or duplicate take: {index}')
            row = matches[0]
            line = lines[index]
            if folder_name == 'design' and (line['actor'] in design['rejected'] or row['sha256'] != design['takes'][line['actor']]):
                raise ValueError(f'Initial take is not selected: {index}')
            if folder_name == 'director' and row['referenceSHA256'] != design['takes']['viktor']:
                raise ValueError(f'Voice reference mismatch: {index}')
            path, samples = verify_take(folder, row, line)
            takes.append((path, dict(line, file=path.name, samples=samples, sha256=row['sha256'],
                runId=source['runId'], artifactId=source['artifactId'], reportSHA256=source['reportSHA256'],
                model=report['model'], revision=report['revision'], modelCardSHA256=report['modelCardSHA256'])))

    output.mkdir(parents=True, exist_ok=True)
    for path, _ in takes:
        shutil.copyfile(path, output / path.name)
    return dict(schemaVersion=1, status='DRAFT_SELECTION', publicationApproved=False,
                takes=sorted((take for _, take in takes), key=lambda take: take['index']))
