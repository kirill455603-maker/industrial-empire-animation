"""Verify the frozen style review from archive bytes, with no extraction or synthesis."""
import hashlib
import json
from pathlib import Path
import sys
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = json.loads((ROOT / "docs/reviews/v2-ci112-script-package.json").read_text())
LOCK = json.loads((ROOT / "src/v2/qwen-dialogue-lock.json").read_text())


def require(condition, label):
    if not condition:
        raise ValueError(f"CI112 mismatch: {label}")


def digest(data):
    return hashlib.sha256(data).hexdigest()


def verify(folder):
    expected = {"ci112.zip", "mfa.zip", "qv1.zip", "qv2.zip", "qv4.zip"}
    archives = {item["name"]: item for item in SCRIPT["archives"]}
    require(set(archives) == expected and len(SCRIPT["archives"]) == 5, "archive inventory")
    for name in sorted(expected):
        path = folder / name
        require(digest(path.read_bytes()) == archives[name]["sha256"], name)
        with ZipFile(path) as z:
            require(z.testzip() is None, name + " CRC")

    with ZipFile(folder / "ci112.zip") as video:
        for name, sha in SCRIPT["files"].items():
            require(digest(video.read("warehouse/" + name)) == sha, name)
        description = video.read("warehouse/description.txt").decode()
        pub = SCRIPT["publication"]
        for phrase in [*pub["hashtags"], pub["disclosure"], pub["cta"]]:
            require(phrase in description, phrase)
        props = json.loads(video.read("warehouse/props.json"))
        captions = json.loads(video.read("warehouse/captions.json"))
        actual = " ".join(c["text"] for c in captions)
        require(actual == " ".join(t["text"] for t in LOCK["takes"]), "captions")
        require(props["voiceSource"] == "qwen" and props["warehouseCut"] is True, "props")

    with ZipFile(folder / "mfa.zip") as alignment:
        for take in LOCK["takes"]:
            index, actor, name = take["index"], take["actor"], take["file"]
            archive = f"qv{index}.zip"
            require(archives[archive]["id"] == take["artifactId"], "artifact ID")
            with ZipFile(folder / archive) as source:
                report = json.loads(source.read("report.json"))
                require(int(report["runId"]) == take["runId"], "run")
                require(report["sourceCommit"] == take["sourceCommit"], "commit")
                for key in ["revision", "model"]:
                    require(report[key] == LOCK[key] == SCRIPT["audio"][key], key)
                card = source.read("MODEL_CARD.md")
                require(digest(card) == report["modelCardSHA256"] == SCRIPT["audio"]["modelCardSHA256"], "card")
                sample, = [s for s in report["samples"] if s["file"] == name]
                for key in ["index", "actor", "text", "speaker", "sha256"]:
                    require(sample[key] == take[key], name + " " + key)
                wav = source.read(name)
                require(digest(wav) == take["sha256"], name)
                require(wav == alignment.read(f"corpus/{actor}/{name}"), "MFA input")
                grid = alignment.read(f"textgrids/{actor}/{Path(name).stem}.TextGrid")
                cue, = [c for c in props["mfaCandidate"] if c["index"] == index]
                require(cue["sha256"] == take["sha256"] and cue["gridSHA256"] == digest(grid), "render inputs")
    print("CI112 archive integrity verified: 5 ZIPs, 3 takes, 3 grids, 7 files and checksum list.")
    print("Evidence only. No rights or publication decision.")


if __name__ == "__main__":
    verify(Path(sys.argv[1]))
