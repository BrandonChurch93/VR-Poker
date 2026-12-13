#!/usr/bin/env python3
# read_b7582.py (B7582, B7596 (4); WORDS_b7582.md and NEXT_b7592.md pushed first; pushed alone; run ONCE, after the start, not before).
# Opens the 12 stills of /dev/shm/mi/b7582/draw and my own pushed print b7035/out/px.out. Opens nothing else: no head's file, no src, nothing inside references/approved. Writes nothing.
# For each of c1 to c4: the px that read exactly 0, 0, 0 inside the box of (D7) (the opening's bounds of b7035's print, grown 4 px) in the plain still and in the white one; at each, the face number from the third still.
# The third still's colour spells a face's number: number + 1 = R * 65536 + G * 256 + B; 0, 0, 0 is no face of the head's mesh. The drawer must draw it so; if it writes face_parts.json (a list: the part of each face), the part is printed too.
import hashlib, json, os, re, sys, time
import numpy as np
from PIL import Image

W = "/home/user/workspace/VR-Poker"; O = "/dev/shm/mi/b7582/draw"; PX = W + "/pipeline/mouth/trials/b7035/out/px.out"
KEYS = ["c1_seat", "c2_seat_r20", "c3_seat_l20", "c4_draws_seat"]
FORE = {"c1_seat": (2, 2, 2, 1, 0, 2), "c2_seat_r20": (10, 9, 10, 2, 0, 10), "c3_seat_l20": (1, 0, 1, 0, 0, 1), "c4_draws_seat": (1, 0, 1, 0, 0, 1)}  # plain: point, low, high; white: point, low, high
t0 = time.time()
def sha(p): return hashlib.sha256(open(p, "rb").read()).hexdigest()[:16]
def still(key, kind):
    p = f"{O}/rough_f46_{key}.{kind}.png"
    if not os.path.isfile(p): return p, None
    return p, np.asarray(Image.open(p).convert("RGB")).astype(np.int64)

# the boxes, from my own pushed print
boxes = {}
for line in open(PX):
    m = re.match(r"==== (\S+) \|.*the opening (\d+) px, x (\d+)\.\.(\d+), y (\d+)\.\.(\d+) \|.*grown 4 px: (\d+);", line)
    if m: boxes[m.group(1)] = tuple(int(v) for v in m.groups()[1:])
print(f"the boxes read from b7035/out/px.out: {len(boxes)} (must be 4): {boxes}")
if sorted(boxes) != sorted(KEYS): print("STOPPED: the four views are not all in that print"); sys.exit(3)
parts = None
if os.path.isfile(O + "/face_parts.json"):
    parts = json.load(open(O + "/face_parts.json")); print(f"face_parts.json: {len(parts)} faces")
else: print("face_parts.json: none; the part of a face is NOT READ here")

found = {}; rows = []; missing = 0
for key in KEYS:
    size, x0, x1, y0, y1, was = boxes[key]
    (pp, A), (pw, B), (pf, F) = still(key, "plain"), still(key, "white"), still(key, "face")
    print(f"==== {key} | the opening of b7035: {size} px, x {x0}..{x1}, y {y0}..{y1}; the box: x {x0 - 4}..{x1 + 4}, y {y0 - 4}..{y1 + 4}; b7035 counted {was}")
    for name, p, a in (("plain", pp, A), ("white", pw, B), ("face", pf, F)):
        if a is None: print(f"   NO STILL: {p}"); missing += 1
        else: print(f"   {name}: {os.path.basename(p)} sha256 {sha(p)}, {a.shape[1]} by {a.shape[0]}")
    if A is None: found[key] = (None, None); continue
    H, Wd = A.shape[:2]; box = np.zeros((H, Wd), bool); box[max(y0 - 4, 0):min(y1 + 5, H), max(x0 - 4, 0):min(x1 + 5, Wd)] = True
    za = (A == 0).all(axis=2) & box; zb = ((B == 0).all(axis=2) & box) if B is not None and B.shape == A.shape else None
    found[key] = (int(za.sum()), None if zb is None else int(zb.sum()))
    print(f"   px of 0, 0, 0 in the box: plain {found[key][0]}; white {found[key][1]}; in the whole plain still {int((A == 0).all(axis=2).sum())}")
    if F is not None and F.shape == A.shape:
        n = F[..., 0] * 65536 + F[..., 1] * 256 + F[..., 2]; inb = n[box]
        print(f"   the face still in the box: px with no face {int((inb == 0).sum())} of {int(box.sum())}; faces seen {len(set(inb.tolist()) - {0})}; greatest number {int(inb.max()) - 1}")
    else: n = None
    both = za | zb if zb is not None else za
    ys, xs = np.where(both)
    for y, x in sorted(zip(ys.tolist(), xs.tolist()), key=lambda t: (t[1], t[0])):
        face = None if n is None else int(n[y, x]) - 1
        part = "NOT READ" if parts is None or face is None or face < 0 or face >= len(parts) else parts[face]
        rows.append((key, x, y, bool(za[y, x]), None if zb is None else bool(zb[y, x]), face, part))
        print(f"   ({x}, {y}) plain {A[y, x].tolist()} {'0,0,0' if za[y, x] else 'not'} | white {None if B is None else B[y, x].tolist()} | face {'NO STILL' if face is None else ('none of the head' if face < 0 else face)} | part {part}")

print("==== beside the forecast (WORDS_b7582.md)")
for key in KEYS:
    a, b = found[key]; f = FORE[key]
    ha = "NO STILL" if a is None else ("HELD" if f[1] <= a <= f[2] else "FELL"); hb = "NO STILL" if b is None else ("HELD" if f[4] <= b <= f[5] and (a is None or b <= a) else "FELL")
    print(f"   {key}: plain {a} against {f[0]} ({f[1]} to {f[2]}): {ha} | white {b} against {f[3]} ({f[4]} to {f[5]}), not over plain: {hb}")
def at(key, x, y): return [r for r in rows if r[0] == key and r[1] == x and r[2] == y]
r1, r2 = at("c1_seat", 579, 532), at("c1_seat", 498, 531)
print(f"   (M3) c1 (579, 532) in white is not 0, 0, 0: {'not among the px listed' if not r1 else ('FELL' if r1[0][4] else 'HELD')}")
print(f"   (M4) c1 (498, 531) in white stays 0, 0, 0: {'not among the px listed' if not r2 else ('HELD' if r2[0][4] else 'FELL')}")
p1 = f"{O}/rough_f46_c1_seat.plain.png"
print(f"   (M5) c1's plain still against b7552's 9da0ca59754e210a: {'NO STILL' if not os.path.isfile(p1) else ('HELD' if sha(p1) == '9da0ca59754e210a' else 'FELL: ' + sha(p1))}")
pl = [r for r in rows if r[3]]
print(f"   (M6) the plain still's px of 0, 0, 0: {len(pl)}; with ONE face of the head named: {sum(1 for r in pl if r[5] is not None and r[5] >= 0)}; with no face: {sum(1 for r in pl if r[5] is not None and r[5] < 0)}; parts: {sorted(set(str(r[6]) for r in pl))}")
print(f"==== stills missing {missing} of 12; rows {len(rows)}; seconds {time.time() - t0:.1f}")
