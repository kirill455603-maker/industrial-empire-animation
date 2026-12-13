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
if __name__=='__main__':unittest.main()
