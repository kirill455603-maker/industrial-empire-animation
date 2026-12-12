import array
import hashlib
import tempfile
import importlib.util
import json
from pathlib import Path
import unittest

ROOT=Path(__file__).resolve().parents[1]
s=importlib.util.spec_from_file_location("adaptive",ROOT/"scripts/v2-qwen-adaptive.py")
m=importlib.util.module_from_spec(s)
s.loader.exec_module(m)

class AdaptiveTest(unittest.TestCase):
    def setUp(self):
        self.spec=json.loads((ROOT/"src/v2/style-probe.json").read_text(encoding="utf-8"))
        self.samples={i:array.array("h",[1000,-1000])*(n//2) for i,n in [(1,67200),(2,97920),(4,119040)]}

    def test_exact_pcm_and_clock(self):
        shots,mix,levels=m.build(self.spec,self.samples)
        self.assertEqual(len(levels),566)
        self.assertEqual([x["end"]-x["start"] for x in shots],[90,94,133,90,159])
        self.assertEqual(len(mix),566*800)
        for i,pcm in self.samples.items():
            a=shots[i]["audioStart"]*800
            self.assertEqual(mix[a:a+len(pcm)],pcm)
            self.assertFalse(any(mix[shots[i]["start"]*800:a]))
            self.assertFalse(any(mix[a+len(pcm):shots[i]["end"]*800]))
        self.assertFalse(any(levels[:90]))

    def test_selected_clock_and_exact_samples(self):
        manifest=json.loads((ROOT/"src/v2/qwen-dialogue-lock.json").read_text(encoding="utf-8"))
        self.assertEqual([(t["index"],t.get("variant")) for t in manifest["takes"]],[(1,None),(2,"d"),(4,"b")])
        self.assertEqual([t["review"] for t in manifest["takes"]],["retained_not_final","user_selected","user_selected"])
        samples={t["index"]:array.array("h",[1000,-1000])*(t["samples"]//2) for t in manifest["takes"]}
        shots,mix,levels=m.build(self.spec,samples)
        self.assertEqual(len(levels),464)
        self.assertEqual([x["end"]-x["start"] for x in shots],[90,92,90,90,102])
        for i,pcm in samples.items():
            a=shots[i]["audioStart"]*800
            self.assertEqual(mix[a:a+len(pcm)],pcm)

    def test_selected_loader_rejects_tampering(self):
        manifest=json.loads((ROOT/"src/v2/qwen-dialogue-lock.json").read_text(encoding="utf-8"))
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp)
            for take in manifest["takes"]:
                folder=root/str(take["runId"])
                folder.mkdir()
                pcm=array.array("h",[1000,-1000])*(take["samples"]//2)
                path=folder/take["file"]
                m.write_pcm(path,pcm)
                take["sha256"]=hashlib.sha256(path.read_bytes()).hexdigest()
                record={**take,"durationSeconds":len(pcm)/m.RATE}
                report=dict(status="TECHNICAL_PROBE_COMPLETE",publicationApproved=False,
                            runId=str(take["runId"]),sourceCommit=take["sourceCommit"],
                            mode=take["mode"],model=manifest["model"],revision=manifest["revision"],
                            samples=[record])
                (folder/"report.json").write_text(json.dumps(report),encoding="utf-8")
            self.assertEqual(set(m.load_selected(self.spec,manifest,root)),{1,2,4})
            path=root/str(manifest["takes"][1]["runId"])/manifest["takes"][1]["file"]
            path.write_bytes(path.read_bytes()+b"x")
            with self.assertRaises(ValueError):
                m.load_selected(self.spec,manifest,root)

    def test_shorter_never_shrinks(self):
        self.samples[1]=array.array("h",[1000])*800
        shots,_,_=m.build(self.spec,self.samples)
        self.assertEqual(shots[1]["end"]-shots[1]["start"],90)

    def test_extra_samples_rejected(self):
        self.samples[0]=array.array("h",[1])
        with self.assertRaises(ValueError):
            m.build(self.spec,self.samples)

if __name__=="__main__":
    unittest.main()
