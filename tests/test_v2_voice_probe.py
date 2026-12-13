import array
import importlib.util
import pathlib
import tempfile
import unittest

spec=importlib.util.spec_from_file_location("voice_probe",pathlib.Path(__file__).resolve().parents[1]/"scripts/v2-voice-probe.py")
m=importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)

class VoiceProbeTest(unittest.TestCase):
    def test_audio_slots_and_amplitude(self):
        mix=array.array("h",[0])*(m.FRAMES*m.SPF)
        samples=array.array("h",[2000,-2000])*(m.SPF//2)
        self.assertEqual(m.place_line(mix,samples,95,100),96)
        frames=m.amplitude_frames(mix)
        self.assertGreater(frames[95],0)
        self.assertEqual(sum(v>0 for v in frames),1)
        with self.assertRaises(ValueError):
            m.place_line(mix,samples,95,100)
        with self.assertRaises(ValueError):
            m.place_line(mix,array.array("h",[0])*m.SPF,200,210)
        with self.assertRaises(ValueError):
            m.place_line(mix,samples*2,449,450)

    def test_wav_roundtrip(self):
        with tempfile.TemporaryDirectory() as root:
            p=pathlib.Path(root)/"test.wav"
            samples=array.array("h",[1,-1000,1234])
            m.write_pcm(p,samples)
            self.assertEqual(m.load_pcm(p),samples)
