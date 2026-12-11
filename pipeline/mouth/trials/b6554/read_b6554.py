#!/usr/bin/env python3
# read_b6554.py (B6554 (2)(c), (4); WORDS_b6554.md pushed first, this reader's sha256 in it): the reader of the second trace draw of c3, rough tier.
# 0. the draw against b6374's (instant, weights, the plain still's bytes), the head's skin material and the draw order as the page printed them.
# A. the score of the lay on the 24 named rows again. B. the SKIN3 still (skin triangles 1535, 3985, 1559 painted) at the two px, beside the lay's
# own cover of those three triangles and beside b6374's lining and lower teeth stills (the same plain bytes). Reads files; writes only its print.
import json, struct, math, hashlib, numpy as np
from PIL import Image
S = "/dev/shm/mi/b6554"; D = f"{S}/draw"; GLB = "/dev/shm/mi/b6374/draw/vince_tip.rough.glb"; OLD = "/dev/shm/mi/b6374/draw"; W = 1080
PXS = [(497, 527, 5, "lining"), (528, 556, 2, "lower teeth")]; BOX = (470, 505, 610, 585); THREE = [1535, 3985, 1559]
rec = json.load(open(f"{D}/print.json")); pr = json.load(open(f"{D}/probe.json")); old = json.load(open(f"{OLD}/print.json"))
b = open(GLB, "rb").read(); clen = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + clen]); bin0 = 20 + clen + 8; CT = {5121: "u1", 5123: "<u2", 5125: "<u4", 5126: "<f4"}
def view(vi, dt, n, off=0): v = j["bufferViews"][vi]; assert not v.get("byteStride"); return np.frombuffer(b, dt, n, bin0 + v.get("byteOffset", 0) + off)
def acc(i, w):
    a = j["accessors"][i]; n = a["count"]; dt = CT[a["componentType"]]
    out = view(a["bufferView"], dt, n * w, a.get("byteOffset", 0)).reshape(-1, w).copy() if "bufferView" in a else np.zeros((n, w), dt)
    if "sparse" in a: sp = a["sparse"]; ix = view(sp["indices"]["bufferView"], CT[sp["indices"]["componentType"]], sp["count"], sp["indices"].get("byteOffset", 0)); out[ix] = view(sp["values"]["bufferView"], dt, sp["count"] * w, sp["values"].get("byteOffset", 0)).reshape(-1, w)
    return out
hm = [m for m in j["meshes"] if m.get("name") == "head"][0]; prim = hm["primitives"][0]; names = hm["extras"]["targetNames"]
R0 = acc(prim["attributes"]["POSITION"], 3).astype(float); T = acc(prim["indices"], 1).ravel().astype(np.int64).reshape(-1, 3)
# ---- 0. the draw's own record
c = rec["cells"][0]; oc = [x for x in old["cells"] if x["key"] == "c3_seat_l20"][0]; ins = rec["instant"]
same_w = c["weightsAfterThePlain"] == oc["weightsAfterThePlain"]; same_plain = c["plainSha256"] == oc["plainSha256"]; same_inst = (ins["f"], ins["tick"], ins["jaw"]) == (46, 92, 0.35537)
print(f"read_b6554.py | 0. the draw: {rec['seconds']} s; the instant {ins}; the eye {c['eye']} (b6374's {oc['eye']}); the aim {rec['setup']['aim']}")
print(f"   weights at 4 places the same as b6374's c3: {same_w}; the paint left the weights: {c['weightsAfterTheLastPaintTheSame']}; the plain still sha256 {c['plainSha256'][:16]} (b6374's {oc['plainSha256'][:16]}): the same bytes {same_plain}")
print(f"   painted triangles {rec['setup']['painted']}; the seeds on the page {rec['setup']['seeds']}; head asks {len(rec['headAsks'])}; notes {len(rec['notes'])}; cameras the page holds {len(pr['cameras'])} (the eye: MADE, not read)")
m = pr["material"]; o = pr["order"]
print(f"   THE HEAD'S SKIN MATERIAL as the page holds it: {json.dumps(m)}")
print(f"   THE DRAW ORDER: {json.dumps(o)}")
u5 = (not m["isArray"]) and m["type"] == "MeshStandardMaterial" and m["side"] == 0 and m["depthWrite"] is True and m["depthTest"] is True and m["alphaTest"] == 0 and m["transparent"] is False and len(o["groups"]) <= 1
print(f"   -> (u1) {'HELD' if same_w and same_plain and same_inst else 'FELL'}; (u5) {'HELD' if u5 else 'FELL'}", flush=True)
# ---- A. the score again
hd = [d for d in pr["draws"] if d["name"] == rec["head"]["mesh"] and d["points"] == len(R0)][0]; M = np.array(hd["matrixWorld"], float).reshape(4, 4).T; P = R0.copy()
for k, tg in enumerate(prim["targets"]):
    w = float(hd["weights"].get(names[k], 0.0))
    if w != 0: P = P + acc(tg["POSITION"], 3).astype(float) * w
