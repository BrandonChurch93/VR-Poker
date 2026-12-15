# B8020 4 (iii), mend 5: THE BAND OVER HIS EYES. Two things in one change of the face's colour picture:
# (a) a red row of mine: tests/world.donnie.sockets.test.ts (browser project) reads the band between brow and lid from the seat and asks
#     8 to 14 L over a stated base; since mend 3 (the skin's colour) the rough tier reads +7.7 to +7.8 at his left socket. The test is
#     not touched; the skin of the band is painted lighter.
# (b) the approved pictures show the skin between brow and lid as light as the forehead; in the game a darker band lies over his eyes.
# The skin texels of the band are multiplied by 1 + (GAIN - 1) * w in linear light, all three channels alike (the hue stays). w is by
# the point's place on the head (metres, head space, eyes at y = 0.001): 0 under Y[0], full from Y[1] to Y[2], 0 over Y[3]; full inside
# |x| < X[0], 0 over X[1]; and the front only (z by Z0). The lower lid is left out (Y[0] is at the eye's middle), so the white-over-lid
# rows of tests/world.donnie.eyewhite.test.ts are not moved by it. The hair's texels (brows, fringe: dark) are kept by LUM.
# Pictures only: every accessor stays. Types nothing in a tree. Writes OUT/donnie-head.{film,rough}.scratch.glb, OUT/socket.<tier>.png and <out.json>.
# usage: python3 -B b8020.socket.py <out.json> TREE=<tree with pipeline/mouth> IN=<tree with the built pair> OUT=<dir> GAIN=1.10 [Y=0.002,0.012,0.036,0.058] [X=0.075,0.095] [Z0=-0.045,-0.020] [LUM=0.14,0.25]
import io, os, sys, json, struct, hashlib
import numpy as np
from PIL import Image, JpegImagePlugin
fout = sys.argv[1]; arg = dict(a.split("=", 1) for a in sys.argv[2:]); sys.path.insert(0, os.path.join(arg["TREE"], "pipeline/mouth")); import glbio
fl = lambda k, d: [float(t) for t in arg.get(k, d).split(",")]
GAIN = float(arg["GAIN"]); Y = fl("Y", "0.002,0.012,0.036,0.058"); X = fl("X", "0.075,0.095"); Z0 = fl("Z0", "-0.045,-0.020"); LUM = fl("LUM", "0.14,0.25")
lin = lambda s: np.where(s / 255.0 <= 0.04045, s / 255.0 / 12.92, ((s / 255.0 + 0.055) / 1.055) ** 2.4); W = np.array([0.2126, 0.7152, 0.0722]); sha = lambda b: hashlib.sha256(b).hexdigest()
def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def enc(l):
    c = np.clip(l, 0, 1); return np.clip(np.round(np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055) * 255), 0, 255).astype(np.uint8)
def save(im, n8):
    buf = io.BytesIO()
    if im.format == "JPEG": Image.fromarray(n8).save(buf, "JPEG", qtables=im.quantization, subsampling=JpegImagePlugin.get_sampling(im))
    else: Image.fromarray(n8).save(buf, "PNG", optimize=False)
    return buf.getvalue()
def swap(raw, new):
    """the glb again with the pictures of `new` ({image index: bytes}) in place of its own; every other view byte for byte"""
    jl = struct.unpack("<I", raw[12:16])[0]; J = json.loads(raw[20:20 + jl]); bo = 20 + jl; bl = struct.unpack("<I", raw[bo:bo + 4])[0]; assert raw[bo + 4:bo + 8] == b"BIN\x00"; BIN = raw[bo + 8:bo + 8 + bl]
    tg = {J["images"][i]["bufferView"]: by for i, by in new.items()}; assert len(tg) == len(new)
    for t in tg: assert sum(1 for x in J["images"] if x.get("bufferView") == t) == 1 and all(x.get("bufferView") != t for x in J["accessors"])
    O = bytearray(); end = 0
    for i in sorted(range(len(J["bufferViews"])), key=lambda i: (J["bufferViews"][i].get("byteOffset", 0), i)):
        v = J["bufferViews"][i]; o0 = v.get("byteOffset", 0); assert o0 >= end; end = o0 + v["byteLength"]; data = tg[i] if i in tg else BIN[o0:o0 + v["byteLength"]]
        O += b"\0" * ((-len(O)) % 4); v["byteOffset"] = len(O); v["byteLength"] = len(data); O += data
    O += b"\0" * ((-len(O)) % 4); J["buffers"][0]["byteLength"] = len(O); js = json.dumps(J, separators=(",", ":")).encode(); js += b" " * ((-len(js)) % 4)
    return b"glTF" + struct.pack("<II", 2, 12 + 8 + len(js) + 8 + len(O)) + struct.pack("<I", len(js)) + b"JSON" + js + struct.pack("<I", len(O)) + b"BIN\x00" + bytes(O)
