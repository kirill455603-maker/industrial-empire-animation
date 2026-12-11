import importlib.util
import pathlib
import unittest

spec=importlib.util.spec_from_file_location("piper_probe",pathlib.Path(__file__).resolve().parents[1]/"scripts/v2-piper-probe.py")
m=importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)

class PiperProvenanceTest(unittest.TestCase):
    def test_retrained_model_required(self):
        for base in ("rdh","hifi_tts_92"):
            self.assertTrue(m.validate_card("## Dataset\nLicense: CC0\n## Training\nFinetuned from "+base+"\n",base))
            for card in ("## Dataset\nLicense: CC0\n## Training\nFinetuned from lessac",
                         "## Dataset\nLicense: CC BY-NC\n## Training\nFinetuned from "+base,
                         "## Dataset\nLicense: CC0\n"):
                with self.assertRaises(ValueError):
                    m.validate_card(card,base)
