# B7984, my own default after 3 (b): BY SUM ON THE TEXELS, does the skin grade's mask (src/world/lights.ts 1452 to 1465, read by
# git) fall on Z's marked texels, and does it give N5's reading? Rule and F416 in B7984_OWN_...md, pushed BEFORE this is run.
# By file; no start; no head made; nothing written but its json. Reads two head files: the page's rough head (the home tree's,
# opened for reading alone) and scratch Z (/dev/shm). For each: the colour picture of the face's material. The marked texels are
# those where the two pictures differ; each box is named by the ONE channel that differs. Per texel, linear: lightness L = 0.2126 r
# + 0.7152 g + 0.0722 b; mask = smoothstep(0.14, 0.26, L) * smoothstep(0.03, 0.09, r - b) (the mouth's keep taken 0: NOT read for
# these places); graded = c * (1 + (G - 1) * mask), G = 1.92, 2.48, 2.28. The vertex colour is REPORTED and taken as 1 in the sum.
# Usage: python3 -B b7984.mask.py OUT.json TWIN=<glb> Z=<glb>
import sys, json, struct
import numpy as np, cv2
arg = dict(a.split("=", 1) for a in sys.argv[2:]); G = np.array([1.92, 2.48, 2.28]); Wl = np.array([0.2126, 0.7152, 0.0722])
lin = lambda s: np.where(s / 255.0 <= 0.04045, s / 255.0 / 12.92, ((s / 255.0 + 0.055) / 1.055) ** 2.4)
def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def glb(p):
    d = open(p, "rb").read(); n = struct.unpack("<I", d[12:16])[0]; j = json.loads(d[20:20 + n]); o = 20 + n; m = struct.unpack("<I", d[o:o + 4])[0]; return j, d[o + 8:o + 8 + m]
def paint(j, b):
    best = None
    for mi, m in enumerate(j["materials"]):
        t = m.get("pbrMetallicRoughness", {}).get("baseColorTexture")
        if t is not None and "clay_face" in m.get("name", ""): best = (mi, m["name"], j["textures"][t["index"]]["source"])
    mi, nm, ii = best; v = j["bufferViews"][j["images"][ii]["bufferView"]]; raw = b[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]]
    im = cv2.imdecode(np.frombuffer(raw, np.uint8), cv2.IMREAD_COLOR)[:, :, ::-1].astype(np.float64); return mi, nm, j["images"][ii].get("name", ""), im
def vcol(j, b, mi):
    out = []
    for me in j["meshes"]:
        for pr in me["primitives"]:
            if pr.get("material") != mi or "COLOR_0" not in pr["attributes"]: continue
            a = j["accessors"][pr["attributes"]["COLOR_0"]]; v = j["bufferViews"][a["bufferView"]]; n = {"VEC3": 3, "VEC4": 4}[a["type"]]
            dt, sc = {5126: (np.float32, 1.0), 5123: (np.uint16, 65535.0), 5121: (np.uint8, 255.0)}[a["componentType"]]; st = v.get("byteStride", 0) or np.dtype(dt).itemsize * n
            off = v.get("byteOffset", 0) + a.get("byteOffset", 0); buf = np.frombuffer(b, np.uint8, count=st * (a["count"] - 1) + np.dtype(dt).itemsize * n, offset=off)
            rows = np.lib.stride_tricks.as_strided(buf, shape=(a["count"], np.dtype(dt).itemsize * n), strides=(st, 1)); out.append(np.ascontiguousarray(rows).view(dt).reshape(a["count"], n)[:, :3] / sc)
    return np.concatenate(out) if out else None
jt, bt = glb(arg["TWIN"]); jz, bz = glb(arg["Z"]); mi, nm, inm, T8 = paint(jt, bt); miz, nmz, inmz, Z8 = paint(jz, bz)
out = {"what": "B7984 own: the skin grade's mask by sum on the marked texels of Z against the page's rough head; vertex colour taken as 1; the mouth's keep taken 0", "the face's material and picture: twin; Z": [[nm, inm, list(T8.shape[:2])], [nmz, inmz, list(Z8.shape[:2])]]}
vc = vcol(jt, bt, mi)
out["the vertex colour on the face's material (COLOR_0), all its points: count; least, median, greatest by channel"] = None if vc is None else [int(len(vc)), [round(float(t), 4) for t in vc.min(0)], [round(float(t), 4) for t in np.median(vc, 0)], [round(float(t), 4) for t in vc.max(0)]]
d = np.abs(Z8 - T8); ch = d.max(2) > 0; out["texels that differ between the two pictures"] = int(ch.sum())
def mask(c): return ss(0.14, 0.26, c @ Wl) * ss(0.03, 0.09, c[:, 0] - c[:, 2])
q = lambda v: [round(float(t), 4) for t in np.quantile(v, [0.1, 0.5, 0.9])]
for nmb, ci in (("cheek (green marked)", 1), ("jaw (blue marked)", 2), ("under (red marked)", 0)):
    sel = ch & (d.argmax(2) == ci); t = lin(T8[sel]); z = lin(Z8[sel]); mt, mz = mask(t), mask(z); gt = t * (1 + (G - 1) * mt[:, None]); gz = z * (1 + (G - 1) * mz[:, None]); r = gz / np.maximum(gt, 1e-9)
    o = {"texels": int(sel.sum()), "the twin's paint, 8 bit, median r, g, b": [float(v) for v in np.median(T8[sel], 0)], "Z's paint over the twin's, linear, median r, g, b": [round(float(v), 4) for v in np.median(z / np.maximum(t, 1e-9), 0)],
         "the paint's lightness: the twin; Z (10th, median, 90th)": [q(t @ Wl), q(z @ Wl)], "red less blue: the twin; Z (10th, median, 90th)": [q(t[:, 0] - t[:, 2]), q(z[:, 0] - z[:, 2])],
         "THE MASK on the twin's paint (10th, median, 90th); in 100 of texels under 0.99": [q(mt), round(100 * float((mt < 0.99).mean()), 1)], "THE MASK on Z's paint (10th, median, 90th); in 100 of texels under 0.99": [q(mz), round(100 * float((mz < 0.99).mean()), 1)],
         "GRADED PAINT, Z over the twin, by texel: red (10th, median, 90th)": q(r[:, 0]), "green": q(r[:, 1]), "blue": q(r[:, 2])}
    out[nmb] = o; print(nmb, "|", json.dumps(o))
print(json.dumps({k: v for k, v in out.items() if not isinstance(v, dict)}))
json.dump(out, open(sys.argv[1], "w"), indent=1)
