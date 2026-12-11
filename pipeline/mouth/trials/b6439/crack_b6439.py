#!/usr/bin/env python3
"""crack_b6439.py (WORDS_b6439.md beside it, written first; shared memory). Read only, by file and by sum; no draw.
B6439 (4): for each of the 5 px of a part behind skin by the lay: (a) the covering skin triangles' edges: joined, open, doubled, part way;
(b) faces that look away; the material's side; (c) the width of any gap in px; (d) how far the painted part is the nearest face by the lay."""
import sys, os, json, math, struct, time, numpy as np
from PIL import Image
from scipy.spatial import cKDTree
t0 = time.time()
src = open("/dev/shm/mi/b6428/apart_b6428.py").read(); src = src[:src.index("sc = [(score(")].replace('O = "/dev/shm/mi/b6428"', 'O = "/dev/shm/mi/b6439"')
exec(src)  # the lay of B6428 as it stood: P (posed), T, part, tp, placed, project, raster, cells, rule, stills, rec, BOX, PN
rho = math.radians(0.25); Pw = placed(rho)
b = open(GLB, "rb").read(); clen = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + clen]); bin0 = 20 + clen + 8
m0 = j["materials"][0]; hm = [m for m in j["meshes"] if m.get("name") == "head"][0]; pa = hm["primitives"][0]
a = j["accessors"][pa["attributes"]["POSITION"]]; v = j["bufferViews"][a["bufferView"]]
assert a["componentType"] == 5126 and not v.get("byteStride")
R0 = np.frombuffer(b, "<f4", a["count"] * 3, bin0 + v.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(-1, 3).astype(float)
assert len(R0) == len(part) == len(Pw), (len(R0), len(part), len(Pw))
print(f"crack_b6439.py | head {GLB}; rows {len(R0):,}; triangles {len(T):,}; the lean +0.25 degrees as fitted by B6428")
print(f"(b) the material's own line in the head file: material {pa.get('material')} {m0['name']!r}: 'doubleSided' is {m0.get('doubleSided', 'not written (glTF: one side)')}; alphaMode {m0.get('alphaMode', 'not written (opaque)')}; the drawer printed headSide {rec['setup']['headSide']} (0 is the front side alone)")
print("(b) the lay of B6428 draws one side alone: apart_b6428.py line 25, 'if abs(den) < 1e-12 or den >= 0: continue'; so a face that looks away was never counted as cover")
# rows at one place at rest (within 0.001 mm)
tree = cKDTree(R0); g = np.arange(len(R0))
def find(i):
    while g[i] != i: g[i] = g[g[i]]; i = g[i]
    return i
for i, k in tree.query_pairs(1e-6): g[find(i)] = find(k)
G = np.array([find(i) for i in range(len(R0))]); ng = len(set(G.tolist()))
print(f"rows that share a place at rest with another row (within 0.001 mm): {int((np.bincount(G, minlength=len(G))[G] > 1).sum()):,} of {len(R0):,}; places {ng:,}")
E = {}; EG = {}
for ti, (p0, p1, p2) in enumerate(T):
    for i, k in ((p0, p1), (p1, p2), (p2, p0)):
        E.setdefault((min(i, k), max(i, k)), []).append(ti); gi, gk = G[i], G[k]; EG.setdefault((min(gi, gk), max(gi, gk)), []).append((ti, i, k))
skinT = tp == 0
allE = [(e, ts) for e, ts in E.items() if any(skinT[t] for t in ts)]
nopen = sum(1 for e, ts in allE if len(ts) == 1 and len(EG[(min(G[e[0]], G[e[1]]), max(G[e[0]], G[e[1]]))]) == 1)
ndbl = sum(1 for e, ts in allE if len(ts) == 1 and len(EG[(min(G[e[0]], G[e[1]]), max(G[e[0]], G[e[1]]))]) > 1)
print(f"for scale, over the whole head: edges of skin triangles {len(allE):,}; joined by rows {sum(1 for e, ts in allE if len(ts) >= 2):,}; held by one triangle and doubled by place {ndbl:,}; held by one triangle and by no other place (open) {nopen:,}")
gap_all = np.zeros(len(R0))
for grp in np.unique(G[np.bincount(G, minlength=len(G))[G] > 1]):
    idx = np.where(G == grp)[0]; d = np.linalg.norm(Pw[idx][:, None] - Pw[idx][None], axis=2).max(); gap_all[idx] = d
print(f"   doubled rows, how far apart AS POSED: the greatest over the whole head {gap_all.max() * 1000:.4f} mm; rows over 0.001 mm apart: {int((gap_all > 1e-6).sum())}")
def tri_cos(ti, eye):
    A, B, C = Pw[T[ti]]; n = np.cross(B - A, C - A); n /= max(np.linalg.norm(n), 1e-30); d = eye - (A + B + C) / 3; return float(n @ d / np.linalg.norm(d))
def den_of(ti, X, Y):
    a_, b_, c_ = T[ti]; return (Y[b_] - Y[c_]) * (X[a_] - X[c_]) + (X[c_] - X[b_]) * (Y[a_] - Y[c_])
PX = [("c2_seat_r20", 504, 545, 5), ("c3_seat_l20", 497, 527, 5), ("c3_seat_l20", 502, 562, 5), ("c3_seat_l20", 528, 556, 2), ("c4_draws_seat", 540, 566, 2)]
red = []; n_dbl_px = 0; n_away_px = 0; n_near2 = 0; widest = 0.0; cache = {}
for key, x, y, p in PX:
    c, pl, pm = stills[key]; eye = np.array(c["eye"], float); fov = c["fovDegrees"]
    if key not in cache:
        X, Y, Z = project(Pw, eye, fov); zf, tid, zP = raster(X, Y, Z, 8, BOX); cache[key] = (X, Y, Z, zf, tid)
    X, Y, Z, zf, tid = cache[key]; x0, y0 = BOX[0], BOX[1]
    painted = np.asarray(Image.open(c["parts"][str(p)]["file"]).convert("RGB"))[y, x].tolist()
    tc = tid[(y - y0) * 8:(y - y0 + 1) * 8, (x - x0) * 8:(x - x0 + 1) * 8].ravel(); cov, cnt = np.unique(tc, return_counts=True)
    zmid = float(np.median(zf[(y - y0) * 8:(y - y0 + 1) * 8, (x - x0) * 8:(x - x0 + 1) * 8])); pxmm = W / (2 * math.tan(math.radians(fov) / 2) * zmid) / 1000
    print(f"==== {key} ({x}, {y}) {PN[p]} | plain {pl[y, x].tolist()}, painted {painted} | depth of the cover {zmid:.3f} m; {pxmm:.3f} px a mm there")
    print(f"   covering triangles at 8 x 8 cells: " + ", ".join(f"{int(t)} ({PN[int(tp[t])] if t >= 0 else 'no face'}, {int(n)} cells, cosine to the eye {tri_cos(int(t), eye):+.2f})" for t, n in sorted(zip(cov, cnt), key=lambda q: -q[1])))
    # finer: the px and one px round it at 64 x 64 cells a px
    fb = (x - 1, y - 1, x + 1, y + 1); zf2, tid2, zP2 = raster(X, Y, Z, 64, fb); mine = tid2[64:128, 64:128]; kinds = np.where(mine >= 0, tp[np.maximum(mine, 0)], -1)
    print(f"   at 64 x 64 cells in the px ({64 * 64} cells): " + ", ".join(f"{PN[int(k)]} {int(n)}" for k, n in sorted(zip(*np.unique(kinds, return_counts=True)), key=lambda q: -q[1])) + f"; in the 3 x 3 px round it: " + ", ".join(f"{PN[int(k)]} {int(n)}" for k, n in sorted(zip(*np.unique(np.where(tid2 >= 0, tp[np.maximum(tid2, 0)], -1), return_counts=True)), key=lambda q: -q[1])))
    st = {"joined": 0, "open": 0, "doubled": 0, "part way": 0, "joined by 3 or more": 0}; away = 0; lines = []; pxgap = 0.0
    for t in [int(t) for t in cov if t >= 0]:
        for i, k in ((T[t][0], T[t][1]), (T[t][1], T[t][2]), (T[t][2], T[t][0])):
            i, k = int(i), int(k); others = [o for o in E[(min(i, k), max(i, k))] if o != t]; gk = (min(G[i], G[k]), max(G[i], G[k])); byplace = [(o, a_, b_) for o, a_, b_ in EG[gk] if o != t and o not in others]
            if others:
                kind = "joined" if len(others) == 1 else "joined by 3 or more"; nb = others; gap = 0.0
            elif byplace:
                kind = "doubled"; nb = [o for o, _, _ in byplace]; gap = max(np.linalg.norm(Pw[i] - Pw[q]) for o, a_, b_ in byplace for q in (a_, b_) if G[q] == G[i]) ; gap = max(gap, max(np.linalg.norm(Pw[k] - Pw[q]) for o, a_, b_ in byplace for q in (a_, b_) if G[q] == G[k]))
            else:
                A, B = R0[i], R0[k]; L = np.linalg.norm(B - A); cand = tree.query_ball_point((A + B) / 2, L / 2 + 1e-6); on = []
                for q in cand:
                    if G[q] in (G[i], G[k]): continue
                    s = float((R0[q] - A) @ (B - A) / L / L); dq = np.linalg.norm(R0[q] - (A + s * (B - A)))
                    if 0 < s < 1 and dq < 1e-6: on.append(q)
                if on:
                    kind = "part way"; nb = sorted({ti for q in on for ti in np.where((T == q).any(1))[0].tolist()}); s_ = [float((Pw[q] - Pw[i]) @ (Pw[k] - Pw[i]) / max(np.linalg.norm(Pw[k] - Pw[i]) ** 2, 1e-30)) for q in on]; gap = max(np.linalg.norm(Pw[q] - (Pw[i] + s * (Pw[k] - Pw[i]))) for q, s in zip(on, s_))
                else: kind = "open"; nb = []; gap = 0.0
            st[kind] += 1; nbtxt = []
            for o in nb[:4]:
                cs = tri_cos(o, eye); drawn = den_of(o, X, Y) < 0; away += (not drawn); nbtxt.append(f"{o} ({PN[int(tp[o])]}, cosine {cs:+.2f}, {'drawn' if drawn else 'LOOKS AWAY, not drawn'})")
            w = gap * 1000 * pxmm; pxgap = max(pxgap, w)
            if kind != "joined" or any("AWAY" in s for s in nbtxt): lines.append(f"      triangle {t} edge rows {i}-{k}: {kind}; neighbours: {'; '.join(nbtxt) if nbtxt else 'none'}" + (f"; apart as posed {gap * 1000:.4f} mm = {w:.4f} px at the most" if kind in ("doubled", "part way") else ""))
    print(f"   (a) edges of the covering triangles: " + ", ".join(f"{k_} {n_}" for k_, n_ in st.items()) + f" | (b) neighbours that look away from the eye: {away} | (c) the widest gap by the doubled or part-way edges: {pxgap:.4f} px")
    for l in lines[:14]: print(l)
    if len(lines) > 14: print(f"      ... and {len(lines) - 14} more edges of those kinds")
    # (d) how far the painted part, and any face that is not skin, is the nearest face by the lay
    nearp = np.where(tid >= 0, tp[np.maximum(tid, 0)], -1); cy, cx = (np.indices(nearp.shape) + 0.5) / 8; dd = np.hypot(cx + x0 - (x + 0.5), cy + y0 - (y + 0.5))
    def nearest(mask): return (float(dd[mask].min()), tuple(np.round([cx[mask][dd[mask].argmin()] + x0, cy[mask][dd[mask].argmin()] + y0], 2).tolist())) if mask.any() else (float("inf"), None)
    dp, wp = nearest(nearp == p); dn, wn = nearest(nearp != 0); kn = PN[int(nearp[(dd == dn) & (nearp != 0)][0])] if np.isfinite(dn) else "none"
    pmask = pm[p]; ys_, xs_ = np.where(pmask); dpaint = np.hypot(xs_ - x, ys_ - y); dpaint = dpaint[dpaint > 0]
    print(f"   (d) from the px's middle: the nearest cell with {PN[p]} as the nearest face {dp:.2f} px away at {wp}; the nearest cell with any face but skin {dn:.2f} px away ({kn}) at {wn}; the nearest other painted px of {PN[p]} in the stills {float(dpaint.min()) if len(dpaint) else float('inf'):.2f} px away")
    n_dbl_px += st["doubled"] > 0; n_away_px += away > 0; n_near2 += dp <= 2.0; widest = max(widest, pxgap)
    if st["open"]: red.append(f"(r1) an open edge at {key} ({x}, {y})")
    if pxgap >= 1.0: red.append(f"(r2) a gap of {pxgap:.2f} px at {key} ({x}, {y})")
print("==== against the forecast")
print(f"   (f-a) open edges 0; doubled at 2 or more px; part way 0; doubled apart under 0.01 mm: px with a doubled edge {n_dbl_px} of 5")
print(f"   (f-b) a face that looks away at 1 or more px: {n_away_px} of 5")
print(f"   (f-c) no gap over 0.2 px: the widest {widest:.4f} px")
print(f"   (f-d) the painted part nearest within 2.0 px at 3 or more px: {n_near2} of 5")
print(f"the read's time {time.time() - t0:.0f} s; reds named: {len(red)} {red}")
sys.exit(3 if red else 0)
