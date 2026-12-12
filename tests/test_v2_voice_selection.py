import importlib.util
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
import wave

module = importlib.util.spec_from_file_location('voices', Path(__file__).resolve().parents[1]/'scripts/voice_selection.py')
voices = importlib.util.module_from_spec(module)
module.loader.exec_module(voices)


class Selection(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.target = self.root/'out'
        self.target.mkdir()
        (self.root/'LICENSE').write_text('test')
        license_sha = voices.digest(self.root/'LICENSE')
        lock = patch.object(voices, 'LICENSE_SHA', license_sha)
        lock.start()
        self.addCleanup(lock.stop)
        self.ref = dict(index=4, actor='dima', text='Привет!', samples=24000)
        self.pick = dict(revision='a',model='test',runId=12,voices=dict(dima='M2',petrovich='M1'))
        self.name = 'M2-4.wav'
        with wave.open(str(self.root/self.name),'wb') as w:
            w.setparams((1,2,24000,0,'NONE',''))
            w.writeframes(b'\x11\x01'*12000)
        self.report = dict(disclosure=voices.NOTICE, licenseSHA256=license_sha, status='AUDITION_ONLY',
                           publicationApproved=False, revision='a',model='test',runId='12',
                           samples=[dict(**self.ref,file=self.name,voice='M2',sha256=voices.digest(self.root/self.name))])
        self.save()

    def save(self):
        path = self.root/'report.json'
        path.write_text(json.dumps(self.report))
        self.pick['reportSHA256'] = voices.digest(path)

    def prepare(self):
        return voices.prepare(self.root,self.pick,dict(takes=[self.ref]),self.target)

    def test_padding_preserves_pcm(self):
        result = self.prepare()
        self.assertFalse(result['publicationApproved'])
        self.assertEqual(result['takes'][0]['leadSamples'],6000)
        with wave.open(str(self.target/self.name)) as audio:
            self.assertEqual(audio.readframes(24000),bytes(12000)+b'\x11\x01'*12000+bytes(12000))

    def test_unreviewed_report_and_license(self):
        (self.root/'report.json').write_text('{}')
        with self.assertRaises(ValueError): self.prepare()
        self.save()
        (self.root/'LICENSE').write_text('changed')
        with self.assertRaises(ValueError): self.prepare()

    def test_wrong_text_and_substitution(self):
        self.report['samples'][0]['text']='другое'
        self.save()
        with self.assertRaises(ValueError): self.prepare()
        self.report['samples'][0]['text']=self.ref['text']
        self.save()
        (self.root/self.name).write_bytes(b'changed')
        with self.assertRaises(ValueError): self.prepare()

    def test_oversize_and_collision(self):
        self.ref['samples']=200
        with self.assertRaisesRegex(ValueError,'exceeds slot'): self.prepare()
        self.pick['voices']['petrovich']='M2'
        with self.assertRaisesRegex(ValueError,'distinct'): self.prepare()
