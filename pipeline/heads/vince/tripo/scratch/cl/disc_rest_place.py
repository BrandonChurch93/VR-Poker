#!/usr/bin/env python3
"""disc_rest_place.py <folder with vince-head.{film,rough}.glb> <fit_head's cache folder of his file (his.npz, his_net.npz)> <out json>

A row (lead's B3176 (4)): where each eye's painted dark stands at rest in the built head against where it stands in
his file as it came, like for like, read on the files alone. Both are drawn straight on along the head's +z (no lens),
at rest, no shape laid, pxAUnit px to the file's unit, in a square of halfM about the built ball's middle:
- the built head: every part of the file drawn, the ball with its own picture's texels (the nearest texel); the open
  eye is the px where the ball shows.
- his file: his points in the head's frame and their colours as fit_head.py's cache holds them (his file is not
  written and not copied into the tree), a triangle in the colour of its three points' mean; the open eye is the px
  where a triangle with two or three points of his eye's kind shows.
The dark, on each alike: the open px whose lum lies under lo + darkShare x (p85 - lo), lo the least lum and p85 the
85th of a hundred over the open px. Read: the dark's weight middle (x toward picture-right, y up, thousandths of the
file's unit, head frame), the dark's box, the open px' weight middle and box, the counts, and the share the faces'
owner reads (on the middle row of the open px between its top and bottom: the dark's middle on the row, from the
row's first px, over the row's width). Told: the built head's less his, and with it the dark's first and last px on
every row where both have dark, the built head's less his, as the mean over each quarter of those rows from the top
(so a disc that stands to one side shows by both edges alike, and a disc that is narrower on one side by one edge).
No bar is ruled; exit 0."""
import sys, os, io, json, struct, subprocess
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
C = {"halfM": 0.03, "pxAUnit": 20000, "darkShare": 0.45, "eyesKind": 5}
HERE = os.path.dirname(os.path.abspath(__file__)); LUM = np.array([0.2126, 0.7152, 0.0722])
DT = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}; W = {"SCALAR": 1, "VEC3": 3, "VEC4": 4, "VEC2": 2}


def quat(q):
    x, y, z, w = q; return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])


def draw(Q, T, c, zb, who, tag, val=None, out=None):
    """triangles T of points Q into the depth zb (the greatest z wins); who takes tag, out takes val(t, l0, l1, l2, mask) where given"""
    half, pxm = C["halfM"], C["pxAUnit"]; n = zb.shape[0]; X = (Q[:, 0] - c[0] + half) * pxm; Y = (c[1] + half - Q[:, 1]) * pxm; Z = Q[:, 2]
    near = (np.abs(Q[:, 0] - c[0]) < half * 1.5) & (np.abs(Q[:, 1] - c[1]) < half * 1.5); keep = near[T].all(1)
    for ti in np.nonzero(keep)[0]:
        t = T[ti]; xs = X[t]; ys = Y[t]; zs = Z[t]; xa, xb = int(max(np.floor(xs.min()), 0)), int(min(np.ceil(xs.max()), n - 1)); ya, yb = int(max(np.floor(ys.min()), 0)), int(min(np.ceil(ys.max()), n - 1))
        if xb < xa or yb < ya: continue
        d = (ys[1] - ys[2]) * (xs[0] - xs[2]) + (xs[2] - xs[1]) * (ys[0] - ys[2])
        if abs(d) < 1e-12: continue
        gx, gy = np.meshgrid(np.arange(xa, xb + 1) + 0.5, np.arange(ya, yb + 1) + 0.5)
        l0 = ((ys[1] - ys[2]) * (gx - xs[2]) + (xs[2] - xs[1]) * (gy - ys[2])) / d; l1 = ((ys[2] - ys[0]) * (gx - xs[2]) + (xs[0] - xs[2]) * (gy - ys[2])) / d; l2 = 1 - l0 - l1
        m = (l0 >= 0) & (l1 >= 0) & (l2 >= 0); z = l0 * zs[0] + l1 * zs[1] + l2 * zs[2]; sub = zb[ya:yb + 1, xa:xb + 1]; m &= z > sub
        if not m.any(): continue
        sub[m] = z[m]; who[ya:yb + 1, xa:xb + 1][m] = tag if val is None else tag
        if val is not None: out[ya:yb + 1, xa:xb + 1][m] = val(ti, t, l0, l1, l2)[m]


