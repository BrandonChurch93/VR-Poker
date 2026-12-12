#!/usr/bin/env python3
# lay_b7173.py (B7173 (3); WORDS_b7173.md pushed first; pushed before it runs). By file, no page: it lays the head's triangles on the still's
# px by b7118's corner file (each point as the page's own vertex text placed it, frame 46, c1) and names, at each of the 4 sample places of a
# px, the front triangle. It reads b6374's kept stills and b7118's pair with read_b6374.py's rule. It makes no still, changes nothing, names no cause.
import json, struct, base64, hashlib, collections, sys
OTHER = len(sys.argv) > 1 and sys.argv[1] == "other"   # added after lay_1.out: the places the other way, and rows (K7) to (K9)
import numpy as np
from PIL import Image
row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
ld = lambda f: np.asarray(Image.open(f).convert("RGB")).astype(int); gm = lambda M: np.minimum(M[..., 1] - M[..., 0], M[..., 1] - M[..., 2])
b = open("/dev/shm/mi/b6374/draw/vince_tip.rough.glb", "rb").read(); n = struct.unpack("<I", b[12:16])[0]; J = json.loads(b[20:20 + n]); BB = b[20 + n + 8:]
def acc(i):
    a = J["accessors"][i]; v = J["bufferViews"][a["bufferView"]]; dt = {5121: "u1", 5123: "<u2", 5125: "<u4", 5126: "<f4"}[a["componentType"]]; k = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
    return np.frombuffer(BB, dt, a["count"] * k, v.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(a["count"], k)
pr = [q for m in J["meshes"] for q in m["primitives"] if "_PART" in q["attributes"]][0]; part = np.rint(acc(pr["attributes"]["_PART"])[:, 0]).astype(int); F = acc(pr["indices"]).reshape(-1, 3).astype(int)
cf = json.load(open("/dev/shm/mi/b7118/draw/f46_c1_seat.corner.arrays.json")); C = np.frombuffer(base64.b64decode(cf["corners"]["base64"]), "<f4").reshape(-1, 4).astype(float)
FI = np.frombuffer(base64.b64decode(cf["index"]["base64"]), "<u2").reshape(-1, 3).astype(int)
print(f"the head's file: points {len(part)}, triangles {len(F)}; the corner file: points {len(C)}, its list is the file's: {bool(FI.shape == F.shape and (FI == F).all())}; w least {C[:, 3].min():.4f}, greatest {C[:, 3].max():.4f} m; other names in the corner file: {[k for k in cf if k not in ('corners', 'index')]}")
W = 1080; X = (C[:, 0] / C[:, 3] * 0.5 + 0.5) * W; Y = (C[:, 1] / C[:, 3] * 0.5 + 0.5) * W; Z = C[:, 2] / C[:, 3]; Wc = C[:, 3]
tp = part[F]; all_of = np.where((tp[:, 0] == tp[:, 1]) & (tp[:, 1] == tp[:, 2]), tp[:, 0], -1); has5 = (tp == 5).any(axis=1); mix5 = has5 & (all_of != 5); mixed = all_of == -1
x0, x1, y0, y1 = 485, 596, 508, 564   # the px read: x 485..595, y 508..563 of the still
SAMP = [(0.375, 0.125), (0.875, 0.375), (0.125, 0.625), (0.625, 0.875)]; xs, ys = np.meshgrid(np.arange(x0, x1), np.arange(y0, y1)); nx, ny = x1 - x0, y1 - y0
pts = []   # way 0 as laid, way 1 with 1 - x; window y up
for way in (0, 1):
    for sx, yu in SAMP: pts.append(np.stack([(xs + (sx if way == 0 else 1 - sx)).ravel(), (W - 1 - ys + yu).ravel()], axis=1))
PT = np.concatenate(pts); NP = len(PT); px_, py_ = PT[:, 0], PT[:, 1]
ax, ay, bx, by, cx, cy = X[F[:, 0]], Y[F[:, 0]], X[F[:, 1]], Y[F[:, 1]], X[F[:, 2]], Y[F[:, 2]]; area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay)
near = (np.minimum(np.minimum(ax, bx), cx) < x1 + 1) & (np.maximum(np.maximum(ax, bx), cx) > x0 - 1) & (np.minimum(np.minimum(ay, by), cy) < W - y0 + 1) & (np.maximum(np.maximum(ay, by), cy) > W - y1 - 1) & (np.abs(area) > 1e-12) & (Wc[F] > 0).all(axis=1)
MODES = ["counter-clockwise kept", "clockwise kept", "both kept"]; z1 = np.full((3, NP), np.inf); t1 = np.full((3, NP), -1); z2 = np.full((3, NP), np.inf); t2 = np.full((3, NP), -1)
for t in np.where(near)[0]:
    m = (px_ >= min(ax[t], bx[t], cx[t])) & (px_ <= max(ax[t], bx[t], cx[t])) & (py_ >= min(ay[t], by[t], cy[t])) & (py_ <= max(ay[t], by[t], cy[t])); i = np.where(m)[0]
    if not len(i): continue
    lb = ((px_[i] - ax[t]) * (cy[t] - ay[t]) - (cx[t] - ax[t]) * (py_[i] - ay[t])) / area[t]; lc = ((bx[t] - ax[t]) * (py_[i] - ay[t]) - (px_[i] - ax[t]) * (by[t] - ay[t])) / area[t]; la = 1 - lb - lc
    k = (la >= 0) & (lb >= 0) & (lc >= 0); i = i[k]
    if not len(i): continue
    z = la[k] * Z[F[t, 0]] + lb[k] * Z[F[t, 1]] + lc[k] * Z[F[t, 2]]
    for mo in ((0, 2) if area[t] > 0 else (1, 2)):
        f1 = z < z1[mo, i]; f2 = ~f1 & (z < z2[mo, i]); j = i[f1]; z2[mo, j] = z1[mo, j]; t2[mo, j] = t1[mo, j]; z1[mo, j] = z[f1]; t1[mo, j] = t; j = i[f2]; z2[mo, j] = z[f2]; t2[mo, j] = t
