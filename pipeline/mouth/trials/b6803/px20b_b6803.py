#!/usr/bin/env python3
# px20b_b6803.py (B6819, 10:59 PM): px20_b6803.py once more on frame 20, by sum, no page; WORDS_PX20B_b6803.md pushed first. Its lines as they
# stand in px20_b6803.py but for these four:
#   1. the head's matrixWorld is the page's own at its draw of frame 20, read in B6803 (2)'s run (frame20_head.json, written by result_d_b6803.py
#      from the run's print), in place of the probe's of frame 46; the facing sign is made again from it.
#   2. the weights are the page's own 68 at that draw, as numbers, in place of the count drawer's print rounded to 4 places; the greatest
#      difference between the two is printed.
#   3. the line that said the matrixWorld was ASSUMED says where it is from.
#   4. the prints carry this tool's name.
# The check of the lay stands first, as before, on the same stills of item 2 (b6777): under 0.80 there is NO VERDICT.
# px20_b6803.py (B6803 (1)), by sum, no page, no draw, no make; WORDS_PX20_b6803.md pushed first. The 1 px of the seat's own eye (c1) at frame 20,
# (472, 535), which b6374's reader counts as lining apart from the opening: by a lay, is the lining behind the skin there, or is the lining's own
# face the nearest to the eye in part of the px (the count rule's known edge, as RESULT_b6374.md has 19 of its 24 px)?
# The lay: r2_b6696.py's lines as they stand in ra_b6788.py (the rough head's file; b6537's probe; the eye and the aim of b6374's print), and then
# the points are made AGAIN with frame 20's weights as the count drawer printed them (those not 0, by name, rounded to 4 places) in place of the
# probe's. The head's matrixWorld is the probe's, of FRAME 46: the page's own at frame 20 was not printed. That is this lay's one ASSUMPTION, and it
# is checked first: the lay's upper teeth against the painted upper teeth of frame 20's c1 stills (the upper teeth do not move with the jaw).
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


# ---- (1)'s own lines ----
from PIL import Image
def say(s): print("px20b_b6803.py | " + s)
DRAWC = "/dev/shm/mi/b6777/drawc"; KEY = "f20_c1_seat"; PX, PY = 472, 535; LINE = 0.80; BOX = (440, 505, 590, 565); N8 = 8
J = json.load(open(DRAWC + "/print.json")); c20 = [c for c in J["cells"] if c["key"] == KEY][0]; W20 = c20["weightsAfterThePlain"]; c74 = [c for c in r74["cells"] if c["key"] == "c1_seat"][0]
say(f"the cell {KEY}: frame {c20['frame']}, jawOpen in the scan {c20['jaw']}; its eye {c20['eye']} equals b6374's c1 eye: {c20['eye'] == c74['eye']}; the drawer's aim equals b6374's: {J['setup']['aim'] == r74['setup']['aim']}")
H20 = json.load(open("/dev/shm/mi/b6803/draw2/frame20_head.json")); M46 = M; M = np.array(H20["matrixWorld"], float).reshape(4, 4).T; det = float(np.linalg.det(M[:3, :3])); sgn = 1.0 if det > 0 else -1.0
W4 = W20; W20 = {k: v for k, v in H20["weights"].items() if v}
say(f"the page's own read at its draw of frame {H20['frame']} ({H20['from']}): matrixWorld's greatest difference from the probe's of frame 46: {float(np.abs(M - M46).max()):.6g}; its place {[round(float(x), 6) for x in M[:3, 3]]}; "
    f"weights not 0: {len(W20)} (the 4-place print: {len(W4)}); the same names: {sorted(W20) == sorted(W4)}; the greatest difference between the two: {max(abs(W20.get(k, 0) - W4.get(k, 0)) for k in set(W20) | set(W4)):.3g}")
MOVE = np.zeros_like(R0); used20 = 0
for k, tg in enumerate(p["targets"]):
    w = float(W20.get(names[k], 0.0))
    if w != 0: MOVE += acc(tg["POSITION"], 3).astype(float) * w; used20 += 1
say(f"frame 20's weights not 0 as printed: {len(W20)}; names of them met among the file's {len(names)} shapes: {sum(1 for n in W20 if n in names)}; shapes moved {used20} (the probe's at frame 46: {used}); "
    f"jawOpen {W20.get('jawOpen')} (the probe's {d['weights'].get('jawOpen')}); the matrixWorld and the weights are the page's own at its draw of frame 20")
