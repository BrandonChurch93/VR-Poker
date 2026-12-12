#!/usr/bin/env python3
# gap6_b6649.py (B6649 (b), (c)), by sum, no draw, no make; WORDS_b6649.md pushed first. (b) the smallest step of the rough tier's depth store
# (24 bits by file: three 0.185.0 gives a target with depthBuffer true and no depthTexture DEPTH_COMPONENT24; near 0.05, far 60) at the mouth's
# distance from each eye, in mm. (c) at each of the six cells, along the eye's line through the px, the gap between the skin and the painted
# part, in mm and in depth steps. The lay is face6_b6596.py's own (its lines 7 to 31 stand below as they were): the rough head's file, the page's
# printed weights and matrixWorld at frame 46 (b6537's probe) and an eye MADE from setCamera's arguments (made, not read from the page).
# Only triangles that face the eye are counted as drawn (the head's material and the paint are one-sided), unless a line says "facing away".
import json, struct, math, numpy as np
GLB = "/dev/shm/mi/b6374/draw/vince_tip.rough.glb"; W = 1080; MISS = 1.21; GREAT = 5.39
CELLS = [("c2_seat_r20", 504, 545, 3990, 1755, 1744), ("c3_seat_l20", 497, 527, 1535, 68, 1712), ("c3_seat_l20", 502, 562, 2556, 122, 120),
         ("c3_seat_l20", 528, 556, 1559, 1784, 1757), ("c3_seat_l20", 529, 526, 2554, 49, 75), ("c4_draws_seat", 540, 566, 1566, 1790, 1695)]
PN = {0: "skin", 1: "upper teeth", 2: "lower teeth", 3: "tongue", 4: "gums", 5: "lining", 6: "hair", 7: "brow"}
def say(s): print("face6_b6596.py | " + s)
r74 = json.load(open("/dev/shm/mi/b6374/draw/print.json")); pr = json.load(open("/dev/shm/mi/b6537/draw/probe.json"))
b = open(GLB, "rb").read(); clen = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + clen]); bin0 = 20 + clen + 8; CT = {5121: "u1", 5123: "<u2", 5125: "<u4", 5126: "<f4"}
def view(vi, dt, n, off=0): v = j["bufferViews"][vi]; assert not v.get("byteStride"); return np.frombuffer(b, dt, n, bin0 + v.get("byteOffset", 0) + off)
def acc(i, w):
    a = j["accessors"][i]; n = a["count"]; dt = CT[a["componentType"]]
    out = view(a["bufferView"], dt, n * w, a.get("byteOffset", 0)).reshape(-1, w).copy() if "bufferView" in a else np.zeros((n, w), dt)
    if "sparse" in a:
        sp = a["sparse"]; ix = view(sp["indices"]["bufferView"], CT[sp["indices"]["componentType"]], sp["count"], sp["indices"].get("byteOffset", 0))
        out[ix] = view(sp["values"]["bufferView"], dt, sp["count"] * w, sp["values"].get("byteOffset", 0)).reshape(-1, w)
    return out
d = [x for x in pr["draws"] if x["name"] == "head"][0]; m = [x for x in j["meshes"] if x.get("name") == "head"][0]; p = m["primitives"][0]
R32 = acc(p["attributes"]["POSITION"], 3); R0 = R32.astype(float); TR = acc(p["indices"], 1).ravel().astype(np.int64).reshape(-1, 3); assert len(R0) == d["points"]
M = np.array(d["matrixWorld"], float).reshape(4, 4).T; names = m["extras"]["targetNames"]; MOVE = np.zeros_like(R0); used = 0
for k, tg in enumerate(p["targets"]):
    w = float(d["weights"].get(names[k], 0.0))
    if w != 0: MOVE += acc(tg["POSITION"], 3).astype(float) * w; used += 1
part = np.rint(acc(p["attributes"]["_PART"], 1).ravel()).astype(int)
tp = np.where((part[TR[:, 0]] == part[TR[:, 1]]) & (part[TR[:, 1]] == part[TR[:, 2]]), part[TR[:, 0]], -2); KIND = np.array([PN.get(int(k), "mixed") for k in tp]); SKIN = tp == 0
V = (R0 + MOVE) @ M[:3, :3].T + M[:3, 3]; A, B, C = V[TR[:, 0]], V[TR[:, 1]], V[TR[:, 2]]; NRM = np.cross(B - A, C - A); det = float(np.linalg.det(M[:3, :3])); sgn = 1.0 if det > 0 else -1.0

