import importlib.util
import pathlib
import unittest

spec=importlib.util.spec_from_file_location("visemes",pathlib.Path(__file__).resolve().parents[1]/"scripts/v2_visemes.py")
m=importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)

class VisemesTest(unittest.TestCase):
    def test_native_duration_projection_and_silence(self):
        segments=[("m",1600),("a",3200),("u",1600),("i",1600),("s",1600)]
        self.assertEqual(m.line_visemes(segments,9600,9600,95,101),["closed","open","open","round","wide","small"])
        self.assertEqual(m.line_visemes(segments,9600,4800,95,98),["closed","open","wide"])
        track=["closed"]*450
        m.place_visemes(track,segments,9600,9600,95,101)
        self.assertEqual(track[94:102],["closed","closed","open","open","round","wide","small","closed"])
    def test_fail_closed(self):
        for segments,source,pcm in [([],9600,9600),([("a",1)],9600,9600),([("a",-1)],9600,9600),([("a",9600)],9600,9601)]:
            with self.assertRaises(ValueError):
                m.line_visemes(segments,source,pcm,95,101)
        self.assertEqual(m.mouth_for("ˈ"),"closed")
        self.assertEqual(m.mouth_for("ɐ"),"open")
        self.assertEqual(m.mouth_for("ɵ"),"round")
        self.assertEqual(m.mouth_for("p"),"closed")
