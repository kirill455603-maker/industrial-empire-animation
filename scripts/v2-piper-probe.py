"""Opt-in neural Russian speech experiment. Never grants publication approval."""
import hashlib
import importlib.metadata
import importlib.util
import json
import pathlib
import re
import sys
import tempfile
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[1]
HF = "https://huggingface.co"
REPO = "rhasspy/piper-voices"
VOICES = {
    "dima": ("dmitri", "hifi_tts_92"),
    "petrovich": ("denis", "rdh"),
}
MAX_MODEL_BYTES = 110 * 1024 * 1024

def validate_card(text, base):
    # The upstream allowlist only describes the retrained versions.
    # Refuse old lessac-derived copies, unknown datasets or absent provenance.
    if not re.search(r"CC0|creativecommons\.org/publicdomain/zero/1\.0", text, re.I):
        raise ValueError("Voice dataset CC0 not established")
    training = re.search(r"(?ims)^#{1,6}\s*Training\s*\n(.*?)(?=^#{1,6}\s|\Z)", text)
    if not training:
        raise ValueError("Missing training provenance")
    body = training.group(1).lower()
    if base.lower() not in body or "lessac" in body:
        raise ValueError("Unexpected voice training base")
    return True

def read_url(url, max_bytes):
    request = urllib.request.Request(url, headers={"User-Agent":"IndustrialEmpireVoiceProbe/1"})
    with urllib.request.urlopen(request, timeout=30) as response:
        payload = response.read(max_bytes + 1)
    if len(payload) > max_bytes or not payload:
        raise ValueError("Unexpected download size")
    return payload

def verify_payload(payload, expected, label):
    if not re.fullmatch(r"[a-f0-9]{64}", expected) or hashlib.sha256(payload).hexdigest() != expected:
        raise ValueError("Pinned voice payload mismatch: "+label)
    return True

def prepare(directory):
    lock = json.loads((ROOT/"src/v2/piper-voices.lock.json").read_text())
    if lock["repository"] != REPO or lock["publicationApproved"] is not False:
        raise ValueError("Invalid review-only lock")
    revision = lock["revision"]
    if importlib.metadata.version("piper-tts") != lock["version"]:
        raise ValueError("Unexpected Piper engine version")
    if not re.fullmatch(r"[a-f0-9]{40}", revision):
        raise ValueError("No immutable model repository revision")
    paths, records = {}, {}
    for actor, (name, base) in VOICES.items():
        voice = f"ru_RU-{name}-medium"
        pinned = lock["voices"][actor]
        if pinned["voice"] != voice or pinned["base"] != base:
            raise ValueError("Pinned identity mismatch")
        origin = f"{HF}/{REPO}/resolve/{revision}/ru/ru_RU/{name}/medium"
        card = read_url(origin+"/MODEL_CARD", 100*1024)
        verify_payload(card, pinned["cardSHA256"], voice+" card")
        validate_card(card.decode("utf-8"), base)
        model = read_url(origin+"/"+voice+".onnx", MAX_MODEL_BYTES)
        config = read_url(origin+"/"+voice+".onnx.json", 1024*1024)
        verify_payload(model, pinned["modelSHA256"], voice+" model")
        verify_payload(config, pinned["configSHA256"], voice+" config")
        json.loads(config)
        path = directory/(voice+".onnx")
        path.write_bytes(model)
        path.with_suffix(".onnx.json").write_bytes(config)
        paths[actor] = path
        records[actor] = {"voice":voice, "base":base, "revision":revision,
            "modelSHA256":hashlib.sha256(model).hexdigest(),
            "configSHA256":hashlib.sha256(config).hexdigest(),
            "cardSHA256":hashlib.sha256(card).hexdigest(),
            "cardURL":origin+"/MODEL_CARD"}
        (ROOT/"out"/f"v2-piper-{actor}-MODEL_CARD.txt").write_bytes(card)
    return paths, records

def main():
    (ROOT/"out").mkdir(exist_ok=True)
    spec = importlib.util.spec_from_file_location("voice_probe",ROOT/"scripts/v2-voice-probe.py")
    probe = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(probe)
    with tempfile.TemporaryDirectory() as tmp:
        paths, records = prepare(pathlib.Path(tmp))
        import wave
        from piper_tts import PiperVoice
        voices = {actor:PiperVoice.load(path,include_alignments=True) for actor,path in paths.items()}
        def synthesize(actor, text, target):
            with wave.open(str(target),"wb") as wav:
                alignment = voices[actor].synthesize_wav(text,wav,include_alignments=True)
            with wave.open(str(target),"rb") as wav:
                count = wav.getnframes()
            if not alignment:
                raise ValueError("No native Piper alignment for "+actor)
            return [(a.phoneme,int(a.num_samples)) for a in alignment],count
        probe.main(synthesize=synthesize,engine="piper-tts "+importlib.metadata.version("piper-tts"),
            prefix="v2-piper",audio_name="dialogue-piper.wav",provenance=records)

if __name__=="__main__":
    main()
