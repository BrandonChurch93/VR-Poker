#!/usr/bin/env python3
# tally_b6832.py: counts from px5_b6832.py's print, by file. It reads one print; no page, no draw, no lay of its own.
# Pushed before it runs (B6724 (2)), so that no count goes on the paper by hand.
import re, sys
p = sys.argv[1] if len(sys.argv) > 1 else "/dev/shm/mi/b6832/px5.out"
say = lambda s: print("tally_b6832.py | " + s)
# R-a's plane-against-skin mm (Report 430; RESULT_RA_b6788.md), middle, a, b, c, d; minus is behind the skin
RA = {(504, 545): [-5.34, 0.62, -42.17, 29.42, -11.36], (497, 527): [-3.73, 6.63, -19.53, 11.72, -14.23],
      (502, 562): [-41.72, -69.39, -76.24, -9.08, -15.30], (528, 556): [-11.48, -11.13, -27.83, 4.43, -11.83]}
ORDER = ["middle", "a", "b", "c", "d"]
sg = lambda v, w: float(v) * (-1 if w == "behind" else 1)
rows = []; px = None
for l in open(p, encoding="utf-8").read().split("\n"):
    m = re.match(r"px5_b6832\.py \| PX \((\d+), (\d+)\) at (c\d), frame (\d+)", l)
    if m: px = (int(m.group(1)), int(m.group(2))); continue
    if "skin faces the ray crosses" not in l: continue
    m = re.match(r"px5_b6832\.py \|   (the px's middle|place ([a-d])) \(", l)
    assert m and px, l[:90]
    r = {"px": px, "place": m.group(2) or "middle"}
    m = re.search(r"the nearest skin face of any facing: (\d+) at [\d.]+ m, facing the eye: (yes|no)", l); assert m, l[:90]
    r["any"] = int(m.group(1)); r["anyfaces"] = m.group(2) == "yes"
    m = re.search(r"the place lies INSIDE it, ([\d.]+) px from its outline \(the face: least height ([\d.]+) px", l)
    r["inside"] = float(m.group(1)) if m else None; r["h"] = float(m.group(2)) if m else None
    r["plane_only"] = "ONLY ITS PLANE" in l
    assert (r["inside"] is not None) != r["plane_only"], l[:90]
    m = re.search(r"faces facing the eye that hold the place (\d+), the nearest (\d+) at [\d.]+ m, ([\d.]+) mm (behind|before) the skin there", l)
    r["part"] = sg(m.group(3), m.group(4)) if m else None
    r["nopart"] = bool(re.search(r"no facing [a-z ]+ face holds the place", l))
    assert (r["part"] is not None) != r["nopart"], l[:90]
    m = re.search(r"the named triangle (\d+) holds the place: (yes|no); its plane carried there [\d.]+ m, ([\d.]+) mm (behind|before) the skin there", l)
    r["tri"] = (m.group(2) == "yes") if m else None; r["trin"] = int(m.group(1)) if m else None
    r["plane"] = sg(m.group(3), m.group(4)) if m else None
    rows.append(r)
nm = lambda r: f"({r['px'][0]}, {r['px'][1]}) {r['place']}"
pxs = []
for r in rows:
    if r["px"] not in pxs: pxs.append(r["px"])
for q in pxs: assert [r["place"] for r in rows if r["px"] == q] == ORDER, q
mid = [r for r in rows if r["place"] == "middle"]; smp = [r for r in rows if r["place"] != "middle"]
say(f"the print {p}: px {len(pxs)}, places read {len(rows)} (middles {len(mid)}, sample places {len(smp)})")
say(f"the nearest skin face of any facing faces the eye: at {sum(r['anyfaces'] for r in rows)} of {len(rows)} places "
    f"(middles {sum(r['anyfaces'] for r in mid)} of {len(mid)}, sample places {sum(r['anyfaces'] for r in smp)} of {len(smp)})")
ins = [r for r in rows if r["inside"] is not None]
say(f"the place lies inside a facing skin face: at {len(ins)} of {len(rows)} places (middles {sum(r['inside'] is not None for r in mid)} of {len(mid)}, "
    f"sample places {sum(r['inside'] is not None for r in smp)} of {len(smp)}); only a plane covers it: at {sum(r['plane_only'] for r in rows)}")
if ins:
    lo = min(ins, key=lambda r: r["inside"]); hi = max(ins, key=lambda r: r["inside"])
    say(f"px from that skin face's outline: least {lo['inside']:.3f} at {nm(lo)}, greatest {hi['inside']:.3f} at {nm(hi)}; under 0.05 px at "
        f"{sum(r['inside'] < 0.05 for r in ins)}: " + ", ".join(f"{nm(r)} {r['inside']:.3f}" for r in ins if r["inside"] < 0.05))
    say(f"those skin faces' least height: {min(r['h'] for r in ins):.3f} to {max(r['h'] for r in ins):.3f} px; different skin faces named: {len(set(r['any'] for r in rows))}")
pt = [r for r in rows if r["part"] is not None]
say(f"a facing face of the px's own part holds the place: at {len(pt)} of {len(rows)} places; of those, behind the skin at {sum(r['part'] < 0 for r in pt)}, "
    f"before it at {sum(r['part'] > 0 for r in pt)}; least behind {min(-r['part'] for r in pt if r['part'] < 0):.2f} mm at "
    f"{nm(min((r for r in pt if r['part'] < 0), key=lambda r: -r['part']))}; no facing face of the part holds the place at "
    f"{sum(r['nopart'] for r in rows)}: " + ", ".join(nm(r) for r in rows if r["nopart"]))
for q in pxs:
    rs = [r for r in rows if r["px"] == q]
    say(f"  px ({q[0]}, {q[1]}): the part against the skin, middle, a, b, c, d (minus is behind): " +
        ", ".join("none" if r["part"] is None else f"{r['part']:+.2f}" for r in rs) + " mm; px from the skin face's outline: " +
        ", ".join("plane only" if r["inside"] is None else f"{r['inside']:.3f}" for r in rs))
tm = [r for r in mid if r["tri"] is not None]; ts = [r for r in smp if r["tri"] is not None]
say(f"the named triangle holds the place: at {sum(r['tri'] for r in tm)} of {len(tm)} middles and at {sum(r['tri'] for r in ts)} of {len(ts)} sample places: " +
    ", ".join(f"{r['trin']} at {nm(r)} ({r['plane']:+.2f} mm)" for r in tm + ts if r["tri"]) +
    f"; px with one sample place or more held: {len(set(r['px'] for r in ts if r['tri']))} of {len(set(r['px'] for r in ts))}")
ag = 0; n = 0; worst = 0.0
for q, vs in RA.items():
    rs = [r for r in rows if r["px"] == q]; assert len(rs) == 5, q
    for r, v in zip(rs, vs):
        n += 1; d = abs(r["plane"] - v); worst = max(worst, d); ag += d <= 0.0051
say(f"the named triangle's plane against the skin, beside R-a's mm of Report 430: the same to 0.005 mm at {ag} of {n} places; greatest difference {worst:.3f} mm")
