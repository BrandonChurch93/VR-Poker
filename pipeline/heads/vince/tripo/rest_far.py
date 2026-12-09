"""How far each built tier's rest points lie from the surface of Brandon's file as it came (lead's B1178 (2)).

  python3 rest_far.py <vince_head_tripo_e754451b.glb> <film glb> <rough glb> <out json> [the build's cache folder]

His whole file (every point and triangle, nothing cut) is stepped into the game head's frame (tripo.json frame). For
each point of a tier's rest shape the nearest place ON his triangles is found: his `nearest` nearest points, every
triangle that holds one of them, the point's distance to each of those triangles, the least. The tier's root step is
left off; each node's own step (the eyeballs') is kept. Said for all points and by kind (_PART of the head's one
piece; the eyeballs and the toothpick by their nodes). With the build's cache folder (fit_head.py's laid_<tier>.npz:
each old point's place and whether it shows) the skin is said in its five lots: showing above the neck line, showing
under it (the plain neck under the cut), inside the eye openings, behind the lips, under the hair; the cache is taken
only if every one of its places is a point of the file. Plain numpy and scipy. The file is never in git.
"""
import hashlib, json, os, struct, sys
import numpy as np
from scipy.spatial import cKDTree

HERE = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(os.path.join(HERE, "tripo.json")))
S = json.load(open(os.path.join(HERE, "rest_sheet.json")))
SRC, FILM, ROUGH, OUT = sys.argv[1:5]
LAID = sys.argv[5] if len(sys.argv) > 5 else None
LOTS = {0: "skin that shows, above the neck line", 1: "skin inside the eye openings", 2: "skin behind the lips", 3: "skin under the hair"}
PARTS = {0: "skin", 1: "upper teeth", 2: "lower teeth", 3: "tongue", 4: "gums", 5: "the mouth's inside", 6: "hair", 7: "brow"}


