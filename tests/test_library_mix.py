import unittest
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from library_mix import envelope, render

class MixTest(unittest.TestCase):
    def test_ducking_and_recovery(self):
        self.assertEqual(list(envelope(12, [(4,8)], 2, 2, .25)),[1,1,1,.625,.25,.25,.25,.25,.25,.625,1,1])
    def test_placement_gain_and_loop(self):
        cues=[dict(id='room',startFrame=1,endFrame=3,gainDb=0,loop=True,duck=False)]
        out=render(12,4,{'room':[.1,.2]},cues,[],0)
        self.assertEqual(list(out),[0]*4+[0,.1,.1,.2,.1,.2,.05,0])
    def test_missing_and_overrun(self):
        for cue in [dict(id='missing',startFrame=0,endFrame=1,gainDb=0,loop=False,duck=False),dict(id='room',startFrame=1,endFrame=4,gainDb=0,loop=False,duck=False),dict(id='room',startFrame=0,endFrame=2,gainDb=0,loop=False,duck=False)]:
            with self.assertRaises(ValueError):render(12,4,{'room':[.1,.2]},[cue],[],0)

class AudioReviewTest(unittest.TestCase):
    def fixture(self):
        import io,struct,wave,hashlib
        def wav(channels,rate,raw):
            b=io.BytesIO()
            with wave.open(b,'wb') as w:
                w.setparams((channels,2,rate,0,'NONE','not compressed'))
                w.writeframes(raw)
            return b.getvalue()
        voice=wav(1,24000,struct.pack('<1600h',11,-12,13,*([0]*797),21,-22,23,-24,*([0]*796)))
        stereo=wav(2,48000,struct.pack('<12800h',*range(12800)))
        clock=dict(status='REVIEW_PENDING',publicationApproved=False,fps=30,sampleRate=24000,frames=2,lines=[
            dict(index=1,actor='dima',text='Вопрос?',startFrame=0,endFrame=1,startSample=0,endSample=3,samples=3,sourceSHA256='a'*64),
            dict(index=2,actor='anna',text='Ответ.',startFrame=1,endFrame=2,startSample=800,endSample=804,samples=4,sourceSHA256='b'*64)])
        return clock,voice,stereo,dict(expected_speech_sha=hashlib.sha256(voice).hexdigest(),expected_mix_sha=hashlib.sha256(stereo).hexdigest())

    def review(self,clock,voice,stereo,hashes):
        import library_mix
        fn=getattr(library_mix,'review_pairs',None)
        self.assertTrue(callable(fn),'Missing exact audio review pairs')
        return fn(clock,voice,stereo,**hashes)

    def test_exact_paired_samples_without_gain_or_resampling(self):
        import struct
        clock,voice,stereo,hashes=self.fixture()
        pairs=self.review(clock,voice,stereo,hashes)
        self.assertEqual([(p['index'],p['actor'],p['startSample'],p['endSample']) for p in pairs],[(1,'dima',0,3),(2,'anna',800,804)])
        self.assertEqual(pairs[0]['speechPCM'],struct.pack('<3h',11,-12,13))
        self.assertEqual(pairs[0]['mixPCM'],struct.pack('<12h',*range(12)))
        self.assertEqual(pairs[1]['speechPCM'],struct.pack('<4h',21,-22,23,-24))
        self.assertEqual(pairs[1]['mixPCM'],struct.pack('<16h',*range(3200,3216)))
        self.assertEqual(pairs[0]['text'],'Вопрос?')
        self.assertEqual(pairs[0]['sourceSHA256'],'a'*64)

    def test_tampered_audio_and_invalid_windows_fail_closed(self):
        import copy
        clock,voice,stereo,hashes=self.fixture()
        self.assertIsNotNone(self.review(clock,voice,stereo,hashes))
        for bad_voice,bad_stereo in [(voice[:-1]+bytes([1]),stereo),(voice,stereo[:-1]+bytes([1]))]:
            with self.assertRaises(ValueError):
                self.review(clock,bad_voice,bad_stereo,hashes)
        for key,value in [('startSample',799),('endSample',1601),('samples',5),('index',1),('actor','../anna'),('endFrame',1),('sourceSHA256','bad')]:
            bad=copy.deepcopy(clock);bad['lines'][1][key]=value
            with self.assertRaises(ValueError,msg=key):
                self.review(bad,voice,stereo,hashes)
        bad=copy.deepcopy(clock);bad['publicationApproved']=True
        with self.assertRaises(ValueError):
            self.review(bad,voice,stereo,hashes)

if __name__=='__main__':unittest.main()
