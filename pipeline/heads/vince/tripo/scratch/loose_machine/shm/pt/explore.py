import json, os, sys, io, struct, numpy as np
from PIL import Image
sys.dont_write_bytecode = True; sys.path.insert(0, "."); sys.path.insert(0, "scratch")
import lip_teeth_row as LT, at_still as AS, mouth_read as mr
f = sys.argv[1]; g = LT.load(f); pt = AS.parts(g); m = mr.load(f); raw = open(f, "rb").read()
jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); node = [n for n in G["nodes"] if n.get("name") == "head"][0]; pr = G["meshes"][node["mesh"]]["primitives"][0]; at = pr["attributes"]
col = np.asarray(m["acc"](at["COLOR_0"])).astype(float); uv = np.asarray(m["acc"](at["TEXCOORD_0"])).astype(float); tri = np.asarray(m["acc"](pr["indices"])).reshape(-1, 3)
print("COLOR_0 accessor", G["accessors"][at["COLOR_0"]]); mat = G["materials"][pr["material"]]; print("material", json.dumps(mat)[:400])
tex = G["textures"][mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]]; img = G["images"][tex["source"]]; bv = G["bufferViews"][img["bufferView"]]; print("image", img, bv, "sampler", G.get("samplers", [None])[tex.get("sampler", 0)] if "sampler" in tex else None)
bin0 = 20 + jl + 8; jb = raw[bin0 + bv.get("byteOffset", 0):bin0 + bv.get("byteOffset", 0) + bv["byteLength"]]; open("/dev/shm/vh/pt/skin.jpg", "wb").write(jb); im = Image.open(io.BytesIO(jb)); print("jpeg", im.size, im.mode, im.info.get("progressive"), "subsampling", getattr(im, "layer", None), [len(q) for q in im.quantization.values()])
T = np.asarray(im.convert("RGB")).astype(float); th, tw = T.shape[:2]
if col.max() <= 1.0: col = col * 255
st = np.linalg.norm(g["T"]["jawOpen"], axis=1); low = st >= 0.5 * st.max(); lo = pt["loLine"]; sb = pt["sb"] & ~pt["line"] & low; front = (g["part"] == 0) & ~pt["sb"]
print("points", len(uv), "tris", len(tri), "lo line", lo.sum(), "sb low", sb.sum())
for nm, sel in (("lo line", lo), ("sb low", sb)):
    i = np.nonzero(sel)[0]; print(nm, "uv px box u %.1f..%.1f v %.1f..%.1f" % (uv[i, 0].min() * tw, uv[i, 0].max() * tw, uv[i, 1].min() * th, uv[i, 1].max() * th), "vc distinct", np.unique(col[i, :3].round(), axis=0)[:6].tolist())
tl = lo[tri]; ts = (pt["sb"] & ~pt["line"])[tri]; tf = front[tri]
for nm, k in (("tris with line pts and sb pts only", (tl | ts).all(1) & tl.any(1) & ts.any(1)), ("tris with line pts and front pts only", (tl | (tf & ~tl)).all(1) & tl.any(1) & (tf & ~tl).any(1)), ("tris all sb touching sb low", ts.all(1) & sb[tri].any(1))):
    t = tri[k]; print(nm, len(t))
    if len(t):
        u = uv[t]; e = np.linalg.norm((u - np.roll(u, 1, 1)) * [tw, th], axis=2); print("   uv box u %.1f..%.1f v %.1f..%.1f; longest edge texels median %.1f max %.1f" % (u[..., 0].min() * tw, u[..., 0].max() * tw, u[..., 1].min() * th, u[..., 1].max() * th, np.median(e.max(1)), e.max()))
np.save("/dev/shm/vh/pt/lo.npy", np.nonzero(lo)[0])
