# B8020 4 (iii), mend 14: HIS BROWS ARE THINNER THAN THE APPROVED ONES. Read on the approved front picture (F3, rest) and on the game's close
# still, in parts of the distance between the eyes: the approved brow is 0.13 to 0.15 thick and its lower edge lies 0.24 to 0.26 over the eyes;
# the game's is 0.10 to 0.13 thick and its lower edge 0.27 to 0.29 over them; the top edges agree. So the lower edge comes down by G metres.
# This moves POINTS of the draw `head`, in y only (head space, eyes at y = 0.001), and types no picture: the paint rides on its triangles, so
# no new edge is painted. (Tried first and dropped, four ways: painting a new lower edge. The brow's underside is a wall whose paint lies in
# scrap islands of the picture; every painted edge drew ragged or as a pale ledge.)
#   the body of a brow = the dark texels of the face's colour picture (luminance under LUM) with a dark majority within R metres (at least FB)
#   that do not face down (normal's y over NY); y_low(x) and y_top(x) = its 3rd and 97th hundredth of y in bins of BIN metres of |x|, a median
#   of 3, drawn straight between bins, for each side, held at the end bins' values beyond the ends. EDGES=<a json this tool wrote> takes the
#   outline from that run instead (the pair before the mouth and the built pair are one head with other points round the mouth: the outline
#   is read on the built head and given to the head before the mouth, so that what the mouth's tool builds is the same file).
#   a point at (x, y, z) moves down by G * tx * wz * p:
#     p  = 0 at and over y_top; (y_top - y) / (y_top - y_low) on the body (it stretches evenly); 1 from y_low down to y_low - WD (the underside
#          and its foot ride whole); a smooth step from 1 down to 0 at y_low - WD - DEC, never under YMIN (the skin over the lid closes up;
#          the lid and the eye do not move);
#     tx = 1 between the brow's ends, a smooth step to 0 over TAP beyond each end;
#     wz = 0 behind z = Z[0], 1 ahead of z = Z[1] (the back of the head stays).
# Normals, shapes (morph targets) and every other accessor stay. One file in, one file out; types nothing in a tree.
# usage: python3 -B b8020.browwarp.py <out.json> TREE=<tree with pipeline/mouth> IN=<head glb> OUT=<head glb> [EDGES=<json>] [G=0.002] [WD=0.004] [DEC=0.006]
#        [YMIN=0.013] [TAP=0.005] [Z=-0.015,0.0] [R=0.0012] [FB=0.65] [NY=-0.3] [BIN=0.002] [LUM=0.17] [Y=0.013,0.050] [X=0.004,0.097]
import io, os, sys, json, struct, importlib.util
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
fout = sys.argv[1]; arg = dict(a.split("=", 1) for a in sys.argv[2:]); here = os.path.dirname(os.path.abspath(__file__))
sys.argv = [sys.argv[0], fout, "TREE=" + arg["TREE"], "GAIN=1"]; sp = importlib.util.spec_from_file_location("sock", os.path.join(here, "b8020.socket.py")); S = importlib.util.module_from_spec(sp); sp.loader.exec_module(S); glbio = S.glbio
fl = lambda k, d: [float(t) for t in arg.get(k, d).split(",")]; W = S.W; num = lambda k, d: float(arg.get(k, d))
G = num("G", "0.002"); WD = num("WD", "0.004"); DEC = num("DEC", "0.006"); YMIN = num("YMIN", "0.013"); TAP = num("TAP", "0.005"); ZZ = fl("Z", "-0.015,0.0")
R = num("R", "0.0012"); FB = num("FB", "0.65"); NYW = num("NY", "-0.3"); BIN = num("BIN", "0.002"); LUM = num("LUM", "0.17"); YY = fl("Y", "0.013,0.050"); XX = fl("X", "0.004,0.097")
raw = bytearray(open(arg["IN"], "rb").read()); src = bytes(raw); g, b = glbio.load(arg["IN"]); jl = struct.unpack("<I", raw[12:16])[0]; bin0 = 20 + jl + 8; assert raw[20 + jl + 4:20 + jl + 8] == b"BIN\x00"
Dr = glbio.read_draw(g, b, "head"); At = Dr["attrs"]; pa = Dr["prim"]["attributes"]["POSITION"]; uv = At["TEXCOORD_0"]; P = np.asarray(At["POSITION"]).astype(np.float64); Nn = At["NORMAL"]
idx = np.asarray(glbio.acc(g, b, Dr["prim"]["indices"])).reshape(-1, 3).astype(np.int64); mat = g["materials"][Dr["prim"]["material"]]; ic = g["textures"][mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]
face = np.ones(len(P), bool) if "_PART" not in At else np.round(At["_PART"][:, 0]).astype(int) == 0; t0 = idx[face[idx].all(1)]
c8 = np.asarray(Image.open(io.BytesIO(bytes(glbio.image_bytes(g, b, ic)))).convert("RGB")); H, Wd = c8.shape[:2]; lum = S.lin(c8.astype(np.float64)) @ W
cov = S.raster(uv, t0, np.ones(len(P)), Wd, H) > 0; PX, PY, PZ = (S.raster(uv, t0, (P[:, i] + 0.3) / 0.6, Wd, H).astype(np.float64) * 0.6 - 0.3 for i in range(3)); NY = S.raster(uv, t0, (Nn[:, 1] + 1) / 2, Wd, H).astype(np.float64) * 2 - 1
zone = cov & (PZ > 0) & (PY > YY[0]) & (PY < YY[1]) & (np.abs(PX) > XX[0]) & (np.abs(PX) < XX[1]); Q = np.stack([PX[zone], PY[zone], PZ[zone]], 1); dark = lum[zone] < LUM
tree = cKDTree(Q); f = np.array([dark[n].mean() for n in tree.query_ball_point(Q, R)]); body = dark & (f >= FB) & (NY[zone] > NYW)
d = np.zeros(len(P)); edges = {}; exact = {}; EDG = json.load(open(arg["EDGES"]))["the outline, exact"] if arg.get("EDGES") else None; least = max(3, int(round(12 * (Wd / 2048.0) ** 2))); med3 = lambda v: np.array([np.median(v[max(0, i - 1):i + 2]) for i in range(len(v))])
wz = S.ss(ZZ[0], ZZ[1], P[:, 2]) * face
for sgn in (-1, 1):
    ax = Q[:, 0] * sgn; cs, ys, yt = [], [], []
    for x0 in np.arange(XX[0], XX[1], BIN):
        k = body & (ax >= x0) & (ax < x0 + BIN)
        if k.sum() >= least: cs.append(x0 + BIN / 2); ys.append(np.percentile(Q[k, 1], 3)); yt.append(np.percentile(Q[k, 1], 97))
    cs = np.array(cs); yl = med3(np.array(ys)); yu = med3(np.array(yt)); key = "x under 0" if sgn < 0 else "x over 0"
    if EDG: cs, yl, yu = (np.array(EDG[key][k]) for k in ("x", "y_low", "y_top"))                              # the outline read on another file of the same head
    exact[key] = {"x": cs.tolist(), "y_low": yl.tolist(), "y_top": yu.tolist()}; assert (yu - yl).min() > 0.002
    vx = P[:, 0] * sgn; on = (vx > cs[0] - TAP) & (vx < cs[-1] + TAP) & (wz > 0); x = vx[on]; y = P[on, 1]; lo = np.interp(x, cs, yl); up = np.interp(x, cs, yu)
    tx = S.ss(cs[0] - TAP, cs[0], x) * (1 - S.ss(cs[-1], cs[-1] + TAP, x)); a = lo - WD; y0 = np.maximum(YMIN, a - DEC); assert (a - y0).min() > 1.6 * G, (float((a - y0).min()), G)
    p = np.where(y >= up, 0.0, np.where(y >= lo, (up - y) / (up - lo), np.where(y >= a, 1.0, S.ss(0, 1, np.clip((y - y0) / (a - y0), 0, 1))))); d[on] = G * tx * wz[on] * p
    edges["x under 0" if sgn < 0 else "x over 0"] = {"|x| from, to": [round(float(cs[0]), 4), round(float(cs[-1]), 4)], "y_low least, most": [round(float(yl.min()), 4), round(float(yl.max()), 4)], "y_top least, most": [round(float(yu.min()), 4), round(float(yu.max()), 4)],
                                                      "thickness, mm: least, median, most": [round(float(v) * 1000, 2) for v in (np.min(yu - yl), np.median(yu - yl), np.max(yu - yl))], "points moved": int((d[on] > 1e-6).sum())}
