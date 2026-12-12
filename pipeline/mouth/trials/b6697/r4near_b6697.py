#!/usr/bin/env python3
# r4near_b6697.py <out near.json> (B6697 (3)), by sum, no page, no draw; WORDS_b6697.md pushed first. The near set of each of the six cells and each
# triangle's pair of colours, on gap6_b6649.py's own lay (its lines 8 to 32 stand below as they were). The eye is MADE.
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

import sys
def say(s): print("r4near_b6697.py | " + s)
OUT = sys.argv[1]; NEAR = 0.05; RAD = 8.0; CAP = 48
PARTOF = {(504, 545): 5, (497, 527): 5, (502, 562): 5, (528, 556): 2, (529, 526): 1, (540, 566): 2}
AIM = np.array(r74["setup"]["aim"], float); T70 = math.tan(math.radians(70) / 2)
def cam(eye): f = AIM - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); return f, r, np.cross(r, f)
def proj(eye, f, r, u, X): v = X - eye; z = v @ f; return np.stack([W / 2 * (1 + (v @ r) / (z * T70)), W / 2 * (1 - (v @ u) / (z * T70))], 1), z
def segd(p, a, b): ab = b - a; t = np.clip(((p - a) * ab).sum(1) / np.maximum((ab * ab).sum(1), 1e-30), 0, 1); return np.linalg.norm(a + ab * t[:, None] - p, axis=1)
cr = lambda a, b: a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0]
cost = {0: 1.5, 1: 0, 2: 0, 3: 0, 4: 1, 5: 1, 6: 1}; CODES = sorted([(a, b) for a in range(7) for b in range(7) if (a, b) != (0, 0)], key=lambda c: (cost[c[0]] + cost[c[1]], c)); assert len(CODES) == CAP
NAMES = ["none", "red", "green", "blue", "yellow", "cyan", "magenta"]
out = {"what": "the near sets of B6697 (3), by sum on gap6_b6649.py's lay; the eye MADE (MEASURED equal to the page's at these three stills by b6676)", "radiusPx": RAD, "cap": CAP, "colours": NAMES, "cams": {}}; coded = {}
for n, (key, x, y, T_, na, nb) in enumerate(CELLS, 1):
    eye = np.array([c for c in r74["cells"] if c["key"] == key][0]["eye"], float); f, r, u = cam(eye); F = ((NRM * (eye - A)).sum(1) * sgn) > 0; P = PARTOF[(x, y)]
    idx = np.where(tp == P)[0]; pa, za = proj(eye, f, r, u, A[idx]); pb, zb = proj(eye, f, r, u, B[idx]); pc, zc = proj(eye, f, r, u, C[idx]); mid = np.array([[x + .5, y + .5]])
    ar = cr(pb - pa, pc - pa) / 2; long = np.stack([np.linalg.norm(pb - pa, axis=1), np.linalg.norm(pc - pb, axis=1), np.linalg.norm(pa - pc, axis=1)], 1).max(1); h = 2 * np.abs(ar) / np.maximum(long, 1e-30)
    s1 = cr(pb - pa, mid - pa); s2 = cr(pc - pb, mid - pb); s3 = cr(pa - pc, mid - pc); ins = ((s1 >= 0) & (s2 >= 0) & (s3 >= 0)) | ((s1 <= 0) & (s2 <= 0) & (s3 <= 0))
    dist = np.where(ins, 0.0, np.minimum(np.minimum(segd(mid, pa, pb), segd(mid, pb, pc)), segd(mid, pc, pa))); Fi = F[idx]; front = (za > NEAR) & (zb > NEAR) & (zc > NEAR)
    m = front & (dist <= RAD) & (Fi | (h < 0.5)); order = sorted(np.where(m)[0], key=lambda i: (round(float(dist[i]), 6), float(h[i]))); kept = order[:CAP]; left = order[CAP:]
    used = set(coded[(key, int(idx[i]))] for i in kept if (key, int(idx[i])) in coded); free = [c for c in CODES if c not in used]; cands = []
    for i in kept:
        t = int(idx[i])
        if (key, t) not in coded: coded[(key, t)] = free.pop(0)
        c = coded[(key, t)]; cands.append({"t": t, "rows": [int(v) for v in TR[t]], "distPx": round(float(dist[i]), 3), "leastHeightPx": round(float(h[i]), 4), "longestSidePx": round(float(long[i]), 2), "facing": bool(Fi[i]), "depthM": [round(float(v), 6) for v in sorted((za[i], zb[i], zc[i]))], "code": list(c)})
    assert len(set(tuple(q["code"]) for q in cands)) == len(cands)
    out["cams"].setdefault(key, {"eye": eye.tolist(), "cells": []})["cells"].append({"n": n, "x": x, "y": y, "part": P, "partName": PN[P], "nearSet": len(order), "painted": len(kept), "leftUnpainted": len(left), "leftUnpaintedNearestPx": round(float(dist[left[0]]), 3) if left else None, "cands": cands})
    say(f"CELL {n}: {key} px ({x}, {y}), {PN[P]}: the near set {len(order)} ({int((m & Fi).sum())} facing the eye, {int((m & ~Fi).sum())} facing away and under 0.5 px high); painted {len(kept)}; left unpainted {len(left)}" + (f", the nearest of them {dist[left[0]]:.2f} px off" if left else ""))
    for q in cands[:6]: say(f"    triangle {q['t']} rows {q['rows']}: {q['distPx']} px off, {q['leastHeightPx']} px high, {'facing' if q['facing'] else 'facing away'}; its pair: {NAMES[q['code'][0]]}, then {NAMES[q['code'][1]]}")
json.dump(out, open(OUT, "w"), indent=1); say(f"written: {OUT}")
