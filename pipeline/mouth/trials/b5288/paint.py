"""paint.py: B5288 (3): the UNLIT paint of each mouth part by the file's own points (texel at the point's UV times COLOR_0, linear, written as sRGB of 255,
Rec. 709 luma), files alone: least, middle, greatest luma and the middle colour. run in /dev/shm/mi/vh2 (the head builder's mouth_read.py loads the file).
usage: paint.py <label> <head.glb>"""
import sys, io, json, numpy as np
sys.path.insert(0, "/dev/shm/mi/vh2"); import mouth_read as M
from PIL import Image
lab, glb = sys.argv[1:3]; g = M.load(glb); h = g["head"]; j = g["json"]; raw = open(glb, "rb").read(); n = int.from_bytes(raw[12:16], "little"); b = raw[20 + n + 8:]
m = j["meshes"][h["node"]["mesh"]]; pr = m["primitives"][0]; at = pr["attributes"]; tex = j["textures"][j["materials"][pr["material"]]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]
iv = j["bufferViews"][j["images"][tex["source"]]["bufferView"]]; img = np.asarray(Image.open(io.BytesIO(b[iv.get("byteOffset", 0):iv.get("byteOffset", 0) + iv["byteLength"]])).convert("RGB")).astype(float); Hh, Ww = img.shape[:2]
UV = g["acc"](at["TEXCOORD_0"]).astype(float); C = g["acc"](at["COLOR_0"]).astype(float); C = C / (65535.0 if C.max() > 255 else 255.0 if C.max() > 1.5 else 1.0); part = h["part"]; num = h["node"]["extras"]["partNumbers"]
def lin(c): c = c / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def enc(c): return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055) * 255.0
tx = img[np.clip((UV[:, 1] * Hh).astype(int), 0, Hh - 1), np.clip((UV[:, 0] * Ww).astype(int), 0, Ww - 1)]; P = enc(lin(tx) * C[:, :3]); L = P @ np.array([0.2126, 0.7152, 0.0722])
for nm in ("mouth_interior", "tongue", "gums", "teeth_upper", "teeth_lower"):
    if nm not in num: continue
    r = part == num[nm]
    if r.any(): print(f"{lab} | {nm}: {int(r.sum())} points; unlit luma least {L[r].min():.1f}, middle {np.median(L[r]):.1f}, greatest {L[r].max():.1f}; middle colour ({', '.join(f'{v:.0f}' for v in np.median(P[r], 0))}); COLOR_0's middle (of 255, as stored) ({', '.join(f'{v * 255:.0f}' for v in np.median(C[r][:, :3], 0))}); points with luma under 60: {int((L[r] < 60).sum())}")