Wn = P @ M[:3, :3].T + M[:3, 3]; eye = np.array(c["eye"], float); aim = np.array(rec["setup"]["aim"], float)
f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = math.tan(math.radians(70) / 2); v = Wn - eye; Z = v @ f; X = (v @ r / Z / t + 1) / 2 * W; Y = (1 - v @ u / Z / t) / 2 * W
da = np.array([math.hypot(X[p["row"]] - p["px"][0], Y[p["row"]] - p["px"][1]) for p in pr["points"]])
print(f"A. the lay from the file through this draw's printed matrixWorld against the page's own px: within 0.01 px {int((da <= 0.01).sum())} of {len(da)}; greatest {da.max():.6f} px", flush=True)
# ---- B. the SKIN3 still
def raster(Sx, box):
    x0, y0, x1, y1 = box; Hb, Wb = (y1 - y0 + 1) * Sx, (x1 - x0 + 1) * Sx; Xs = X * Sx - x0 * Sx; Ys = Y * Sx - y0 * Sx; zf = np.full((Hb, Wb), 1e9); tid = np.full((Hb, Wb), -1, np.int32); tx = Xs[T]; ty = Ys[T]
    for ti in np.where((tx.max(1) >= 0) & (tx.min(1) <= Wb) & (ty.max(1) >= 0) & (ty.min(1) <= Hb) & (Z[T].min(1) > 0.05))[0]:
        a, bq, cq = T[ti]; xa = max(int(np.floor(tx[ti].min())), 0); xb = min(int(np.ceil(tx[ti].max())), Wb - 1); ya = max(int(np.floor(ty[ti].min())), 0); yb = min(int(np.ceil(ty[ti].max())), Hb - 1)
        if xa > xb or ya > yb: continue
        den = (Ys[bq] - Ys[cq]) * (Xs[a] - Xs[cq]) + (Xs[cq] - Xs[bq]) * (Ys[a] - Ys[cq])
        if abs(den) < 1e-12 or den >= 0: continue  # one side, the front
        px, py = np.meshgrid(np.arange(xa, xb + 1) + 0.5, np.arange(ya, yb + 1) + 0.5)
        la = ((Ys[bq] - Ys[cq]) * (px - Xs[cq]) + (Xs[cq] - Xs[bq]) * (py - Ys[cq])) / den; lb = ((Ys[cq] - Ys[a]) * (px - Xs[cq]) + (Xs[a] - Xs[cq]) * (py - Ys[cq])) / den; lc = 1 - la - lb
        zz = 1.0 / (la / Z[a] + lb / Z[bq] + lc / Z[cq]); inn = (la >= 0) & (lb >= 0) & (lc >= 0); sl = (slice(ya, yb + 1), slice(xa, xb + 1)); ok = inn & (zz < zf[sl]); zf[sl][ok] = zz[ok]; tid[sl][ok] = ti
    return tid
