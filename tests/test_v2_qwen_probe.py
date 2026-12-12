import importlib.util
import json
from pathlib import Path
import struct
import tempfile
import unittest
import wave

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("qwen_probe", ROOT/"scripts/v2-qwen-probe.py")
probe = importlib.util.module_from_spec(spec)
spec.loader.exec_module(probe)

class QwenProbeTest(unittest.TestCase):
    def test_existing_dialogue(self):
        scene = json.loads((ROOT/"src/v2/style-probe.json").read_text(encoding="utf-8"))
        beats = probe.speech_beats(scene)
        self.assertEqual(len(beats), 3)
        self.assertEqual({b["actor"] for b in beats[:2]}, {"dima", "petrovich"})
        self.assertEqual({b["speaker"] for b in beats}, {"Ryan", "Uncle_Fu"})
        self.assertTrue(all(b["slotSeconds"] == 80/30 for b in beats))

    def test_unknown_actor_rejected(self):
        scene = json.loads((ROOT/"src/v2/style-probe.json").read_text(encoding="utf-8"))
        scene["beats"][1]["speaker"] = "unknown"
        with self.assertRaises(ValueError):
            probe.speech_beats(scene)

    def test_wave_stats(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp)/"test.wav"
            with wave.open(str(path), "wb") as w:
                w.setnchannels(1)
                w.setsampwidth(2)
                w.setframerate(24000)
                w.writeframes(struct.pack("<hh", 1000, -1000)*12000)
            stats = probe.wave_stats(path)
            self.assertEqual(stats["durationSeconds"], 1)
            self.assertEqual(stats["rmsPCM16"], 1000)
            self.assertEqual(len(stats["sha256"]), 64)

    def test_silence_rejected(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp)/"silent.wav"
            with wave.open(str(path), "wb") as w:
                w.setnchannels(1)
                w.setsampwidth(2)
                w.setframerate(24000)
                w.writeframes(b"\0\0"*24000)
            with self.assertRaises(ValueError):
                probe.wave_stats(path)

if __name__ == "__main__":
    unittest.main()
