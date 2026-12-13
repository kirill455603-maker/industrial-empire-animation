import importlib.util
import hashlib
from pathlib import Path
import sys
import tempfile
import unittest
import wave

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'scripts'))
from library_voice import verify_take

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

    def test_pilot_take_keeps_source_bytes_and_checks_script_and_pcm(self):
        line=dict(index=5,actor='dima',text='Да?',slotSeconds=1)
        with tempfile.TemporaryDirectory() as temporary:
            folder=Path(temporary)
            wav=folder/'05-dima.wav'
            with wave.open(str(wav),'wb') as audio:
                audio.setparams((1,2,24000,0,'NONE',''))
                audio.writeframes(b'\x11\x00'*2400)
            row=dict(line,file=wav.name,sha256=hashlib.sha256(wav.read_bytes()).hexdigest(),durationSeconds=.1)
            self.assertEqual(verify_take(folder,row,line),(wav,2400))
            for change in (dict(text='Нет.'),dict(sha256='0'*64),dict(durationSeconds=.2)):
                with self.assertRaises(ValueError):
                    verify_take(folder,dict(row,**change),line)

if __name__=="__main__":
    unittest.main()
