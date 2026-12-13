"""Review-only forced phoneme alignment of the locked Qwen dialogue."""
import argparse
import hashlib
import importlib.util
import json
import math
from pathlib import Path
import re
import shutil
import subprocess
import time

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"out/v2-mfa-probe"
LOCK=ROOT/"src/v2/qwen-dialogue-lock.json"
MODEL="russian_mfa"
VERSION="3.1.0"
ENGINE="3.3.7"
SILENCE={"", "sil", "sp"}
UNKNOWN={"spn","<unk>","<eps>","<oov>","unk"}

def words(text):
    return re.findall(r"[а-яё]+", text.lower().replace("ё","е"))

def intervals(entries,duration,kind):
    """Validate model-produced intervals, not a heuristic timing estimate."""
    if not math.isfinite(duration) or duration<=0:
        raise ValueError("Invalid source duration")
    last=0.0
    result=[]
    for a,z,label in entries:
        label=label.strip()
        if not (math.isfinite(a) and math.isfinite(z) and 0<=a<z<=duration+0.001 and a>=last-0.001):
            raise ValueError("Invalid or overlapping "+kind+" interval")
        last=z
        if label.lower() in UNKNOWN:
            raise ValueError("Unknown "+kind+" label")
        if label.lower() not in SILENCE:
            result.append({"startSeconds":round(a,6),"endSeconds":round(min(z,duration),6),"label":label})
    if not result:
        raise ValueError("Missing "+kind+" alignment")
    return result

def validate_alignment(word_entries,phone_entries,text,duration):
    aligned_words=intervals(word_entries,duration,"word")
    phones=intervals(phone_entries,duration,"phone")
    if words(" ".join(w["label"] for w in aligned_words))!=words(text):
        raise ValueError("Aligned transcript differs from script")
    if len(phones)<len(aligned_words):
        raise ValueError("Incomplete phoneme tier")
    for w in aligned_words:
        if not any(p["startSeconds"]<w["endSeconds"] and p["endSeconds"]>w["startSeconds"] for p in phones):
            raise ValueError("Word missing phonemes")
    for p in phones:
        if not any(p["startSeconds"]>=w["startSeconds"]-0.011 and p["endSeconds"]<=w["endSeconds"]+0.011 for w in aligned_words):
            raise ValueError("Phoneme outside aligned words")
    return aligned_words,phones

def adaptive_loader():
    module=importlib.util.spec_from_file_location("adaptive",ROOT/"scripts/v2-qwen-adaptive.py")
    loaded=importlib.util.module_from_spec(module)
    module.loader.exec_module(loaded)
    return loaded

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--source",type=Path,required=True)
    mode=parser.add_mutually_exclusive_group()
    mode.add_argument("--selection",type=Path)
    mode.add_argument("--library",action="store_true")
    args=parser.parse_args()
    OUT.mkdir(parents=True,exist_ok=True)
    selection = LOCK
    run_id = 48974410912
    prepared = None
    if args.selection:
        import voice_selection
        source = json.loads(args.selection.read_bytes())
        prepared = OUT/'prepared'
        prepared.mkdir(exist_ok=True)
        run_id = source['runId']
        manifest = voice_selection.prepare(args.source,source,json.loads(LOCK.read_bytes()),prepared)
        (OUT/'NOTICE.txt').write_text(voice_selection.NOTICE,encoding='utf-8')
    elif args.library:
        import library_voice
        from voice_selection import NOTICE
        prepared = OUT/'prepared'
        manifest = library_voice.prepare(args.source,prepared)
        (OUT/'NOTICE.txt').write_text(NOTICE,encoding='utf-8')
    if prepared is not None:
        selection = OUT/'voice-lock.json'
        selection.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    started=time.monotonic()
    report=dict(status="RUNNING",publicationApproved=False,qualityReview="pending",
                alignment="mfa-forced-candidate-not-verified",engine=ENGINE,
                acousticModel=MODEL,dictionary=MODEL,modelVersion=VERSION,
                selectionSHA256=hashlib.sha256(selection.read_bytes()).hexdigest(),sourceRunId=run_id,
                takes=[])
    if args.library:
        del report['sourceRunId']
        report['sourceRunIds']=sorted({take['runId'] for take in manifest['takes']})
    def save():
        report["elapsedSeconds"]=round(time.monotonic()-started,3)
        (OUT/"report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    save()
    try:
        from importlib.metadata import version
        from praatio import textgrid
        if version("Montreal-Forced-Aligner")!=ENGINE:
            raise ValueError("Unexpected MFA version")
        spec=json.loads((ROOT/"src/v2/style-probe.json").read_text(encoding="utf-8"))
        lock=json.loads(selection.read_text(encoding="utf-8"))
        if prepared is None:
            adaptive_loader().load_selected(spec,lock,args.source)
        corpus=OUT/"corpus"
        for take in lock["takes"]:
            folder=corpus/take["actor"]
            folder.mkdir(parents=True,exist_ok=True)
            source=(prepared if prepared is not None else args.source/str(take["runId"]))/take["file"]
            target=folder/take["file"]
            shutil.copyfile(source,target)
            if hashlib.sha256(target.read_bytes()).hexdigest()!=take["sha256"]:
                raise ValueError("Corpus audio mismatch")
            target.with_suffix(".lab").write_text(take["text"]+"\n",encoding="utf-8")
        grids=OUT/"textgrids"
        report["phase"]="align"
        save()
        cmd=["mfa","align",str(corpus),MODEL,MODEL,str(grids),"--output_format","long_textgrid","--num_jobs","1","--clean","--no_use_mp"]
        with (OUT/"align.log").open("w",encoding="utf-8") as log:
            subprocess.run(cmd,stdout=log,stderr=subprocess.STDOUT,check=True,timeout=300)
        report["phase"]="validate"
        save()
        for take in lock["takes"]:
            matches=list(grids.rglob(Path(take["file"]).stem+".TextGrid"))
            if len(matches)!=1:
                raise ValueError("Missing or duplicate TextGrid")
            tg=textgrid.openTextgrid(str(matches[0]),includeEmptyIntervals=True)
            def tier(name):
                matches=[n for n in tg.tierNames if n.lower()==name or n.lower().endswith(" - "+name)]
                if len(matches)!=1:
                    raise ValueError("Missing or duplicate "+name+" tier")
                return tg.getTier(matches[0]).entries
            duration=take["samples"]/24000
            aligned_words,phones=validate_alignment(tier("words"),tier("phones"),take["text"],duration)
            report["takes"].append(dict(index=take["index"],actor=take["actor"],
                sourceSHA256=take["sha256"],durationSeconds=duration,
                textGridSHA256=hashlib.sha256(matches[0].read_bytes()).hexdigest(),
                words=aligned_words,phones=phones))
            save()
        report["status"]="TECHNICAL_ALIGNMENT_CANDIDATE"
        report["phase"]="complete"
    except Exception as exc:
        report["status"]="FAILED"
        report["error"]=str(exc)[:500]
        raise
    finally:
        save()

if __name__=="__main__":
    main()
