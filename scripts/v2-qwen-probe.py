"""Isolated CPU feasibility probe. No production props or publication approval."""
import array
import hashlib
import importlib.metadata
import json
import math
import os
from pathlib import Path
import resource
import sys
import time
import wave

ROOT = Path(__file__).resolve().parents[1]
MODEL = "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice"
REVISION = "85e237c12c027371202489a0ec509ded67b5e4b5"
ENGINE_VERSION = "0.1.1"
SPEAKERS = {"dima": "Ryan", "petrovich": "Uncle_Fu"}
OUT = ROOT / "out" / "v2-qwen-probe"

def speech_beats(spec):
    if spec["fps"] != 30 or spec["duration"] != 450:
        raise ValueError("Unexpected scene clock")
    beats = []
    end = 0
    for i, beat in enumerate(spec["beats"]):
        start, stop = beat["start"], beat["end"]
        if start != end or not start < stop <= 450:
            raise ValueError("Noncontiguous scene")
        end = stop
        actor, text = beat["speaker"], beat["text"]
        if actor is None:
            if text:
                raise ValueError("Unassigned speech")
            continue
        if actor not in SPEAKERS or not isinstance(text, str) or not text.strip():
            raise ValueError("Unknown or empty speech")
        beats.append({"index": i, "actor": actor, "speaker": SPEAKERS[actor],
                      "text": text, "slotSeconds": (stop-start-10)/30})
    if end != 450 or {b["actor"] for b in beats} != set(SPEAKERS):
        raise ValueError("Incomplete scene")
    # First obtain one short sample per actor, then the remaining dialogue.
    return sorted(beats, key=lambda b: len(b["text"]))

def probe_config(mode, spec):
    beats = speech_beats(spec)
    if mode == "baseline":
        return MODEL, REVISION, beats
    if mode not in ("prosody", "questions", "question-repair"):
        raise ValueError("Unsupported Qwen probe mode")
    cfg = json.loads((ROOT/"src/v2/qwen-prosody.json").read_text(encoding="utf-8"))
    if cfg["publicationApproved"] is not False or cfg["model"] != "Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice":
        raise ValueError("Invalid prosody model contract")
    directions = {d["index"]:d for d in cfg["directions"]}
    if len(cfg["directions"]) != len(beats) or set(directions) != {b["index"] for b in beats}:
        raise ValueError("Incomplete prosody directions")
    for beat in beats:
        direction = directions[beat["index"]]
        if direction["actor"] != beat["actor"] or direction["text"] != beat["text"] or not direction["instruct"].strip():
            raise ValueError("Prosody direction does not match script")
        beat.update({k:direction[k] for k in ("emotion","ending","instruct")})
    if mode == "questions":
        question_cfg = json.loads((ROOT/"src/v2/qwen-question-takes.json").read_text(encoding="utf-8"))
        if question_cfg["publicationApproved"] is not False:
            raise ValueError("Invalid question probe")
        questions = {b["index"]:b for b in beats if b["text"].endswith("?")}
        takes = []
        seen = set()
        for take in question_cfg["takes"]:
            beat = questions.get(take["index"])
            key = (take["index"],take["variant"])
            if (not beat or key in seen or take["variant"] not in ("a","b") or
                take["actor"] != beat["actor"] or take["text"] != beat["text"] or
                take["focus"] not in beat["text"] or not take["instruct"].strip() or
                take["seed"] != 20261212+beat["index"]):
                raise ValueError("Invalid question take")
            seen.add(key)
            takes.append({**beat, **take, "ending":"explicit_question"})
        if seen != {(i,v) for i in questions for v in ("a","b")}:
            raise ValueError("Incomplete question takes")
        beats = takes
    if mode == "question-repair":
        selection = json.loads((ROOT/"src/v2/qwen-take-selection.json").read_text(encoding="utf-8"))
        if selection["publicationApproved"] is not False or selection["status"] != "PARTIAL_SELECTION":
            raise ValueError("Invalid partial selection")
        questions = {b["index"]:b for b in beats if b["text"].endswith("?")}
        selected = {b["index"]:b for b in selection["selected"]}
        if set(selected) != {4} or selected[4]["review"] != "user_selected" or selected[4]["variant"] != "b" or selected[4]["text"] != questions[4]["text"] or selected[4]["actor"] != questions[4]["actor"]:
            raise ValueError("Selected take mismatch")
        if any(len(x["sha256"]) != 64 for x in selection["selected"]+selection["rejected"]+selection["retainedCandidates"]):
            raise ValueError("Invalid take digest")
        rejected = {(b["index"],b["variant"]) for b in selection["rejected"]}
        if rejected != {(2,"a"),(2,"b")}:
            raise ValueError("Unexpected rejected takes")
        seen = set()
        takes = []
        for take in selection["repairTakes"]:
            beat = questions.get(take["index"])
            key = (take["index"],take["variant"])
            if (not beat or take["index"] in selected or key in seen or
                take["variant"] not in ("c","d") or take["actor"] != beat["actor"] or
                take["text"] != beat["text"] or take["focus"] not in beat["text"] or
                not take["instruct"].strip() or take["seed"] != 20261224):
                raise ValueError("Invalid repair take")
            seen.add(key)
            takes.append({**beat, **take, "ending":"explicit_question", "emotion":"neutral_question" if take["variant"]=="c" else "surprised_question"})
        if seen != {(2,"c"),(2,"d")}:
            raise ValueError("Incomplete repair takes")
        beats = takes
    return cfg["model"], cfg["revision"], beats

