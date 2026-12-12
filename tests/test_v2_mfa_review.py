import hashlib
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest
import wave

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('mfa_review', ROOT / 'scripts/v2-mfa-review.py')
review = importlib.util.module_from_spec(spec)
spec.loader.exec_module(review)

def sha(data): return hashlib.sha256(data).hexdigest()

class ReviewPackage(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        corpus = self.root / 'corpus/dima'
        grids = self.root / 'textgrids/dima'
        corpus.mkdir(parents=True)
        grids.mkdir(parents=True)
        self.wav = corpus / '01-dima.wav'
        with wave.open(str(self.wav), 'wb') as w:
            w.setparams((1, 2, 24000, 0, 'NONE', 'not compressed'))
            w.writeframes(b'\0\0' * 24000)
        self.grid = grids / '01-dima.TextGrid'
        self.grid.write_text('''File type = "ooTextFile"
Object class = "TextGrid"

xmin = 0
xmax = 1
tiers? <exists>
size = 2
item []:
    item [1]:
        class = "IntervalTier"
        name = "words"
        xmin = 0
        xmax = 1
        intervals: size = 3
        intervals [1]:
            xmin = 0
            xmax = 0.1
            text = ""
        intervals [2]:
            xmin = 0.1
            xmax = 0.3
            text = "да"
        intervals [3]:
            xmin = 0.3
            xmax = 1
            text = ""
    item [2]:
        class = "IntervalTier"
        name = "phones"
        xmin = 0
        xmax = 1
        intervals: size = 3
        intervals [1]:
            xmin = 0
            xmax = 0.1
            text = ""
        intervals [2]:
            xmin = 0.1
            xmax = 0.3
            text = "a"
        intervals [3]:
            xmin = 0.3
            xmax = 1
            text = ""
''', encoding='utf-8')
        self.lock = self.root / 'lock.json'
        self.lock.write_text(json.dumps({'takes':[{'index':1,'actor':'dima','file':self.wav.name,'sha256':sha(self.wav.read_bytes()),'samples':24000,'text':'Да'}]}))
        self.report = {'status':'TECHNICAL_ALIGNMENT_CANDIDATE','qualityReview':'pending','publicationApproved':False,
                       'selectionSHA256':sha(self.lock.read_bytes()),'takes':[{'index':1,'actor':'dima',
                       'sourceSHA256':sha(self.wav.read_bytes()),'textGridSHA256':sha(self.grid.read_bytes()),
                       'durationSeconds':1,'words':[{'startSeconds':.1,'endSeconds':.3,'label':'да'}],
                       'phones':[{'startSeconds':.1,'endSeconds':.3,'label':'a'}]}]}
        self.save()
    def save(self): (self.root / 'report.json').write_text(json.dumps(self.report))
    def test_only_reviewed_report_can_enter_draft(self):
        adaptive = review.mfa.adaptive_loader()
        with self.assertRaisesRegex(ValueError, 'Unreviewed MFA report'):
            adaptive.load_mfa(self.root, self.lock)

    def test_explicit_report_pin_accepts_alternative_without_weakening_default(self):
        # Use real PCM and TextGrid. An explicit trusted SHA must allow the
        # alternate audition, but the default Qwen pin must still reject it.
        with wave.open(str(self.wav), 'wb') as w:
            w.setparams((1, 2, 24000, 0, 'NONE', 'not compressed'))
            w.writeframes(b'\xe8\x03' * 24000)
        manifest = json.loads(self.lock.read_bytes())
        manifest['takes'][0]['sha256'] = sha(self.wav.read_bytes())
        self.lock.write_text(json.dumps(manifest))
        self.report['selectionSHA256'] = sha(self.lock.read_bytes())
        self.report['takes'][0]['sourceSHA256'] = manifest['takes'][0]['sha256']
        self.save()
        pin = sha((self.root / 'report.json').read_bytes())
        adaptive = review.mfa.adaptive_loader()
        with self.assertRaisesRegex(ValueError, 'Unreviewed MFA report'):
            adaptive.load_mfa(self.root, self.lock)
        try:
            samples, candidate = adaptive.load_mfa(self.root, self.lock, expected_report_sha=pin)
        except TypeError as exc:
            self.fail('Explicit trusted report pin is not supported: ' + str(exc))
        self.assertEqual(list(samples), [1])
        self.assertEqual(len(samples[1]), 24000)
        self.assertEqual(samples[1][0], 1000)
        self.assertEqual(samples[1][-1], 1000)
        self.assertEqual(candidate['reportSHA256'], pin)
        self.assertNotIn('audio', candidate['takes'][0])
        self.assertEqual(candidate['takes'][0]['phones'][0]['label'], 'a')
        # Whitespace changes no intervals, but must invalidate the trusted pin.
        with (self.root / 'report.json').open('ab') as report:
            report.write(b'\n')
        with self.assertRaisesRegex(ValueError, 'Unreviewed MFA report'):
            adaptive.load_mfa(self.root, self.lock, expected_report_sha=pin)

    def test_build_embeds_audio_and_unreviewed_status(self):
        result = review.build(self.root, self.lock)
        self.assertIn('не подтверждение точности', result)
        self.assertNotIn('PAYLOAD_PLACEHOLDER', result)
    def test_rejects_tampered_audio_and_grid(self):
        self.wav.write_bytes(b'changed')
        with self.assertRaises(ValueError): review.build(self.root, self.lock)
    def test_rejects_wrong_transcript_and_invalid_intervals(self):
        self.report['takes'][0]['words'][0]['label'] = 'нет'
        self.save()
        with self.assertRaises(ValueError): review.build(self.root, self.lock)
    def test_rejects_phone_label_not_in_hashed_grid(self):
        # The report remains structurally valid but no longer describes the grid.
        self.report['takes'][0]['phones'][0]['label'] = 'o'
        self.save()
        with self.assertRaises(ValueError): review.build(self.root, self.lock)
    def test_rejects_phone_boundary_not_in_hashed_grid(self):
        self.report['takes'][0]['phones'][0]['startSeconds'] = .12
        self.save()
        with self.assertRaises(ValueError): review.build(self.root, self.lock)
    def test_rejects_invalid_grid_even_with_matching_hash(self):
        self.grid.write_text('not a TextGrid', encoding='utf-8')
        self.report['takes'][0]['textGridSHA256'] = sha(self.grid.read_bytes())
        self.save()
        with self.assertRaises(ValueError): review.build(self.root, self.lock)
    def test_rejects_wrong_declared_interval_count(self):
        text = self.grid.read_text(encoding='utf-8')
        self.grid.write_text(text.replace('intervals: size = 3', 'intervals: size = 2', 1), encoding='utf-8')
        self.report['takes'][0]['textGridSHA256'] = sha(self.grid.read_bytes())
        self.save()
        with self.assertRaises(ValueError): review.build(self.root, self.lock)
    def test_rejects_report_claiming_approval(self):
        self.report['publicationApproved'] = True
        self.save()
        with self.assertRaises(ValueError): review.build(self.root, self.lock)

if __name__ == '__main__': unittest.main()
