"""Build a review-only dialogue clock from pinned, untouched Qwen PCM."""
import argparse
import array
import hashlib
import json
import importlib.util
import math
from pathlib import Path
import sys
import wave

ROOT = Path(__file__).resolve().parents[1]
RATE = 24000
FPS = 30
SPF = RATE // FPS
PADDING = 5
# CI96, exact user-reviewed samples. Never silently regenerate these inputs.
PINS = {
    1: "a2c10dfd9ed59872d1f2eaeab1cf2405295a26f8587ce969e33a5c5b73ce3e92",
    2: "658520a17f8d24907a1b9d7f7d7c7393ba61ccfdab95621a2999eb98d851ca54",
    4: "57d341697e13c728cbf98991ab6f46608b369c6e0d79fcbea0b4b5aa84e0fec7",
}

def read_pcm(path, expected):
    if hashlib.sha256(path.read_bytes()).hexdigest() != expected:
        raise ValueError("Pinned WAV mismatch")
    with wave.open(str(path), "rb") as w:
        if (w.getnchannels(), w.getsampwidth(), w.getframerate()) != (1, 2, RATE):
            raise ValueError("Invalid input profile")
        count = w.getnframes()
        data = array.array("h")
        data.frombytes(w.readframes(count))
    if sys.byteorder != "little":
        data.byteswap()
    if count != len(data) or not 6000 <= count <= RATE*16 or max(map(abs, data)) < 200:
        raise ValueError("Invalid input samples")
    return data

def build(spec, samples):
    if spec["fps"] != FPS:
        raise ValueError("Invalid scene clock")
    cursor = source_cursor = 0
    mix = array.array("h")
    shots = []
    used = set()
    for i, b in enumerate(spec["beats"]):
        source_length = b["end"]-b["start"]
        if b["start"] != source_cursor or source_length < 2:
            raise ValueError("Invalid source shot")
        source_cursor = b["end"]
        speaker = b["speaker"]
        length = source_length
        a = z = None
        if speaker is not None:
            pcm = samples[i]
            used.add(i)
            if not isinstance(pcm, array.array) or pcm.typecode != "h" or not len(pcm):
                raise ValueError("Invalid dialogue PCM")
            frames = (len(pcm)+SPF-1)//SPF
            length = max(length, frames+2*PADDING)
            a, z = cursor+PADDING, cursor+PADDING+frames
            mix.extend(array.array("h", [0])*(PADDING*SPF))
            mix.extend(pcm)
            mix.extend(array.array("h", [0])*((length-PADDING)*SPF-len(pcm)))
        else:
            mix.extend(array.array("h", [0])*(length*SPF))
        shots.append(dict(start=cursor,end=cursor+length,sourceStart=b["start"],
                          sourceEnd=b["end"],speaker=speaker,text=b["text"],
                          audioStart=a,audioEnd=z))
        cursor += length
    if used != set(samples) or source_cursor != spec["duration"] or len(mix) != cursor*SPF:
        raise ValueError("Incomplete adaptive scene")
    levels = []
    for i in range(cursor):
        block = mix[i*SPF:(i+1)*SPF]
        rms = math.sqrt(sum(x*x for x in block)/SPF)
        levels.append(0 if rms<120 else 1 if rms<1100 else 2 if rms<3300 else 3)
    return shots, mix, levels

def write_pcm(path, data):
    raw = array.array("h", data)
    if sys.byteorder != "little":
        raw.byteswap()
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(raw.tobytes())

def load_selected(spec, manifest, input_root):
    if (manifest["schemaVersion"] != 1 or manifest["status"] != "DRAFT_SELECTION" or
        manifest["publicationApproved"] is not False):
        raise ValueError("Invalid draft selection")
    expected = {i:b for i,b in enumerate(spec["beats"]) if b["speaker"] is not None}
    takes = manifest["takes"]
    if len(takes) != len(expected) or {t["index"] for t in takes} != set(expected):
        raise ValueError("Incomplete or duplicate dialogue selection")
    samples = {}
    for take in takes:
        i = take["index"]
        b = expected[i]
        actor = b["speaker"]
        variant = take.get("variant")
        if variant is not None and variant not in ("a","b","c","d"):
            raise ValueError("Invalid take variant")
        name = f"{i:02d}-{actor}" + (f"-{variant}" if variant else "") + ".wav"
        if (take["actor"] != actor or take["text"] != b["text"] or take["file"] != name or
            take["review"] not in ("user_selected","retained_not_final") or
            type(take["runId"]) is not int or take["runId"] <= 0):
            raise ValueError("Selection does not match script")
        source = input_root/str(take["runId"])
        report = json.loads((source/"report.json").read_text(encoding="utf-8"))
        if (report["status"] != "TECHNICAL_PROBE_COMPLETE" or report["publicationApproved"] is not False or
            report["runId"] != str(take["runId"]) or report["sourceCommit"] != take["sourceCommit"] or
            report["mode"] != take["mode"] or report["model"] != manifest["model"] or
            report["revision"] != manifest["revision"]):
            raise ValueError("Unexpected selected source report")
        matches = [x for x in report["samples"] if x["file"] == name]
        if len(matches) != 1:
            raise ValueError("Missing or duplicate selected sample")
        record = matches[0]
        if any(record.get(k) != take.get(k) for k in ("index","actor","speaker","text","variant","sha256")):
            raise ValueError("Selected sample metadata mismatch")
        pcm = read_pcm(source/name,take["sha256"])
        if len(pcm) != take["samples"] or record["durationSeconds"] != len(pcm)/RATE:
            raise ValueError("Selected sample length mismatch")
        samples[i] = pcm
    return samples