P2 = P.copy(); P2[:, 1] -= d; a = g["accessors"][pa]; v = g["bufferViews"][a["bufferView"]]; assert a["componentType"] == 5126 and not v.get("byteStride") and a["count"] == len(P2)
o = bin0 + v.get("byteOffset", 0) + a.get("byteOffset", 0); by = P2.astype("<f4").tobytes(); old = bytes(raw[o:o + len(by)]); assert np.allclose(np.frombuffer(old, "<f4").reshape(P.shape), P)
keep = d <= 1e-9; nb = np.frombuffer(by, "<f4").reshape(P.shape).copy(); ob = np.frombuffer(old, "<f4").reshape(P.shape); nb[keep] = ob[keep]; by = nb.astype("<f4").tobytes(); raw[o:o + len(by)] = by
assert (nb.min(0) >= np.array(a["min"]) - 1e-7).all() and (nb.max(0) <= np.array(a["max"]) + 1e-7).all()      # the draw's stated box still holds every point
_, wq = np.unique(np.round(P, 6), axis=0, return_inverse=True); wq = wq.reshape(-1); spread = np.zeros(int(wq.max()) + 1); low = np.full(int(wq.max()) + 1, 9.0); np.maximum.at(spread, wq, d); np.minimum.at(low, wq, d)
os.makedirs(os.path.dirname(os.path.abspath(arg["OUT"])), exist_ok=True); open(arg["OUT"], "wb").write(bytes(raw)); g2, b2 = glbio.load(arg["OUT"])
same = [i for i in range(len(g["accessors"])) if np.array_equal(np.asarray(glbio.acc(g, b, i)), np.asarray(glbio.acc(g2, b2, i)))]
out = {"what": "B8020 4 (iii) mend 14: the lower edge of his brows moved down (points of the draw `head`, y only)", "G": G, "WD": WD, "DEC": DEC, "YMIN": YMIN, "TAP": TAP, "Z": ZZ, "R": R, "FB": FB, "NY": NYW, "BIN": BIN, "LUM": LUM, "Y": YY, "X": XX,
       "in": [S.sha(src)[:12], len(src)], "out": [S.sha(bytes(raw))[:12], len(raw)], "the colour picture read": [g["images"][ic].get("name"), Wd, H], "the body's texels": int(body.sum()), "the brows": edges, "the outline read here": not EDG, "the outline, exact": exact,
       "points of the draw, moved": [len(P), int((~keep).sum())], "the most a point moved, mm": round(float(d.max()) * 1000, 3), "points at one place that moved apart, mm (most)": round(float((spread - low).max()) * 1000, 4),
       "points under YMIN that moved": int(((P[:, 1] < YMIN) & ~keep).sum()), "accessors the same": [len(same), len(g["accessors"])], "the accessor that changed": [i for i in range(len(g["accessors"])) if i not in same], "POSITION is accessor": pa,
       "pictures the same": [bytes(glbio.image_bytes(g, b, i)) == bytes(glbio.image_bytes(g2, b2, i)) for i in range(len(g["images"]))]}
json.dump(out, open(fout, "w"), indent=1); print(json.dumps(out))