def metres(t, p):   # metres before the eye of triangle t at point p (the corners' w, 1 / w laid flat)
    if t < 0: return float("nan")
    lb = ((px_[p] - ax[t]) * (cy[t] - ay[t]) - (cx[t] - ax[t]) * (py_[p] - ay[t])) / area[t]; lc = ((bx[t] - ax[t]) * (py_[p] - ay[t]) - (px_[p] - ax[t]) * (by[t] - ay[t])) / area[t]; la = 1 - lb - lc
    return 1.0 / (la / Wc[F[t, 0]] + lb / Wc[F[t, 1]] + lc / Wc[F[t, 2]])
def counts(mo, way):   # per px: samples whose front triangle is all of part k (k 0..7), and samples whose front triangle has one or two corners of part 5
    T = t1[mo, way * 4 * nx * ny:(way + 1) * 4 * nx * ny].reshape(4, ny, nx); cls = np.where(T >= 0, all_of[np.maximum(T, 0)], -2); nall = np.stack([(cls == k).sum(axis=0) for k in range(8)]); nm5 = ((T >= 0) & mix5[np.maximum(T, 0)]).sum(axis=0)
    return T, nall, nm5
d = json.load(open("/dev/shm/mi/b6374/draw/print.json")); c = d["cells"][0]; A = ld(c["plain"]); Bp = {int(k): ld(c["parts"][k]["file"]) for k in c["parts"]}; P = {k: (gm(Bp[k]) >= 40) & ~(gm(A) >= 40) for k in Bp}
hits = sum(P[k].astype(int) for k in P); df = {k: np.abs(A - Bp[k]).max(axis=2) > 0 for k in Bp}
A2 = ld("/dev/shm/mi/b7118/draw/f46_c1_seat.plain.png"); Fl = ld("/dev/shm/mi/b7118/draw/f46_c1_seat.lift5.png"); D = np.abs(A2 - Fl).max(axis=2) > 0
cut = lambda M: M[y0:y1, x0:x1]; reg = np.zeros(A.shape[:2], bool); reg[y0:y1, x0:x1] = True
print(f"the px read: x {x0}..{x1 - 1}, y {y0}..{y1 - 1}; triangles laid near them {int(near.sum())}; px outside it that differ in the lift still {int((D & ~reg).sum())}, that differ in part 5's painted still {int((df[5] & ~reg).sum())}, that pass in two stills {int(((hits > 1) & ~reg).sum())}")
best = None
for way in (0, 1):
    for mo in range(3):
        T, nall, nm5 = counts(mo, way); S = nall[5] > 0; Dd = cut(df[5]); both = int((S & Dd).sum()); onlyS = int((S & ~Dd).sum()); onlyD = int((~S & Dd).sum())
        ag = sum(int(((nall[k] > 0) & cut(df[k])).sum()) for k in (1, 3, 4, 5)); mis = sum(int(((nall[k] > 0) ^ cut(df[k])).sum()) for k in (1, 3, 4, 5))
        print(f"   the lay, places {'as laid' if way == 0 else 'with 1 - x'}, {MODES[mo]}: part 5: px with a sample on a triangle all of part 5 {int(S.sum())}; in both with the px that differ in its painted still {both}, the lay alone {onlyS}, the still alone {onlyD} | parts 1, 3, 4, 5 together: in both {ag}, in one alone {mis}")
        if best is None or (both - onlyS - onlyD) > best[0]: best = (both - onlyS - onlyD, way, mo, both, onlyS, onlyD)
