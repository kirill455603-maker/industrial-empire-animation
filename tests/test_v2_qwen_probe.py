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

    def test_prosody_contract(self):
        scene = json.loads((ROOT/"src/v2/style-probe.json").read_text(encoding="utf-8"))
        model, rev, beats = probe.probe_config("prosody", scene)
        self.assertIn("1.7B-CustomVoice", model)
        self.assertEqual(len(rev), 40)
        self.assertEqual(len(beats), 3)
        self.assertEqual({b["speaker"] for b in beats}, {"Ryan","Uncle_Fu"})
        self.assertEqual({b["ending"] for b in beats}, {"firm_falling","natural_question","hesitant_question"})
        self.assertTrue(all(b["instruct"].strip() for b in beats))
        self.assertTrue(all("instruct" not in b for b in probe.probe_config("baseline", scene)[2]))
        scene["beats"][1]["text"] += "?"
        with self.assertRaises(ValueError):
            probe.probe_config("prosody", scene)
        with self.assertRaises(ValueError):
            probe.probe_config("unknown", scene)

    def test_question_takes_preserve_text_and_actor(self):
        scene = json.loads((ROOT/"src/v2/style-probe.json").read_text(encoding="utf-8"))
        model, rev, takes = probe.probe_config("questions", scene)
        self.assertEqual((model,rev),probe.probe_config("prosody",scene)[:2])
        self.assertEqual(len(takes),4)
        self.assertEqual({(b["index"],b["variant"]) for b in takes},{(2,"a"),(2,"b"),(4,"a"),(4,"b")})
        self.assertTrue(all(b["text"].endswith("?") and b["seed"]==20261212+b["index"] for b in takes))
        self.assertTrue(all(b["speaker"]==probe.SPEAKERS[b["actor"]] for b in takes))
        self.assertEqual(len({b["instruct"] for b in takes}),4)

    def test_repair_only_rejected_actor(self):
        scene = json.loads((ROOT/"src/v2/style-probe.json").read_text(encoding="utf-8"))
        model, rev, takes = probe.probe_config("question-repair", scene)
        self.assertEqual((model,rev),probe.probe_config("prosody",scene)[:2])
        self.assertEqual({(b["index"],b["variant"]) for b in takes},{(2,"c"),(2,"d")})
        self.assertEqual(len(takes),2)
        self.assertTrue(all(b["speaker"]=="Uncle_Fu" and b["seed"]==20261224 for b in takes))
        self.assertEqual({b["emotion"] for b in takes},{"neutral_question","surprised_question"})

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