def say(s): print("gap6_b6649.py | " + s)
NEAR, FAR = 0.05, 60.0; STEPS = 2 ** 24 - 1
def dep(z): return FAR / (FAR - NEAR) * (1 - NEAR / z)            # the store's number: 0 at near, 1 at far
def step_mm(z): return z * z * (FAR - NEAR) / (NEAR * FAR) / STEPS * 1000
PARTOF = {(504, 545): 5, (497, 527): 5, (502, 562): 5, (528, 556): 2, (529, 526): 1, (540, 566): 2}
SUB = [("the px's middle", .5, .5), ("place a", .375, .125), ("place b", .875, .375), ("place c", .125, .625), ("place d", .625, .875)]
AIM = np.array(r74["setup"]["aim"], float); T70 = math.tan(math.radians(70) / 2); E1 = B - A; E2 = C - A
def cam(eye): f = AIM - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); return f, r, np.cross(r, f)
def hits(eye, f, r, u, X, Y):
    d = f + r * (T70 * (2 * X / W - 1)) + u * (T70 * (1 - 2 * Y / W))     # its part along f is 1, so a hit's s is the depth along the eye's own axis, in m
    pv = np.cross(d, E2); det = (E1 * pv).sum(1); ok = np.abs(det) > 1e-18; inv = np.where(ok, 1 / np.where(ok, det, 1), 0)
    tv = eye - A; uu = (tv * pv).sum(1) * inv; qv = np.cross(tv, E1); vv = (qv @ d) * inv; s = (E2 * qv).sum(1) * inv
    return ok & (uu >= 0) & (vv >= 0) & (uu + vv <= 1) & (s > NEAR), s
def near(mask, s):
    if not mask.any(): return None
    i = np.where(mask)[0]; k = i[np.argmin(s[i])]; return int(k), float(s[k])
say(f"(b) the store: 24 bits, {STEPS:,} steps between near {NEAR} m and far {FAR:g} m; not turned about, not a logarithm (by file). One step at depth z is z*z*(far-near)/(near*far)/{STEPS:,}.")
say(f"(b) the mouth's middle (the middle of the rows of parts 1 and 2, the draws' aim) stands at {AIM.tolist()}")
for key, eye in (("c1_seat, the seat's eye", [0, 1.2, 0.9]), ("c2_seat_r20", [0.1471, 1.2, 0.7645]), ("c3_seat_l20", [-0.1471, 1.2, 1.0355]), ("c4_draws_seat and c5_draws_close, the draws' eye (c5 is the close camera: the same eye at 13.313 degrees)", [0, 1.25, 0.898])):
    z = float(np.linalg.norm(AIM - np.array(eye, float))); say(f"(b) {key} {eye}: the mouth's middle {z:.4f} m off, straight ahead; one step there {step_mm(z):.6f} mm; 1 mm there is {1 / step_mm(z):.0f} steps. The step does not turn on the field of view.")
