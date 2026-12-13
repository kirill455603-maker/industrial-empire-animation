# V2.6p — CI106 review-package independent inspection

[CI #106](https://github.com/kirill455603-maker/industrial-empire-animation/actions/runs/48977269676) on 8433d995d4d14c45742561c8f0ecd2acb791658a: smoke and MFA completed successfully, Qwen synthesis skipped. Artifact 16617659640 expires 2026-12-19; downloaded via Connector, ZIP CRC and SHA-256 verified: `44fac0db70e0935477986ba4c2f0b11fab44858ae13d8973375782237a5a0e14`. Report SHA-256: `ac6906e32f3ec5cea24c60902e66a7b177d77f03a5a4af3d904429b5ade8e93e`.

Independent offline inspection of the downloaded artifact (not a new render): all three source WAV hashes and PCM profiles match the locked takes 1/2D/4B, all three TextGrid hashes match the report. Parsed long-TextGrid word/phone tiers independently, verified declared counts and matched every non-silence interval against report.json and the embedded HTML payload. The embedded report hash, three embedded WAV byte sequences and transcripts match the package. 12 words and 61 phones total.

| Take | WAV duration | First/last phone | Words | Phones |
| --- | ---: | --- | ---: | ---: |
| 1 Dima | 2.72 s | 0.06–2.64 s | 4 | 31 |
| 2 Petrovich D | 1.60 s | 0.07–1.57 s | 4 | 18 |
| 4 Dima B | 3.04 s | 1.91–3.00 s | 4 | 12 |

Take 4: RMS over 0–1.91 s is −45.2 dBFS vs −24.6 dBFS over 1.91–3.00 s. This supports investigating the leading low-energy segment, not a conclusion that it is silence or safe to remove. No audio changed. Independent verification applies only to this artifact, not to all future inputs.

Review HTML extracted unchanged and made available to the user. No acoustic listening judgment was made in this iteration; phonetic correctness, final first take, voice rights and style approval remain pending. Do not integrate mouth tracks or regenerate locked voices until the acoustic gate is satisfied. Next: check full utterances and interval boundaries, then map verified phones to shared visemes and render. No READY/PUBLISHED or CP2 claim.
