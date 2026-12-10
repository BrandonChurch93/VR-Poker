#!/usr/bin/env python3
# faces_sum.py (B5567 (2), third read, by SUM for every face): for each of Vince's performance files that lays viseme_aa (faces_aa.py's list), at its
# widest frame, the made film file VT96f (fa3640d3) and its base (30fd4eeb) are laid by wallsum.py's own lay (its source, word for word, up to
# `def read`; bar4s.py's camera and names), close (13.3 degrees, 4 x 4 cells a px) and from the seat (70 degrees, 8 x 8 cells a px), and the px are
# counted on which the two lays differ: a px is counted when any of its cells has a different nearest triangle in the two lays, or a nearest depth
# that differs by more than 1e-7 m. The lay is made on the px around the triangles that hold row 24259 in either file (their bounds and 3 px more);
# by (g1) no other row differs, so no px beyond them can differ in a lay. The face = the page's rest weights and the file's weights of that frame
# over them (as the widest speech is laid). The mouth's box: close x 300..980, y 330..719; the seat x 595..695, y 345..410 (the widest speech's mask box).
# The control: the widest speech (viseme_aa 1.0, jawOpen 0.749) is laid first, beside count.py's forecast (62 px close, 7 px at the seat).
# A SUM, no draw: it says where a lit px CAN differ by which triangle is seen; the lit draw of the widest speech read 7 px of these 62 over 2 of 255.
#   python3 faces_sum.py <faces_aa.json> <out json>
import sys, json, numpy as np
fj, oj = sys.argv[1:3]
W = "/home/user/workspace/VR-Poker/pipeline/mouth/trials/b5545/wall/wallsum.py"; src = open(W).read().split("def read(P, say):")[0]
sys.argv = ["wallsum.py", "/dev/shm/mi/vt96/made/vince-head.film.glb", "/dev/shm/mi/vh2/page_weights.rest.film.placed.json", "asthestill", "viseme_aa", "--loop", "74"]; exec(src)
gb = M.load("/dev/shm/mi/vt94/made/vince-head.film.glb"); assert (gb["head"]["T"] == T).all(); Q = 24259; tri = np.nonzero((T == Q).any(1))[0]; rest = dict(d["shapes"])
dr = np.abs(g["head"]["P"] - gb["head"]["P"]).max(1); print(f"rows that differ at rest between the two files: {int((dr > 0).sum())}; names of the head's shapes that hold vince_toothpickBite: {'vince_toothpickBite' in h['names']}; shapes of the head: {len(h['names'])}")
def proj(P, fov):
    Pw = P @ Mw[:3, :3].T + Mw[:3, 3]; v = Pw - eye; Z = v @ f; t = math.tan(math.radians(fov) / 2)
    return (v @ r / Z / (t * 1280 / 720) + 1) / 2 * 1280, (1 - v @ u / Z / t) / 2 * 720
VIEWS = (("close", 13.3, 4, (300, 330, 980, 719)), ("seat", 70, 8, (595, 345, 695, 410)))
def one(w):
    Pm = M.posed(g, w); Pb = M.posed(gb, w); mv = np.linalg.norm(Pm - Pb, axis=1); res = {"rowsMoved": int((mv > 1e-9).sum()), "mm": float(mv.max() * 1000)}
    for nm, fov, S, mb in VIEWS:
        rows = np.unique(T[tri]); xs = np.concatenate([proj(P, fov)[0][rows] for P in (Pm, Pb)]); ys = np.concatenate([proj(P, fov)[1][rows] for P in (Pm, Pb)])
        box = (max(int(np.floor(xs.min())) - 3, 0), max(int(np.floor(ys.min())) - 3, 0), min(int(np.ceil(xs.max())) + 3, 1279), min(int(np.ceil(ys.max())) + 3, 719))
        a = lay(Pm, fov, S, box); b = lay(Pb, fov, S, box); ch = (a[1] != b[1]) | (np.abs(a[2] - b[2]) > 1e-7); hit = np.isin(a[1], tri) | np.isin(b[1], tri)
        C = ch.reshape(ch.shape[0] // S, S, ch.shape[1] // S, S).sum((1, 3)); H = hit.reshape(C.shape[0], S, C.shape[1], S).sum((1, 3)); yy, xx = np.nonzero(C > 0); xx = xx + box[0]; yy = yy + box[1]
        out = (xx < mb[0]) | (xx > mb[2]) | (yy < mb[1]) | (yy > mb[3])
        res[nm] = {"px": int(len(xx)), "area": round(float(C.sum()) / S / S, 2), "seenPx": int((H > 0).sum()), "outside": int(out.sum()), "x": [int(xx.min()), int(xx.max())] if len(xx) else None, "y": [int(yy.min()), int(yy.max())] if len(xx) else None}
    return res
def line(tag, q): return f"{tag}: row 24259 moved {q['mm']:.4f} mm ({q['rowsMoved']} rows moved); " + "; ".join(f"{nm} {q[nm]['px']} px differ ({q[nm]['area']} px in area; one of its triangles nearest on {q[nm]['seenPx']} px)" + (f", x {q[nm]['x'][0]}..{q[nm]['x'][1]}, y {q[nm]['y'][0]}..{q[nm]['y'][1]}" if q[nm]['x'] else "") + f", outside the mouth's box {q[nm]['outside']}" for nm in ("close", "seat"))
c = one({**rest, "viseme_aa": 1.0, "jawOpen": 0.749}); print(line("CONTROL the widest speech (count.py forecast 62 px close, 7 px at the seat)", c))
F = json.load(open(fj)); res = []
for x in F:
    q = one({**rest, **x["weights"]}); q.update(id=x["id"], frame=x["frame"], viseme_aa=x["viseme_aa"], jawOpen=x["jawOpen"]); res.append(q)
json.dump({"control": c, "faces": res}, open(oj, "w"))
res.sort(key=lambda q: (-q["close"]["px"], -q["seat"]["px"]))
print(f"faces laid: {len(res)}; with a px outside the mouth's box, close: {sum(q['close']['outside'] > 0 for q in res)}; from the seat: {sum(q['seat']['outside'] > 0 for q in res)}")
print(f"px that differ close: greatest {max(q['close']['px'] for q in res)}, least {min(q['close']['px'] for q in res)}, faces with 0: {sum(q['close']['px'] == 0 for q in res)}; from the seat: greatest {max(q['seat']['px'] for q in res)}, least {min(q['seat']['px'] for q in res)}, faces with 0: {sum(q['seat']['px'] == 0 for q in res)}")
for q in res: print(line(f"{q['id']} frame {q['frame']} (viseme_aa {q['viseme_aa']:.3f}, jawOpen {q['jawOpen']:.3f})", q))
