#!/usr/bin/env python3
"""d15.py (b5806/WORDS_d15.md and BARS_d15.md at 6bdcf2fa): the laugh's peak from D15 (0, 1.10, 0.898), VT102f 20dd89b6 and its base VT101f
80d6a64d, by the lay alone. bar4s.py's own head and draw, 13.3 degrees, 16 cells a px; the eye's place and, for D15, the box (x 300..980,
y 130..519: eyes102.py's box moved up 200 px) are all that is changed. THROUGH, PAST BACK and (P6) are counted by eyes102.py's own lines.
No draw, no build, no file changed; ONE run. Saves /dev/shm/mi/b5806/d15.npz (the parts and the THROUGH and PAST BACK cells of each file)."""
import sys, hashlib, numpy as np
from scipy import ndimage as ndi
VH = "/dev/shm/mi/vh2"; LIT = "/dev/shm/mi/lit"; S = 4; OLD = (300, 330, 980, 719); NEW = (300, 130, 980, 519)
FILES = (("VT101f", "/dev/shm/mi/vt101/VT101f/vince-head.film.glb", "80d6a64de552d63a"), ("VT102f", "/dev/shm/mi/vt102/VT102f/vince-head.film.glb", "20dd89b6b85da7e3"))
E0 = np.array([0, 1.25, 0.898]); D15 = E0 - 0.15 * np.array([0, 1.0, 0])
def apart(low):
    lab, ng = ndi.label(low, structure=np.ones((3, 3), bool))
    if not ng: return 0
    sz = np.bincount(lab.ravel())[1:]; return int((low & (lab != 1 + int(sz.argmax()))).sum())
src = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD = src[:src.index('print(f"==== {label}')]; KEY = "eye = np.array([0, 1.25, 0.898]);"; assert HEAD.count(KEY) == 1
for nm, glb, sh8 in FILES: sha = hashlib.sha256(open(glb, "rb").read()).hexdigest(); assert sha.startswith(sh8), f"{nm} reads {sha[:8]}"; print(f"d15.py: {nm} {sha[:8]}")
def lay(glb, eye, BOX):
    H, W = BOX[3] - BOX[1] + 1, BOX[2] - BOX[0] + 1; px = lambda m: m.reshape(H, S, W, S).any(axis=(1, 3))
    n = {"EYE_": eye}; sys.argv = ["bar4s.py", "x", glb, f"{VH}/page_weights.laugh.film.placed.json", f"{LIT}/shares_cull/laugh.film.fitted.npz", "asthestill"]; exec(HEAD.replace(KEY, "eye = np.array(EYE_, float);"), n)
    K, tid, zf, zs, zb = n["draw"](13.3, S, BOX); tq = np.where(tid >= 0, tid, 0); piece = (tid >= 0) & n["insideT"][tq]; thr = piece & (zs < 1e8) & (zs - zf <= 0.015); pb = piece & ~thr & (zb < zf)
    pc = px(piece); ys, xs = np.where(pc); cut = bool(len(ys)) and (xs.min() == 0 or xs.max() == W - 1 or ys.min() == 0 or ys.max() == H - 1)
    q = dict(thr=int(px(thr).sum()), thrc=int(thr.sum()), pb=int(px(pb).sum()), pbc=int(pb.sum()), p6=apart(px(K == 3)), low=int(px(K == 3).sum()), cut=cut, n=int(pc.sum()), pc=pc, K=K, thrm=thr, pbm=pb, tid=tid, kind=np.asarray(n["kind"]), ext=(BOX[0] + int(xs.min()), BOX[0] + int(xs.max()), BOX[1] + int(ys.min()), BOX[1] + int(ys.max())) if len(ys) else None)
    for key, m in (("THROUGH", thr), ("PAST BACK", pb)):
        if m.any():
            cy, cx = np.where(m); ids, cnt = np.unique(tid[m], return_counts=True); q[key] = f"{key} cells {int(m.sum())}, px x {BOX[0] + cx.min() // S}..{BOX[0] + cx.max() // S}, y {BOX[1] + cy.min() // S}..{BOX[1] + cy.max() // S}; on triangles " + ", ".join(f"{int(t)} (part {int(q['kind'][t])}, {int(c)} cells)" for t, c in zip(ids, cnt))
    return q