_, way, mo, both, onlyS, onlyD = best
if OTHER: way = 1 - way; print("OPTION other: the places the other way, the same side rule")
T, nall, nm5 = counts(mo, way); off = way * 4 * nx * ny
print(f"the way used below: places {'as laid' if way == 0 else 'with 1 - x'}, {MODES[mo]} (the head's side by b6374's print: {d['setup']['headSide']})")
row("K1", both >= 170, "part 5, c1: 170 or more px in both (a sample on a triangle all of part 5; differs in part 5's painted still, 180)", f"in both {both}, the lay alone {onlyS}, the still alone {onlyD}; the px that differ in that still {int(df[5].sum())}")
m50 = int((mixed & has5 & (tp == 0).any(axis=1)).sum()); kinds = collections.Counter(tuple(sorted(set(r.tolist()))) for r in tp[mix5])
row("K2", int(mixed.sum()) == 451 and m50 > 20, "451 triangles have corners of two parts or more; more than 20 have a corner of part 5 and a corner of part 0", f"{int(mixed.sum())}; with a corner of part 5 {int(mix5.sum())}, by the parts of their corners {dict(sorted(kinds.items()))}; with part 5 and part 0 {m50}")
def show(x, y):
    out = []
    for s in range(4):
        p = off + s * nx * ny + (y - y0) * nx + (x - x0); a, bq = int(t1[mo, p]), int(t2[mo, p]); ma, mb = metres(a, p), metres(bq, p)
        out.append(f"s{s + 1}: front {a} {tp[a].tolist() if a >= 0 else None} {ma:.5f} m, next {bq} {tp[bq].tolist() if bq >= 0 else None} {(mb - ma) * 1000:.2f} mm behind")
    return "; ".join(out)
n19 = D & ~df[5]; ys19, xs19 = np.where(n19); ok19 = []
print("==== (a) the px that differ in the lift still and do not differ at all in part 5's painted still")
for y, x in zip(ys19, xs19):
    a5 = int(nall[5][y - y0, x - x0]); m5 = int(nm5[y - y0, x - x0]); ok19.append(m5 >= 1 and a5 == 0)
    print(f"   ({x}, {y}) plain {A[y, x].tolist()}, lift {Fl[y, x].tolist()} | samples on a triangle with one or two corners of part 5: {m5}; all of part 5: {a5} | {show(x, y)}")
row("K3", all(ok19) and len(ok19) == 19, "each of the 19 px has a sample or more on a triangle with one or two corners of part 5, and none on a triangle all of part 5: 19 of 19", f"{sum(ok19)} of {len(ok19)}")
any5 = (nall[5] + nm5) > 0; Dc = cut(D); in198 = int((any5 & Dc).sum()); notin = any5 & ~Dc; ny_, nx_ = np.where(notin)
tab = collections.Counter((int(nall[5][y, x] > 0), int(nm5[y, x] > 0)) for y, x in zip(*np.where(Dc)))
print(f"   the px that differ in the lift still, by (a sample all of part 5, a sample with one or two corners of part 5): {dict(sorted(tab.items()))}")
print(f"   px with such a sample that do not differ in the lift still: {[(int(x + x0), int(y + y0), A[y + y0, x + x0].tolist(), int(nall[5][y, x]), int(nm5[y, x])) for y, x in zip(ny_, nx_)][:12]}")
row("K4", in198 >= 190 and int(notin.sum()) <= 6, "of the 198 px, 190 or more have a sample on a triangle with a corner of part 5; px not among them with such a sample: 6 or fewer", f"{in198} of {int(Dc.sum())} (of {int(D.sum())} in the still); not among them {int(notin.sum())}")
two = (hits > 1) & reg; ys2, xs2 = np.where(two); ok2 = []
print("==== (b) c1's px that pass in two painted stills")
for y, x in zip(ys2, xs2):
    ks = [k for k in P if P[k][y, x]]; na = [int(nall[k][y - y0, x - x0]) for k in ks]; g = all(v >= 1 for v in na); ok2.append(g)
    print(f"   ({x}, {y}) parts {ks}: samples whose front triangle is all of each {na}; their painted stills {[Bp[k][y, x].tolist() for k in ks]}; plain {A[y, x].tolist()}{'' if g else ' | NOT BOTH: ' + show(x, y)}")
