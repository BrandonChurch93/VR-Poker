# Outside the repo. The eleventh job's tables from its files (after sum.py has unpacked them).
import json, glob, os, statistics as st
D = "/dev/shm/b4938k/j"
def mid(v): v = sorted(v); return v[len(v) // 2] if v else None
rows = []
for p in sorted(glob.glob(D + "/eleven.*.json")):
    n = os.path.basename(p)[7:-5]; d = json.load(open(p))
    if d.get("mode") == "reload" or "report" not in d: continue
    R = d["report"]; ms = {int(k): v for k, v in d["frameMs"].items()}; own = R["own"]; ts = R["ts"]
    fr = [(ms[k], k) for k in range(22, 121) if k in ms]
    heavy = [k for k in range(22, 121) if own[k - 1] >= 20]   # a frame in which the page did 20 ms or more of its own work: a picture drawn
    per = [ts[b - 1] - ts[a - 1] for a, b in zip(heavy, heavy[1:])]
    idle = [k for k in range(22, 121) if own[k - 1] < 3]
    span = (R["stopTs"]["120"] - ts[21]) / 1000
    maps = {}
    for r in d["reads"]:
        maps[r["afterFrame"]] = [(t["who"], (t.get("size") or [None])[0], t["tex"][0] if t.get("tex") else t.get("map"), (t["tex"][1] + t["tex"][2]) if t.get("tex") else None, t.get("lit"), t.get("copy"), t.get("cast")) for t in r["maps"]] if isinstance(r["maps"], list) else r["maps"]
    rows.append(dict(n=n, tier=d["tier"], top=d["top"], frames=len(fr), middle=mid([x[0] for x in fr]), worst=max(fr)[0], worstAt=max(fr)[1], least=min(fr)[0], ownMiddle=mid([own[k - 1] for k in range(22, 121)]),
                     pictures=len(heavy), perMiddle=round(mid(per), 1) if per else None, perWorst=round(max(per), 1) if per else None, ownHeavyMiddle=round(mid([own[k - 1] for k in heavy]), 1) if heavy else None, ownHeavyWorst=round(max([own[k - 1] for k in heavy]), 1) if heavy else None,
                     idle=len(idle), span=round(span, 2), fps=round(len(fr) / span, 1), pps=round(len(heavy) / span, 1), maps=maps, sit=d.get("sitOfferedS"), given=R.get("givenBeforeTheSeat"), sets=R["sets"], first=ms.get(1), own1=own[0]))
print("MAPS (who, size, px at 0, px over 0, [lit, partly], copy [0, far, between], cast)")
for r in rows:
    for a in (21, 120): print(" ", r["n"], "after", a, r["maps"].get(a))
print("\nSETS")
for r in rows: print(" ", r["n"], "; ".join(f"{s['who']} {s['before'][0]}->{s['after'][0]} at {s['framesGivenBefore']} given/{s['framesAtTheSeatBefore']} at the seat, map {'YES' if s['hadMap'] else 'no'}" for s in r["sets"]), "| given before the seat", r["given"])
print("\nFRAMES 22 to 120, as given to the page (ms): middle, worst (at frame), least | page's own middle | frames a second")
for r in rows: print(" ", r["n"], r["frames"], "frames:", r["middle"], r["worst"], f"({r['worstAt']})", r["least"], "|", r["ownMiddle"], "|", r["fps"], "| the 99 frames took", r["span"], "s | frame 1:", r["first"], "ms, own", r["own1"])
print("\nPICTURES among frames 22 to 120 (a frame with 20 ms or more of the page's own work): count, start to start middle and worst (ms), own middle and worst (ms), pictures a second, frames with under 3 ms own")
for r in rows: print(" ", r["n"], r["pictures"], "|", r["perMiddle"], r["perWorst"], "|", r["ownHeavyMiddle"], r["ownHeavyWorst"], "|", r["pps"], "|", r["idle"])
