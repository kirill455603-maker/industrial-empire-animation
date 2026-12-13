import array
import importlib.util
import pathlib
import unittest

spec=importlib.util.spec_from_file_location("scene_mix",pathlib.Path(__file__).resolve().parents[1]/"scripts/v2-scene-mix.py")
m=importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)

class SceneMixTest(unittest.TestCase):
    def test_ducking_extends_around_speech(self):
        frames=[0]*450
        frames[100]=2
        d=m.duck_targets(frames)
        self.assertEqual(d[96],1.0)
        self.assertEqual(d[97],0.35)
        self.assertEqual(d[105],0.35)
        self.assertEqual(d[106],1.0)
        with self.assertRaises(ValueError):
            m.duck_targets([0]*449)
        with self.assertRaises(ValueError):
            m.duck_targets([4]*450)
    def test_mix_duration_stereo_and_fade(self):
        speech=array.array("h",[0])*m.COUNT
        mixed=m.ambience_mix(speech,[0]*450)
        self.assertEqual(len(mixed),m.COUNT*2)
        self.assertEqual(mixed[:2],array.array("h",[0,0]))
        self.assertTrue(0<max(map(abs,mixed))<500)
        self.assertTrue(any(mixed[i]!=mixed[i+1] for i in range(0,10000,2)))
