#!/usr/bin/env python3
# faces_through.py (B5567 (2), third read, beside it; a SUM by files, no draw, no bar): for each of Vince's 117 faces that lay viseme_aa, at its widest
# frame, whether the lining is nearest BEFORE the showing skin (a lining cell nearest with showing skin behind it on the same cell) on the px around
# the triangles that hold row 24259 (their bounds and 3 px more), in the base (30fd4eeb) and in the made file VT96f (fa3640d3), close (13.3 degrees,
# 4 x 4 cells a px) and from the seat (70 degrees, 8 x 8 cells a px). wallsum.py's own lay and names, as faces_sum.py uses them.
# The control: the widest speech, where bar4s.py read 7 px close (1.7 px in area, 1 half or more) and 2 px at the seat on the base and 0 and 0 on VT96f.
# Bar 4's line (B5522) names the widest speech and the laugh's peak alone; no bar is written here for the other faces: the counts are printed.
#   python3 faces_through.py <faces_aa.json> <out json>
import sys, json, numpy as np
fj, oj = sys.argv[1:3]
W = "/home/user/workspace/VR-Poker/pipeline/mouth/trials/b5545/wall/wallsum.py"; src = open(W).read().split("def read(P, say):")[0]
sys.argv = ["wallsum.py", "/dev/shm/mi/vt96/made/vince-head.film.glb", "/dev/shm/mi/vh2/page_weights.rest.film.placed.json", "asthestill", "viseme_aa", "--loop", "74"]; exec(src)
gb = M.load("/dev/shm/mi/vt94/made/vince-head.film.glb"); Q = 24259; tri = np.nonzero((T == Q).any(1))[0]; rest = dict(d["shapes"]); rows = np.unique(T[tri])
def proj(P, fov):
    Pw = P @ Mw[:3, :3].T + Mw[:3, 3]; v = Pw - eye; Z = v @ f; t = math.tan(math.radians(fov) / 2)
    return (v @ r / Z / (t * 1280 / 720) + 1) / 2 * 1280, (1 - v @ u / Z / t) / 2 * 720
def one(w):
    Pm = M.posed(g, w); Pb = M.posed(gb, w); res = {}
    for nm, fov, S in (("close", 13.3, 4), ("seat", 70, 8)):
        xs = np.concatenate([proj(P, fov)[0][rows] for P in (Pm, Pb)]); ys = np.concatenate([proj(P, fov)[1][rows] for P in (Pm, Pb)])
        box = (max(int(np.floor(xs.min())) - 3, 0), max(int(np.floor(ys.min())) - 3, 0), min(int(np.ceil(xs.max())) + 3, 1279), min(int(np.ceil(ys.max())) + 3, 719))
        for tag, P in (("made", Pm), ("base", Pb)):
            K, tid, zf, zs, zb = lay(P, fov, S, box); th = (K == 6) & (zs < 1e8); C = th.reshape(th.shape[0] // S, S, th.shape[1] // S, S).sum((1, 3)); mine = th & np.isin(tid, tri)
            res[nm + "." + tag] = {"px": int((C > 0).sum()), "area": round(float(C.sum()) / S / S, 2), "half": int((C >= S * S // 2).sum()), "ofRow": int(mine.sum()), "cells": int(th.sum()), "mm": round(float((zs[th] - zf[th]).max() * 1000), 2) if th.any() else 0.0}
    return res
def line(tag, q): return f"{tag}: " + "; ".join(f"{k.replace('.', ' ')} {q[k]['px']} px ({q[k]['area']} in area, {q[k]['half']} half or more, at most {q[k]['mm']} mm before the skin, {q[k]['ofRow']} of {q[k]['cells']} cells on row 24259's triangles)" for k in ("close.base", "close.made", "seat.base", "seat.made"))
c = one({**rest, "viseme_aa": 1.0, "jawOpen": 0.749}); print(line("CONTROL the widest speech (bar4s.py: base 7 px close, 1.7 in area, 1 half or more, 2 px at the seat; VT96f 0 and 0)", c))
F = json.load(open(fj)); res = []
for x in F:
    q = one({**rest, **x["weights"]}); q.update(id=x["id"], frame=x["frame"], viseme_aa=x["viseme_aa"], jawOpen=x["jawOpen"]); res.append(q)
json.dump({"control": c, "faces": res}, open(oj, "w"))
for k, nm in (("close.base", "close, the base"), ("close.made", "close, VT96f"), ("seat.base", "the seat, the base"), ("seat.made", "the seat, VT96f")):
    v = [q[k] for q in res]; print(f"{nm}: faces with the lining before the skin on any px: {sum(a['px'] > 0 for a in v)} of {len(v)}; on a half px or more: {sum(a['half'] > 0 for a in v)}; greatest {max(a['px'] for a in v)} px, {max(a['area'] for a in v)} px in area, {max(a['mm'] for a in v)} mm")
print(f"faces where VT96f has more px than the base, close: {sum(q['close.made']['px'] > q['close.base']['px'] for q in res)}; more area: {sum(q['close.made']['area'] > q['close.base']['area'] for q in res)}; from the seat, more px: {sum(q['seat.made']['px'] > q['seat.base']['px'] for q in res)}; more area: {sum(q['seat.made']['area'] > q['seat.base']['area'] for q in res)}")
res.sort(key=lambda q: (-q["close.made"]["area"], -q["close.base"]["area"]))
for q in res:
    if q["close.base"]["px"] or q["close.made"]["px"] or q["seat.base"]["px"] or q["seat.made"]["px"]: print(line(f"{q['id']} frame {q['frame']} (viseme_aa {q['viseme_aa']:.3f}, jawOpen {q['jawOpen']:.3f})", q))
