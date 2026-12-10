#!/usr/bin/env python3
"""seat102.py (b5806/WORDS_seat.md at 1fa0bba4): the rows of my list the lay can read, from my draws' eye E0 (0, 1.25, 0.898) and from the code's
own seat eye C (0, 1.20, 0.90). By files and the lay alone: no draw, no build, no file changed; ONE run. The lay is bar4s.py's own head and draw
(close view 13.3 degrees, 16 cells a px; the seat's size 70 degrees, 64 cells a px, the shares' box); the ONE thing changed is the eye's place (the
aim stays (-0.859, 1.23, 0)). THROUGH and PAST BACK: bar4s.py's own words, as px with one such cell or more. (P6): gate_p6.py's count as in
eyes102.py: px with a cell of the lower teeth that are not of the greatest group of such px (8 neighbours).
One taller raster is laid (y 290..719); the judged read is its rows from y 330 down (the old box x 300..980, y 330..719). Check (C0): WORDS_seat.md.
Kept for a picture, in shared memory alone: /dev/shm/mi/b5806/seat102.npz."""
import sys, hashlib, numpy as np
from scipy import ndimage as ndi
VH = "/dev/shm/mi/vh2"; LIT = "/dev/shm/mi/lit"; S = 4; BOXT = (300, 290, 980, 719); TOP = (330 - BOXT[1]) * S; W = BOXT[2] - BOXT[0] + 1
FILES = (("VT101f", "/dev/shm/mi/vt101/VT101f/vince-head.film.glb", "80d6a64de552d63a", "film"), ("VT102f", "/dev/shm/mi/vt102/VT102f/vince-head.film.glb", "20dd89b6b85da7e3", "film"), ("rough", "/dev/shm/mi/vt95/ctl/vince-head.rough.glb", "ad91a0d7", "rough"))
POSES = (("wide", "the widest speech", "rest", []), ("laugh", "the laugh's peak", "laugh", ["asthestill"]))
E0 = np.array([0, 1.25, 0.898]); C = np.array([0, 1.20, 0.90]); AIM = np.array([-0.859, 1.23, 0.0]); EYES = (("E0", E0), ("C", C))
def apart(low):
    lab, ng = ndi.label(low, structure=np.ones((3, 3), bool))
    if not ng: return 0
    sz = np.bincount(lab.ravel())[1:]; return int((low & (lab != 1 + int(sz.argmax()))).sum())
