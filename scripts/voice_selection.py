"""Prepare locked, auditioned PCM for the existing MFA corpus."""
import hashlib
import json
import subprocess
import wave


NOTICE = 'Голоса вымышленных персонажей сгенерированы искусственным интеллектом.'
LICENSE_SHA = '0d944a9110fed9a9602d60e0423a272903e7bd21ab060490774efc77c2275e9f'


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def prepare(source, selection, original, folder):
    report_path = source/'report.json'
    if digest(report_path) != selection['reportSHA256']:
        raise ValueError('Unreviewed voice audition')
    report = json.loads(report_path.read_bytes())
    if (report['disclosure'] != NOTICE or report['licenseSHA256'] != LICENSE_SHA
            or digest(source/'LICENSE') != LICENSE_SHA or report['status'] != 'AUDITION_ONLY' or report['publicationApproved'] is not False
            or report['revision'] != selection['revision'] or report['model'] != selection['model']
            or report['runId'] != str(selection['runId'])):
        raise ValueError('Unexpected audition metadata')
    output = dict(schemaVersion=1, status='DRAFT_SELECTION', publicationApproved=False,
                  model=selection['model'],revision=selection['revision'],takes=[])
    for ref in original['takes']:
        i, actor = ref['index'], ref['actor']
        voice = selection['voices'][actor]
        if voice not in ('M1','M2','M3','M4','M5') or len(set(selection['voices'].values()))!=2:
            raise ValueError('Two distinct built-in voices required')
        name = f'{voice}-{i}.wav'
        rows = [r for r in report['samples'] if r['file'] == name]
        if len(rows) != 1:
            raise ValueError('Missing or duplicate audition')
        item = rows[0]
        if (item['index'] != i or item['actor'] != actor or item['text'] != ref['text']
                or item['voice'] != voice or digest(source/name) != item['sha256']):
            raise ValueError('Unexpected audition WAV')
        pcm = subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(source/name),
                                       '-ac','1','-ar','24000','-f','s16le','pipe:1'])
        if not pcm or len(pcm)%2:
            raise ValueError('Empty PCM')
        samples = len(pcm)//2
        # Petrovich's existing 90-frame shot permits up to 80 frames of dialogue.
        slot = samples if i==2 and samples<=64000 else ref['samples']
        if samples > slot:
            raise ValueError(f'Take {i} exceeds slot, no trimming or stretching allowed')
        # Centre a short question in the available reaction. Padding is silence.
        lead = (slot-samples)//2 if i==4 else 0
        data = bytes(lead*2)+pcm+bytes(2*(slot-lead-samples))
        path = folder / name
        with wave.open(str(path),'wb') as audio:
            audio.setparams((1,2,24000,0,'NONE',''))
            audio.writeframes(data)
        output['takes'].append(dict(index=i,actor=actor,text=ref['text'],speaker=voice,
            file=name,sha256=digest(path),samples=slot,leadSamples=lead,rawSamples=samples,
            sourceSHA256=item['sha256'],runId=selection['runId']))
    return output