def raster(uv, idx, val, Wd, H):
    """a point's number drawn over its triangles in the picture; 0 where no triangle lies"""
    out = np.zeros((H, Wd), np.float32); px = np.stack([uv[:, 0] * Wd, uv[:, 1] * H], -1)
    for t in idx:
        if val[t].max() <= 0: continue
        p = px[t]; x0 = int(max(0, np.floor(p[:, 0].min()))); x1 = int(min(Wd - 1, np.ceil(p[:, 0].max()))); y0 = int(max(0, np.floor(p[:, 1].min()))); y1 = int(min(H - 1, np.ceil(p[:, 1].max())))
        if x1 < x0 or y1 < y0: continue
        d = (p[1, 1] - p[2, 1]) * (p[0, 0] - p[2, 0]) + (p[2, 0] - p[1, 0]) * (p[0, 1] - p[2, 1])
        if abs(d) < 1e-9: continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
        w0 = ((p[1, 1] - p[2, 1]) * (gx - p[2, 0]) + (p[2, 0] - p[1, 0]) * (gy - p[2, 1])) / d; w1 = ((p[2, 1] - p[0, 1]) * (gx - p[2, 0]) + (p[0, 0] - p[2, 0]) * (gy - p[2, 1])) / d; w2 = 1 - w0 - w1
        m = (w0 >= -0.02) & (w1 >= -0.02) & (w2 >= -0.02)
        if m.any(): sub = out[y0:y1 + 1, x0:x1 + 1]; sub[m] = np.clip(w0 * val[t[0]] + w1 * val[t[1]] + w2 * val[t[2]], 0, 1)[m]
    return out
if __name__ == "__main__":
    out = {"what": "B8020 4 (iii) mend 5: the skin of the band between brow and lid painted lighter", "GAIN": GAIN, "Y": Y, "X": X, "Z0": Z0, "LUM": LUM, "tiers": {}}; os.makedirs(arg["OUT"], exist_ok=True)
    for tier in ("film", "rough"):
        path = os.path.join(arg["IN"], f"public/assets/men/donnie-head.{tier}.glb"); raw = open(path, "rb").read(); g, b = glbio.load(path); Dr = glbio.read_draw(g, b, "head"); At = Dr["attrs"]
        uv = At["TEXCOORD_0"]; P = At["POSITION"]; part = np.round(At["_PART"][:, 0]).astype(int); idx = np.asarray(glbio.acc(g, b, Dr["prim"]["indices"])).reshape(-1, 3).astype(np.int64); mat = g["materials"][Dr["prim"]["material"]]
        ic = g["textures"][mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]; o = {"in": [sha(raw)[:12], len(raw)]}
        im = Image.open(io.BytesIO(bytes(glbio.image_bytes(g, b, ic)))); c8 = np.asarray(im.convert("RGB")).copy(); H, Wd = c8.shape[:2]; L = lin(c8.astype(np.float64)); lum = L @ W
        v = ss(Y[0], Y[1], P[:, 1]) * (1 - ss(Y[2], Y[3], P[:, 1])) * (1 - ss(X[0], X[1], np.abs(P[:, 0]))) * ss(Z0[0], Z0[1], P[:, 2]) * (part == 0)
        w = raster(uv, idx[(part[idx] == 0).all(1)], v, Wd, H) * ss(LUM[0], LUM[1], lum); ch = w > 0.004
        M = L * (1 + (GAIN - 1) * w)[..., None]; o8 = c8.copy(); o8[ch] = enc(M)[ch]; nb = save(im, o8); d8 = np.asarray(Image.open(io.BytesIO(nb)).convert("RGB")); full = w > 0.98
        o["the colour picture"] = {"name": g["images"][ic].get("name"), "px": [Wd, H], "texels painted: in full, in part": [int(full.sum()), int((ch & ~full).sum())], "channels held at 1.0": int((M[ch] > 1).sum()),
                                   "luminance where painted in full, mean: before, after": [round(float(lum[full].mean()), 4), round(float((lin(d8.astype(np.float64)) @ W)[full].mean()), 4)],
                                   "texels not painted that changed in the saved picture": int((np.abs(d8.astype(int) - c8.astype(int)).max(-1)[~ch] > 0).sum())}
        Image.fromarray(np.concatenate([c8, d8, np.repeat((np.clip(w, 0, 1)[..., None] * 255).astype(np.uint8), 3, 2)], 1)).resize((1536 * 3 // 2, 768), Image.LANCZOS).save(os.path.join(arg["OUT"], f"socket.{tier}.png"))
        glb = swap(raw, {ic: nb}); dst = os.path.join(arg["OUT"], f"donnie-head.{tier}.scratch.glb"); open(dst, "wb").write(glb); g2, b2 = glbio.load(dst)
        o["out"] = [sha(glb)[:12], len(glb)]; o["accessors the same"] = [int(sum(np.array_equal(np.asarray(glbio.acc(g, b, i)), np.asarray(glbio.acc(g2, b2, i))) for i in range(len(g["accessors"])))), len(g["accessors"])]
        o["pictures the same"] = [bytes(glbio.image_bytes(g, b, i)) == bytes(glbio.image_bytes(g2, b2, i)) for i in range(len(g["images"]))]; out["tiers"][tier] = o; print(tier, json.dumps(o))
    json.dump(out, open(fout, "w"), indent=1)
