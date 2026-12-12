#!/usr/bin/env python3
# part_b7039.py (B7039 (2); WORDS_b7039.md pushed first; pushed before it runs). By file, no page: the kept rough head's own numbers by part.
import json, struct, io, hashlib
import numpy as np
from PIL import Image
GLB = "/dev/shm/mi/b6374/draw/vince_tip.rough.glb"; b = open(GLB, "rb").read(); clen = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + clen]); bin0 = 20 + clen + 8
CT = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}; NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
def acc(i):
    a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]; w = NC[a["type"]]; dt = np.dtype(CT[a["componentType"]]); st = v.get("byteStride") or dt.itemsize * w
    off = bin0 + v.get("byteOffset", 0) + a.get("byteOffset", 0); raw = np.frombuffer(b, np.uint8, st * (a["count"] - 1) + dt.itemsize * w, off)
    out = np.stack([np.frombuffer(raw[k * st:k * st + dt.itemsize * w].tobytes(), dt) for k in range(a["count"])]).astype(float) if st != dt.itemsize * w else np.frombuffer(raw.tobytes(), dt).reshape(-1, w).astype(float)
    if a.get("normalized"): out = out / {"u1": 255.0, "<u2": 65535.0}[CT[a["componentType"]]]
    return out, a
m = [x for x in j["meshes"] if x.get("name") == "head"][0]; p = m["primitives"][0]; mat = j["materials"][p["material"]]
print(f"the head file: sha256 {hashlib.sha256(b).hexdigest()[:16]}, {len(b)} bytes; the head mesh: {len(m['primitives'])} primitive(s); material {p['material']}: {json.dumps(mat)}")
part = np.rint(acc(p["attributes"]["_PART"])[0].ravel()).astype(int); col, ca = acc(p["attributes"]["COLOR_0"]); uv, ua = acc(p["attributes"]["TEXCOORD_0"])
print(f"points {len(part)}; COLOR_0: {ca['type']}, component {ca['componentType']}, normalized {ca.get('normalized', False)}; TEXCOORD_0: {ua['type']}, component {ua['componentType']}")
ti = mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]; im = j["images"][j["textures"][ti]["source"]]; v = j["bufferViews"][im["bufferView"]]
raw = b[bin0 + v.get("byteOffset", 0):bin0 + v.get("byteOffset", 0) + v["byteLength"]]; I = np.asarray(Image.open(io.BytesIO(raw)).convert("RGB")).astype(float) / 255
H, W = I.shape[:2]; print(f"the colour texture: {im.get('name')}, {im.get('mimeType')}, {W} x {H}, sha256 {hashlib.sha256(raw).hexdigest()[:16]}; the sampler {j['samplers'][j['textures'][ti].get('sampler', 0)]}")
lin = lambda s: np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4); X = np.clip((uv[:, 0] * W).astype(int), 0, W - 1); Y = np.clip((uv[:, 1] * H).astype(int), 0, H - 1); tex = lin(I[Y, X])
prod = tex * col[:, :3]; luma = lambda c: c @ np.array([0.2126, 0.7152, 0.0722]); PN = {0: "skin", 1: "upper teeth", 2: "lower teeth", 3: "tongue", 4: "gums", 5: "lining", 6: "hair", 7: "brow"}
f3 = lambda a: "[" + ", ".join(f"{x:.4f}" for x in a) + "]"; med = {}
for k in sorted(set(part.tolist())):
    s = part == k; c = col[s, :3]; t = tex[s]; pr = prod[s]; L = luma(pr); med[k] = float(np.median(L))
    print(f"part {k} ({PN.get(k, '?')}): points {int(s.sum())} | COLOR_0 least {f3(c.min(0))}, middle {f3(np.median(c, 0))}, greatest {f3(c.max(0))} | the texture at their UV (linear): middle {f3(np.median(t, 0))}, least luma {luma(t).min():.4f}, greatest {luma(t).max():.4f} | the product: middle {f3(np.median(pr, 0))}; luma least {L.min():.5f}, middle {np.median(L):.5f}, greatest {L.max():.5f}; points with product luma 0: {int((L == 0).sum())}")
row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
row("T1", int((part == 5).sum()) >= 300 and len(m["primitives"]) == 1 and mat.get("name") == "clay_head", "part 5 has 300 points or more, all under the one material clay_head", f"{int((part == 5).sum())} points; primitives {len(m['primitives'])}; material {mat.get('name')}")
row("T2", med[5] < med[3] and med[5] < med[4], "the middle luma of part 5's product is under part 3's and under part 4's", f"part 5 {med[5]:.5f}; part 3 {med[3]:.5f}; part 4 {med[4]:.5f}")
row("T3", med[5] < 0.05, "the middle luma of part 5's product is under 0.05 (linear)", f"{med[5]:.5f}")
