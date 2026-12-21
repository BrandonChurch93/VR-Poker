"""Measure relative brightness inside the same dial footprint, not visible surface area."""
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageStat

root = Path(__file__).resolve().parents[3]/"deliver/looks"
now = root/"B15333"
before = root/"B15273"
r = json.loads(next(now.glob("result.json"),now/"error.json").read_text())
old = json.loads((before/"result.json").read_text())
def dial(run):
    return next(s for s in run["milestones"] if s["label"]=="dial")
for key in ("p","q"):
    for a,b in [(dial(old)["head"],dial(r)["head"]),(dial(old)["left"]["wrist"],dial(r)["left"]["wrist"])]:
        assert max(abs(x-y) for x,y in zip(a[key],b[key]))<.0001
assert not dial(r)["help"] and dial(r)["touch"] is None and dial(r)["watch"]
frame=next(f for f in r["frames"] if f["name"]=="dial")
answer=[]
for obs in frame["eyes"]:
    eye=obs["eye"]
    w,h=obs["viewport"][2:]
    cx,cy=obs["center"]
    assert w==640 and h==720 and 38<cx<w-38 and 38<cy<h-38
    disc=Image.new("L",(w,h))
    polygon=[(round(cx+.75*(x-cx)),round(cy+.75*(y-cy))) for x,y in obs["rim"]]
    ImageDraw.Draw(disc).polygon(polygon,fill=255)
    proof={"eye":eye,"center":[cx,cy],"innerBounds":disc.getbbox()}
    for tag,path in [("T",before/f"dial-{eye}.jpg"),("X",now/f"dial-{eye}.png")]:
        src=Image.open(path).convert("L")
        assert src.size==(w,h)
        hist=src.histogram(disc)
        stats=ImageStat.Stat(src,disc)
        proof[tag]={"pixels":sum(hist),"median":stats.median[0],"mean":round(stats.mean[0],2),
                    "sd":round(stats.stddev[0],2),"atLeast":{t:sum(hist[t:]) for t in [96,128,160]}}
    answer.append(proof)
print(json.dumps(answer,indent=2))
