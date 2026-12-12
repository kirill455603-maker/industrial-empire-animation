"""Map native Piper phoneme/sample durations to stylized mouth shapes.
Model-derived alignment, not an independent forced-alignment measurement.
"""
import math
import unicodedata

FPS = 30
FRAMES = 450
SPF = 1600
MOUTHS = ("closed","open","round","wide","small")

def mouth_for(phoneme):
    chars = "".join(c for c in unicodedata.normalize("NFD",phoneme.lower()) if not unicodedata.combining(c))
    if not chars or all(c in "_^$ ˈˌː.,!?;:-" for c in chars):
        return "closed"
    if chars[0] in "pbm":
        return "closed"
    if any(c in "ouʊɔɵɒ" for c in chars):
        return "round"
    if any(c in "aɑæɐʌ" for c in chars):
        return "open"
    if any(c in "ieɪɛɨɘ" for c in chars):
        return "wide"
    return "small"

def line_visemes(segments, source_samples, pcm_samples, start, end):
    if not (isinstance(source_samples,int) and source_samples>0 and isinstance(pcm_samples,int) and pcm_samples>0 and 0<=start<end<=FRAMES):
        raise ValueError("Invalid alignment clock")
    if not segments or any(not isinstance(p,str) or type(n) is not int or n<0 for p,n in segments):
        raise ValueError("Missing or invalid native phoneme durations")
    total = sum(n for _,n in segments)
    # Native duration totals should match the generated waveform to within
    # one small decoder boundary discrepancy. Never fabricate missing alignment.
    if total<=0 or abs(total-source_samples)>max(256,source_samples*.01):
        raise ValueError("Native alignment does not cover waveform")
    if pcm_samples>(end-start)*SPF:
        raise ValueError("Aligned audio exceeds slot")
    spans=[]
    cursor=0
    for p,n in segments:
        next_cursor=cursor+n
        if n:
            spans.append((cursor*pcm_samples/total,next_cursor*pcm_samples/total,mouth_for(p)))
        cursor=next_cursor
    result=[]
    for f in range(start,end):
        lo=(f-start)*SPF
        hi=min(lo+SPF,pcm_samples)
        if hi<=lo:
            result.append("closed")
            continue
        overlap={m:0.0 for m in MOUTHS}
        for a,b,m in spans:
            overlap[m]+=max(0.0,min(b,hi)-max(a,lo))
        result.append(max(MOUTHS,key=lambda m:overlap[m]))
    if not any(m!="closed" for m in result):
        raise ValueError("No visible aligned speech")
    return result

def place_visemes(track, segments, source_samples, pcm_samples, start, end):
    if len(track)!=FRAMES or any(v!="closed" for v in track[start:end]):
        raise ValueError("Invalid or occupied mouth track")
    track[start:end]=line_visemes(segments,source_samples,pcm_samples,start,end)
