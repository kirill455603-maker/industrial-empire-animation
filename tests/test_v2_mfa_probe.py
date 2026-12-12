import importlib.util
from pathlib import Path
import unittest

ROOT=Path(__file__).resolve().parents[1]
s=importlib.util.spec_from_file_location("mfa_probe",ROOT/"scripts/v2-mfa-probe.py")
m=importlib.util.module_from_spec(s)
s.loader.exec_module(m)

class AlignmentContract(unittest.TestCase):
    def test_alignment_preserves_labels_and_times(self):
        w,p=m.validate_alignment([(0,.1,""),(.1,.4,"чертеж"),(.4,.5,"")],
             [(0,.1,"sil"),(.1,.2,"tɕ"),(.2,.3,"e"),(.3,.4,"ʂ"),(.4,.5,"")],"Чертёж?",.5)
        self.assertEqual([x["label"] for x in p],["tɕ","e","ʂ"])
        self.assertEqual(w[0]["startSeconds"],.1)
    def test_missing_word_or_unknown_rejected(self):
        for phones in [[],[(.1,.4,"spn")],[(.1,.3,"e"),(.2,.4,"ʂ")],[(.1,.6,"e")]]:
            with self.assertRaises(ValueError):
                m.validate_alignment([(.1,.4,"да")],phones,"Да?",.5)
        with self.assertRaises(ValueError):
            m.validate_alignment([(.1,.4,"нет")],[(.1,.4,"n")],"Да?",.5)
    def test_outside_word_rejected(self):
        with self.assertRaises(ValueError):
            m.validate_alignment([(.2,.4,"да")],[(.1,.4,"a")],"Да?",.5)

if __name__=="__main__":
    unittest.main()