def line(tag, q): print(f"   {tag}: THROUGH {q['thr']} px, PAST BACK {q['pb']} px, (P6) {q['p6']} px apart from the row (of {q['low']} px with a cell of the lower teeth); the mouth's inside nearest on {q['n']} px, x {q['ext'][0]}..{q['ext'][1]}, y {q['ext'][2]}..{q['ext'][3]}{'; CUT BY THE BOX' if q['cut'] else ''}", flush=True); [print("      " + q[k]) for k in ("THROUGH", "PAST BACK") if k in q]
q0 = lay(FILES[1][1], E0, OLD); line("the laugh's peak, E0, VT102f, the old box", q0); d0 = q0["thr"] == 0 and q0["pb"] == 0 and q0["p6"] == 0
print(f"d15.py: (D0) from E0 with the old box, VT102f: THROUGH 0, PAST BACK 0, (P6) 0: {'MET' if d0 else 'NOT MET'} ({q0['thr']}, {q0['pb']}, {q0['p6']})")
if not d0: print("d15.py: (D0) NOT MET: nothing else is judged; the tool is not mended and run again"); sys.exit(0)
res = {}; keep = {}
for nm, glb, sh8 in FILES:
    q = lay(glb, D15, NEW); res[nm] = q; line(f"the laugh's peak, D15, {nm}, the box x {NEW[0]}..{NEW[2]}, y {NEW[1]}..{NEW[3]}", q); q["old"] = int(q["pc"][OLD[1] - NEW[1]:].sum()); print(f"      of them in the old box's rows (y 330..519): {q['old']} px")
    keep[nm + "_K"] = q["K"]; keep[nm + "_thr"] = q["thrm"]; keep[nm + "_pb"] = q["pbm"]
np.savez_compressed("/dev/shm/mi/b5806/d15.npz", **keep)
d1 = all(res[nm]["old"] == 18596 for nm in res); print(f"d15.py: (D1) the new lay's px of the mouth's inside in y 330..519, 18,596 on each file: {'MET' if d1 else 'NOT MET'} ({res['VT101f']['old']}, {res['VT102f']['old']})")
if not d1: print("d15.py: (D1) NOT MET: nothing else is judged; the tool is not mended and run again"); sys.exit(0)
a, b = res["VT101f"], res["VT102f"]
print(f"d15.py: (V3) the mouth's inside touches no border of the box: {'MET' if not (a['cut'] or b['cut']) else 'NOT MET'} (VT101f y {a['ext'][2]}..{a['ext'][3]}, VT102f y {b['ext'][2]}..{b['ext'][3]}; the box y {NEW[1]}..{NEW[3]})")
print(f"d15.py: (V1) THROUGH and PAST BACK on VT102f no more than on VT101f: {'MET' if b['thr'] <= a['thr'] and b['pb'] <= a['pb'] else 'NOT MET'} (THROUGH {a['thr']} / {b['thr']}, PAST BACK {a['pb']} / {b['pb']})")
print(f"d15.py: (V2) (P6) on VT102f no more than on VT101f: {'MET' if b['p6'] <= a['p6'] else 'NOT MET'} ({a['p6']} / {b['p6']})")
df = (a["K"] != b["K"]).reshape(NEW[3] - NEW[1] + 1, S, NEW[2] - NEW[0] + 1, S).any(axis=(1, 3)); print(f"      beside: px with a cell whose part differs between the two files: {int(df.sum())}")
print("d15.py: by the lay alone; no still from this eye exists; VT102f stays as the lead ruled it whatever is read here")
