#!/usr/bin/env python3
"""step102.py (b5778/WORDS_step.md and BARS_step.md at 6488242b): "the red 2 px step" on VT102f, a read of the lay and the stills in hand. No draw,
no build, no file changed; ONE run. Files: VT102f 20dd89b6 and its base VT101f 80d6a64d; stills v102B_f13 and v101B_f13 (film, the widest speech,
close). The lay is bar4s.py's own head run in a dict (13.3 degrees, 16 cells a px), the widest speech's weights as read99.py lays them.
A px's PART: the part of 9 or more of its 16 cells. The EDGE of a column: the lowest tongue px (y 547..576) with a gums px straight below.
A STAIR: two neighbouring columns (x 573..612), both with an edge, the edges 2 px or more apart in y.
(S1) 1 to 4 stairs on VT102f, each NEW (VT101f has no stair at the same pair of columns or one column to either side).
(S2) at every stair a gums triangle of the two gums px straight below the two edges holds a moved row and a row not moved.
These judge the read, not the file; the row stays on my list by name whatever they say."""
import sys, json, hashlib, numpy as np
from PIL import Image
VH = "/dev/shm/mi/vh2"; LIT = "/dev/shm/mi/lit"; S = 4; BX = (573, 547, 612, 576); LB = (563, 537, 622, 586); MOVED = [23933, 23934, 23939, 23940, 24071, 24072, 24077, 24078]
FILES = (("VT102f", "/dev/shm/mi/vt102/VT102f/vince-head.film.glb", "20dd89b6b85da7e3", "v102B_f13"), ("VT101f", "/dev/shm/mi/vt101/VT101f/vince-head.film.glb", "80d6a64de552d63a", "v101B_f13"))
def edges(part, xs, ys):
    """part: dict (x, y) -> part number. The edge's y by column, or None."""
    return {x: next((y for y in sorted(ys, reverse=True) if part.get((x, y)) == 5 and part.get((x, y + 1)) == 4), None) for x in xs}
def stairs(e): return [(x, e[x], e[x + 1]) for x in sorted(e) if x + 1 in e and e[x] is not None and e[x + 1] is not None and abs(e[x] - e[x + 1]) >= 2]
def new(st, old): return [s for s in st if not any(abs(s[0] - o[0]) <= 1 for o in old)]
# the three functions on made-up numbers, before any file is read
_p = {(x, y): (5 if y <= (10 if x < 3 else 12 if x < 5 else 13) else 4) for x in range(7) for y in range(5, 20)}; _e = edges(_p, range(7), range(5, 19)); assert _e == {0: 10, 1: 10, 2: 10, 3: 12, 4: 12, 5: 13, 6: 13}, _e
assert stairs(_e) == [(2, 10, 12)] and new(stairs(_e), [(3, 1, 9)]) == [] and new(stairs(_e), [(4, 1, 9)]) == [(2, 10, 12)] and edges({(0, 5): 5, (0, 6): 6}, [0], [5]) == {0: None}
print("step102.py: the three functions gave the made-up numbers' own answers (one stair at column 2; not new beside a stair one column off; new beside one two columns off; no edge where no gums px lies below)")
src = open("/dev/shm/mi/bar4/bar4s.py").read(); src = src[:src.index('print(f"==== {label}')]; out = {}
for nm, glb, sh8, still in FILES:
    sha = hashlib.sha256(open(glb, "rb").read()).hexdigest(); assert sha.startswith(sh8), f"{nm} reads {sha[:8]}"
    n = {}; sys.argv = ["bar4s.py", "x", glb, f"{VH}/page_weights.rest.film.placed.json", f"{LIT}/shares_cull/wide.film.fitted.npz"]; exec(src, n)
    K, tid, zf = n["draw"](13.3, S, LB)[:3]; T0, k0, s0 = n["T"], n["kind"], n["skinT"]; keep = k0 != 4; n["T"], n["kind"], n["skinT"] = T0[keep], k0[keep], s0[keep]
    K2, _, zf2 = n["draw"](13.3, S, LB)[:3]; n["T"], n["kind"], n["skinT"] = T0, k0, s0
    H, W = LB[3] - LB[1] + 1, LB[2] - LB[0] + 1; cnt = np.stack([(K == q).reshape(H, S, W, S).sum((1, 3)) for q in range(8)], 2); pp = np.where(cnt.max(2) >= 9, cnt.argmax(2), -1)
    part = {(x + LB[0], y + LB[1]): int(pp[y, x]) for y in range(H) for x in range(W)}; e = edges(part, range(BX[0], BX[2] + 1), range(BX[1], BX[3] + 1))
    run = {x: (0 if e[x] is None else next(k for k in range(1, 99) if part.get((x, e[x] + k)) != 4) - 1) for x in e}
    out[nm] = dict(n=n, K=K, tid=tid, zf=zf, K2=K2, zf2=zf2, part=part, e=e, run=run, st=stairs(e), T=T0, P=np.array(n["g"]["head"]["P"], float), F=np.asarray(Image.open(f"{LIT}/{still}/vince_film_cam_aaWidest.png").convert("RGB")).astype(int))
    print(f"step102.py: {nm} {sha[:8]}: the lay x {LB[0]}..{LB[2]}, y {LB[1]}..{LB[3]}; in the box x {BX[0]}..{BX[2]}, y {BX[1]}..{BX[3]}: px by part: tongue {sum(1 for (x, y), q in part.items() if q == 5 and BX[0] <= x <= BX[2] and BX[1] <= y <= BX[3])}, gums {sum(1 for (x, y), q in part.items() if q == 4 and BX[0] <= x <= BX[2] and BX[1] <= y <= BX[3])}; columns with an edge {sum(1 for x in e if e[x] is not None)} of {len(e)}")
