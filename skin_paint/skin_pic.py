"""skin_pic.py <a.glb> <b.glb>: the head's skin picture and its vertex colours in two files, a read (lead's B5324 (a)).
Written before its numbers: bytes and sha256 of each file's base colour picture; its size; the mean RGB of the whole picture; px that
differ at all and by more than 8 of 255; the head's COLOR_0: mean RGB over the skin's points (part skin), points that differ; the
material's baseColorFactor, metallic, roughness, emissive and every other key of the head's material; the count of points."""
import sys, io, json, hashlib, numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo"); import mouth_read as M
from PIL import Image
def one(p):
    g = M.load(p); h = g["head"]; j = g["json"]; raw = open(p, "rb").read(); n = int.from_bytes(raw[12:16], "little"); b = raw[20 + n + 8:]
    pr = j["meshes"][h["node"]["mesh"]]["primitives"][0]; mat = j["materials"][pr["material"]]; tex = j["textures"][mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]]
    iv = j["bufferViews"][j["images"][tex["source"]]["bufferView"]]; ib = b[iv.get("byteOffset", 0):iv.get("byteOffset", 0) + iv["byteLength"]]
    img = np.asarray(Image.open(io.BytesIO(ib)).convert("RGB")).astype(int); C = g["acc"](pr["attributes"]["COLOR_0"]).astype(float); skin = h["part"] == h["node"]["extras"]["partNumbers"]["skin"]
    return dict(bytes=len(raw), pic_bytes=len(ib), pic_sha=hashlib.sha256(ib).hexdigest(), mime=j["images"][tex["source"]].get("mimeType"), img=img, C=C, skin=skin, mat=mat, n=len(h["part"]), P=h["P"])
a, b_ = one(sys.argv[1]), one(sys.argv[2])
for nm, o in (("a", a), ("b", b_)):
    print(f"{nm}: file {o['bytes']:,} B; picture {o['pic_bytes']:,} B {o['mime']} sha256 {o['pic_sha'][:16]}…, {o['img'].shape[1]} x {o['img'].shape[0]}, mean RGB {np.round(o['img'].reshape(-1,3).mean(0),2).tolist()}; points {o['n']}, skin points {int(o['skin'].sum())}, COLOR_0 mean over skin {np.round(o['C'][o['skin']][:, :3].mean(0),2).tolist()} (greatest {o['C'].max():.0f})")
    print(f"   material: {json.dumps(o['mat'])[:600]}")
if a["img"].shape == b_["img"].shape:
    d = np.abs(a["img"] - b_["img"]).max(2); print(f"picture: px that differ at all {int((d>0).sum()):,} of {d.size:,}, by more than 8 {int((d>8).sum()):,}; greatest {int(d.max())}; mean RGB b minus a {np.round((b_['img']-a['img']).reshape(-1,3).mean(0),3).tolist()}")
else: print("the pictures differ in size")
if a["n"] == b_["n"]:
    dc = (a["C"] != b_["C"]).any(1); print(f"COLOR_0: points that differ {int(dc.sum())} of {a['n']} (skin among them {int((dc & a['skin']).sum())}); places that differ {int((a['P'] != b_['P']).any(1).sum())}")
else: print(f"the point counts differ: {a['n']} against {b_['n']}")