row("K5", sum(ok2) >= 25 and len(ok2) == 31, "of the 31 px, 25 or more have a sample on a triangle all of the one part and another on a triangle all of the other", f"{sum(ok2)} of {len(ok2)}")
print("==== the painted colour by the samples the lay gives the part (part; samples of 4; px; the two commonest colours with their px)")
for k in (4, 5, 1):
    for s in range(0, 5):
        mk = (nall[k] == s) & (cut(df[k]) if s else np.ones((ny, nx), bool)); cols = collections.Counter(tuple(v) for v in cut(Bp[k])[mk].tolist()); print(f"   part {k}, {s} of 4: px {int(mk.sum())}; {cols.most_common(2)}; of them that differ in its painted still {int((mk & cut(df[k])).sum())}, that pass the rule {int((mk & cut(P[k])).sum())}")
m4 = nall[4] == 4; c4 = collections.Counter(tuple(v) for v in cut(Bp[4])[m4].tolist()); top = c4.most_common(1)[0] if c4 else (None, 0)
row("K6", int(m4.sum()) > 0 and c4.get((124, 210, 63), 0) * 2 > int(m4.sum()), "in part 4's painted still, of the px whose 4 samples are all on triangles all of part 4, more than half are 124, 210, 63", f"{c4.get((124, 210, 63), 0)} of {int(m4.sum())}; the commonest {top}")
lev = lambda g: 0 if g < 100 else 1 if g < 175 else 2 if g < 206 else 3 if g < 218 else 4
sums = [sum(lev(int(Bp[k][y, x][1])) for k in P if P[k][y, x]) for y, x in zip(ys2, xs2)]
row("K7", all(s <= 4 for s in sums) and sum(1 for s in sums if s == 4) >= 27 and len(sums) == 31, "at each of the 31 px the two parts' samples by the level rule sum to 4 or fewer: 31 of 31; 27 or more sum to 4", f"sums {sorted(collections.Counter(sums).items())}; 4 or fewer {sum(1 for s in sums if s <= 4)} of {len(sums)}; over 4 at {[(int(x), int(y)) for (y, x), s in zip(zip(ys2, xs2), sums) if s > 4]}")
ok8 = [(int(x), int(y)) for y, x in zip(ys19, xs19) if nm5[y - y0, x - x0] >= 1]
row("K8", OTHER and len(ok8) >= 17 and (581, 530) in ok8, "with the places the other way, 17 or more of the 19 px have a sample on a triangle with one or two corners of part 5; (581, 530) is one", f"{'the places the other way' if OTHER else 'NOT this run (the option was not given)'}: {len(ok8)} of {len(ys19)}; (581, 530) among them {(581, 530) in ok8}; those without {[(int(x), int(y)) for y, x in zip(ys19, xs19) if nm5[y - y0, x - x0] < 1]}")
L = lambda M: 0.299 * M[..., 0] + 0.587 * M[..., 1] + 0.114 * M[..., 2]; dl = (L(Fl) - L(A2))[n19]; up, dn = int((dl > 0).sum()), int((dl < 0).sum()); dall = (L(Fl) - L(A2))[D]
row("K9", up > dn, "of the 19 px, more rose in luma in the lift still than fell", f"rose {up}, fell {dn}, the same {int((dl == 0).sum())}; luma change least {dl.min():.1f}, greatest {dl.max():.1f} | of all {int(D.sum())} that differ: rose {int((dall > 0).sum())}, fell {int((dall < 0).sum())}; the px that fell, by (a sample all of part 5, a sample with one or two corners of part 5): {dict(sorted(collections.Counter((int(nall[5][y - y0, x - x0] > 0), int(nm5[y - y0, x - x0] > 0)) for y, x in zip(*np.where(D & ((L(Fl) - L(A2)) < 0)))).items()))}")
