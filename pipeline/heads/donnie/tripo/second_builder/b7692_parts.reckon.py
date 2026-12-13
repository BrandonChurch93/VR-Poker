#!/usr/bin/env python3
# B7692 4 (i): BY PARTS, what makes the patch 0.24 of the cheek as the page stands and 0.707 under X1. READING ONLY:
# kept scratch stills (A as it stands; T his top at 0; F his fill at 0; H the room's fill at 0; N the bounce at 0;
# B the felt's strength at 0; K the grade off; X1, X2), the fit (b7328), the film head's own points and normals
# (the join's tree, opened "rb"), and numbers read by line: lights.ts 987 to 988 (a spot's place and aim),
# look.ts 72 (Donnie's seat direction [1, 0]), look.json 44 to 72 (top dy 0.9, dr 0.76, ty 1.03, tr 0.88, 16 deg,
# softness 0.35; fill dy -0.34, dr -0.25, ty 0.95, tr 0.82, 14 deg, softness 0.45), layout.ts 277 to 279 (the bulb
# at rest 1.61 m over the table's centre). No start. The copy NOT opened. Writes <out.json> only.
# MODEL: level = luminance before tone by b7610.driver.py's lines 14 to 41 (run from that file); a light's part =
# level in A less level in the still with that light at 0. NOT in it: the lamp's swing at tick 190 (bulb taken at
# rest); the normal picture's tilt (the mesh's own normals only); the spot's cone by three.js's smoothstep is MY
# reading of it; clipped px in A make the CHEEK's parts FLOORS; X1 carries R1's grade as well as the reach.
# FORECAST before the read: G1 with the top off his fill's part of the PATCH is under 0.7 of the CHEEK's; G2 the
# mesh normal against the top's direction, mean: PATCH -0.35 to 0.05, CHEEK 0.10 to 0.45 (my fit said -0.2065 and
# 0.277); G3 against the lamp's direction the PATCH's mean is under the CHEEK's; G4 the five parts together do not
# pass A's level in either set (what is left, the lamp and the rest, is 0 or more).
# usage: python3 -B b7692_parts.reckon.py <fit.npz> <out.json> A=<still> FILM=<glb> S=name:path,...
import json, sys, os, struct
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
fnpz, fout = sys.argv[1:3]; arg = dict(a.split("=", 1) for a in sys.argv[3:])
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "b7610.driver.py")).read().split("\n")
exec("\n".join(src[13:41]))
U, V, X, Y, Z = [full(n) for n in ("u", "v", "x", "y", "z")]; NXf, NZf = full("nx"), full("nz")
stills = {"A": A}
for name, path in [tuple(s.split(":", 1)) for s in arg.get("S", "").split(",") if s]: stills[name] = rd(path)
out = {"what": "B7692 4 (i): by parts, from kept stills, the fit, the film head's own normals and numbers read by line; no start; the copy not opened", "levels": {}}
lv = {}
for name, S in stills.items():
    o = {}
    for k, m in sets.items():
        a = S[m]; pre = backl(lin(a)).mean(0)
        o[k] = {"level": round(float(pre @ W), 4), "before tone R G B": [round(float(v), 4) for v in pre], "clipped": int((a >= 254).any(1).sum())}
        lv[(name, k)] = (float(pre @ W), pre)
    o["patch over cheek"] = round(lv[(name, "PATCH")][0] / lv[(name, "CHEEK")][0], 3); out["levels"][name] = o
parts = {}
for k in sets:
    a = lv[("A", k)][0]; p = {}
    for name, what in (("T", "his top"), ("F", "his fill"), ("H", "the room's fill"), ("N", "the bounce"), ("B", "the felt term")):
        if (name, k) in lv: p[what] = round(a - lv[(name, k)][0], 4)
    p["what is left (the lamp, the other men's spots, the rest)"] = round(a - sum(p.values()), 4)
    p["A"] = round(a, 4); p["shares of A"] = {w: round(v / a, 3) for w, v in p.items() if w != "A"}
    if ("K", k) in lv: p["the grade: A over K (grade off), level and R G B"] = [round(a / lv[("K", k)][0], 3)] + [round(float(v), 3) for v in lv[("A", k)][1] / lv[("K", k)][1]]
    if ("X1", k) in lv: p["X1 less A (the reach 5.0 and R1's grade together)"] = round(lv[("X1", k)][0] - a, 4)
    if ("X1", k) in lv and ("T", k) in lv: p["X1 less T (the top's part at reach 5.0, with R1's grade on all)"] = round(lv[("X1", k)][0] - lv[("T", k)][0], 4)
    parts[k] = p
