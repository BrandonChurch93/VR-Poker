#!/usr/bin/env python3
# spec.py: a read on files that exist (no draw, no build): (1) the head's one material at the texel the piece's rows point to, both tiers (base colour,
# roughness, metal); (2) each of the tongue's px at the widest speech (and the laugh) on film: the lit still's colour in linear light written as
#    lit = d * stored + s * (1, 1, 1)   (three channels, two unknowns: d the share of the stored colour, s a part with no colour of its own)
# by least squares, and the misfit left. STATED model, tested here by its misfit only; the game's tone map is not undone.
import numpy as np, json, struct, io, importlib.util
from PIL import Image
spec = importlib.util.spec_from_file_location("s4", "/dev/shm/mi/roof/sum4.py"); s4 = importlib.util.module_from_spec(spec); spec.loader.exec_module(s4)
W = s4.W
def lin(v): v = np.asarray(v, float) / 255; return np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
def glb(f):
    b = open(f, "rb").read(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); bin0 = 20 + n + 8; return b, j, bin0
def acc(b, j, bin0, i):
    a = j["accessors"][i]; bv = j["bufferViews"][a["bufferView"]]; nc = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]; dt = {5126: "<f4", 5123: "<u2", 5121: "u1", 5125: "<u4"}[a["componentType"]]
    o = bin0 + bv.get("byteOffset", 0) + a.get("byteOffset", 0); st = bv.get("byteStride", 0); isz = np.dtype(dt).itemsize * nc
    if st and st != isz: return np.array([np.frombuffer(b, dt, nc, o + k * st) for k in range(a["count"])])
    return np.frombuffer(b, dt, a["count"] * nc, o).reshape(a["count"], nc)
def img(b, j, bin0, ti):
    im = j["images"][j["textures"][ti]["source"]]; bv = j["bufferViews"][im["bufferView"]]; o = bin0 + bv.get("byteOffset", 0); return Image.open(io.BytesIO(b[o:o + bv["byteLength"]]))
for tier in ("film", "rough"):
    f = f"/dev/shm/mi/v79/VT90Rp/vince-head.{tier}.glb"; b, j, bin0 = glb(f); pr = [p for me in j["meshes"] if me.get("name") == "head" for p in me["primitives"]][0]; at = pr["attributes"]
    UV = acc(b, j, bin0, at["TEXCOORD_0"]).astype(float); part = acc(b, j, bin0, at["_PART"]).ravel(); m = j["materials"][pr["material"]]["pbrMetallicRoughness"]
    uvkey = "TEXCOORD_1" if m["metallicRoughnessTexture"].get("texCoord") == 1 else "TEXCOORD_0"; UV2 = acc(b, j, bin0, at[uvkey]).astype(float)
    print(f"{tier}: _PART values and rows: {dict(zip(*[v.tolist() for v in np.unique(part, return_counts=True)]))}")
    base = img(b, j, bin0, m["baseColorTexture"]["index"]).convert("RGB"); mr = img(b, j, bin0, m["metallicRoughnessTexture"]["index"]).convert("RGB")
    for pv in np.unique(part):
        if pv == 0: continue
        r = np.where(part == pv)[0]; u = np.unique(np.round(UV[r], 5), axis=0); u2 = np.unique(np.round(UV2[r], 5), axis=0)
        uu = UV[r[0]]; vv = UV2[r[0]]; bt = base.getpixel((min(int(uu[0] * base.width), base.width - 1), min(int(uu[1] * base.height), base.height - 1))); mt = mr.getpixel((min(int(vv[0] * mr.width), mr.width - 1), min(int(vv[1] * mr.height), mr.height - 1)))
        print(f"   part {int(pv)}: rows {len(r)} ({r.min()}..{r.max()}); different uv among them {len(u)} (first {uu.round(4).tolist()}); base texel {bt}; metal-roughness texel {mt} at {uvkey} (different {len(u2)}): roughness {mt[1] / 255 * m.get('roughnessFactor', 1):.3f}, metal {mt[2] / 255 * m.get('metallicFactor', 1):.3f}")
CF, PF = s4.glbcol("/dev/shm/mi/v79/VT90Rp/vince-head.film.glb")
for p, pn, fn in (("wide", "the widest speech", "aaWidest"), ("laugh", "the laugh's peak", "laugh")):
    C = np.load(f"/dev/shm/mi/roof/{p}.film.cells.npy"); mk = np.load(f"/dev/shm/mi/roof/{p}.film.npz"); sh = mk["share"]; x0, y0, x1, y1 = [int(v) for v in mk["box"]]
    A = np.asarray(Image.open(f"/dev/shm/mi/lit/fitted/vince_film_cam_{fn}.png").convert("RGB")).astype(float)[y0:y1 + 1, x0:x1 + 1]; LA = lin(A)
    op = sh[:, :, 7] + sh[:, :, 8] + sh[:, :, 9] >= 32; tg = op & (sh[:, :, 7:10].argmax(2) + 7 == 8) & (sh[:, :, 8] == 64); sat = (A.max(2) - A.min(2)) / np.maximum(A.max(2), 1)
    xx = C[:, 0].astype(int) - x0; yy = C[:, 1].astype(int) - y0; g = (C[:, 2] == 8) & tg[yy, xx]; rows = C[g, 3:6].astype(int); wq = C[g, 6:9]
    st = np.zeros(tg.shape + (3,)); n = np.zeros(tg.shape); np.add.at(st, (yy[g], xx[g]), (wq[:, :, None] * (CF[rows] / 255.0)).sum(1)); np.add.at(n, (yy[g], xx[g]), 1); st /= np.maximum(n, 1)[:, :, None]
    D = np.zeros(tg.shape); S = np.zeros(tg.shape); E = np.zeros(tg.shape)
    for y, x in zip(*np.where(tg)):
        M = np.stack([st[y, x], np.ones(3)], 1); sol, *_ = np.linalg.lstsq(M, LA[y, x], rcond=None); D[y, x], S[y, x] = sol; E[y, x] = np.abs(M @ sol - LA[y, x]).max()
    print(f"film | {pn}: the tongue's px that are tongue in all 64 sub-px: {int(tg.sum())}")
    for nm, q in (("under 0.25", tg & (sat < 0.25)), ("0.25 or over", tg & (sat >= 0.25))):
        if q.any(): print(f"   px with (greatest - least) / greatest {nm}: {int(q.sum())}; d middle {np.median(D[q]):.3f} (10th to 90th centile {np.percentile(D[q], 10):.3f} to {np.percentile(D[q], 90):.3f}); s middle {np.median(S[q]):.4f} ({np.percentile(S[q], 10):.4f} to {np.percentile(S[q], 90):.4f}), in levels of 255 alone {255 * np.median(np.where(S[q] > 0.0031308, 1.055 * np.abs(S[q]) ** (1 / 2.4) - 0.055, 12.92 * S[q])):.0f}; greatest misfit of a channel, middle {np.median(E[q]):.4f}, greatest {E[q].max():.4f} (linear)")
    np.savez(f"/dev/shm/mi/roof/spec.{p}.npz", D=D, S=S, E=E, tg=tg)