V = (R0 + MOVE) @ M[:3, :3].T + M[:3, 3]; A, B, C = V[TR[:, 0]], V[TR[:, 1]], V[TR[:, 2]]; NRM = np.cross(B - A, C - A); E1 = B - A; E2 = C - A
eye = np.array(c20["eye"], float); f, r, u = cam(eye); F = ((NRM * (eye - A)).sum(1) * sgn) > 0
def nearest(X, Y):
    dv = ray(f, r, u, X, Y); hh, s = hits(eye, dv); k = np.where(hh & F)[0]
    return (None, None, hh, s) if not len(k) else (int(k[np.argmin(s[k])]), float(s[k].min()), hh, s)
def rule(a): a = a.astype(int); return (a[..., 1] - a[..., 0] >= 40) & (a[..., 1] - a[..., 2] >= 40)
plain = np.asarray(Image.open(c20["plain"]).convert("RGB")); pm = {int(k): rule(np.asarray(Image.open(v["file"]).convert("RGB"))) & ~rule(plain) for k, v in c20["parts"].items() if v.get("file")}
# ---- the check of the lay: the upper teeth, px by px, in the box ----
x0, y0, x1, y1 = BOX; lay1 = np.zeros((y1 - y0 + 1, x1 - x0 + 1), bool)
for yy in range(y0, y1 + 1):
    for xx in range(x0, x1 + 1):
        t, z, hh, s = nearest(xx + .5, yy + .5); lay1[yy - y0, xx - x0] = t is not None and tp[t] == 1
p1 = pm[1][y0:y1 + 1, x0:x1 + 1]; iou = float((lay1 & p1).sum() / max((lay1 | p1).sum(), 1))
def mid(mk): ys, xs = np.where(mk); return (float(xs.mean() + x0), float(ys.mean() + y0)) if len(xs) else (float("nan"), float("nan"))
ml, mp = mid(lay1), mid(p1); HOLDS = iou >= LINE
say(f"THE CHECK of the lay at frame 20, c1, in the box x {x0} to {x1}, y {y0} to {y1}: px whose middle's nearest face is upper teeth by the lay {int(lay1.sum())}; px painted upper teeth {int(p1.sum())} "
    f"(in the whole still {int(pm[1].sum())}); in both {int((lay1 & p1).sum())}; overlap {iou:.3f} against the words' line {LINE}: {'HOLDS' if HOLDS else 'DOES NOT HOLD'}; "
    f"the middle of the lay's ({ml[0]:.2f}, {ml[1]:.2f}), of the paint's ({mp[0]:.2f}, {mp[1]:.2f}): apart {mp[0] - ml[0]:+.2f} px across, {mp[1] - ml[1]:+.2f} px down")
# ---- the px ----
say(f"THE PX ({PX}, {PY}) in the stills: plain colour {plain[PY, PX].tolist()}; passes the paint's rule in the still of: {[PN[k] for k in sorted(pm) if pm[k][PY, PX]]}; in the plain still: {bool(rule(plain)[PY, PX])}")
kinds = {}; front = {}; nearL = under = hid = 0; behind = []
for iy in range(N8):
    for ix in range(N8):
        t, z, hh, s = nearest(PX + (ix + .5) / N8, PY + (iy + .5) / N8); kn = "no face" if t is None else KIND[t]; kinds[kn] = kinds.get(kn, 0) + 1
        kL = np.where(hh & F & (tp == 5))[0]
        if len(kL):
            under += 1
            if t is not None and tp[t] == 5: nearL += 1
            else: hid += 1; behind.append((float(s[kL].min()) - z) * 1000); front[kn] = front.get(kn, 0) + 1
say(f"  by the lay, the nearest face at each of the px's {N8 * N8} places: " + ", ".join(f"{k} {v}" for k, v in sorted(kinds.items(), key=lambda q: -q[1])))
say(f"  the lining's own face: nearest to the eye at {nearL} of {N8 * N8} places; under {under} places; hidden at {hid}"
    + (f": behind the nearest face by {min(behind):.2f} mm at the least, {float(np.median(behind)):.2f} in the middle, {max(behind):.2f} at the most; in front of it: " + ", ".join(f"{k} {v}" for k, v in sorted(front.items(), key=lambda q: -q[1])) if hid else ""))
if not HOLDS: verdict = "the lay's check does not hold: NO VERDICT; the px is NOT READ by this lay"
elif nearL >= 1: verdict = f"by the words' rule: THE COUNT RULE'S KNOWN EDGE (the lining's own face is nearest the eye at {nearL} of {N8 * N8} places)"
elif under >= 1 and set(front) == {"skin"}: verdict = f"by the words' rule: BEHIND SKIN (skin is nearest wherever the lining lies under the px, {hid} places; the lining nearest at 0)"
else: verdict = "by the words' rule: NEITHER; said as counted"
say("VERDICT: " + verdict)
