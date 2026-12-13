"""Original procedural cues for the pilot. 24 kHz mono source, no external recordings."""
from array import array
from hashlib import sha256
import json
import math
from pathlib import Path
import random
import sys
import wave

ROOT = Path(__file__).resolve().parents[1]
WORLD = json.loads((ROOT / "src/v2/library/world.json").read_text())
RATE = 24000
TAU = 2 * math.pi
ROOMS = dict(yard=81, warehouse=118, machining=102, assembly=74, quality=165, accounts=56)
TOOLS = dict(lathe=118, vertical=64, mill=207, press=83, crane=145)
FX = dict(clang=.93, lid=.42, paper=.88, place=.32, sigh=.77, sting=.86)
MUSIC = {"comic": (196, 293.66, 369.99, 0, 329.63, 293.66, 246.94, 0, 196, 293.66, 392, 493.88, 440, 392, 369.99, 293.66),
         "title": (196, 246.94, 293.66, 392, 0, 329.63, 392, 493.88, 440, 293.66, 369.99, 440, 392, 0, 0, 0)}
if set(ROOMS) != set(WORLD["locations"]) or set(TOOLS) != set(WORLD["machines"]):
    raise ValueError("Unmapped environmental sound")


def sin(hz, t):
    return math.sin(TAU*hz*t)


def pluck(f, t, decay):
    return math.exp(-decay*t)*(sin(f,t)+.34*sin(f*2.01,t)+.13*sin(f*3,t))*min(1, t*250)


def cue(key):
    rng = random.Random("Industrial Empire / 2.7 / " + key)
    seconds = 4 if key in ROOMS else 2 if key in TOOLS else FX.get(key, 5)
    n = round(seconds*RATE)
    pcm = array('h')
    smooth = 0.
    for i in range(n):
        t = i/RATE
        white = rng.uniform(-1, 1)
        smooth += .11*(white-smooth)
        if key in ROOMS:
            f = ROOMS[key]
            # Integer multiples of the loop period keep the hum continuous.
            x = .037*sin(f,t)+.014*sin(f*2,t)+smooth*(.17+.08*sin(.5,t))
            if key == 'yard':
                x += .04*sin(785,t)*max(0,sin(.75,t))**12
        elif key in TOOLS:
            f = TOOLS[key]
            x = (.17*sin(f,t)+.08*sin(f*3,t)+.17*white)*(.65+.3*sin(2,t))
            if key == 'press':
                x = .34*smooth + .4*pluck(88,t%1,10)
            elif key == 'crane':
                x += .12*sin(302,t)*math.sin(t*math.pi)**2
        elif key in MUSIC:
            beat = 5/16
            j = int(t/beat)
            local = t-j*beat
            f = MUSIC[key][j]
            x = .36*pluck(f,local,8 if key == "comic" else 6)
            if j%2 == 0:
                x += .23*pluck((98,110,123.47,146.83)[(j//4)%4],local,10)
            x *= min(1,(beat-local)*150)
        elif key == "paper":
            x = .54*(white-smooth)*(.1+.52*math.sin(13*t)**6)*math.sin(math.pi*t/seconds)
        elif key == "sigh":
            x = (smooth+.09*white)*.84*math.sin(math.pi*(t/seconds)**.64)**2
        elif key == "sting":
            x = .31*(pluck(392,t,5)+pluck(587.33,t,4)+pluck(783.99,t,4))
        elif key == "lid":
            x = .7*pluck(111,t,17) + .42*white*math.exp(-21*t)+.18*pluck(188,t,19)
        elif key in ("clang", "place"):
            rate = 7 if key == "clang" else 23
            x = .34*pluck(238,t,rate)+.26*pluck(679,t,rate)+.16*pluck(998,t,rate)+white*.24*math.exp(-40*t)
            if key == "clang" and t>.15:
                x += .32*pluck(373,t-.15,10)
        else:
            raise ValueError(key)
        # Very short edge ramps for room loops. No limiting or swallowed clipping.
        edge = 96 if key in ROOMS else 235
        pcm.append(round(27200*x*min(1, i/edge, (n-1-i)/edge)))
    if not 200 < max(map(abs,pcm)) < 32767 or pcm[0] or pcm[-1]:
        raise ValueError("Invalid source levels: "+key)
    return pcm


def build(folder):
    folder.mkdir(parents=True, exist_ok=True)
    records = []
    for group, bank in [('room',ROOMS), ('machine',TOOLS), ('effect',FX), ('theme',MUSIC)]:
        for key in bank:
            samples = cue(key)
            if sys.byteorder != 'little':
                samples.byteswap()
            path = folder / (key+'.wav')
            with wave.open(str(path),'wb') as w:
                w.setparams((1,2,RATE,len(samples),'NONE','not compressed'))
                w.writeframes(samples.tobytes())
            records.append(dict(kind=group, id=key, samples=len(samples), file=path.name,
                                sha256=sha256(path.read_bytes()).hexdigest()))
    if len(set(r["sha256"] for r in records)) != 19:
        raise ValueError("Missing or repeated audio")
    (folder/'sounds.json').write_text(json.dumps(dict(version=WORLD["version"], source="scripts/library_sound.py",
        author="Industrial Empire", rate=RATE, publicationApproved=False, cues=records), indent=2)+'\n')


if __name__ == '__main__':
    build(ROOT/'out/library/sound')
