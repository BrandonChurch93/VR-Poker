#!/usr/bin/env python3
"""eye_files.py <tip.glb> <carried.glb> (B5895 (5), read 1; WORDS_b5895_5.md pushed first): by files alone, the two rough heads' meshes and
pictures; where a picture differs, the texels that differ and the points of the mesh wearing it that fall there. Both files are copies in shared
memory. Writes nothing; draws nothing."""
import sys, json, struct, hashlib, io, numpy as np
from PIL import Image
CT = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}; NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
def load(path):
    fb = open(path, "rb").read(); nj = struct.unpack("<I", fb[12:16])[0]; J = json.loads(fb[20:20 + nj]); b = fb[20 + nj + 8:]
    def acc(i):
        a = J["accessors"][i]; bv = J["bufferViews"][a["bufferView"]]; ct = CT[a["componentType"]]; nc = NC[a["type"]]; st = bv.get("byteStride") or np.dtype(ct).itemsize * nc; o = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
        return np.stack([np.frombuffer(b, ct, nc, o + q * st) for q in range(a["count"])]).astype(float) if st != np.dtype(ct).itemsize * nc else np.frombuffer(b, ct, a["count"] * nc, o).reshape(-1, nc).astype(float)
    def img(i):
        bv = J["bufferViews"][J["images"][i]["bufferView"]]; return bytes(b[bv.get("byteOffset", 0):bv.get("byteOffset", 0) + bv["byteLength"]])
    return fb, J, acc, img
A = load(sys.argv[1]); B = load(sys.argv[2])
for tag, (fb, J, acc, img) in (("tip", A), ("carried", B)):
    print(f"{tag}: {len(fb):,} B, sha256 {hashlib.sha256(fb).hexdigest()[:16]}, git blob {hashlib.sha1(b'blob %d' % len(fb) + bytes(1) + fb).hexdigest()[:8]}")
    for m in J["meshes"]:
        for p in m["primitives"]:
            mat = J["materials"][p["material"]]; t = mat.get("pbrMetallicRoughness", {}).get("baseColorTexture"); im = J["textures"][t["index"]]["source"] if t else None
            print(f"   mesh '{m.get('name')}': points {J['accessors'][p['attributes']['POSITION']]['count']:,}, indices {J['accessors'][p['indices']]['count']:,} ({J['accessors'][p['indices']]['count'] // 3:,} triangles), material '{mat.get('name')}', its colour picture: {J['images'][im].get('name') if im is not None else None}; normal picture: {J['images'][J['textures'][mat['normalTexture']['index']]['source']].get('name') if 'normalTexture' in mat else None}")
(fa, JA, accA, imgA), (fb_, JB, accB, imgB) = A, B
for i, im in enumerate(JA["images"]):
    a, b = imgA(i), imgB(i); same = a == b
    print(f"picture {i} '{im.get('name')}' ({im.get('mimeType')}): tip {len(a):,} B sha256 {hashlib.sha256(a).hexdigest()[:12]}, carried {len(b):,} B sha256 {hashlib.sha256(b).hexdigest()[:12]}: {'the same bytes' if same else 'DIFFER'}")
    if same: continue
    pa = np.asarray(Image.open(io.BytesIO(a)).convert("RGBA")).astype(int); pb = np.asarray(Image.open(io.BytesIO(b)).convert("RGBA")).astype(int)
    print(f"   size tip {pa.shape[1]} x {pa.shape[0]}, carried {pb.shape[1]} x {pb.shape[0]}, mode {Image.open(io.BytesIO(a)).mode} / {Image.open(io.BytesIO(b)).mode}")
    if pa.shape != pb.shape: continue
    df = np.abs(pa - pb).max(2); ys, xs = np.nonzero(df); print(f"   texels that differ: {len(xs):,}; box x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()} (from the picture's top); greatest step {df.max()}; steps of 16 or more: {int((df >= 16).sum())}")
    lum = lambda p: (0.2126 * p[..., 0] + 0.7152 * p[..., 1] + 0.0722 * p[..., 2]); print(f"   at those texels, mean brightness (0..255): tip {lum(pa)[ys, xs].mean():.1f}, carried {lum(pb)[ys, xs].mean():.1f}; texels darker in the tip {int((lum(pa)[ys, xs] < lum(pb)[ys, xs]).sum())}, brighter {int((lum(pa)[ys, xs] > lum(pb)[ys, xs]).sum())}")
    from scipy import ndimage
    lab, n = ndimage.label(df > 0, structure=np.ones((3, 3))); print(f"   groups of touching texels: {n}")
    H, W = df.shape
    for g in sorted(range(1, n + 1), key=lambda g: -(lab == g).sum())[:6]:
        gy, gx = np.nonzero(lab == g); line = f"      group of {len(gx)} texels, x {gx.min()}..{gx.max()}, y {gy.min()}..{gy.max()}, greatest step {df[gy, gx].max()}"
        for m in JA["meshes"]:
            for p in m["primitives"]:
                mat = JA["materials"][p["material"]]; t = mat.get("pbrMetallicRoughness", {}).get("baseColorTexture")
                if not t or JA["textures"][t["index"]]["source"] != i or "TEXCOORD_0" not in p["attributes"]: continue
                uv = accA(p["attributes"]["TEXCOORD_0"]); P = accA(p["attributes"]["POSITION"]) * 1000; F = accA(p["indices"]).astype(int).reshape(-1, 3)
                tx, ty = uv[:, 0] * W, uv[:, 1] * H; tu = tx[F]; tv = ty[F]
                hit = (tu.min(1) <= gx.max() + 1) & (tu.max(1) >= gx.min()) & (tv.min(1) <= gy.max() + 1) & (tv.max(1) >= gy.min()); rows = np.unique(F[hit])
                if len(rows): line += f"; mesh '{m.get('name')}': {int(hit.sum())} triangles whose box on the picture meets it, {len(rows)} points, at rest x {P[rows, 0].min():.1f}..{P[rows, 0].max():.1f}, y {P[rows, 1].min():.1f}..{P[rows, 1].max():.1f}, z {P[rows, 2].min():.1f}..{P[rows, 2].max():.1f} mm (the file's own frame; whole mesh x {P[:, 0].min():.1f}..{P[:, 0].max():.1f}, y {P[:, 1].min():.1f}..{P[:, 1].max():.1f}, z {P[:, 2].min():.1f}..{P[:, 2].max():.1f})"
                else: line += f"; mesh '{m.get('name')}': 0 triangles meet it"
        print(line)
print("eye_files.py: a read alone; nothing built, drawn or changed")
