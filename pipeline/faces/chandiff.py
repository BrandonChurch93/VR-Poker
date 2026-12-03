#!/usr/bin/env python3
"""Two bakes channel by channel (the sixth owner's; reads two folders of row files, writes nothing).
  python3 pipeline/faces/chandiff.py <dir before> <dir after> [row id ...]   which files, which channels, by how much (largest difference of value / 255)
"""
import base64, json, os, sys
def curves(path):
    j = json.load(open(path))
    n = j["frames"]
    out = {}
    for k, v in j["curves"].items():
        out[k] = [v / 255] * n if isinstance(v, int) else [b / 255 for b in base64.b64decode(v)]
    return j, out
a, b = sys.argv[1:3]
only = set(sys.argv[3:])
files = sorted(f for f in os.listdir(b) if f.endswith(".json") and f != "index.json" and (not only or f[:-5] in only))
moved = 0
chan = {}
for f in files:
    if not os.path.exists(os.path.join(a, f)):
        print(f, "not in", a); continue
    ja, ca = curves(os.path.join(a, f)); jb, cb = curves(os.path.join(b, f))
    rows = []
    for k in sorted(set(ca) | set(cb)):
        x, y = ca.get(k), cb.get(k)
        if x is None or y is None:
            rows.append((k, None, None)); continue
        if len(x) != len(y):
            rows.append((k, None, None)); continue
        d = max(abs(p - q) for p, q in zip(x, y))
        if d > 0:
            at = max(range(len(x)), key=lambda i: abs(x[i] - y[i]))
            rows.append((k, d, at))
    if rows:
        moved += 1
        for k, d, at in rows:
            chan[k] = chan.get(k, 0) + 1
        if only or len(files) < 20:
            for k, d, at in rows:
                print(f"{f[:-5]}  {k}: " + ("listed in one only or other length" if d is None else f"largest difference {d:.3f} at frame {at} ({at / ja['hz']:.3f} s)"))
print(f"{moved} of {len(files)} files move a curve. Channels, by count of files:", json.dumps(dict(sorted(chan.items(), key=lambda t: -t[1]))))
