# CI112 — second-pass temporal inspection and script package

2026-12-13. Exact MP4 SHA-256 `3ab0bd55031bf5ac5e16be59f69a985adffe103b1519472eef95ddf87256cf75`, source [CI112](https://github.com/kirill455603-maker/industrial-empire-animation/actions/runs/49030783781), artifact 16640264928. CI120 on 7c633d6 passed npm test and smoke; it did not rerender this Qwen video. The previous report remains authoritative for technical measurements.

New evidence: decoded the exact MP4 to 524 RGB frames at 180×320; selected every fifth frame within each of seven shots, both endpoints and the four highest adjacent-frame differences in each shot plus their preceding frames, deduplicated. Visually inspected 146 selected frames (seven contact sheets). This is denser temporal sampling, not uninterrupted playback at 30 fps and not a listening review. Within-shot RGB MAD below is on 180×320, not directly comparable to the prior 135×240 luma metric.

| Frames (inclusive) | Samples | Peak RGB MAD | Observation |
| --- | ---: | ---: | --- |
| 0–89 | 23 | 9.560 | 97→100; largest change at 51 is the intended plan banner/count transition. |
| 90–181 | 25 | 3.497 | Dima raises/lowers arm; three caption groups. Peak at 97 aligns with caption onset. |
| 182–239 | 19 | 2.727 | Petrovich gestures and blinks; caption disappears at 239. |
| 240–311 | 20 | 5.292 | Stamp appears at 278, remains readable and inside the card. |
| 312–331 | 9 | 4.352 | Deliberate reaction close-up, camera movement. |
| 332–433 | 27 | 4.769 | Dima neutral pause, then two-arm question gesture, caption begins at 394. |
| 434–523 | 23 | 0.354 | End card stays readable; low motion is intended. |

No obvious detached limb or cut-off key prop in sampled frames. Limitation: speaking shots rely on one held arm pose for much of the utterance; close-up reaction retains one open-mouth expression. This is a stylized performance limitation, not evidence that the whole motion is accepted. Keep animation, sound, voices and sync scores pending; no invented listening judgment. No new TTS, no full rerender, no scores changed.

Added [retrospective script package](v2-ci112-script-package.json) with seven Q5 sections and 12 scene fields, exact source revision and seven-shot timeline. This is evidence for the existing sketch, not a new Episode Builder, production schema or canon update. Q8 blockers: canon, game claims, feasibility, duration and style supported for this specific sketch; package content documented, but formal schema validation, rights and duplicate check remain pending. Script score remains 89; final gate remains REVIEW_PENDING. User copy of the exact source archive/MP4 supplied in chat for retention; not a durable Actions cache, not a public release. No unapproved audio committed to public repository.
