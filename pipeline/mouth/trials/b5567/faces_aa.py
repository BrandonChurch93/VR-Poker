#!/usr/bin/env python3
# faces_aa.py (B5567 (2), third read, its list): which of Vince's faces lay viseme_aa. Reads every performance file of the page's public/faces/ whose
# `man` is Vince (format 1: a curve is base64 bytes, a frame's weight is the byte over 255, src/faces/performance.ts) in the scratch clone (d3a519d4),
# and the page's named faces of Vince (src/faces: any table that names viseme_aa). For each file that lays it: its widest frame = the frame where
# viseme_aa's byte is greatest (the first such frame; of equals, the one with the greatest jawOpen), and every shape's weight at that frame.
#   python3 faces_aa.py <out json>
import json, glob, base64, sys, collections
out = sys.argv[1]; rows = []; n = 0; kinds = collections.Counter()
for f in sorted(glob.glob("public/faces/*.json")):
    d = json.load(open(f))
    if d.get("man") != "Vince": continue
    n += 1; kinds[d.get("kind")] += 1; c = d.get("curves", {}); fr = int(d["frames"])
    cur = {k: (bytes([v]) * fr if isinstance(v, int) else base64.b64decode(v)) for k, v in c.items()}
    if "viseme_aa" not in cur or max(cur["viseme_aa"]) == 0: continue
    a = cur["viseme_aa"]; top = max(a); j = cur.get("jawOpen", bytes(fr)); best = max((i for i in range(fr) if a[i] == top), key=lambda i: (j[i], -i))
    rows.append({"id": d["id"], "kind": d.get("kind"), "frames": fr, "frame": best, "viseme_aa": round(top / 255, 4), "jawOpen": round(j[best] / 255, 4), "weights": {k: round(v[best] / 255, 6) for k, v in cur.items() if v[best]}})
rows.sort(key=lambda r: (-r["viseme_aa"], -r["jawOpen"])); json.dump(rows, open(out, "w"), indent=0)
print(f"Vince's performance files: {n} ({dict(kinds)}); that lay viseme_aa at all: {len(rows)}; that do not: {n - len(rows)}")
v = [r["viseme_aa"] for r in rows]; print(f"viseme_aa at the widest frame: greatest {max(v):.4f}, least {min(v):.4f}; files at 0.9 or over: {sum(x >= 0.9 for x in v)}; 0.5 to 0.9: {sum(0.5 <= x < 0.9 for x in v)}; under 0.5: {sum(x < 0.5 for x in v)}")
print(f"jawOpen at those frames: greatest {max(r['jawOpen'] for r in rows):.4f}; the greatest jawOpen + viseme_aa: " + ", ".join(f"{r['id']} f{r['frame']} aa {r['viseme_aa']} jaw {r['jawOpen']}" for r in sorted(rows, key=lambda r: -(r['viseme_aa'] + r['jawOpen']))[:5]))
sh = collections.Counter(k for r in rows for k in r["weights"]); print("shapes laid beside it at those frames (files): " + ", ".join(f"{k} {c}" for k, c in sh.most_common()))
for r in rows: print(f"  {r['id']} ({r['kind']}) frame {r['frame']} of {r['frames']}: viseme_aa {r['viseme_aa']:.3f}, jawOpen {r['jawOpen']:.3f}")