def read(open_, lum, c):
    half, pxm = C["halfM"], C["pxAUnit"]; fx = lambda a: float((c[0] - half + a / pxm) * 1e3); fy = lambda a: float((c[1] + half - a / pxm) * 1e3)
    v = lum[open_]; lo = float(v.min()); p85 = float(np.percentile(v, 85)); thr = lo + C["darkShare"] * (p85 - lo); dark = open_ & (lum < thr)
    yy, xx = np.nonzero(dark); oy, ox = np.nonzero(open_); y = int((oy.min() + oy.max()) // 2); xs = np.nonzero(open_[y])[0]; dx = np.nonzero(dark[y])[0]
    row = None if not len(dx) else {"rowY": round(fy(y + .5), 3), "openFromToX": [round(fx(xs.min()), 3), round(fx(xs.max() + 1), 3)], "darkFromToX": [round(fx(dx.min()), 3), round(fx(dx.max() + 1), 3)], "share": round(float(((dx.min() + dx.max()) / 2 - xs.min()) / (xs.max() - xs.min() + 1)), 4)}
    return {"darkUnderLum": round(thr, 1), "leastLum": round(lo, 1), "lumOfThe85th": round(p85, 1), "openPx": int(open_.sum()), "darkPx": int(dark.sum()),
            "darksWeightMiddle": [round(fx(xx.mean() + .5), 3), round(fy(yy.mean() + .5), 3)], "darksBoxX": [round(fx(xx.min()), 3), round(fx(xx.max() + 1), 3)], "darksBoxY": [round(fy(yy.max() + 1), 3), round(fy(yy.min()), 3)],
            "opensWeightMiddle": [round(fx(ox.mean() + .5), 3), round(fy(oy.mean() + .5), 3)], "opensBoxX": [round(fx(ox.min()), 3), round(fx(ox.max() + 1), 3)], "opensBoxY": [round(fy(oy.max() + 1), 3), round(fy(oy.min()), 3)], "onTheMiddleRow": row}, dark


def edges(db, dh, c):
    """the dark's first and last px on every row where both have dark, the built head's less his, the mean over each quarter of those rows from the top"""
    rows = [y for y in range(db.shape[0]) if db[y].any() and dh[y].any()]; k = 1e3 / C["pxAUnit"]; q = len(rows) // 4; out = []
    A = np.array([[np.nonzero(db[y])[0].min() - np.nonzero(dh[y])[0].min(), np.nonzero(db[y])[0].max() - np.nonzero(dh[y])[0].max()] for y in rows]) * k
    for i in range(4): out.append({"rowsFromToY": [round(float((c[1] + C["halfM"]) * 1e3 - (rows[i * q] + .5) * k), 2), round(float((c[1] + C["halfM"]) * 1e3 - (rows[(i + 1) * q - 1] + .5) * k), 2)], "theDarksFirstPx": round(float(A[i * q:(i + 1) * q, 0].mean()), 3), "theDarksLastPx": round(float(A[i * q:(i + 1) * q, 1].mean()), 3)})
    return out


def built(src):
    raw = open(src, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    def dense(i):
        ac = g["accessors"][i]; bv = g["bufferViews"][ac["bufferView"]]; assert not bv.get("byteStride")
        return np.frombuffer(raw, DT[ac["componentType"]], ac["count"] * W[ac["type"]], b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)).reshape(-1, W[ac["type"]]).astype(np.float64)
    parts = {}
    for nd in g["nodes"]:
        if "mesh" not in nd: continue
        R = quat(nd.get("rotation", [0, 0, 0, 1])); t = np.array(nd.get("translation", [0, 0, 0]), float); s = np.array(nd.get("scale", [1, 1, 1]), float); Ps = []; Ts = []; base = 0
        for pr in g["meshes"][nd["mesh"]]["primitives"]:
            P = dense(pr["attributes"]["POSITION"]); Ps.append(P); Ts.append(dense(pr["indices"]).reshape(-1, 3).astype(int) + base); base += len(P)
        parts[nd.get("name")] = ((np.vstack(Ps) * s) @ R.T + t, np.vstack(Ts), t, nd)
    n = int(2 * C["halfM"] * C["pxAUnit"]); out = {}
    for name in ("eyeball_R", "eyeball_L"):
        Q, T, c, nd = parts[name]; pr = g["meshes"][nd["mesh"]]["primitives"][0]; UV = dense(pr["attributes"]["TEXCOORD_0"]); im = g["images"][g["textures"][g["materials"][pr["material"]]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]]; bv = g["bufferViews"][im["bufferView"]]
        img = np.asarray(Image.open(io.BytesIO(raw[b0 + bv.get("byteOffset", 0):b0 + bv.get("byteOffset", 0) + bv["byteLength"]])).convert("RGB"), float) @ LUM; hh, ww = img.shape
        zb = np.full((n, n), -1e9); who = np.zeros((n, n), np.int8); lum = np.full((n, n), 255.0)
        for k, (Qo, To, _, _) in parts.items():
            if k != name: draw(Qo, To, c, zb, who, 1)
        def texel(ti, t, l0, l1, l2):
            u = l0 * UV[t[0], 0] + l1 * UV[t[1], 0] + l2 * UV[t[2], 0]; v = l0 * UV[t[0], 1] + l1 * UV[t[1], 1] + l2 * UV[t[2], 1]
            return img[np.clip((v * hh).astype(int), 0, hh - 1), np.clip((u * ww).astype(int), 0, ww - 1)]
        draw(Q, T, c, zb, who, 2, texel, lum)
        out[name] = (*read(who == 2, lum, c), c)
    return out


def his(cache, mids):
    z = np.load(os.path.join(cache, "his.npz")); H = z["H"].astype(np.float64); kind = z["kind"]; Cl = z["C"].astype(np.float64) @ LUM; tri = np.load(os.path.join(cache, "his_net.npz"))["tri"].astype(int)
    n = int(2 * C["halfM"] * C["pxAUnit"]); out = {}
    for name, c in mids.items():
        near = (np.abs(H[:, 0] - c[0]) < C["halfM"] * 1.2) & (np.abs(H[:, 1] - c[1]) < C["halfM"] * 1.2) & (H[:, 2] > c[2] - 0.01); Tn = tri[near[tri].all(1)]; eye = (kind[Tn] == C["eyesKind"]).sum(1) >= 2; tl = Cl[Tn].mean(1)
        zb = np.full((n, n), -1e9); who = np.zeros((n, n), np.int8); lum = np.full((n, n), 255.0); iseye = np.zeros((n, n))
        draw(H, Tn, c, zb, who, 1, lambda ti, t, l0, l1, l2: np.full(l0.shape, tl[ti]), lum)
        zb[:] = -1e9; draw(H, Tn, c, zb, who, 1, lambda ti, t, l0, l1, l2: np.full(l0.shape, float(eye[ti])), iseye)
        out[name] = read((who == 1) & (iseye > 0.5), lum, c)
    return out


if __name__ == "__main__":
    pair, cache, dst = sys.argv[1:4]; git = lambda *a: subprocess.run(["git", "-C", HERE, *a], capture_output=True, text=True).stdout.strip()
    rec = {"what": __doc__.split("\n", 2)[2].strip().replace("\n", " "), "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not git("status", "--porcelain") else "+changes", "headMirrored": False, "reads": dict(C), "bar": "none ruled", "tiers": {}}
    hs = None
    for t in ("film", "rough"):
        src = os.path.join(pair, "vince-head.%s.glb" % t); b = built(src)
        if hs is None: hs = his(cache, {k: v[2] for k, v in b.items()})                               # his file about film's balls' middles; rough's are read against the same
        rec["tiers"][t] = {"gitBlob": subprocess.check_output(["git", "hash-object", os.path.abspath(src)]).decode().strip(), "bytes": os.path.getsize(src)}
        for name in ("eyeball_R", "eyeball_L"):
            m, dm, c = b[name]; h, dh = hs[name]; side = "pictureLeft" if c[0] < 0 else "pictureRight"
            d = {"theBuiltHead": m, "hisFile": h, "theBuiltHeadsLessHis": {"darksWeightMiddle": [round(m["darksWeightMiddle"][i] - h["darksWeightMiddle"][i], 3) for i in (0, 1)], "darksBoxX": [round(m["darksBoxX"][i] - h["darksBoxX"][i], 3) for i in (0, 1)], "darkPx": m["darkPx"] - h["darkPx"], "openPx": m["openPx"] - h["openPx"],
                                                                     "shareOnTheMiddleRow": None if not (m["onTheMiddleRow"] and h["onTheMiddleRow"]) else round(m["onTheMiddleRow"]["share"] - h["onTheMiddleRow"]["share"], 4),
                                                                     "theDarksEdgesByQuartersOfTheRowsFromTheTop": edges(dm, dh, c)}}
            rec["tiers"][t][side + " (" + name + ")"] = d
            print("disc_rest_place: %s %s: the dark's weight middle built %s, his %s, built less his %s (thousandths of the file's unit; x toward picture-right, y up); share on the middle row built %s, his %s; dark px %d, %d; open px %d, %d; the dark's first and last px a row, built less his, by quarters of the rows from the top: %s" % (t, side, m["darksWeightMiddle"], h["darksWeightMiddle"], d["theBuiltHeadsLessHis"]["darksWeightMiddle"], m["onTheMiddleRow"] and m["onTheMiddleRow"]["share"], h["onTheMiddleRow"] and h["onTheMiddleRow"]["share"], m["darkPx"], h["darkPx"], m["openPx"], h["openPx"], [(e["theDarksFirstPx"], e["theDarksLastPx"]) for e in d["theBuiltHeadsLessHis"]["theDarksEdgesByQuartersOfTheRowsFromTheTop"]]), flush=True)
    json.dump(rec, open(dst, "w"), indent=1)
