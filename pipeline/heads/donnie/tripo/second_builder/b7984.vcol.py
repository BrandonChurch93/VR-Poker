# B7984 own: the vertex colour (COLOR_0) of the points of the face's material in each of my three boxes on his skull (rest x, y, m; his left),
# the page's rough head, opened for reading alone. F424 in B7984_OWN_BY_SUM_ON_THE_TEXELS_...md, pushed BEFORE this is run. Writes only its json.
# Usage: python3 -B b7984.vcol.py OUT.json HEAD=<glb>
import sys, json, struct
import numpy as np
arg = dict(a.split("=", 1) for a in sys.argv[2:]); d = open(arg["HEAD"], "rb").read(); n = struct.unpack("<I", d[12:16])[0]; j = json.loads(d[20:20 + n]); o0 = 20 + n; b = d[o0 + 8:o0 + 8 + struct.unpack("<I", d[o0:o0 + 4])[0]]
def acc(i):
    a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]; nn = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]; dt, sc = {5126: (np.float32, 1.0), 5123: (np.uint16, 65535.0), 5121: (np.uint8, 255.0)}[a["componentType"]]
    isz = np.dtype(dt).itemsize * nn; st = v.get("byteStride", 0) or isz; off = v.get("byteOffset", 0) + a.get("byteOffset", 0)
    raw = np.frombuffer(b, np.uint8, count=st * (a["count"] - 1) + isz, offset=off); rows = np.lib.stride_tricks.as_strided(raw, shape=(a["count"], isz), strides=(st, 1))
    out = np.ascontiguousarray(rows).view(dt).reshape(a["count"], nn).astype(np.float64); return out / sc if (a.get("normalized") or dt != np.float32) else out
BOX = {"cheek": (0.050, 0.090, -0.056, -0.038), "jaw": (0.030, 0.070, -0.118, -0.100), "under": (0.030, 0.070, -0.142, -0.124)}; out = {"what": "B7984 own: COLOR_0 of the face's material's points in each box (rest x, y; every z)", "head": arg["HEAD"], "prims": []}
P, C, PT = [], [], []
for mi_, me in enumerate(j["meshes"]):
    for pr in me["primitives"]:
        m = j["materials"][pr["material"]] if "material" in pr else {}
        if "clay_face" not in m.get("name", ""): continue
        at = pr["attributes"]; p = acc(at["POSITION"]); c = acc(at["COLOR_0"])[:, :3] if "COLOR_0" in at else None; pt = acc(at["_PART"])[:, 0] if "_PART" in at else np.zeros(len(p))
        out["prims"].append([me.get("name"), len(p), sorted(at.keys())]); P.append(p); C.append(c if c is not None else np.full((len(p), 3), np.nan)); PT.append(pt)
P, C, PT = np.concatenate(P), np.concatenate(C), np.round(np.concatenate(PT)).astype(int); r4 = lambda v: [round(float(t), 4) for t in v]
out["points; with a colour; the positions' bounds x, y"] = [int(len(P)), int((~np.isnan(C[:, 0])).sum()), r4([P[:, 0].min(), P[:, 0].max(), P[:, 1].min(), P[:, 1].max()])]
for nm, (x0, x1, y0, y1) in BOX.items():
    s = (P[:, 0] >= x0) & (P[:, 0] <= x1) & (P[:, 1] >= y0) & (P[:, 1] <= y1) & (PT == 0)
    out[nm] = {"points (part 0)": int(s.sum()), "COLOR_0 least r, g, b": r4(np.nanmin(C[s], 0)) if s.any() else None, "median": r4(np.nanmedian(C[s], 0)) if s.any() else None, "greatest": r4(np.nanmax(C[s], 0)) if s.any() else None,
               "points with a channel under 0.999": int((C[s] < 0.999).any(1).sum())}; print(nm, "|", json.dumps(out[nm]))
print(json.dumps({k: v for k, v in out.items() if not isinstance(v, dict)})[:900]); json.dump(out, open(sys.argv[1], "w"), indent=1)
