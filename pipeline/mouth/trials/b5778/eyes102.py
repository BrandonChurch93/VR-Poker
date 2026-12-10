#!/usr/bin/env python3
"""eyes102.py (b5778/WORDS_eyes.md and BARS_eyes.md at 3563e428): VT102f 20dd89b6 against its base VT101f 80d6a64d from six eyes, by the lay alone.
No draw, no build, no file changed; ONE run. The lay is bar4s.py's own head and its own draw (13.3 degrees, 16 cells a px, the box x 300..980,
y 330..719); the ONE thing changed in it is the eye's place (the aim stays (-0.859, 1.23, 0)). Poses: the widest speech and the laugh's peak as
bar4s.py lays them. Eyes: E0 seat 1's own; R20, L20 0.20 m to the eye's right and left; U15, D15 0.15 m up and down; IN30 0.30 m toward the aim.
THROUGH and PAST BACK: bar4s.py's own words, as px of the box with one such cell or more. (P6): gate_p6.py's count: px with a cell of the lower teeth
that are not of the greatest group of such px (8 neighbours).
(V0) from E0: (P6) 38 px on VT101f and 0 on VT102f at the widest speech, 0 and 0 at the laugh; THROUGH 0 and PAST BACK 0 on both at both poses.
(V1) from each other eye, each pose: THROUGH on VT102f no more than on VT101f, and PAST BACK the same. (V2) the same for (P6).
(V3) nowhere do the cells of the mouth's inside touch a border of the box."""
import sys, hashlib, numpy as np
from scipy import ndimage as ndi
VH = "/dev/shm/mi/vh2"; LIT = "/dev/shm/mi/lit"; S = 4; BOX = (300, 330, 980, 719); H, W = BOX[3] - BOX[1] + 1, BOX[2] - BOX[0] + 1
FILES = (("VT101f", "/dev/shm/mi/vt101/VT101f/vince-head.film.glb", "80d6a64de552d63a"), ("VT102f", "/dev/shm/mi/vt102/VT102f/vince-head.film.glb", "20dd89b6b85da7e3"))
POSES = (("wide", "the widest speech", "rest", []), ("laugh", "the laugh's peak", "laugh", ["asthestill"]))
E0 = np.array([0, 1.25, 0.898]); AIM = np.array([-0.859, 1.23, 0.0]); F = AIM - E0; F /= np.linalg.norm(F); R = np.cross(F, [0, 1, 0]); R /= np.linalg.norm(R); UP = np.array([0, 1.0, 0])
EYES = (("E0", E0), ("R20", E0 + 0.20 * R), ("L20", E0 - 0.20 * R), ("U15", E0 + 0.15 * UP), ("D15", E0 - 0.15 * UP), ("IN30", E0 + 0.30 * F))
def apart(low):
    lab, ng = ndi.label(low, structure=np.ones((3, 3), bool))
    if not ng: return 0
    sz = np.bincount(lab.ravel())[1:]; return int((low & (lab != 1 + int(sz.argmax()))).sum())