def wave_stats(path):
    with wave.open(str(path), "rb") as wav:
        if wav.getnchannels() != 1 or wav.getsampwidth() != 2 or wav.getframerate() != 24000:
            raise ValueError("Expected 24 kHz mono PCM16")
        count = wav.getnframes()
        data = array.array("h")
        data.frombytes(wav.readframes(count))
    if sys.byteorder != "little":
        data.byteswap()
    if count != len(data) or count < 6000 or count > 24000*16:
        raise ValueError("Unexpected sample count")
    peak = max(abs(v) for v in data)
    rms = math.sqrt(sum(v*v for v in data)/count)
    if peak < 200 or rms < 50:
        raise ValueError("Silent speech")
    return {"durationSeconds": count/24000, "sampleRate": 24000,
            "peakPCM16": peak, "rmsPCM16": round(rms, 3),
            "last20msRMSPCM16": round(math.sqrt(sum(v*v for v in data[-480:])/480), 3),
            "lastSamplePCM16": data[-1],
            "sha256": hashlib.sha256(path.read_bytes()).hexdigest()}

def designed_voices(repair=False):
    """One original Russian take per fictional role. Never uses preset or speaker audio."""
    import re
    from huggingface_hub import HfApi
    library = ROOT / "src/v2/library"
    cast = json.loads((library/"cast.json").read_text())
    lines = json.loads((library/"pilot-lines.json").read_text())
    if len(cast) != 8 or len(lines) != 14 or set(cast) != {l["actor"] for l in lines}:
        raise ValueError("Incomplete pilot cast")
    model = "Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign"
    if repair:
        revision = json.loads((library/"design-lock.json").read_text())["revision"]
        patches = json.loads((library/"retakes.json").read_text())
        if set(patches) != {"dima", "anna"}:
            raise ValueError("Invalid retake scope")
        cast = {actor: {"voice": voice} for actor, voice in patches.items()}
    else:
        revision = HfApi().model_info(model).sha
    if not re.fullmatch("[0-9a-f]{40}", revision):
        raise ValueError("Missing VoiceDesign revision")
    beats = []
    for actor, profile in cast.items():
        voice = profile["voice"]
        if set(voice) != {"instruct", "seed"} or not voice["instruct"].startswith("Fictional animated character,"):
            raise ValueError("Unexpected voice input")
        first = next(line for line in lines if line["actor"] == actor)
        beats.append({**first, **voice})
    return model, revision, beats


def director_lines(folder):
    """Reuse only a digest-pinned synthetic voice created by the project's design job."""
    import re
    from huggingface_hub import HfApi
    library = ROOT / "src/v2/library"
    lock = json.loads((library/"design-lock.json").read_text())
    lines = json.loads((library/"pilot-lines.json").read_text())
    src = json.loads((folder/"report.json").read_text())
    if (src["mode"] != "design" or src["status"] != "TECHNICAL_PROBE_COMPLETE"
            or src["model"] != "Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign"
            or str(src["runId"]) != str(lock["runId"]) or src["sourceCommit"] != lock["commit"]
            or src["revision"] != lock["revision"]
            or hashlib.sha256((folder/"MODEL_CARD.md").read_bytes()).hexdigest() != lock["modelCardSHA256"]):
        raise ValueError("Invalid design source")
    ref, = [s for s in src["samples"] if s["actor"] == "viktor"]
    if ref["file"] != "01-viktor.wav" or ref["text"] != lines[0]["text"] or ref["index"] != 1:
        raise ValueError("Unexpected director reference")
    path = folder / ref["file"]
    digest = wave_stats(path)["sha256"]
    if digest != ref["sha256"] or digest != lock["takes"]["viktor"]:
        raise ValueError("Director reference changed")
    model = "Qwen/Qwen3-TTS-12Hz-1.7B-Base"
    revision = HfApi().model_info(model).sha
    if not re.fullmatch("[0-9a-f]{40}", revision):
        raise ValueError("Missing Base revision")
    beats = [{**line, "seed": 272000 + line["index"], "referenceSHA256": digest}
             for line in lines[1:] if line["actor"] == "viktor"]
    if len(beats) != 6:
        raise ValueError("Expected six director follow-ups")
    return model, revision, beats, path, ref["text"]


