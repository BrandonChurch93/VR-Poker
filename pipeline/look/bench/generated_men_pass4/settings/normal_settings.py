"""How far the normal image of the small setting (GEN_Q_MAPS=80 GEN_MAP_PX=1024) points from the default's (2048, Q 90).
  python3 normal_settings.py <default.glb> <small.glb>
Angle between the two decoded normal images, the small one scaled up to the default's size, over texels both cover
(base colour not the fill-only border is not known here, so all texels are counted)."""
import sys, io, json, numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/generated")
from glbio import Glb
from PIL import Image
def nimg(p):
    g = Glb(p); j = g.j
    m = next(m for m in j["materials"] if "normalTexture" in m and "gen" in m.get("name", ""))
    im = j["images"][j["textures"][m["normalTexture"]["index"]]["source"]]; bv = j["bufferViews"][im["bufferView"]]
    o = bv.get("byteOffset", 0); return Image.open(io.BytesIO(bytes(g.bin[o:o + bv["byteLength"]]))).convert("RGB"), bv["byteLength"]
a, na = nimg(sys.argv[1]); b, nb = nimg(sys.argv[2]); b2 = b.resize(a.size, Image.BILINEAR)
A = np.asarray(a, float) / 127.5 - 1; B = np.asarray(b2, float) / 127.5 - 1
A /= np.linalg.norm(A, axis=2, keepdims=True); B /= np.linalg.norm(B, axis=2, keepdims=True)
ang = np.degrees(np.arccos(np.clip((A * B).sum(2), -1, 1))).ravel()
print(json.dumps({"default": {"px": a.size, "bytes": na}, "small": {"px": b.size, "bytes": nb}, "angleBetweenDeg": {"median": round(float(np.median(ang)), 2), "p95": round(float(np.percentile(ang, 95)), 2), "p99": round(float(np.percentile(ang, 99)), 2), "worst": round(float(ang.max()), 1)}}))
