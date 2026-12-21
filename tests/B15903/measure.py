"""Read shipped files once, report numbers only. From root: measure.py MEDIA_REPO."""
import hashlib, itertools, json, os, re, shutil, subprocess, sys, time
from pathlib import Path

start = time.monotonic()
for key in ("OPENBLAS_NUM_THREADS", "OMP_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ[key] = "1"
import numpy as np
from scipy.signal import correlate, resample_poly

here = Path(__file__).parent
media = Path(sys.argv[1])
manifest = json.loads(Path("public/audio/manifest.json").read_text())
orders = json.loads(Path("src/sound/ranked.json").read_text())["orders"]
played = Path("src/sound/PLAYED-SHOP-MUSIC.md").read_text()
ids = re.findall(r"^\| ([\w.]+) \| shop \| PLAYED .*item of [2-9]", played, re.M)
assert len(set(ids)) == len(ids) == 27 and sum(len(orders[k]) for k in ids) == 69
records = {r["id"]: r for r in manifest["record"]["sfx"]}
hz = 48000
assert json.loads(Path("config/showcase.json").read_text())["clock"]["tickHz"] == 60
report = {"channels": ["L","R","(L+R)/2"], "files": {}, "groups": {}, "camera": {}, "stress": {}}

def db(x):
    return np.round(20*np.log10(np.maximum(1e-12, x)), 5).tolist()

def metrics(x):
    peak = np.abs(x).max(axis=0)
    assert np.all(peak > 0)
    acc = np.cumsum(np.pad(x*x, ((1,0),(0,0))), axis=0)
    rms = np.sqrt((acc[2400:]-acc[:-2400]).max(axis=0)/2400)
    # Each 1 ms block relative to the maximum block RMS in its own channel.
    blocks = np.sqrt((x[:len(x)//48*48].reshape(-1,48,3)**2).mean(axis=1))
    active = blocks >= blocks.max(axis=0)*.01
    return dict(peak=db(peak), peak4=db(abs(resample_poly(x,4,1,axis=0,window=("kaiser",8))).max(axis=0)),
                rms50=db(rms), rms=db(np.sqrt((x*x).mean(axis=0))),
                startMs=active.argmax(axis=0).tolist(), endMs=(len(active)-active[::-1].argmax(axis=0)).tolist())

def aligned(a,b):
    out = []
    for x,y in zip(a.T,b.T):
        c = correlate(x,y,mode="full",method="fft") / np.sqrt((x*x).sum()*(y*y).sum())
        i = int(np.argmax(abs(c)))
        out.append([round(float(c[i]),6),i-len(y)+1])
    return out

def read(piece, codec):
    info = records[piece]["files"][codec]
    path = media/info["file"]
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    assert digest.startswith(info["sha256"]) and info["readBack"]["pass"] and info["channels"] == 2 and info["rate"] == hz
    assert shutil.disk_usage(".").free >= 5*1024**3
    pcm = subprocess.check_output(["ffmpeg","-nostdin","-v","error","-threads","1","-i",str(path),
                                   "-filter_threads","1","-threads","1","-f","f32le","pipe:1"])
    lr = np.frombuffer(pcm,"<f4").reshape(-1,2).astype(float)
    assert np.isfinite(lr).all() and abs(len(lr)/hz-info["seconds"]) < .03
    x = np.column_stack((lr,lr.mean(axis=1)))
    report["files"][codec+"/"+piece] = dict(sha256=digest, frames=len(lr), **metrics(x))
    return x

def summed(parts):
    x = np.zeros((max(delay+len(p) for delay,p in parts),3))
    for delay,p in parts:
        x[delay:delay+len(p)] += p
    return metrics(x)

for codec in ("opus","mp3"):
    def group(k):
        pieces = sorted(manifest["items"][k]["pieces"],key=lambda p:p["index"])
        assert sorted(orders[k]) == [p["index"] for p in pieces]
        return [read(p["id"],codec) for p in pieces]
    # One charge is actually simultaneous with each of four shot/print combinations.
    cache = {k:group(k) for k in ("camera.shot","camera.print","camera.charge")}
    for i,j in itertools.product(range(2),repeat=2):
        v = summed([(0,cache["camera.shot"][i]),(0,cache["camera.print"][j]),(0,cache["camera.charge"][0])])
        report["camera"][f"{codec}/{i}/{j}"] = v
        print(codec,i,j,v["peak"],v["peak4"],flush=True)
    for k in ids:
        label = codec+"/"+k
        xs = cache[k] if k in cache else group(k)
        rows = [report["files"][codec+"/"+p["id"]] for p in manifest["items"][k]["pieces"]]
        pairs = {f"{i}/{j}":aligned(xs[i],xs[j]) for i,j in itertools.combinations(range(len(xs)),2)}
        spread = np.ptp([r["rms50"] for r in rows],axis=0)
        report["groups"][label] = dict(rms50Span=spread.round(5).tolist(), pairs=pairs,
            nearDuplicate=any(abs(c)>=.98 for pair in pairs.values() for c,_ in pair),
            monoOverOne=bool(spread[2]>1))
        if k in ("menu.tap","tape.buttons","ball.floor","ball.table","ball.wall","darts.bounce"):
            for ticks in (0,1,2):
                for i,j in itertools.product(range(len(xs)),repeat=2):
                    if i == j != 0:
                        continue
                    v = summed([(0,xs[i]),(ticks*800,xs[j])])
                    report["stress"][f"{label}/{ticks}/{i}/{j}"] = {m:v[m] for m in ("peak","peak4")}
assert len(report["files"]) == 140
report["elapsed"] = round(time.monotonic()-start,3)
(here/"numbers.json").write_text(json.dumps(report,indent=1,allow_nan=False)+"\n")
print(report["elapsed"],"seconds")