A, B = out["VT102f"], out["VT101f"]; dP = np.linalg.norm(A["P"] - B["P"], axis=1) * 1000; ch = np.where(dP > 1e-6)[0].tolist()
print(f"   the control: rows whose rest place differs between the two files: {ch}; by {dP[ch].min():.4f} to {dP[ch].max():.4f} mm; the recipe's 8: {'the same rows' if ch == sorted(MOVED) else 'NOT the same rows'}"); assert ch == sorted(MOVED) and (A["T"] == B["T"]).all()
print("   x     : " + " ".join(f"{x % 1000:3d}" for x in sorted(A["e"])))
for nm in ("VT102f", "VT101f"):
    o = out[nm]; print(f"   {nm} edge y: " + " ".join("  ." if o["e"][x] is None else f"{o['e'][x]:3d}" for x in sorted(o["e"]))); print(f"   {nm} gums run: " + " ".join(f"{o['run'][x]:3d}" for x in sorted(o["run"])))
for nm in ("VT102f", "VT101f"): print(f"   {nm}: stairs (column x, the edge at x, the edge at x + 1): {out[nm]['st']}")
st = A["st"]; nw = new(st, B["st"]); s1 = 1 <= len(st) <= 4 and len(nw) == len(st)
print(f"step102.py: (S1) 1 to 4 stairs on VT102f ({len(st)}), each new ({len(nw)} new): {'MET' if s1 else 'NOT MET'}")
def cells(o, x, y): j, i = (y - LB[1]) * S, (x - LB[0]) * S; sl = (slice(j, j + S), slice(i, i + S)); return o["K"][sl].ravel(), o["tid"][sl].ravel(), o["zf"][sl].ravel(), o["K2"][sl].ravel(), o["zf2"][sl].ravel()
span = []
for x, ya, yb in st:
    tris = set(); print(f"   the stair at columns {x} and {x + 1} (edges y {ya} and {yb}):")
    for xx, yy in ((x, ya + 1), (x + 1, yb + 1)):
        k, t, z, k2, z2 = cells(A, xx, yy); g = k == 4; tris |= set(int(q) for q in t[g]); gap = (z2[g] - z[g]) * 1000; kb = sorted(set(int(q) for q in k2[g]))
        print(f"      the gums px ({xx}, {yy}): {int(g.sum())} gums cells; the gum stands before what lies behind it by {gap.min():.2f} to {gap.max():.2f} mm (median {float(np.median(gap)):.2f}); the parts behind: {[A['n']['KN'][q] if q >= 0 else 'nothing' for q in kb]}")
    ok = False
    for ti in sorted(tris): r = [int(q) for q in A["T"][ti]]; mv = [q for q in r if q in MOVED]; ok |= 0 < len(mv) < 3; print(f"      gums triangle {ti}: rows {r}; moved rows among them {mv}")
    span.append(ok)
    for nm in ("VT102f", "VT101f"):
        for xx, yy in ((x, ya), (x + 1, yb)): print(f"      {nm} still, column {xx}, y {yy - 3}..{yy + 3}: " + " ".join(str(out[nm]["F"][q, xx].tolist()).replace(" ", "") for q in range(yy - 3, yy + 4)))
if s1:
    s2 = all(span); print(f"step102.py: (S2) at every stair a gums triangle holds a moved row and a row not moved ({sum(span)} of {len(span)}): {'MET' if s2 else 'NOT MET'}")
    print("step102.py: " + ("both MET: a form is given: the step lies on a gums triangle that spans the move's edge" if s2 else "(S2) NOT MET: the stair is not the move's edge by this read; no form; no build"))
else: print("step102.py: (S1) NOT MET: the read does not find the step as a stair; no form; no build; the gums run's height by column is printed above, no bar on it")
print("step102.py: the row 'the red 2 px step' stays on the list by name whatever is read here")
