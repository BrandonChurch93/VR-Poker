#!/usr/bin/env python3
# ra_b6788.py (B6788 (1), R-a), by sum, no page, no draw, no make; WORDS_RA_b6788.md pushed first. For each of the four triangles of cells 1 to 4
# (9462, 8765, 8772, 11358), at the px's middle and the four sample places: the skin's depth by the lay, the triangle's own plane carried to that
# place, how many mm the plane stands before (+) or behind (-) the skin, and how far the place is from the triangle's own outline on the page.
# The lay is r2_b6696.py's, its lines 5 to 9, 11 to 29 and 32 to 44 below as they stood (the first push took 11 to 27 and 30 to 41, short by five lines, and the tool stopped at a name not set before any number: mended) (the rough head's file, the page's printed weights and
# matrixWorld at frame 46 from b6537's probe, an eye MADE from setCamera's arguments). The four sample places are r2's own (MADE, not read from
# the page). A's measured mm before the skin are as WHY_b6777.md has them from RESULT_A_b6724.md.
import json, struct, math, numpy as np
GLB = "/dev/shm/mi/b6374/draw/vince_tip.rough.glb"; W = 1080; MISS = 1.21; GREAT = 5.39
CELLS = [("c2_seat_r20", 504, 545, 3990, 1755, 1744), ("c3_seat_l20", 497, 527, 1535, 68, 1712), ("c3_seat_l20", 502, 562, 2556, 122, 120),
         ("c3_seat_l20", 528, 556, 1559, 1784, 1757), ("c3_seat_l20", 529, 526, 2554, 49, 75), ("c4_draws_seat", 540, 566, 1566, 1790, 1695)]
PN = {0: "skin", 1: "upper teeth", 2: "lower teeth", 3: "tongue", 4: "gums", 5: "lining", 6: "hair", 7: "brow"}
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

# ---- R-a's own lines ----
def say(s): print("ra_b6788.py | " + s)
TRI = {1: 9462, 2: 8765, 3: 8772, 4: 11358}; AMM = {1: 12.25, 2: 15.07, 3: 15.85, 4: 13.19}; ORMORE = {3}; NEARMM = 2.0; REACH = 0.0625
def plane(eye, d, t): dn = float(d @ NRM[t]); return float(((A[t] - eye) @ NRM[t]) / dn) if abs(dn) > 1e-30 else float("nan")
befores, l2 = [], []
for n, (key, x, y, T_, na, nb) in enumerate(CELLS[:4], 1):
    eye = np.array([c for c in r74["cells"] if c["key"] == key][0]["eye"], float); f, r, u = cam(eye); F = ((NRM * (eye - A)).sum(1) * sgn) > 0; t = TRI[n]
    pts, zs = proj(eye, f, r, u, np.stack([A[t], B[t], C[t]])); pa, pb, pc = pts[0:1], pts[1:2], pts[2:3]
    say(f"CELL {n}: {key} px ({x}, {y}), triangle {t} ({KIND[t]}), facing the eye {bool(F[t])}; its corners on the page by the lay "
        f"{', '.join(f'({p[0]:.3f}, {p[1]:.3f})' for p in pts)} px at depth {', '.join(f'{z:.6f}' for z in zs)} m; A measured it {AMM[n]:.2f} mm{' or more' if n in ORMORE else ''} before the skin")
    nb4 = nin = nl2 = 0
    for nm, dx, dy in SUB:
        q = np.array([[x + dx, y + dy]]); s1 = cr(pb - pa, q - pa); s2 = cr(pc - pb, q - pb); s3 = cr(pa - pc, q - pc)
        ins = bool((((s1 >= 0) & (s2 >= 0) & (s3 >= 0)) | ((s1 <= 0) & (s2 <= 0) & (s3 <= 0)))[0])
        dist = 0.0 if ins else float(min(segd(q, pa, pb)[0], segd(q, pb, pc)[0], segd(q, pc, pa)[0]))
        d = ray(f, r, u, x + dx, y + dy); hh, s = hits(eye, d); k = np.where(hh & F & (tp == 0))[0]; skin = float(s[k].min()) if len(k) else None; pl = plane(eye, d, t)
        if skin is None: say(f"  {nm} ({x + dx:.3f}, {y + dy:.3f}): no skin on the ray; the plane at {pl:.6f} m; {dist:.4f} px from the triangle"); continue
        mm = (skin - pl) * 1000; b4 = NEAR < pl < skin; nb4 += b4; nin += ins
        near = b4 and ((mm >= AMM[n] - NEARMM) if n in ORMORE else abs(mm - AMM[n]) <= NEARMM); hit = bool(near and dist <= REACH and nm != "the px's middle"); nl2 += hit
        say(f"  {nm} ({x + dx:.3f}, {y + dy:.3f}): the skin {skin:.6f} m; the plane {pl:.6f} m; the plane stands {abs(mm):.2f} mm {'BEFORE' if b4 else 'behind'} the skin; "
            f"the place is {'inside the triangle' if ins else f'{dist:.4f} px outside the triangle'}; the ray meets the triangle {bool(hh[t])}"
            + (f"; within {NEARMM:g} mm of A's {AMM[n]:.2f}" if near else ""))
    h = 0.01; cx, cy = x + .5, y + .5
    gx = (plane(eye, ray(f, r, u, cx + h, cy), t) - plane(eye, ray(f, r, u, cx - h, cy), t)) / (2 * h) * 1000; gy = (plane(eye, ray(f, r, u, cx, cy + h), t) - plane(eye, ray(f, r, u, cx, cy - h), t)) / (2 * h) * 1000
    say(f"  the plane's slope at the px's middle: {gx:.2f} mm a px to the right, {gy:.2f} mm a px down ({math.hypot(gx, gy):.2f} mm a px at the steepest)")
    say(f"  cell {n}: the plane BEFORE the skin at {nb4} of 5; places inside the triangle {nin} of 5; sample places where the plane is BEFORE the skin within {NEARMM:g} mm of A's mm "
        f"and no more than {REACH} px outside the triangle: {nl2} of 4")
    befores.append(int(nb4)); l2.append(int(nl2))
say(f"THE TALLY: the plane before the skin, of 5 places, cell by cell: {befores}; sample places that meet the words' print for L2, of 4, cell by cell: {l2}")
