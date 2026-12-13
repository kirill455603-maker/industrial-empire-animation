import hashlib
import importlib.util
from pathlib import Path
import tempfile
import unittest
import wave

spec=importlib.util.spec_from_file_location('dialogue',Path(__file__).resolve().parents[1]/'scripts/library-dialogue.py')
dialogue=importlib.util.module_from_spec(spec)
spec.loader.exec_module(dialogue)

class Dialogue(unittest.TestCase):
    def setUp(self):
        tmp=tempfile.TemporaryDirectory();self.addCleanup(tmp.cleanup);self.root=Path(tmp.name)
        self.out=self.root/'review.wav'
        self.plan=dict(status='REVIEW_PENDING',publicationApproved=False,fps=30,sampleRate=24000,frames=3,lines=[])
        for i,start,pcm in [(1,0,b'\x11\x00\x22\x00'),(2,800,b'\x33\x00\x44\x00\x55\x00')]:
            path=self.root/'corpus'/'viktor'/f'{i:02}-viktor.wav';path.parent.mkdir(parents=True,exist_ok=True)
            with wave.open(str(path),'wb') as w:
                w.setparams((1,2,24000,0,'NONE','not compressed'));w.writeframes(pcm)
            self.plan['lines'].append(dict(index=i,actor='viktor',startFrame=start//800,endFrame=start//800+1,startSample=start,endSample=start+len(pcm)//2,samples=len(pcm)//2,sourceSHA256=hashlib.sha256(path.read_bytes()).hexdigest()))
    def test_exact_samples_and_silence(self):
        dialogue.assemble(self.plan,self.root,self.out)
        with wave.open(str(self.out),'rb') as w:
            self.assertEqual((w.getnchannels(),w.getsampwidth(),w.getframerate(),w.getnframes()),(1,2,24000,2400))
            self.assertEqual(w.readframes(2400),b'\x11\x00\x22\x00'+bytes(1596)+b'\x33\x00\x44\x00\x55\x00'+bytes(3194))
    def test_reject_wrong_hash_or_overlapping_window(self):
        second=self.plan['lines'][1];original=second['sourceSHA256'];second['sourceSHA256']='0'*64
        with self.assertRaises(ValueError):dialogue.assemble(self.plan,self.root,self.out)
        second.update(sourceSHA256=original,startFrame=0,endFrame=1,startSample=0,endSample=3)
        with self.assertRaises(ValueError):dialogue.assemble(self.plan,self.root,self.out)
        self.assertFalse(self.out.exists())

if __name__=='__main__':unittest.main()