def sha(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for blk in iter(lambda: f.read(1 << 24), b""):
            h.update(blk)
    return h.hexdigest()


def glb(path):
    f = open(path, "rb"); f.read(12); jl, _ = struct.unpack("<II", f.read(8)); J = json.loads(f.read(jl)); f.read(8)
    mm = np.memmap(path, dtype=np.uint8, mode="r", offset=f.tell())

    def acc(i):
        a = J["accessors"][i]; bv = J["bufferViews"][a["bufferView"]]; o = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
        dt = {5126: "<f4", 5125: "<u4", 5123: "<u2", 5121: "u1"}[a["componentType"]]; n = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
        st = bv.get("byteStride", 0) or np.dtype(dt).itemsize * n
        raw = np.lib.stride_tricks.as_strided(mm[o:], shape=(a["count"], np.dtype(dt).itemsize * n), strides=(st, 1))
        return np.frombuffer(np.ascontiguousarray(raw).tobytes(), dtype=dt).reshape(-1, n)
    return J, acc


assert sha(SRC) == T["sha256"], "not the file Brandon sent"
J, acc = glb(SRC)
pr = J["meshes"][0]["primitives"][0]
F = T["frame"]; s = F["metresAUnit"]
origin = np.array([F["middleX"], F["eyeLineY"], F["irisFrontZ"] - F["eyeballRadiusM"] / s])
H = (acc(pr["attributes"]["POSITION"]).astype(np.float64) - origin) * s
HT = acc(pr["indices"]).reshape(-1, 3).astype(np.int64)
order = np.argsort(HT.reshape(-1), kind="stable"); start = np.searchsorted(HT.reshape(-1)[order], np.arange(len(H) + 1))
tree = cKDTree(H)
REC = {"hisFile": {"file": os.path.basename(SRC), "sha256": T["sha256"], "bytes": os.path.getsize(SRC), "points": int(len(H)), "triangles": int(len(HT)),
                   "placesOfThosePoints": int(len(np.unique(H, axis=0))), "material": J["materials"], "pictures": [{"mimeType": i.get("mimeType"), "bytes": J["bufferViews"][i["bufferView"]]["byteLength"]} for i in J["images"]]},
       "how": "from every point of a tier's rest shape to the nearest place on his triangles (his whole file, in the game head's frame): mean, 95th of 100 and most, in mm", "tiers": {}}


def to_tris(p, tris):
    """the least distance from point p to each of the triangles (n,3,3); Ericson's closest point, in one sweep."""
    a, b, c = tris[:, 0], tris[:, 1], tris[:, 2]
    ab, ac, ap = b - a, c - a, p - a
    d1, d2 = (ab * ap).sum(1), (ac * ap).sum(1)
    bp = p - b; d3, d4 = (ab * bp).sum(1), (ac * bp).sum(1)
    cp = p - c; d5, d6 = (ab * cp).sum(1), (ac * cp).sum(1)
    va, vb, vc = d3 * d6 - d5 * d4, d5 * d2 - d1 * d6, d1 * d4 - d3 * d2
    den = np.where(np.abs(va + vb + vc) < 1e-30, 1e-30, va + vb + vc)
    q = a + ab * (vb / den)[:, None] + ac * (vc / den)[:, None]                    # inside the face
    def put(m, v):
        q[m] = v[m]
    e = np.clip(d1 / np.where(np.abs(d1 - d3) < 1e-30, 1e-30, d1 - d3), 0, 1)
    put((vc <= 0) & (d1 >= 0) & (d3 <= 0), a + ab * e[:, None])
    e = np.clip(d2 / np.where(np.abs(d2 - d6) < 1e-30, 1e-30, d2 - d6), 0, 1)
    put((vb <= 0) & (d2 >= 0) & (d6 <= 0), a + ac * e[:, None])
    e = np.clip((d4 - d3) / np.where(np.abs((d4 - d3) + (d5 - d6)) < 1e-30, 1e-30, (d4 - d3) + (d5 - d6)), 0, 1)
    put((va <= 0) & (d4 - d3 >= 0) & (d5 - d6 >= 0), b + (c - b) * e[:, None])
    put((d1 <= 0) & (d2 <= 0), a); put((d3 >= 0) & (d4 <= d3), b); put((d6 >= 0) & (d5 <= d6), c)
    return np.linalg.norm(q - p, axis=1)


def far(P):
    _, near = tree.query(P, k=S["nearest"], workers=-1)
    out = np.empty(len(P))
    for i in range(len(P)):
        t = np.unique(np.concatenate([order[start[j]:start[j + 1]] // 3 for j in near[i]]))
        out[i] = to_tris(P[i], H[HT[t]]).min()
    return out


def said(d, P):
    k = int(np.argmax(d))
    return {"points": int(len(d)), "meanMm": round(float(d.mean() * 1000), 3), "p95Mm": round(float(np.percentile(d, 95) * 1000), 3), "mostMm": round(float(d[k] * 1000), 3),
            "mostAtMm": [round(float(x) * 1000, 1) for x in P[k]]}


for name, path in (("film", FILM), ("rough", ROUGH)):
    Jt, at = glb(path)
    root = [i for i, n in enumerate(Jt["nodes"]) if not any(i in m.get("children", []) for m in Jt["nodes"])]
    pts, kinds, tris, nprim = [], [], 0, 0

    def walk(i, step, top):
        global tris, nprim
        n = Jt["nodes"][i]
        assert "scale" not in n and "matrix" not in n and ("rotation" not in n or not n.get("children")), "a node scales, or a node with children turns: not read here"
        x_, y_, z_, w_ = n.get("rotation", [0.0, 0.0, 0.0, 1.0])    # a leaf's own rest turn (the eyeballs'): its points are read where the file holds them
        R_ = np.array([[1 - 2 * (y_ * y_ + z_ * z_), 2 * (x_ * y_ - z_ * w_), 2 * (x_ * z_ + y_ * w_)], [2 * (x_ * y_ + z_ * w_), 1 - 2 * (x_ * x_ + z_ * z_), 2 * (y_ * z_ - x_ * w_)], [2 * (x_ * z_ - y_ * w_), 2 * (y_ * z_ + x_ * w_), 1 - 2 * (x_ * x_ + y_ * y_)]])
        here = step + (np.zeros(3) if top else np.array(n.get("translation", [0, 0, 0]), dtype=np.float64))
        if "mesh" in n:
            for p in Jt["meshes"][n["mesh"]]["primitives"]:
                P = at(p["attributes"]["POSITION"]).astype(np.float64) @ R_.T + here
                part = at(p["attributes"]["_PART"]).reshape(-1).astype(int) if "_PART" in p["attributes"] else None
                pts.append(P); tris += Jt["accessors"][p["indices"]]["count"] // 3; nprim += 1
                kinds.append(np.array([PARTS[int(x)] for x in part]) if part is not None else np.array([("the eyeballs" if n["name"].startswith("eyeball") else n["name"])] * len(P)))
        for c in n.get("children", []):
            walk(c, here, False)
    for r in root:
        walk(r, np.zeros(3), True)
    P = np.concatenate(pts); kind = np.concatenate(kinds); d = far(P)
    lots = None
    if LAID and os.path.exists(os.path.join(LAID, f"laid_{name}.npz")):
        z = np.load(os.path.join(LAID, f"laid_{name}.npz"))
        dd, j = cKDTree(z["Y"]).query(P)
        back = cKDTree(P).query(z["Y"])[0]
        lots = {"cacheOffMostM": float(back.max()), "taken": bool(back.max() < 1e-6)}
        if lots["taken"]:
            sk = (kind == "skin") & (dd < 1e-6)
            lot = np.array([LOTS.get(int(x), "skin") for x in z["st"][j]])
            lot[(lot == LOTS[0]) & (P[:, 1] < T["fit"]["unturn"]["notUnderYM"])] = "skin that shows, under the neck line (y under %d mm)" % round(T["fit"]["unturn"]["notUnderYM"] * 1000)
            kind = np.where(sk, lot, kind)
    REC["tiers"][name] = {"file": os.path.basename(path), "sha256": sha(path), "bytes": os.path.getsize(path), "points": int(len(P)), "triangles": int(tris), "draws": int(nprim),
                          "rootStepLeftOffM": [Jt["nodes"][r].get("translation") for r in root], "skinLotsFromTheCache": lots, "all": said(d, P),
                          "byKind": {k: said(d[kind == k], P[kind == k]) for k in sorted(set(kind.tolist()))},
                          "pointsOverMm": {str(x): int((d > x / 1000).sum()) for x in (0.1, 0.5, 1, 2, 5, 10)}}
    print(name, json.dumps(REC["tiers"][name]["all"]), flush=True)
json.dump(REC, open(OUT, "w"), indent=1)
print(json.dumps(REC["tiers"], indent=1))
