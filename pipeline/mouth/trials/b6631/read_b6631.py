#!/usr/bin/env python3
# read_b6631.py (B6631 (4); WORDS_b6631.md pushed first): reads the ONE own-program pane of c3 beside pane A of b6596. Draws nothing.
# Every still is 1080 x 1080, read with no scale and no filter. Full white is (239, 219, 219), pane A's value of 4 of 4 samples through the grade.
# A px is BLACK if all three colours are 0, FULL if each colour is at or over full white's, UNDER otherwise.
import json, hashlib, numpy as np
from collections import Counter
from PIL import Image
O = "/dev/shm/mi/b6631/draw"; A96 = "/dev/shm/mi/b6596/draw/c3_seat_l20.skinA.png"; K = "c3_seat_l20"; X0, X1, Y0, Y1 = 380, 640, 340, 640; MX0, MX1, MY0, MY1 = 467, 560, 496, 593
W = np.array([239, 219, 219]); CELLS = [(497, 527, "lining"), (502, 562, "lining"), (528, 556, "lower teeth"), (529, 526, "upper teeth, outside the count rule")]
def say(s): print("read_b6631.py | " + s)
def img(f): return np.array(Image.open(f).convert("RGB")).astype(int)
def sha(f): return hashlib.sha256(open(f, "rb").read()).hexdigest()
def cls(a): return np.where((a == 0).all(axis=2), 0, np.where((a >= W).all(axis=2), 2, 1))
N = {0: "BLACK", 1: "UNDER", 2: "FULL"}
sa = sha(A96); say(f"pane A of b6596: sha256 {sa[:16]} (wanted b4cbb16af81aa223: {sa.startswith('b4cbb16af81aa223')})")
if not sa.startswith("b4cbb16af81aa223"): raise SystemExit("STOPPED: pane A is not b4cbb16a")
own = img(f"{O}/{K}.own.png"); A = img(A96); say(f"the own pane: {own.shape[1]} x {own.shape[0]}, sha256 {sha(f'{O}/{K}.own.png')[:16]}; no scale, no filter")
co, ca = cls(own), cls(A)
out = np.ones(co.shape, bool); out[Y0:Y1, X0:X1] = False
nb = (co != 0) & out; say(f"(w1) px not black OUTSIDE the head's box (x {X0} to {X1 - 1}, y {Y0} to {Y1 - 1}) in the own pane: {int(nb.sum())} (pane A: {int(((ca != 0) & out).sum())})")
if nb.any(): ys, xs = np.nonzero(nb); say(f"   they lie in x {xs.min()} to {xs.max()}, y {ys.min()} to {ys.max()}")
ys, xs = np.nonzero(co != 0)
if len(xs): say(f"every px not black in the own pane lies in x {xs.min()} to {xs.max()}, y {ys.min()} to {ys.max()}: {len(xs)} px")
else: say("the own pane holds no px that is not black")
b = np.concatenate([co[Y0, X0:X1], co[Y1 - 1, X0:X1], co[Y0:Y1, X0], co[Y0:Y1, X1 - 1]]); say(f"the head's box's own border: {int((b != 0).sum())} px not black of {len(b)}")
for name, (x0, x1, y0, y1) in (("the head's box", (X0, X1, Y0, Y1)), ("the mouth's box", (MX0, MX1, MY0, MY1))):
    o, a = co[y0:y1, x0:x1], ca[y0:y1, x0:x1]
    say(f"{name} (x {x0} to {x1 - 1}, y {y0} to {y1 - 1}), px by kind: own pane " + ", ".join(f"{N[k]} {int((o == k).sum())}" for k in N) + "; pane A " + ", ".join(f"{N[k]} {int((a == k).sum())}" for k in N))
    say(f"   own pane's kind against pane A's, px: " + "; ".join(f"own {N[i]} where A {N[j]}: {int(((o == i) & (a == j)).sum())}" for i in N for j in N if i != j))
    say(f"   (w4) px black in one pane and not black in the other: {int(((o == 0) != (a == 0)).sum())}; px of another kind in all: {int((o != a).sum())}; px of another value in all: {int((own[y0:y1, x0:x1] != A[y0:y1, x0:x1]).any(axis=2).sum())}")
box = own[Y0:Y1, X0:X1].reshape(-1, 3); c = Counter(map(tuple, box)); say(f"the head's box of the own pane holds {len(c)} values; the 14 commonest: " + "; ".join(f"{v} x {n}" for v, n in c.most_common(14)))
nz = box[(box != 0).any(axis=1)]
if len(nz): say(f"   of its px not black: the greatest of each colour {tuple(int(v) for v in nz.max(axis=0))}; px over full white in a colour {int((nz > W).any(axis=1).sum())}; px exactly full white {int((nz == W).all(axis=1).sum())}; px FULL {int((nz >= W).all(axis=1).sum())} of {len(nz)}")
for x, y, what in CELLS:
    v, va = tuple(int(t) for t in own[y, x]), tuple(int(t) for t in A[y, x])
    say(f"(w3) cell ({x}, {y}) [{what}]: own pane {v} {N[int(co[y, x])]}; pane A {va} {N[int(ca[y, x])]}")
    g = co[y - 3:y + 4, x - 3:x + 4]; say(f"   the 7 x 7 about it in the own pane, by kind (B black, u under, F full), rows top down: " + " ".join("".join("BuF"[int(t)] for t in r) for r in g) + f"; not FULL in it: {int((g != 2).sum())}")
try:
    p = json.load(open(f"{O}/print.json")); al = p.get("alone", {}); s = al.get("seen", {})
    say(f"(w1) the pane alone, from the drawer's print: {json.dumps(al.get('panes'))}; notes {json.dumps(al.get('notes'))}")
    for k in sorted(s): say(f"(w2) the head's draw as seen in the still '{k}': {json.dumps(s[k])}")
    ids = {k: (v.get('program') or {}).get('id') for k, v in s.items()}; sums = {k: (v.get('program') or {}).get('cacheKeySum') for k, v in s.items()}
    say(f"(w2) program ids {json.dumps(ids)}: one id {len(set(ids.values())) == 1 and None not in ids.values()}; cache key sums: one sum {len(set(sums.values())) == 1 and None not in sums.values()}")
    say(f"the plain again: {json.dumps(p.get('plainAgain'))}; the plain's sha256 {[c.get('plainSha256', '')[:16] for c in p.get('cells', [])]} (b6374's and b6596's: f36f01080fceefe5)")
except Exception as e: say(f"the drawer's print was not read: {e}")