out["parts of A's level"] = parts
out["patch over cheek, part by part"] = {w: (round(parts["PATCH"][w] / parts["CHEEK"][w], 3) if abs(parts["CHEEK"][w]) > 1e-6 else None) for w in parts["PATCH"] if isinstance(parts["PATCH"][w], float)}
# the angles: the film head's own points and normals at the fit's rest places, thrown into the room by the fit's place, turn and size
b = open(arg["FILM"], "rb").read(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); off = 20 + n + 8
def acc(i):
    a = j["accessors"][i]; bv = j["bufferViews"][a["bufferView"]]; nn = {"SCALAR": 1, "VEC2": 2, "VEC3": 3}[a["type"]]
    dt = {5126: np.float32, 5123: np.uint16, 5125: np.uint32}[a["componentType"]]; st = off + bv.get("byteOffset", 0) + a.get("byteOffset", 0); stride = bv.get("byteStride", 0); size = np.dtype(dt).itemsize * nn
    if stride and stride != size:
        raw = np.frombuffer(b, np.uint8, count=stride * (a["count"] - 1) + size, offset=st); idx = (np.arange(a["count"])[:, None] * stride + np.arange(size)[None, :]).ravel()
        return np.frombuffer(raw[idx].tobytes(), dt).reshape(a["count"], nn).astype(float)
    return np.frombuffer(b, dt, count=a["count"] * nn, offset=st).reshape(a["count"], nn).astype(float)
pr = [m for m in j["meshes"] if m["name"] == "head"][0]["primitives"][0]; P = acc(pr["attributes"]["POSITION"]); Nm = acc(pr["attributes"]["NORMAL"]); Nm /= np.maximum(np.linalg.norm(Nm, axis=1, keepdims=True), 1e-9)
def rot(r):
    th = np.linalg.norm(r)
    if th < 1e-12: return np.eye(3)
    k = r / th; K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]]); return np.eye(3) + np.sin(th) * K + (1 - np.cos(th)) * K @ K
q = z["q"]; R0 = np.array([[0, 0, -1], [0, 1, 0], [1, 0, 0]], float); Rm = rot(q[3:6]) @ R0
bulb = np.array([0.0, 1.61, 0.0]); ux, uz = 1.0, 0.0
L = {"his top": {"at": bulb + [ux * 0.76, 0.9, uz * 0.76], "aim": np.array([ux * 0.88, 1.03, uz * 0.88]), "deg": 16.0, "soft": 0.35},
     "his fill": {"at": bulb + [ux * -0.25, -0.34, uz * -0.25], "aim": np.array([ux * 0.82, 0.95, uz * 0.82]), "deg": 14.0, "soft": 0.45},
     "the lamp's bulb": {"at": bulb}, "the felt's point (0, 0.72, 0)": {"at": np.array([0.0, 0.72, 0.0])}, "the seat's eye": {"at": np.array([0.0, 1.2, 0.9])}}
tree = cKDTree(P); ang = {"lights' places (m)": {k: [round(float(v), 3) for v in s["at"]] for k, s in L.items()}, "head's place by the fit": [round(float(v), 4) for v in q[:3]]}
sm = lambda a, b_, x: np.clip((x - a) / (b_ - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b_ - a), 0, 1))
for k, m in sets.items():
    rp = np.stack([X[m], Y[m], Z[m]], 1); d0, i = tree.query(rp); nw = Nm[i] @ Rm.T; wp = (rp * q[6]) @ Rm.T + q[:3]
    o = {"nearest film point mm, median": round(float(np.median(d0)) * 1000, 2), "mesh normal in the head's frame, mean x (his left), y (up), z (out)": [round(float(v), 3) for v in Nm[i].mean(0)],
         "the fit's own mean nx, nz": [round(float(NXf[m].mean()), 3), round(float(NZf[m].mean()), 3)], "place in the room, mean": [round(float(v), 3) for v in wp.mean(0)]}
    for name, s in L.items():
        l = s["at"] - wp; l /= np.linalg.norm(l, axis=1, keepdims=True); d = (nw * l).sum(1)
        r = {"n.l mean": round(float(d.mean()), 3), "median": round(float(np.median(d)), 3), "px facing it in 100": round(float((d > 0).mean() * 100), 1),
             "wrap term mean at reach 0.05": round(float((np.clip(d + 0.05, 0, None) / 1.05 ** 2).mean()), 4), "at reach 5.0": round(float((np.clip(d + 5.0, 0, None) / 36.0).mean()), 4)}
        if "aim" in s:
            ax = s["aim"] - s["at"]; ax /= np.linalg.norm(ax); c = (-l * ax).sum(1); offd = np.degrees(np.arccos(np.clip(c, -1, 1)))
            cone = sm(np.cos(np.radians(s["deg"])), np.cos(np.radians(s["deg"] * (1 - s["soft"]))), c)
            r["deg off the spot's axis, mean, least, greatest"] = [round(float(v), 1) for v in (offd.mean(), offd.min(), offd.max())]; r["cone deg, full inside deg"] = [s["deg"], round(s["deg"] * (1 - s["soft"]), 1)]
            r["cone's share mean (my reading of three.js)"] = round(float(cone.mean()), 3); r["px outside the cone in 100"] = round(float((offd > s["deg"]).mean() * 100), 1)
            r["cone times wrap at 0.05, mean"] = round(float((cone * np.clip(d + 0.05, 0, None) / 1.05 ** 2).mean()), 4); r["cone times wrap at 5.0, mean"] = round(float((cone * np.clip(d + 5.0, 0, None) / 36.0).mean()), 4)
        o[name] = r
    ang[k] = o
out["angles"] = ang
json.dump(out, open(fout, "w"), indent=1); print(json.dumps(out, indent=1))
