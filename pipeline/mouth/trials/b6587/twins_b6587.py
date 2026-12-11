#!/usr/bin/env python3
# twins_b6587.py (B6587 (c), for the head's builder): by file, no draw. The rest places of the rough head that hold more than one row whose
# rows carry moves that differ at frame 46 (edge.out counts 2 such places): their rows, parts, rest place, moves, how far the moves differ,
# the triangles on each row, and where they fall in c2, c3 and c4 by the MADE eye (made from setCamera's arguments, not read from the page).
import json, struct, math, numpy as np
GLB = "/dev/shm/mi/b6374/draw/vince_tip.rough.glb"; W = 1080
CELLS = {"c2_seat_r20": [(504, 545)], "c3_seat_l20": [(497, 527), (502, 562), (528, 556), (529, 526)], "c4_draws_seat": [(540, 566)]}
PN = {0: "skin", 1: "upper teeth", 2: "lower teeth", 3: "tongue", 4: "gums", 5: "lining", 6: "hair", 7: "brow"}
def say(s): print("twins_b6587.py | " + s)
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
R32 = acc(p["attributes"]["POSITION"], 3); R0 = R32.astype(float); TR = acc(p["indices"], 1).ravel().astype(np.int64).reshape(-1, 3)
M = np.array(d["matrixWorld"], float).reshape(4, 4).T; names = m["extras"]["targetNames"]; MOVE = np.zeros_like(R0); per = {}
for k, tg in enumerate(p["targets"]):
    w = float(d["weights"].get(names[k], 0.0))
    if w != 0: dl = acc(tg["POSITION"], 3).astype(float); MOVE += dl * w; per[names[k]] = (w, dl)
part = np.rint(acc(p["attributes"]["_PART"], 1).ravel()).astype(int); V = (R0 + MOVE) @ M[:3, :3].T + M[:3, 3]
tp = np.where((part[TR[:, 0]] == part[TR[:, 1]]) & (part[TR[:, 1]] == part[TR[:, 2]]), part[TR[:, 0]], -2)
_, PK = np.unique(R32, axis=0, return_inverse=True); PK = PK.ravel(); grp = {}
for i, k in enumerate(PK): grp.setdefault(int(k), []).append(i)
bad = [g for g in grp.values() if len(g) > 1 and max(float(np.linalg.norm(MOVE[x] - MOVE[g[0]])) for x in g[1:]) > 1e-9]
say(f"{len(bad)} rest places hold more than one row with moves that differ at frame 46 by more than 0.000001 mm (of {sum(1 for g in grp.values() if len(g) > 1):,} places with more than one row)")
proj = {}
for key in CELLS:
    eye = np.array([c for c in r74["cells"] if c["key"] == key][0]["eye"], float); aim = np.array(r74["setup"]["aim"], float); f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = math.tan(math.radians(70) / 2)
    vv = V - eye; Z = vv @ f; proj[key] = ((vv @ r / Z / t + 1) / 2 * W, (1 - vv @ u / Z / t) / 2 * W)
for n, g in enumerate(bad, 1):
    say(f"PLACE {n}: rest ({R0[g[0]][0] * 1000:.3f}, {R0[g[0]][1] * 1000:.3f}, {R0[g[0]][2] * 1000:.3f}) mm, rows {g}")
    for i in g:
        ts = np.where((TR == i).any(1))[0]; kinds = sorted(set(PN.get(int(k), "mixed") for k in tp[ts]))
        say(f"  row {i}: {PN.get(int(part[i]), '?')}, move ({MOVE[i][0] * 1000:.3f}, {MOVE[i][1] * 1000:.3f}, {MOVE[i][2] * 1000:.3f}) mm, differs from row {g[0]}'s by {np.linalg.norm(MOVE[i] - MOVE[g[0]]) * 1000:.4f} mm; on {len(ts)} triangles ({', '.join(kinds)}): {ts.tolist()[:12]}")
        sh = [(nm, w, float(np.linalg.norm(dl[i] - dl[g[0]])) * 1000) for nm, (w, dl) in per.items() if np.linalg.norm(dl[i] - dl[g[0]]) > 1e-9]
        if sh: say("    shapes whose own move differs between the two rows (name, weight at the instant, mm at weight 1): " + "; ".join(f"{nm} {w:.4f} {dd:.4f}" for nm, w, dd in sh))
    for key, cs in CELLS.items():
        X, Y = proj[key]; gap = max(math.hypot(X[i] - X[g[0]], Y[i] - Y[g[0]]) for i in g[1:]); near = min((math.hypot(X[i] - (x + 0.5), Y[i] - (y + 0.5)), (x, y)) for i in g for (x, y) in cs)
        say(f"  in {key} by the made eye: " + ", ".join(f"row {i} at px ({X[i]:.2f}, {Y[i]:.2f})" for i in g) + f"; the rows stand {gap:.3f} px apart; the nearest of this view's cells is {near[1]} at {near[0]:.1f} px")