SB = 16; tid = raster(SB, BOX); Hb, Wb = tid.shape[0] // SB, tid.shape[1] // SB; lay3 = np.isin(tid, THREE).reshape(Hb, SB, Wb, SB).transpose(0, 2, 1, 3).reshape(Hb, Wb, SB * SB).sum(2) / (SB * SB)
def rule(a): a = a.astype(int); return (a[..., 1] - a[..., 0] >= 40) & (a[..., 1] - a[..., 2] >= 40)
img = lambda p: np.asarray(Image.open(p).convert("RGB")); pl = img(c["plain"]); sk = img(c["paints"]["skin3"]["file"]); opl = img(oc["plain"]); li = img(oc["parts"]["5"]["file"]); lt = img(oc["parts"]["2"]["file"])
FULL = np.array([156, 221, 86], float); lin = lambda q: np.where(np.asarray(q, float) / 255 <= 0.04045, np.asarray(q, float) / 255 / 12.92, ((np.asarray(q, float) / 255 + 0.055) / 1.055) ** 2.4)
mS = rule(sk) & ~rule(pl); mL = rule(li) & ~rule(opl); mT = rule(lt) & ~rule(opl); chg = (sk != pl).any(2); box = (slice(BOX[1], BOX[3] + 1), slice(BOX[0], BOX[2] + 1)); mSb = mS[box]
print(f"B. the SKIN3 still, {sk.shape[1]} x {sk.shape[0]}, no scale: px painted by the count rule {int(mS.sum())} in the still, {int(mSb.sum())} in the mouth's box; px that differ from the plain at all {int(chg.sum())}; the plain against b6374's plain: px that differ {int((pl != opl).any(2).sum())}")
half = lay3 >= 0.5; anyc = lay3 > 0
print(f"   the lay's cover of the three triangles as the nearest front face, 16 x 16 cells a px, in the mouth's box: {lay3.sum():.2f} px2 together; px with half or more {int(half.sum())}; px with any {int(anyc.sum())}")
print(f"   paint against the lay (half or more): in both {int((mSb & half).sum())}; painted and under half in the lay {int((mSb & ~half).sum())}; half or more in the lay and not painted {int((~mSb & half).sum())}; painted with none of the lay {int((mSb & ~anyc).sum())}")
gives = {}
for (x, y, pk, pn) in PXS:
    p0 = pl[y, x].astype(int); p1 = sk[y, x].astype(int); g = bool(mS[y, x]); gives[(x, y)] = g; sh = (p1 - p0) / np.where(FULL - p0 == 0, np.nan, FULL - p0); shl = (lin(p1) - lin(p0)) / (lin(FULL) - lin(p0)); other = li if pk == 5 else lt; q1 = other[y, x].astype(int); shq = (lin(q1) - lin(p0)) / (lin(FULL) - lin(p0))
    print(f"   c3 ({x}, {y}): plain {p0.tolist()}, SKIN3 painted {p1.tolist()}: by the count rule {'PAINTED' if g else 'not painted'}; share against the full paint (156, 221, 86) by bytes R G B {np.round(sh, 3).tolist()}, in linear light {np.round(shl, 3).tolist()}; the lay's cover of the three at this px {lay3[y - BOX[1], x - BOX[0]]:.3f}")
    print(f"      beside it b6374's {pn} still at the px {q1.tolist()} (share in linear light {np.round(shq, 3).tolist()}); the green shares in linear light, SKIN3 and {pn} together: {shl[1] + shq[1]:.3f}")
    print(f"      7 x 7 px about it, the px in the middle, rows down ('S' SKIN3 painted, 'L' lining painted, 'T' lower teeth painted, 'B' two of them, '.' none); beside each row the lay's cover of the three in tenths:")
    for yy in range(y - 3, y + 4):
        row = ""; lay = ""
        for xx in range(x - 3, x + 4):
            k = [mS[yy, xx], mL[yy, xx], mT[yy, xx]]; row += "B" if sum(k) > 1 else ("S" if k[0] else "L" if k[1] else "T" if k[2] else "."); lay += str(min(9, int(lay3[yy - BOX[1], xx - BOX[0]] * 10)))
        print(f"         y {yy}: {row}   {lay}")
u3 = all(gives.values()); n = int(mS.sum())
print(f"   -> (u3) {'HELD' if u3 else 'FELL'} (the paint of the three gives (497, 527): {gives[(497, 527)]}; (528, 556): {gives[(528, 556)]}); (u4) px painted {n}: {'HELD' if 22 <= n <= 46 else 'FELL'}; (u6) the run {rec['seconds']} s: {'HELD' if 230 <= rec['seconds'] <= 290 else 'FELL'}")
