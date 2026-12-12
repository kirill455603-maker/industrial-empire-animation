"""Technical Russian dialogue assembly shared by local CPU voice adapters."""
import array
import hashlib
import json
import math
import pathlib
import subprocess
import sys
import tempfile
import wave

ROOT = pathlib.Path(__file__).resolve().parents[1]
RATE = 48000
FPS = 30
SPF = RATE // FPS
FRAMES = 450

def run(args, **kwargs):
    return subprocess.run(args, check=True, timeout=60, **kwargs)

def load_pcm(path):
    with wave.open(str(path), "rb") as wav:
        if (wav.getnchannels(), wav.getsampwidth(), wav.getframerate()) != (1, 2, RATE):
            raise ValueError("Expected 48 kHz mono PCM16")
        samples = array.array("h")
        samples.frombytes(wav.readframes(wav.getnframes()))
    if sys.byteorder != "little":
        samples.byteswap()
    return samples

def write_pcm(path, samples):
    values = array.array("h", samples)
    if sys.byteorder != "little":
        values.byteswap()
    with wave.open(str(path), "wb") as wav:
        wav.setnchannels(1)
        wav.setsampwidth(2)
        wav.setframerate(RATE)
        wav.writeframes(values.tobytes())

def rms(samples):
    return math.sqrt(sum(v * v for v in samples) / max(1, len(samples)))

def place_line(mix, samples, start, end):
    if not (0 <= start < end <= FRAMES) or len(samples) > (end-start)*SPF:
        raise ValueError("Speech exceeds allocated slot")
    peak = max((abs(v) for v in samples), default=0)
    if peak < 200 or rms(samples) < 50:
        raise ValueError("Speech is silent or empty")
    gain = min(3.0, 15000 / peak)
    normalized = array.array("h", (round(v*gain) for v in samples))
    offset = start*SPF
    if any(mix[offset:offset+len(normalized)]):
        raise ValueError("Speech overlap")
    mix[offset:offset+len(normalized)] = normalized
    return start + math.ceil(len(samples)/SPF)

def amplitude_frames(mix):
    if len(mix) != FRAMES*SPF:
        raise ValueError("Wrong audio duration")
    # Amplitude gate only: not phonemes or forced alignment.
    values = []
    for frame in range(FRAMES):
        level = rms(mix[frame*SPF:(frame+1)*SPF])
        values.append(0 if level < 120 else 1 if level < 1100 else 2 if level < 3300 else 3)
    return values

def main(synthesize=None, engine=None, prefix='v2', audio_name='dialogue.wav', provenance=None):
    spec = json.loads((ROOT/"src/v2/style-probe.json").read_text(encoding="utf-8"))
    cfg = json.loads((ROOT/"src/v2/voice-profiles.json").read_text(encoding="utf-8"))
    if spec["duration"] != FRAMES or spec["fps"] != FPS:
        raise ValueError("Unexpected scene clock")
    out = ROOT/"out"
    public = ROOT/"public/v2-generated"
    out.mkdir(exist_ok=True)
    public.mkdir(parents=True, exist_ok=True)
    mix = array.array("h", [0]) * (FRAMES*SPF)
    records = []
    mouth_frames = ['closed'] * FRAMES
    aligned = synthesize is not None
    if aligned:
        # Only the Piper entry point invokes this branch (scripts directory on sys.path).
        from v2_visemes import place_visemes
    version = engine or run(["espeak-ng", "--version"], capture_output=True, text=True).stdout.strip()
    with tempfile.TemporaryDirectory() as tmp:
        tmp = pathlib.Path(tmp)
        for i, beat in enumerate(spec["beats"]):
            if beat["speaker"] is None:
                continue
            profile = cfg["profiles"][beat["speaker"]]
            source, pcm = tmp/f"{i}-raw.wav", tmp/f"{i}-pcm.wav"
            alignment = None
            if synthesize is None:
                run(["espeak-ng", "-v", profile["voice"], "-s", str(profile["speed"]), "-p", str(profile["pitch"]), "-w", str(source), "--stdin"], input=beat["text"], text=True, encoding="utf-8")
            else:
                alignment = synthesize(beat["speaker"], beat["text"], source)
                if alignment is None:
                    raise ValueError("Piper native alignment unavailable")
            cmd = ["ffmpeg", "-v", "error", "-y", "-i", str(source)]
            tail = ["-ac", "1", "-ar", str(RATE), "-c:a", "pcm_s16le", str(pcm)]
            run(cmd+tail)
            samples = load_pcm(pcm)
            start, end = beat["start"]+5, beat["end"]-5
            ratio = max(1, len(samples)/((end-start)*SPF-1600))
            if ratio > 1:
                if ratio > 1.5:
                    raise ValueError("Speech needs excessive acceleration")
                run(cmd+["-af", f"atempo={ratio:.6f}"]+tail)
                samples = load_pcm(pcm)
            last = place_line(mix, samples, start, end)
            if alignment is not None:
                segments, source_samples = alignment
                place_visemes(mouth_frames,segments,source_samples,len(samples),start,last)
            records.append({"speaker": beat["speaker"], "text": beat["text"], "startFrame":start, "endFrame":last, "samples":len(samples), "tempo":round(ratio,6)})
    frames = amplitude_frames(mix)
    if len(records)!=3 or sum(v>0 for v in frames)<30:
        raise ValueError("Insufficient audible dialogue")
    for record in records:
        if not any(frames[record["startFrame"]:record["endFrame"]]):
            raise ValueError("Silent dialogue")
    if aligned:
        # Silence gate from the same unmixed dialogue. Keep phonemic closures.
        mouth_frames = [m if frames[i] else "closed" for i,m in enumerate(mouth_frames)]
        if len(set(mouth_frames))<4:
            raise ValueError("Insufficient aligned mouth shape variety")
    path = public/audio_name
    write_pcm(path,mix)
    (out/f"{prefix}-voice-props.json").write_text(json.dumps({"voiceFrames":frames,"voiceSource": "piper" if synthesize else "espeak",**({"mouthFrames":mouth_frames} if aligned else {})}),encoding="utf-8")
    (out/f"{prefix}-voice-report.json").write_text(json.dumps({"status":"TECHNICAL_PROTOTYPE", "publicationApproved":False,"engine":version,"provenance":provenance,"sampleRate":RATE,"durationSeconds":FRAMES/FPS,"sync":"piper-native-phoneme-duration" if aligned else "amplitude-gate-not-phoneme","sha256":hashlib.sha256(path.read_bytes()).hexdigest(),"lines":records},ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    (out/f"{prefix}-dialogue.wav").write_bytes(path.read_bytes())

if __name__=="__main__":
    main()
