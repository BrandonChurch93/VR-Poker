"""Analyse saved native floats, never run the browser. See README for staging."""
import hashlib, json, sys, wave
from pathlib import Path
import numpy as np
from scipy.signal import correlate

root = Path(sys.argv[1])
directory = root / "native"
book = json.loads((root / "public/audio/manifest.json").read_text())["items"]
ids = ["D1.164", "D1.165", "D1.166"]
rate = 48000
history = dict((line.split(" ", 1)[0], json.loads(line.split(" ", 1)[1]))
               for line in (root / "old-browser.log").read_text().splitlines()
               if line.startswith(("immediate {", "late {")))
marks = [[(w["w"], round(rate*w["start"]), round(rate*w["end"]))
          for w in book[id]["timing"]["words"]] for id in ids]
failures = []

def log(tag, **d):
    print(tag, json.dumps(d, separators=(",", ":"), allow_nan=False))

def check(test, label):
    if not test:
        failures.append(label)

def sha(x):
    return hashlib.sha256(x).hexdigest()

def rho(x, y):
    return round(float(np.corrcoef(x, y)[0, 1]), 7)

def db(x):
    return round(20*float(np.log10(max(1e-15, x))), 5)

def rms(x):
    return db(np.sqrt(np.mean(x*x)))

def listen(label, samples):
    path = root / (label+".wav")
    assert not path.exists()
    rounded = np.rint(samples*32768)
    assert rounded.min() >= -32768 and rounded.max() <= 32767
    with wave.open(str(path), "wb") as w:
        w.setparams((2, 2, rate, len(samples), "NONE", "not compressed"))
        w.writeframes(rounded.astype("<i2").tobytes())
    with wave.open(str(path), "rb") as w:
        assert w.getnframes() == 480000 and w.getnchannels() == 2
        recovered = np.frombuffer(w.readframes(480000), "<i2").reshape(-1, 2)/32768
    err = float(abs(samples-recovered).max())
    assert err <= .5/32768
    log("PCM16", label=label, frames=len(samples), sha=sha(path.read_bytes()), maxError=err)

def origins(r):
    # The call tick records scheduling, not necessarily the first source frame.
    result = []
    for s in r["starts"]:
        called = s.get("call", s["frame"]/rate)
        frame = round(rate*max(called, s["args"][0]))
        assert s.get("effective", frame) == frame and round(called*rate) == s["frame"]
        result.append(frame-r["firstTick"]*800)
    return result

def validate(r, label):
    old = history["late" if r["late"] else "immediate"]
    assert all(r[k] == old[k] for k in ["lines", "events", "origin", "cue", "waiting"])
    assert r["origin"] == 271 and r["hz"] == 60 and r["rate"] == rate
    assert [s["id"] for s in r["starts"]] == ids
    assert all(s["args"][1] == 0 and s["rate"] == 1 and not s["loop"] and "stop" not in s
               for s in r["starts"])
    assert r["waiting"] == (list(range(688, 736)) if r["late"] else [])
    st = r["stats"]
    assert st["started"] == 3 and st["limiter"] == "on" and st["guardWatched"]
    assert not any(st[k] for k in ["playing", "notLoaded", "waitingForFile", "waitingForLine",
                                   "guardHolds", "guardUnseenSeconds", "skipped", "late", "heldUnheard"])
    if "codec" in r:
        assert r["set"] == ("first" if r["codec"] == "opus" else "second")
        assert r["decision"]["probes"][-1]["result"] == "decoded"
        assert r["decodes"][1]["asked"] == 432
        assert r["decodes"][1]["submitted"] == (736 if r["late"] else 432)
    log("receipt", label=label, call=[s["frame"] for s in r["starts"]],
        starts=[f+320000 for f in origins(r)], mouths=[e["at"] for e in r["events"]])

def lag(x, y):
    # Identical search span to B16772, now relative to the effective start.
    return int(np.argmax(abs(correlate(y[:len(x)+2048], x, "valid", method="fft"))))

