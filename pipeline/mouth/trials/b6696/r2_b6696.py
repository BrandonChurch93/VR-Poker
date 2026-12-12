#!/usr/bin/env python3
# r2_b6696.py (B6696 (3), R2), by sum, no draw, no make; WORDS_b6696.md pushed first. The thin triangles of the painted part about each of the six
# cells, on gap6_b6649.py's own lay (its lines 8 to 32 stand below as they were; the first push took 8 to 31, one line short, and the reader stopped at a name not set: mended before any number was read): the rough head's file, the page's printed weights and
# matrixWorld at frame 46 (b6537's probe) and an eye MADE from setCamera's arguments.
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

def say(s): print("r2_b6696.py | " + s)
NEAR = 0.05; RAD = 8.0; TOUCH = 0.71
PARTOF = {(504, 545): 5, (497, 527): 5, (502, 562): 5, (528, 556): 2, (529, 526): 1, (540, 566): 2}
SUB = [("the px's middle", .5, .5), ("place a", .375, .125), ("place b", .875, .375), ("place c", .125, .625), ("place d", .625, .875)]
AIM = np.array(r74["setup"]["aim"], float); T70 = math.tan(math.radians(70) / 2); E1 = B - A; E2 = C - A
def cam(eye): f = AIM - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); return f, r, np.cross(r, f)
def ray(f, r, u, X, Y): return f + r * (T70 * (2 * X / W - 1)) + u * (T70 * (1 - 2 * Y / W))
def hits(eye, d):
    pv = np.cross(d, E2); det = (E1 * pv).sum(1); ok = np.abs(det) > 1e-18; inv = np.where(ok, 1 / np.where(ok, det, 1), 0)
    tv = eye - A; uu = (tv * pv).sum(1) * inv; qv = np.cross(tv, E1); vv = (qv @ d) * inv; s = (E2 * qv).sum(1) * inv
    return ok & (uu >= 0) & (vv >= 0) & (uu + vv <= 1) & (s > NEAR), s
def proj(eye, f, r, u, X): v = X - eye; z = v @ f; return np.stack([W / 2 * (1 + (v @ r) / (z * T70)), W / 2 * (1 - (v @ u) / (z * T70))], 1), z
def segd(p, a, b): ab = b - a; t = np.clip(((p - a) * ab).sum(1) / np.maximum((ab * ab).sum(1), 1e-30), 0, 1); return np.linalg.norm(a + ab * t[:, None] - p, axis=1)
cr = lambda a, b: a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0]
tally = {"in_range": [], "touch": 0}
for n, (key, x, y, T_, na, nb) in enumerate(CELLS, 1):
    eye = np.array([c for c in r74["cells"] if c["key"] == key][0]["eye"], float); f, r, u = cam(eye); F = ((NRM * (eye - A)).sum(1) * sgn) > 0; P = PARTOF[(x, y)]
    say(f"CELL {n}: {key} px ({x}, {y}), the painted part {PN[P]}. The eye {eye.tolist()} is MADE (MEASURED equal to the page's at this cell's still by b6676); every line rests on the lay.")
    idx = np.where(tp == P)[0]; pa, za = proj(eye, f, r, u, A[idx]); pb, zb = proj(eye, f, r, u, B[idx]); pc, zc = proj(eye, f, r, u, C[idx]); mid = np.array([[x + .5, y + .5]])
    ar = cr(pb - pa, pc - pa) / 2; e = np.stack([np.linalg.norm(pb - pa, axis=1), np.linalg.norm(pc - pb, axis=1), np.linalg.norm(pa - pc, axis=1)], 1); long = e.max(1); h = 2 * np.abs(ar) / np.maximum(long, 1e-30)
    s1 = cr(pb - pa, mid - pa); s2 = cr(pc - pb, mid - pb); s3 = cr(pa - pc, mid - pc); ins = ((s1 >= 0) & (s2 >= 0) & (s3 >= 0)) | ((s1 <= 0) & (s2 <= 0) & (s3 <= 0))
    dist = np.where(ins, 0.0, np.minimum(np.minimum(segd(mid, pa, pb), segd(mid, pb, pc)), segd(mid, pc, pa))); Fi = F[idx]; front = (za > NEAR) & (zb > NEAR) & (zc > NEAR)
    say(f"  whole triangles of the {PN[P]}: {len(idx)}; facing the eye {int(Fi.sum())}; all three corners before the eye {int(front.sum())}")
    for name, R in ((f"within {RAD:g} px of the px's middle", RAD), (f"within {TOUCH} px (touching the px)", TOUCH)):
        m = front & (dist <= R); line = f"  {name}: {int(m.sum())} triangles, {int((m & Fi).sum())} facing the eye. Least height under"
        for lim in (1.0, 0.5, 0.25, 0.1): line += f" {lim:g} px: {int((m & Fi & (h < lim)).sum())} facing ({int((m & ~Fi & (h < lim)).sum())} facing away);"
        say(line + (f" the least height of those facing: {h[m & Fi].min():.4f} px, the middle one {np.median(h[m & Fi]):.3f} px" if (m & Fi).any() else " none facing"))
    thin8 = front & (dist <= RAD) & Fi & (h < 0.5); tally["in_range"].append(int(thin8.sum())); tally["touch"] += bool((front & (dist <= TOUCH) & Fi & (h < 0.5)).any())
    sk = []
    for nm, dx, dy in SUB:
        d = ray(f, r, u, x + dx, y + dy); hh, s = hits(eye, d); k = np.where(hh & F & (tp == 0))[0]; sk.append((d, float(s[k].min()) if len(k) else None))
    say("  the skin's depth at the px's middle and its 4 places, m: " + ", ".join("none" if v is None else f"{v:.6f}" for _, v in sk))
    order = [i for i in np.argsort(dist) if thin8[i]][:12]
    for i in order:
        t = idx[i]; pl = []; infront = 0
        for d, v in sk:
            dn = float(d @ NRM[t]); s = float(((A[t] - eye) @ NRM[t]) / dn) if abs(dn) > 1e-30 else float("nan"); pl.append(s)
            if v is not None and s == s and NEAR < s < v: infront += 1
        zs = (za[i], zb[i], zc[i]); gap = (min(zs) - sk[0][1]) * 1000 if sk[0][1] is not None else float("nan")
        say(f"    thin triangle {int(t)}: {dist[i]:.2f} px from the px's middle; least height {h[i]:.4f} px, longest side {long[i]:.2f} px; its corners' depth {min(zs):.6f} to {max(zs):.6f} m; its nearest corner {abs(gap):.2f} mm {'behind' if gap > 0 else 'in front of'} the skin at the px's middle; "
            f"its own plane carried to the px's middle and 4 places lies at {', '.join(f'{s:.4f}' for s in pl)} m: before the skin at {infront} of 5")
say(f"THE TALLY: thin triangles (least height under 0.5 px, facing the eye, of the cell's part, within {RAD:g} px), cell by cell: {tally['in_range']}; cells with one within {TOUCH} px: {tally['touch']} of 6")
t = tally["in_range"]; ok = all(3 <= v <= 25 for v in t[3:6]) and all(1 <= v <= 10 for v in t[0:3]) and tally["touch"] >= 4
say(f"FORECAST (r2) said: 3 to 25 at each of the three teeth cells (cells 4, 5, 6), 1 to 10 at each of the three lining cells (cells 1, 2, 3), one within {TOUCH} px in at least 4 of 6. {'HELD' if ok else 'FELL'}")