def px(m, s=S): return m.reshape(m.shape[0] // s, s, m.shape[1] // s, s).any(axis=(1, 3))
_a = np.zeros((6, 8), bool); assert apart(_a) == 0; _a[1, 1:4] = True; assert apart(_a) == 0; _a[2, 4] = True; assert apart(_a) == 0; _a[4, 6] = True; _a[5, 6] = True; assert apart(_a) == 2; _a[3, 5] = True; assert apart(_a) == 0
print("seat102.py: the count gave the made-up numbers' own answers (none; one group 0; a px joined by its corner 0; a second group of 2 px 2; the two joined 0)")
src = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD = src[:src.index('print(f"==== {label}')]; KEY = "eye = np.array([0, 1.25, 0.898]);"; assert HEAD.count(KEY) == 1
for nm, glb, sh8, tier in FILES: sha = hashlib.sha256(open(glb, "rb").read()).hexdigest(); assert sha.startswith(sh8), f"{nm} reads {sha[:8]}"; print(f"seat102.py: {nm} {sha[:16]} ({tier})")
print("   the eyes (m): " + "; ".join(f"{e} ({p[0]:+.3f}, {p[1]:+.3f}, {p[2]:+.3f}), {np.linalg.norm(AIM - p):.3f} from the aim" for e, p in EYES) + f"; C stands {np.linalg.norm(C - E0) * 1000:.1f} mm from E0")
def counts(K, piece, thr, pb, y0):
    pc = px(piece); ys, xs = np.where(pc); cut = bool(len(ys)) and (xs.min() == 0 or xs.max() == pc.shape[1] - 1 or ys.min() == 0 or ys.max() == pc.shape[0] - 1)
    return dict(thr=int(px(thr).sum()), pb=int(px(pb).sum()), p6=apart(px(K == 3)), low=int(px(K == 3).sum()), n=int(pc.sum()), cut=cut, ext=(BOXT[0] + int(xs.min()), BOXT[0] + int(xs.max()), y0 + int(ys.min()), y0 + int(ys.max())) if len(ys) else None)
res = {}; keep = {}
for pk, pn, pw, extra in POSES:
    for nm, glb, sh8, tier in FILES:
        for e, eye in EYES:
            shares = f"{LIT}/shares_cull/{pk}.{tier}.fitted.npz"; n = {"EYE_": eye}; sys.argv = ["bar4s.py", "x", glb, f"{VH}/page_weights.{pw}.{tier}.placed.json", shares] + extra; exec(HEAD.replace(KEY, "eye = np.array(EYE_, float);"), n)
            K, tid, zf, zs, zb = n["draw"](13.3, S, BOXT); tq = np.where(tid >= 0, tid, 0); piece = (tid >= 0) & n["insideT"][tq]; thr = piece & (zs < 1e8) & (zs - zf <= 0.015); pb = piece & ~thr & (zb < zf)
            q = counts(K[TOP:], piece[TOP:], thr[TOP:], pb[TOP:], 330); qt = counts(K, piece, thr, pb, BOXT[1])
            bx = tuple(int(v) for v in np.load(shares)["box"]); K7, tid7, zf7, zs7, zb7 = n["draw"](70, 8, bx); in7 = (tid7 >= 0) & n["insideT"][np.where(tid7 >= 0, tid7, 0)]; t7 = in7 & (zs7 < 1e8) & (zs7 - zf7 <= 0.015); p7 = px(in7, 8); y7, x7 = np.where(p7)
            q["s_thr"] = int(px(t7, 8).sum()); q["s_area"] = float(t7.sum() / 64); q["s_cut"] = bool(len(y7)) and (x7.min() == 0 or x7.max() == p7.shape[1] - 1 or y7.min() == 0 or y7.max() == p7.shape[0] - 1); q["tall"] = qt; res[(pk, nm, e)] = q
            print(f"   {pn}, {nm}, {e}: THROUGH {q['thr']} px, PAST BACK {q['pb']} px, (P6) {q['p6']} px apart from the row (of {q['low']} px with a cell of the lower teeth); the mouth's inside nearest on {q['n']} px, x {q['ext'][0]}..{q['ext'][1]}, y {q['ext'][2]}..{q['ext'][3]}{'; CUT BY THE OLD BOX' if q['cut'] else ''}; at the seat's size (box x {bx[0]}..{bx[2]}, y {bx[1]}..{bx[3]}) THROUGH on {q['s_thr']} px ({q['s_area']:.2f} px in area){'; the mouth touches that box' if q['s_cut'] else ''}", flush=True)
            if q["cut"]: print(f"      beside, the taller raster (y {BOXT[1]}..{BOXT[3]}), judged by no bar: THROUGH {qt['thr']} px, PAST BACK {qt['pb']} px, (P6) {qt['p6']} px (of {qt['low']}); the mouth's inside on {qt['n']} px, y {qt['ext'][2]}..{qt['ext'][3]}{'; CUT BY THE TALLER RASTER TOO' if qt['cut'] else ''}", flush=True)
            if (pk, nm) in (("laugh", "rough"), ("wide", "VT101f")): keep[f"{pk}_{nm}_{e}_K"] = K[TOP:].copy(); keep[f"{pk}_{nm}_{e}_thr"] = thr[TOP:].copy()
np.savez_compressed("/dev/shm/mi/b5806/seat102.npz", **keep)
g = lambda pk, nm, e, k: res[(pk, nm, e)][k]; film = ("VT101f", "VT102f")
c0 = all(g(pk, nm, "E0", k) == 0 for pk in ("wide", "laugh") for nm in film for k in ("thr", "pb")) and g("wide", "VT101f", "E0", "p6") == 38 and g("wide", "VT102f", "E0", "p6") == 0 and g("laugh", "VT101f", "E0", "p6") == 0 and g("laugh", "VT102f", "E0", "p6") == 0 and g("laugh", "rough", "E0", "thr") == 16 and g("laugh", "rough", "E0", "s_thr") == 3 and g("wide", "rough", "E0", "thr") == 0
print(f"seat102.py: (C0) from E0 the record again (film THROUGH and PAST BACK 0 eight times; (P6) 38 and 0 at the widest speech, 0 and 0 at the laugh; the rough at the laugh THROUGH 16 px close and 3 px at the seat's size, 0 at the widest speech): {'MET' if c0 else 'NOT MET'}")
if not c0: print("seat102.py: (C0) NOT MET: nothing from C is judged; the tool is not mended and run again"); sys.exit(0)
r151 = g("wide", "rough", "E0", "p6") == 151; r25 = g("laugh", "rough", "E0", "p6") == 25
print(f"seat102.py: the rough's lower row from E0 by this count: the widest speech {g('wide', 'rough', 'E0', 'p6')} px (the record's 151: {'the same, the row is read' if r151 else 'NOT the same: the row is not read by this tool'}); the laugh {g('laugh', 'rough', 'E0', 'p6')} px (the record's 25: {'the same, the row is read' if r25 else 'NOT the same: the row is not read by this tool'})")
def row(name, pk, nm, k, read=True):
    a, b = g(pk, nm, "E0", k), g(pk, nm, "C", k); cutc = g(pk, nm, "C", "s_cut" if k == "s_thr" else "cut")
    if not read: w = "not read by this tool"
    elif cutc: w = "NO READ from C (cut by the box)"
    elif (a == 0) != (b == 0): w = "CHANGES SIDE"
    elif a == b: w = "the same number, the same side"
    else: w = f"the same side, the number {'grows' if b > a else 'shrinks'}"
    print(f"   {name}: from E0 {a} px; from C {b} px: {w}"); return w
print("seat102.py: ROW BY ROW (the count is 0 or above 0; no bar is worded again)"); ws = []
for nm in film:
    for pk, pn in (("wide", "the widest speech"), ("laugh", "the laugh's peak")):
        for k, kn in (("thr", "bar 4, THROUGH"), ("pb", "bar 4, PAST BACK"), ("p6", "(P6), px of the lower teeth apart from the row"), ("s_thr", "THROUGH at the seat's size")): ws.append(row(f"film {nm}, {pn}, {kn}", pk, nm, k))
for pk, pn in (("wide", "the widest speech"), ("laugh", "the laugh's peak")):
    for k, kn in (("thr", "bar 4, THROUGH"), ("pb", "bar 4, PAST BACK"), ("s_thr", "THROUGH at the seat's size")): ws.append(row(f"the carried rough ad91a0d7, {pn}, {kn}", pk, "rough", k))
ws.append(row("the carried rough ad91a0d7, the widest speech, the lower row's px apart from the row", "wide", "rough", "p6", r151)); ws.append(row("the carried rough ad91a0d7, the laugh's peak, the lower row's px apart from the row", "laugh", "rough", "p6", r25))
print(f"seat102.py: of {len(ws)} rows: {sum(w == 'CHANGES SIDE' for w in ws)} change side; {sum(w.startswith('the same number') for w in ws)} read the same number; {sum(w.startswith('the same side, the number') for w in ws)} keep their side with another number; {sum(w.startswith('NO READ') for w in ws)} no read; {sum(w.startswith('not read') for w in ws)} not read by this tool")
print("seat102.py: by the lay alone; no still from C exists; no bar is moved and no row is struck by this read")