for codec in ["opus", "mp3"]:
    native = []
    windows = []
    bounds = []
    for id, words in zip(ids, marks):
        a, b = [(directory/(codec+"-"+arm+id+".f32")).read_bytes() for arm in ["immediate", "late"]]
        assert a == b
        if codec == "opus":
            assert sha(a) in (root/"old-browser.log").read_text()
        x = np.frombuffer(a, "<f4").astype(float)
        active = np.flatnonzero(abs(x)>10**(-45/20))
        start, end = int(active[0]), int(active[-1])+1
        native.append(x)
        bounds.append((start, end))
        windows.append([("head80", start, start+3840), *words, ("tail80", end-3840, end)])
        log("source", codec=codec, id=id, frames=len(x), sha=sha(a), active=[start,end], words=words)
    direct = None
    for arm in ["immediate", "late"] + (["historic"] if codec == "opus" else []):
        label = codec+"-"+arm
        if arm == "historic":
            r = history["late"]
            raw = (root/"old-late.wav").read_bytes()
            assert sha(raw) == "7a596f591be3bafc980af7f127c0526ce00fbfb0b4516eeefc5dff3704d66960"
        else:
            r = json.loads((directory/(label+".json")).read_text())
            raw = (directory/(label+".wav")).read_bytes()
        if label == "opus-immediate":
            assert raw == (root/"old-immediate.wav").read_bytes()
        validate(r, label)
        samples = np.frombuffer(raw[56:], "<f4").reshape(-1,2).astype(float)
        assert samples.shape == (480000,2) and np.isfinite(samples).all()
        log("destination", label=label, sha=sha(raw), peaks=[db(max(abs(c))) for c in samples.T])
        if arm != "historic":
            listen(label, samples)
        base = origins(r)
        if arm == "immediate":
            direct, original = samples, base
        delta = [b-a for a,b in zip(original,base)]
        assert delta == {"immediate":[0,0,0],"late":[0,38400,12000],"historic":[0,38400,0]}[arm]
        for ch, ear in enumerate("LR"):
            y, ref = samples[:,ch], direct[:,ch]
            p = [b+lag(x, y[b:]) for b,x in zip(base,native)]
            for i,x in enumerate(native):
                u = y[p[i]:p[i]+len(x)]
                assert len(u)==len(x)
                stats = []
                for w,a,b in windows[i]:
                    lo, hi = p[i]+a, p[i]+b
                    clip = y[lo:hi]
                    old = ref[lo-delta[i]:hi-delta[i]]
                    stats.append(dict(word=w, frames=[lo,hi], rms=rms(clip),
                                      sourceR=rho(x[a:b],clip), directR=rho(old,clip)))
                log("line", label=label, ear=ear, id=ids[i], effective=base[i],
                    lag=p[i]-base[i], sourceR=rho(x,u), windows=stats)
            for i,j in [(0,1),(1,2)]:
                gap = p[j]+marks[j][0][1]-p[i]-marks[i][-1][2]
                active = p[j]+bounds[j][0]-p[i]-bounds[i][1]
                overlaps = [max(0,min(p[i]+b,p[j]+d)-max(p[i]+a,p[j]+c))
                            for _,a,b in marks[i] for _,c,d in marks[j]]
                log("gap", label=label, ear=ear, pair=ids[i:j+1], fileFrames=base[j]-base[i]-len(native[i]),
                    activeMs=active/48, wordFrames=gap, wordMs=gap/48, overlapFrames=sum(overlaps),
                    overlapMs=sum(overlaps)/48)
                if arm=="historic" and j==2:
                    check(sum(overlaps)==[4147,4172][ch], label+ear+" old intersection")
                else:
                    check(gap>0 and not sum(overlaps), label+ear+" separation")
            if arm!="late":
                continue
            # In the contact region the immediate render shifted by 38400
            # still contains Sal before Vince. Shifted by 12000 it contains
            # Vince after Sal's file. References include previous room tails.
            for i,k in [(1,-2),(1,-1),(2,0),(2,1)]:
                w,a,b = windows[i][k]
                lo, hi = p[i]+a, p[i]+b
                target = ref[lo-delta[i]:hi-delta[i]]
                other = ref[lo-delta[3-i]:hi-delta[3-i]]
                mix = y[lo:hi]
                # Before Vince's effective start there cannot be a Vince
                # contribution. Do not transplant Sal's voice from the
                # control into this pre-start stretch.
                if i==1:
                    other=other.copy()
                    other[np.arange(lo,hi)<base[2]]=0
                score=rho(target,mix-other)
                log("boundary",label=label,ear=ear,id=ids[i],word=w,frames=[lo,hi],
                    targetDB=rms(target),mixDB=rms(mix),otherDB=rms(other),residualDB=rms(mix-target-other),
                    directR=rho(target,mix),recoveredR=score)
                check(score>.9,label+ear+w+" recovered")
            for i,k in [(0,0),(0,-1),(1,0),(2,-1)]:
                w,a,b=windows[i][k]
                lo, hi = p[i]+a, p[i]+b
                check(rho(y[lo:hi],ref[lo-delta[i]:hi-delta[i]])>.9,label+ear+ids[i]+w)
log("failures",items=failures)
assert not failures
