"""normal_map_patch.py <rough or film head file, the first> <the second>
A PRINT (lead's B4998 (3)): whether two head files hold the same texels of the normal map, the same points and the same
triangles in the patch between the eyes. The patch is this tool's own box between the two eyes' nodes (its numbers are
printed); the texels are those of the triangles whose three corners stand in it, with a rim of about 1.5 texels.
Beside it, with no bar: how far the second file's normal map tilts the normal off the surface's own over those texels.
Writes nothing."""
import json, struct, io, sys, numpy as np
from PIL import Image
CT = {5126: ("f", 4), 5123: ("H", 2), 5125: ("I", 4), 5121: ("B", 1), 5120: ("b", 1), 5122: ("h", 2)}; NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}
def glb(p):
    b = open(p, "rb").read(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); o = 20 + n; m = struct.unpack("<I", b[o:o + 4])[0]; return j, b[o + 8:o + 8 + m]
def acc(j, bin_, i):
    a = j["accessors"][i]; bv = j["bufferViews"][a["bufferView"]]; f, s = CT[a["componentType"]]; n = NC[a["type"]]; o = bv.get("byteOffset", 0) + a.get("byteOffset", 0); st = bv.get("byteStride") or s * n
    A = np.frombuffer(bin_, dtype=np.uint8, count=(a["count"] - 1) * st + s * n, offset=o); idx = (np.arange(a["count"])[:, None] * st + np.arange(s * n)[None, :]); A = A[idx].copy().view(np.dtype("<" + f)).reshape(a["count"], n).astype(float)
    if a.get("normalized"): A = A / {5123: 65535.0, 5121: 255.0, 5120: 127.0, 5122: 32767.0}[a["componentType"]]
    return A
def read(p):
    j, bin_ = glb(p); M = {m["name"]: m for m in j["meshes"]}; pr = M["head"]["primitives"][0]; at = pr["attributes"]; d = {k: acc(j, bin_, v) for k, v in at.items() if k in ("POSITION", "NORMAL", "TANGENT", "TEXCOORD_0", "COLOR_0")}; d["tri"] = acc(j, bin_, pr["indices"]).astype(int).reshape(-1, 3)
    node = {j["meshes"][n_["mesh"]]["name"]: n_ for n_ in j["nodes"] if "mesh" in n_}; d["eyes"] = [np.array(node[e]["translation"]) for e in ("eyeball_L", "eyeball_R")]; d["eyeHalf"] = np.ptp(acc(j, bin_, M["eyeball_L"]["primitives"][0]["attributes"]["POSITION"]), 0) / 2
    t = j["textures"][j["materials"][0]["normalTexture"]["index"]]; bv = j["bufferViews"][j["images"][t["source"]]["bufferView"]]; d["nm"] = np.asarray(Image.open(io.BytesIO(bin_[bv.get("byteOffset", 0):bv.get("byteOffset", 0) + bv["byteLength"]])).convert("RGB")).astype(int); d["scale"] = j["materials"][0]["normalTexture"].get("scale", 1.0); return d
def patch(n):
    P = n["POSITION"]; eL, eR = n["eyes"]; mid = (eL + eR) / 2; half = abs(eL[0] - eR[0]) / 2; r = n["eyeHalf"][1]
    box = (half - r * 0.8, mid[1] - 1.0 * r, mid[1] + 2.0 * r, mid[2] - r); sel = (abs(P[:, 0] - mid[0]) < box[0]) & (P[:, 1] > box[1]) & (P[:, 1] < box[2]) & (P[:, 2] > box[3]); return sel, box, mid
def texels(n, sel):
    tri = n["tri"]; ts = sel[tri].all(1); uv = n["TEXCOORD_0"]; W = n["nm"].shape[0]; mask = np.zeros((W, W), bool)
    for t in tri[ts]:
        a, b, c = uv[t] * W; x0, x1 = int(np.floor(min(a[0], b[0], c[0]))) - 1, int(np.ceil(max(a[0], b[0], c[0]))) + 1; y0, y1 = int(np.floor(min(a[1], b[1], c[1]))) - 1, int(np.ceil(max(a[1], b[1], c[1]))) + 1
        xs, ys = np.meshgrid(np.arange(max(x0, 0), min(x1, W - 1) + 1), np.arange(max(y0, 0), min(y1, W - 1) + 1)); den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(den) < 1e-12: continue
        px, py = xs + 0.5, ys + 0.5; l1 = ((b[1] - c[1]) * (px - c[0]) + (c[0] - b[0]) * (py - c[1])) / den; l2 = ((c[1] - a[1]) * (px - c[0]) + (a[0] - c[0]) * (py - c[1])) / den; l3 = 1 - l1 - l2; e = 1.5 / max(np.sqrt(abs(den)), 1e-6); k = (l1 > -e) & (l2 > -e) & (l3 > -e); mask[ys[k], xs[k]] = True
    return mask, ts
if __name__ == "__main__":
    x, n = read(sys.argv[1]), read(sys.argv[2]); sel, box, mid = patch(n); mask, ts = texels(n, sel); ys, xs = np.nonzero(mask)
    print("the eyes' places (their nodes): L %s R %s, half height %.4f; the head's box %s to %s" % (n["eyes"][0].round(4), n["eyes"][1].round(4), n["eyeHalf"][1], n["POSITION"].min(0).round(3), n["POSITION"].max(0).round(3)))
    print("between the eyes: |x - %.4f| under %.4f, y %.4f to %.4f, z over %.4f: %d points, %d triangles with all three corners there; their texels (rim of about 1.5): %d in x %d-%d y %d-%d of a %d map" % (mid[0], box[0], box[1], box[2], box[3], int(sel.sum()), int(ts.sum()), int(mask.sum()), xs.min(), xs.max(), ys.min(), ys.max(), mask.shape[0]))
    d = (x["nm"] != n["nm"]).any(-1); dy, dx = np.nonzero(d); print("texels that differ between the two normal maps: %d in the whole map (x %d-%d, y %d-%d); among the patch's texels: %d" % (int(d.sum()), dx.min(), dx.max(), dy.min(), dy.max(), int((mask & d).sum())))
    for k in ("POSITION", "NORMAL", "TANGENT", "TEXCOORD_0"):
        dd = np.abs(x[k] - n[k]).max(1); print("%s: points that differ at all %d of %d; among the patch's %d: %d" % (k, int((dd > 0).sum()), len(dd), int(sel.sum()), int((dd[sel] > 0).sum())))
    print("triangles the same in both: %s; normalTexture scale: %s and %s" % (bool((x["tri"] == n["tri"]).all()), x["scale"], n["scale"]))
    N = n["nm"][mask].astype(float); v = N / 127.5 - 1; tilt = np.degrees(np.arccos(np.clip(v[:, 2] / np.linalg.norm(v, axis=1), -1, 1)))
    print("the second file's normal map over the patch's texels: mean rgb %s; the tilt off the surface's own normal: median %.1f deg, 90th in a hundred %.1f, greatest %.1f; share tilted over 10 deg %.3f; mean green (up in the map) %.1f against 127.5 level" % (N.mean(0).round(1), np.median(tilt), np.percentile(tilt, 90), tilt.max(), (tilt > 10).mean(), N[:, 1].mean()))