def load_baseline(spec):
    source = ROOT/"out/v2-qwen-ci96"
    report = json.loads((source/"report.json").read_text(encoding="utf-8"))
    if report["status"]!="TECHNICAL_PROBE_COMPLETE" or report["publicationApproved"] is not False or report["runId"]!="48965851896" or report["sourceCommit"]!="87ffeb21a573f71f621b6bdd46facd9e159411f9":
        raise ValueError("Unexpected source report")
    records = {x["index"]: x for x in report["samples"]}
    if len(report["samples"])!=len(PINS) or set(records)!=set(PINS):
        raise ValueError("Incomplete sample report")
    samples = {}
    for i, expected in PINS.items():
        b, record = spec["beats"][i], records[i]
        name = f"{i:02d}-{b['speaker']}.wav"
        if record["file"]!=name or record["sha256"]!=expected or record["text"]!=b["text"] or record["actor"]!=b["speaker"]:
            raise ValueError("Source dialogue mismatch")
        samples[i]=read_pcm(source/name, expected)
    return samples

# The default is the pinned Qwen candidate. Other review-only sources must
# supply an independently verified report digest, never one read from the
# untrusted source itself. A matching pin is not artistic or rights approval.
CI106_REPORT = "ac6906e32f3ec5cea24c60902e66a7b177d77f03a5a4af3d904429b5ade8e93e"


def load_mfa(source, lock, *, expected_report_sha=CI106_REPORT):
    module = importlib.util.spec_from_file_location("review", ROOT/"scripts/v2-mfa-review.py")
    review = importlib.util.module_from_spec(module)
    module.loader.exec_module(review)
    verified = review.verified_alignment(source, lock)
    if verified["reportSHA256"] != expected_report_sha:
        raise ValueError("Unreviewed MFA report")
    manifest = json.loads(lock.read_bytes())
    samples = {t["index"]: read_pcm(source/"corpus"/t["actor"]/t["file"], t["sha256"])
               for t in manifest["takes"]}
    for take in verified["takes"]:
        del take["audio"]  # PCM stays in the WAV, never in the render props.
    return samples, verified


def main():
    parser = argparse.ArgumentParser()
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--selected", action="store_true")
    mode.add_argument("--mfa", type=Path, help="Extracted CI106 candidate for review only")
    args = parser.parse_args()
    spec = json.loads((ROOT/"src/v2/style-probe.json").read_text(encoding="utf-8"))
    if args.selected or args.mfa:
        path = ROOT/"src/v2/qwen-dialogue-lock.json"
        manifest = json.loads(path.read_text(encoding="utf-8"))
        if args.mfa:
            samples, candidate = load_mfa(args.mfa, path)
        else:
            samples = load_selected(spec,manifest,ROOT/"out/v2-qwen-selected")
        provenance = dict(sourceTakes=manifest["takes"],
                          selectionSHA256=hashlib.sha256(path.read_bytes()).hexdigest(),
                          sourceSHA256={t["index"]:t["sha256"] for t in manifest["takes"]})
    else:
        samples = load_baseline(spec)
        provenance = dict(sourceRunId=48965851896,sourceArtifactId=16613511933,sourceSHA256=PINS)
    shots,mix,levels=build(spec,samples)
    output=ROOT/"out/v2-qwen-adaptive"
    output.mkdir(parents=True,exist_ok=True)
    public=ROOT/"public/v2-generated"
    public.mkdir(parents=True,exist_ok=True)
    target=public/"dialogue-qwen-adaptive.wav"
    write_pcm(target,mix)
    (output/"dialogue.wav").write_bytes(target.read_bytes())
    props=dict(voiceSource="qwen",frameStep=1,adaptiveTimeline=shots,voiceFrames=levels)
    alignment = "amplitude-only-not-phonemic"
    if args.mfa:
        props["mfaCandidate"] = candidate["takes"]
        provenance["mfaReportSHA256"] = candidate["reportSHA256"]
        alignment = "mfa-candidate-review-only"
    (output/"props.json").write_text(json.dumps(props,ensure_ascii=False),encoding="utf-8")
    (output/"report.json").write_text(json.dumps(dict(status="DRAFT_NOT_READY",publicationApproved=False,
        alignment=alignment,**provenance,frames=len(levels),fps=FPS,
        durationSeconds=len(levels)/FPS,sampleRate=RATE,pcmSHA256=hashlib.sha256(target.read_bytes()).hexdigest(),
        timing=shots,trimmed=False,tempo=1),ensure_ascii=False,indent=2)+"\n",encoding="utf-8")

if __name__=="__main__":
    main()