def px(m): return m.reshape(H, S, W, S).any(axis=(1, 3))
# the count on made-up numbers, before any file is read
_a = np.zeros((6, 8), bool); assert apart(_a) == 0; _a[1, 1:4] = True; assert apart(_a) == 0; _a[2, 4] = True; assert apart(_a) == 0; _a[4, 6] = True; _a[5, 6] = True; assert apart(_a) == 2; _a[3, 5] = True; assert apart(_a) == 0
print("eyes102.py: the count gave the made-up numbers' own answers (none; one group 0; a px joined by its corner 0; a second group of 2 px 2; the two joined 0)")
src = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD = src[:src.index('print(f"==== {label}')]; KEY = "eye = np.array([0, 1.25, 0.898]);"; assert HEAD.count(KEY) == 1
for nm, glb, sh8 in FILES: sha = hashlib.sha256(open(glb, "rb").read()).hexdigest(); assert sha.startswith(sh8), f"{nm} reads {sha[:8]}"; print(f"eyes102.py: {nm} {sha[:8]}")
print("   the eyes (m): " + "; ".join(f"{e} ({p[0]:+.3f}, {p[1]:+.3f}, {p[2]:+.3f}), {np.linalg.norm(AIM - p):.3f} from the aim" for e, p in EYES))
res = {}
for pk, pn, pw, extra in POSES:
    for e, eye in EYES:
        Ks = {}
        for nm, glb, sh8 in FILES:
            n = {"EYE_": eye}; sys.argv = ["bar4s.py", "x", glb, f"{VH}/page_weights.{pw}.film.placed.json", f"{LIT}/shares_cull/{pk}.film.fitted.npz"] + extra; exec(HEAD.replace(KEY, "eye = np.array(EYE_, float);"), n)
            K, tid, zf, zs, zb = n["draw"](13.3, S, BOX); tq = np.where(tid >= 0, tid, 0); piece = (tid >= 0) & n["insideT"][tq]; thr = piece & (zs < 1e8) & (zs - zf <= 0.015); pb = piece & ~thr & (zb < zf)
            pc = px(piece); ys, xs = np.where(pc); cut = bool(len(ys)) and (xs.min() == 0 or xs.max() == W - 1 or ys.min() == 0 or ys.max() == H - 1); Ks[nm] = K
            res[(pk, e, nm)] = dict(thr=int(px(thr).sum()), pb=int(px(pb).sum()), p6=apart(px(K == 3)), low=int(px(K == 3).sum()), cut=cut, n=int(pc.sum()), ext=(BOX[0] + int(xs.min()), BOX[0] + int(xs.max()), BOX[1] + int(ys.min()), BOX[1] + int(ys.max())) if len(ys) else None)
            q = res[(pk, e, nm)]; print(f"   {pn}, {e}, {nm}: THROUGH {q['thr']} px, PAST BACK {q['pb']} px, (P6) {q['p6']} px apart from the row (of {q['low']} px with a cell of the lower teeth); the mouth's inside nearest on {q['n']} px, x {q['ext'][0]}..{q['ext'][1]}, y {q['ext'][2]}..{q['ext'][3]}{'; CUT BY THE BOX' if cut else ''}", flush=True)
        df = px(Ks["VT101f"] != Ks["VT102f"]); ys, xs = np.where(df); print(f"      beside: px with a cell whose part differs between the two files: {int(df.sum())}" + (f", x {BOX[0] + xs.min()}..{BOX[0] + xs.max()}, y {BOX[1] + ys.min()}..{BOX[1] + ys.max()}" if len(ys) else ""), flush=True)
g = lambda pk, e, nm, k: res[(pk, e, nm)][k]
v0 = g("wide", "E0", "VT101f", "p6") == 38 and g("wide", "E0", "VT102f", "p6") == 0 and g("laugh", "E0", "VT101f", "p6") == 0 and g("laugh", "E0", "VT102f", "p6") == 0 and all(g(pk, "E0", nm, k) == 0 for pk in ("wide", "laugh") for nm in ("VT101f", "VT102f") for k in ("thr", "pb"))
print(f"eyes102.py: (V0) the tool's check from E0 ((P6) 38 and 0 at the widest speech, 0 and 0 at the laugh; THROUGH and PAST BACK 0 eight times): {'MET' if v0 else 'NOT MET'}")
if v0:
    oth = [e for e, _ in EYES if e != "E0"]; b1 = [(pk, e, k) for pk in ("wide", "laugh") for e in oth for k in ("thr", "pb") if g(pk, e, "VT102f", k) > g(pk, e, "VT101f", k)]; b2 = [(pk, e) for pk in ("wide", "laugh") for e in oth if g(pk, e, "VT102f", "p6") > g(pk, e, "VT101f", "p6")]; b3 = [k for k, q in res.items() if q["cut"]]
    print(f"eyes102.py: (V1) THROUGH and PAST BACK on VT102f no more than on VT101f, 20 pairs: {'MET' if not b1 else 'NOT MET'}; pairs where VT102f reads more: {b1}")
    print(f"eyes102.py: (V2) (P6) on VT102f no more than on VT101f, 10 pairs: {'MET' if not b2 else 'NOT MET'}; pairs where VT102f reads more: {b2}")
    print(f"eyes102.py: (V3) no read cut by the box, 24 reads: {'MET' if not b3 else 'NOT MET'}; cut: {b3}")
else: print("eyes102.py: (V0) NOT MET: nothing else is judged; the tool is not mended and run again for this item")
print("eyes102.py: by the lay alone; no still from these eyes exists; VT102f stays as the lead ruled it whatever is read here")