tally = {"mid_skin": 0, "part_under": 0, "mid_behind": 0, "near2": 0, "lt1": 0}
for n, (key, x, y, T, na, nb) in enumerate(CELLS, 1):
    eye = np.array([c for c in r74["cells"] if c["key"] == key][0]["eye"], float); f, r, u = cam(eye); F = ((NRM * (eye - A)).sum(1) * sgn) > 0; P = PARTOF[(x, y)]
    say(f"CELL {n}: {key} px ({x}, {y}), the painted part {PN[P]}. The eye {eye.tolist()} is MADE, not read from the page; every line of this cell rests on it.")
    for name, dx, dy in SUB:
        h, s = hits(eye, f, r, u, x + dx, y + dy); hf = h & F; first = near(hf, s); sk = near(hf & (tp == 0), s); pa = near(hf & (tp == P), s); pe = near(h & (tp == P), s); mx = near(hf & (tp == -2), s)
        line = f"  {name} ({x + dx:.3f}, {y + dy:.3f}): triangles under it {int(h.sum())} ({int(hf.sum())} facing the eye); the nearest facing the eye: " + (f"triangle {first[0]} ({KIND[first[0]]}) at {first[1]:.6f} m" if first else "none")
        if sk: line += f"; the nearest skin {sk[0]} at {sk[1]:.6f} m (one step there {step_mm(sk[1]):.6f} mm)"
        else: line += "; no skin under it"
        if pa and sk: g = (pa[1] - sk[1]) * 1000; st = (dep(pa[1]) - dep(sk[1])) * STEPS; line += f"; the nearest {PN[P]} facing the eye {pa[0]} at {pa[1]:.6f} m: it lies {abs(g):.4f} mm {'BEHIND' if g > 0 else 'IN FRONT OF'} the skin, {abs(st):.1f} steps"
        elif pa: line += f"; the nearest {PN[P]} facing the eye {pa[0]} at {pa[1]:.6f} m"
        else: line += f"; no {PN[P]} facing the eye under it" + (f" (one facing away: {pe[0]} at {pe[1]:.6f} m)" if pe else " (none of either side)")
        if mx: line += f"; the nearest mixed triangle facing the eye {mx[0]} at {mx[1]:.6f} m"
        say(line)
        if name == "the px's middle":
            tally["mid_skin"] += bool(first and tp[first[0]] == 0)
            if pa and sk and pa[1] > sk[1]: tally["mid_behind"] += 1
    under = False; rows = []
    for py in range(y - 3, y + 4):
        for px in range(x - 3, x + 4):
            for name, dx, dy in SUB[1:]:
                h, s = hits(eye, f, r, u, px + dx, py + dy); hf = h & F; sk = near(hf & (tp == 0), s); pa = near(hf & (tp == P), s)
                if pa and px == x and py == y: under = True
                if pa: rows.append((px, py, name, math.hypot(px + dx - x - .5, py + dy - y - .5), (pa[1] - sk[1]) * 1000 if sk else None, (dep(pa[1]) - dep(sk[1])) * STEPS if sk else None, pa[0], sk[0] if sk else None))
    tally["part_under"] += under; both = [q for q in rows if q[4] is not None]; front = [q for q in rows if q[4] is None or q[4] <= 0]; lt1 = [q for q in both if abs(q[5]) < 1]
    say(f"  the 7 x 7 px about the cell, 4 places in each (196 places): {len(rows)} hold a {PN[P]} triangle facing the eye; {len(both)} of them hold skin facing the eye as well; in {len(front)} the {PN[P]} is the nearer or there is no skin (it would show); in {len(lt1)} the two lie under 1 step apart")
    if both: q = min(both, key=lambda q: abs(q[4])); say(f"    the least gap where both lie: {abs(q[4]):.4f} mm ({abs(q[5]):.1f} steps), the {PN[P]} {'behind' if q[4] > 0 else 'in front'}, at px ({q[0]}, {q[1]}) {q[2]}, {q[3]:.2f} px from the cell's middle; {PN[P]} triangle {q[6]}, skin triangle {q[7]}")
    if front:
        q = min(front, key=lambda q: q[3]); say(f"    the nearest place where the {PN[P]} would show: px ({q[0]}, {q[1]}) {q[2]}, {q[3]:.2f} px from the cell's middle" + (f"; there it lies {abs(q[4]):.4f} mm in front of the skin ({abs(q[5]):.1f} steps)" if q[4] is not None else "; no skin facing the eye under it"))
        tally["near2"] += q[3] <= 2.0
    else: say(f"    no place in the 7 x 7 where the {PN[P]} would show in the lay")
    tally["lt1"] += bool(lt1)
say(f"THE TALLY of six cells: (g1) skin the nearest at the px's middle {tally['mid_skin']}; (g2) a triangle of the painted part facing the eye under one of the px's 4 places {tally['part_under']}; (g3) at the px's middle the part behind the skin {tally['mid_behind']}; (g4) a place within 2.00 px where the part would show {tally['near2']}; (g5) cells with a place in the 7 x 7 where the two lie under 1 step apart {tally['lt1']}")
