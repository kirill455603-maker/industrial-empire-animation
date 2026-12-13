"""Original procedural workshop ambience and full-resolution review mix.
No recorded samples, model weights, or third-party music.
"""
import array
import hashlib
import json
import math
import pathlib
import random
import re
import subprocess
import sys
import wave

ROOT = pathlib.Path(__file__).resolve().parents[1]
RATE = 48000
FPS = 30
SPF = RATE // FPS
FRAMES = 450
COUNT = FRAMES * SPF

def run(args):
    return subprocess.run(args, check=True, timeout=90, capture_output=True, text=True)

def read_pcm(path, channels):
    with wave.open(str(path), "rb") as wav:
        if (wav.getnchannels(), wav.getsampwidth(), wav.getframerate(), wav.getnframes()) != (channels, 2, RATE, COUNT):
            raise ValueError("Unexpected PCM profile")
        data = array.array("h")
        data.frombytes(wav.readframes(COUNT))
    if sys.byteorder != "little":
        data.byteswap()
    return data

def write_stereo(path, data):
    if len(data) != COUNT * 2:
        raise ValueError("Unexpected stereo duration")
    data = array.array("h", data)
    if sys.byteorder != "little":
        data.byteswap()
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(data.tobytes())

def duck_targets(voice_frames):
    if len(voice_frames) != FRAMES or any(type(v) is not int or v not in (0,1,2,3) for v in voice_frames):
        raise ValueError("Invalid voice clock")
    # Fade around speech, rather than abruptly toggling background noise.
    return [0.35 if any(voice_frames[max(0,f-5):min(FRAMES,f+4)]) else 1.0 for f in range(FRAMES)]

def ambience_mix(dialogue, voice_frames):
    if len(dialogue) != COUNT:
        raise ValueError("Unexpected dialogue duration")
    targets = duck_targets(voice_frames)
    rng = random.Random(20261212)
    gain, noise = 1.0, 0.0
    data = array.array("h")
    for i, sample in enumerate(dialogue):
        t = i/RATE
        gain += (targets[i//SPF]-gain)*0.0007
        noise += (rng.uniform(-1,1)-noise)*0.022
        fade = min(1.0,t/0.35,(15-t)/0.45)
        # Quiet ventilation, not a running machine or cutting operation.
        hum = 100*math.sin(2*math.pi*53*t)+55*math.sin(2*math.pi*107*t)
        room = fade*gain*(hum+250*noise)
        stereo = fade*gain*23*math.sin(2*math.pi*83*t)
        for v in (sample+room+stereo,sample+room-stereo):
            if abs(v)>32767:
                raise ValueError("Clipping in source mix")
            data.append(round(v))
    return data

def measure(path):
    result = run(["ffmpeg","-hide_banner","-nostats","-i",str(path),"-af","loudnorm=I=-14:TP=-1.5:LRA=7:print_format=json","-f","null","-"])
    match = re.findall(r'\{[^{}]*"input_i"[^{}]*\}',result.stderr)
    if not match:
        raise ValueError("No loudness measurement")
    data = json.loads(match[-1])
    i,tp = float(data["input_i"]),float(data["input_tp"])
    if not math.isfinite(i) or not math.isfinite(tp):
        raise ValueError("Invalid loudness")
    return {"integratedLUFS":i,"truePeakDBTP":tp}

def main():
    out = ROOT/"out"
    public = ROOT/"public/v2-generated"
    props = json.loads((out/"v2-piper-voice-props.json").read_text())
    report = json.loads((out/"v2-piper-voice-report.json").read_text())
    source = out/"v2-piper-dialogue.wav"
    if props.get("voiceSource")!="piper" or hashlib.sha256(source.read_bytes()).hexdigest()!=report["sha256"]:
        raise ValueError("Piper source mismatch")
    dialogue = read_pcm(source,1)
    raw = out/"v2-scene-source.wav"
    write_stereo(raw,ambience_mix(dialogue,props["voiceFrames"]))
    mixed = public/"scene-mix.wav"
    run(["ffmpeg","-v","error","-y","-i",str(raw),"-af","loudnorm=I=-14:TP=-1.5:LRA=7,apad,atrim=duration=15","-ar",str(RATE),"-ac","2","-c:a","pcm_s16le",str(mixed)])
    read_pcm(mixed,2)
    result = measure(mixed)
    if abs(result["integratedLUFS"]+14)>1.5 or result["truePeakDBTP"]>-1.0:
        raise ValueError("Review mix outside loudness tolerance: "+str(result))
    (out/"v2-scene-mix.wav").write_bytes(mixed.read_bytes())
    (out/"v2-scene-props.json").write_text(json.dumps({**props,"sceneMix":True,"frameStep":1,"dialogueLines":report["lines"]},ensure_ascii=False),encoding="utf-8")
    (out/"v2-scene-mix-report.json").write_text(json.dumps({
        "status":"REVIEW_ONLY","publicationApproved":False,"durationSeconds":15,
        "sampleRate":RATE,"channels":2,"ambience":"original procedural ventilation; idle equipment",
        "dialogueSHA256":report["sha256"],"mixSHA256":hashlib.sha256(mixed.read_bytes()).hexdigest(),
        "loudness":result,"voiceProvenance":report["provenance"]
    },ensure_ascii=False,indent=2)+"\n",encoding="utf-8")

if __name__=="__main__":
    main()