def main():
    global OUT
    if os.environ.get("QWEN_PROBE_MODE") == "repair":
        OUT = OUT / "retakes"
    OUT.mkdir(parents=True, exist_ok=True)
    spec = json.loads((ROOT/"src/v2/style-probe.json").read_text(encoding="utf-8"))
    mode = os.environ.get("QWEN_PROBE_MODE", "baseline")
    if mode == "director":
        model_id, revision, beats, ref_path, ref_text = director_lines(ROOT/"out/design")
    else:
        model_id, revision, beats = designed_voices(mode == "repair") if mode in ("design","repair") else probe_config(mode, spec)
    report = {"schemaVersion": 1, "status": "RUNNING", "publicationApproved": False,
              "rightsReview": "pending", "qualityReview": "pending",
              "alignment": "unavailable", "mode": mode, "model": model_id, "revision": revision, "prosodyReview": "pending",
              "engineVersion": ENGINE_VERSION, "device": "cpu", "dtype": "float32",
              "sourceCommit": os.environ.get("PR_HEAD_SHA"),
              "checkoutCommit": os.environ.get("GITHUB_SHA"),
              "runId": os.environ.get("GITHUB_RUN_ID"), "samples": []}
    started = time.monotonic()

    def save():
        report["elapsedSeconds"] = round(time.monotonic()-started, 3)
        report["peakRSSMiB"] = round(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss/1024, 1)
        tmp = OUT/"report.tmp"
        tmp.write_text(json.dumps(report, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
        tmp.replace(OUT/"report.json")

    save()
    try:
        if importlib.metadata.version("qwen-tts") != ENGINE_VERSION:
            raise RuntimeError("Unexpected engine version")
        import numpy as np
        import torch
        import soundfile as sf
        from huggingface_hub import snapshot_download
        from qwen_tts import Qwen3TTSModel
        torch.set_num_threads(min(4, os.cpu_count() or 1))
        torch.set_num_interop_threads(1)
        report["torchVersion"] = torch.__version__
        report["threads"] = torch.get_num_threads()
        report["phase"] = "download"
        save()
        download_started = time.monotonic()
        model_dir = Path(snapshot_download(repo_id=model_id, revision=revision, ignore_patterns=['*.mp3','*.wav']))
        if model_dir.name != revision:
            raise RuntimeError("Unexpected model snapshot")
        report["downloadSeconds"] = round(time.monotonic()-download_started, 3)
        card = (model_dir/"README.md").read_text(encoding="utf-8")
        if "license: apache-2.0" not in card.lower():
            raise RuntimeError("Expected Apache-2.0 model card")
        (OUT/"MODEL_CARD.md").write_text(card, encoding="utf-8")
        report["modelCardSHA256"] = hashlib.sha256((OUT/"MODEL_CARD.md").read_bytes()).hexdigest()
        report["phase"] = "load"
        save()
        load_started = time.monotonic()
        model = Qwen3TTSModel.from_pretrained(str(model_dir), device_map="cpu",
                                             dtype=torch.float32, attn_implementation="sdpa")
        report["loadSeconds"] = round(time.monotonic()-load_started, 3)
        report["phase"] = "synthesis"
        save()
        if mode == "director":
            with torch.inference_mode():
                prompt = model.create_voice_clone_prompt(ref_audio=str(ref_path), ref_text=ref_text)
        for beat in beats:
            torch.manual_seed(beat.get("seed",20261212+beat["index"]))
            before = time.monotonic()
            with torch.inference_mode():
                if mode in ("design","repair"):
                    wavs, sr = model.generate_voice_design(
                        text=beat["text"], language="Russian", instruct=beat["instruct"],
                        max_new_tokens=128)
                elif mode == "director":
                    wavs, sr = model.generate_voice_clone(
                        text=beat["text"], language="Russian", voice_clone_prompt=prompt,
                        max_new_tokens=128)
                else:
                    wavs, sr = model.generate_custom_voice(text=beat["text"], language="Russian",
                                                           speaker=beat["speaker"], max_new_tokens=192,
                                                           **({"instruct": beat["instruct"]} if mode in ("prosody","questions","question-repair") else {}))
            seconds = time.monotonic()-before
            if len(wavs) != 1 or sr != 24000:
                raise ValueError("Unexpected synthesis output")
            data = np.asarray(wavs[0])
            if data.ndim != 1 or not np.isfinite(data).all() or not data.size:
                raise ValueError("Invalid waveform")
            if np.max(np.abs(data)) > 1.001:
                raise ValueError("Clipping beyond PCM range")
            name = f"{beat['index']:02d}-{beat['actor']}.wav"
            if mode in ("questions","question-repair"):
                name = f"{beat['index']:02d}-{beat['actor']}-{beat['variant']}.wav"
            target = OUT/name
            sf.write(target, data, sr, subtype="PCM_16")
            stats = wave_stats(target)
            report["samples"].append({**beat, **stats, "file": name,
                "generationSeconds": round(seconds, 3),
                "realTimeFactor": round(seconds/stats["durationSeconds"], 3),
                "fitsOriginalSlot": stats["durationSeconds"] <= beat["slotSeconds"]})
            save()
        report["status"] = "TECHNICAL_PROBE_COMPLETE"
        report["phase"] = "complete"
    except Exception as exc:
        report["status"] = "FAILED"
        report["errorType"] = type(exc).__name__
        report["error"] = str(exc)[:500]
        raise
    finally:
        save()

if __name__ == "__main__":
    main()
