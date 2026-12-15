# B8020 4 (iii), mend 2: THE HAIR'S COLOUR (his hair, brows and moustache are aubergine in the game; the approved pictures show a warm
# dark brown, lighter). Reads a tree's built head pair (IN=, with _PART), writes OUT/donnie-head.{film,rough}.scratch.glb and <out.json>.
# Types nothing in a tree. HOW (linear light): a hair texel's colour is multiplied by G = (r, g, b); a hair-coloured texel of the face's
# own triangles (brows, moustache, scalp) by G0: the page draws the same paint redder there (measured on stills), so it takes its own.
# GF is the film hair picture's own gain (the film's hair mesh draws a little darker than the rough's hair under the same gain).
#   film: the hair's own picture (donnie_clay_hair-colour.film), every texel; and in the face's picture the brows, moustache and scalp;
#   rough: in the face's picture, the dark texels under the hair's triangles (_PART 6, grown by 2), and the brows, moustache and scalp.
# In the face's picture a texel's share of hair is a = dark(lum) * purple(blue over green): dark = 1 under LUM0, 0 over LUM1; purple = 0 under
# 0.92, 1 over 1.06 (his skin's blue over green is under 0.95, every dark patch of his paint is over 1.04). A texel that is part hair
# (an edge: within EDGE texels at 1024 of an all-hair texel, its share read from its lightness between the hair's and the lightest texel
# near it) gets that share of the change: new = old + a * (G - 1) * h, h = old where old is no lighter than 1.5 times the median hair
# texel, else old scaled down to that lightness. So no dark rim is left and no light one is made.
# Mend 11 (the hair's lit strands draw salmon where the approved hair is one dull brown): G=GF=0.90,1.05,1.11 G0=1,1,1, the hair alone.
# usage: python3 -B b8020.hair.py <out.json> TREE= IN= OUT= G=2.2,2.6,2.4 [G0=as G] [GF=as G] [LUM0=0.09] [LUM1=0.20]
import io, os, sys, json, struct, hashlib
import numpy as np, cv2
from PIL import Image, JpegImagePlugin
fout = sys.argv[1]; arg = dict(a.split("=", 1) for a in sys.argv[2:]); sys.path.insert(0, os.path.join(arg["TREE"], "pipeline/mouth")); import glbio
G = np.array([float(t) for t in arg["G"].split(",")]); G0 = np.array([float(t) for t in arg.get("G0", arg["G"]).split(",")]); GF = np.array([float(t) for t in arg.get("GF", arg["G"]).split(",")]); LUM0 = float(arg.get("LUM0", "0.09")); LUM1 = float(arg.get("LUM1", "0.20")); EDGE = float(arg.get("EDGE", "2"))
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
if __name__ == "__main__":
    out = {"what": "B8020 4 (iii) mend 2: the hair's colour: hair, brows, moustache and scalp texels multiplied by G in linear light", "G (the hair, rough: the face's picture under _PART 6)": list(G), "GF (the hair, film: its own picture)": list(GF), "G0 (brows, moustache, scalp: the face's own triangles)": list(G0), "LUM0, LUM1": [LUM0, LUM1], "tiers": {}}; os.makedirs(arg["OUT"], exist_ok=True)
    for tier in ("film", "rough"):
        path = os.path.join(arg["IN"], f"public/assets/men/donnie-head.{tier}.glb"); raw = open(path, "rb").read(); g, b = glbio.load(path); D = glbio.read_draw(g, b, "head"); At = D["attrs"]
        uv = At["TEXCOORD_0"]; part = np.round(At["_PART"][:, 0]).astype(int); idx = np.asarray(glbio.acc(g, b, D["prim"]["indices"])).reshape(-1, 3).astype(np.int64)
        ii = g["textures"][g["materials"][D["prim"]["material"]]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]; new = {}; o = {"in": [sha(raw)[:12], len(raw)]}
        im = Image.open(io.BytesIO(bytes(glbio.image_bytes(g, b, ii)))); a8 = np.asarray(im.convert("RGB")).copy(); H, Wd = a8.shape[:2]; L = lin(a8.astype(np.float64)); lum = L @ W
        a = (1 - ss(LUM0, LUM1, lum)) * ss(0.92, 1.06, L[..., 2] / np.maximum(L[..., 1], 1e-4)); m6 = np.zeros((H, Wd), np.uint8); t6 = idx[(part[idx] == 6).all(1)]
        if len(t6): cv2.fillPoly(m6, [np.round(p).astype(np.int32) for p in np.stack([uv[t6, 0] * Wd, uv[t6, 1] * H], -1)], 1); m6 = cv2.dilate(m6, np.ones((5, 5), np.uint8)); a = np.maximum(a, m6 * (1 - ss(LUM0, LUM1, lum)))
        GG = np.where(m6[..., None] > 0, G, G0); H0 = np.median(L[a > 0.98], 0); lH = float(H0 @ W); sc = Wd / 1024.0
        # an edge texel (within EDGE texels of an all-hair texel) is part hair by its lightness alone, between the hair's and the lightest texel near it
        near = cv2.dilate((a > 0.98).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * int(round(EDGE * sc)) + 1,) * 2)) > 0; k = 2 * int(round(3 * sc)) + 1; top = cv2.dilate(lum.astype(np.float32), np.ones((k, k), np.uint8)).astype(np.float64)
        a = np.maximum(a, near * np.clip((top - lum) / np.maximum(top - lH, 1e-3), 0, 1) * (top > 2 * lH)); A = a[..., None]
        nl = L + A * (GG - 1) * L * np.minimum(1, 1.5 * lH / np.maximum(lum, 1e-4))[..., None]; ch = a > 0.004; n8 = a8.copy(); n8[ch] = enc(nl[ch]); nb = save(im, n8)
        if not (np.allclose(G0, 1) and int(m6.sum()) == 0): new[ii] = nb  # mend 11: with G0=1,1,1 a face picture that holds no hair's triangles is not saved again (film: its JPEG is not packed a second time for nothing)
        d8 = np.asarray(Image.open(io.BytesIO(nb)).convert("RGB")); dL = lin(d8.astype(np.float64)); full = a > 0.98
        o["the face's picture"] = {"name": g["images"][ii].get("name"), "px": [Wd, H], "texels: all hair (share over 0.98), part hair, under the hair's triangles": [int(full.sum()), int((ch & ~full).sum()), int(m6.sum())],
                                  "the median hair texel, 0 to 255: before, after": [[int(v) for v in np.median(a8[full], 0)], [int(v) for v in np.median(d8[full], 0)]], "its lightness: after over before": round(float(np.median(dL[full] @ W) / np.median(L[full] @ W)), 4),
                                  "texels outside the share that changed in the saved picture": int((np.abs(d8.astype(int) - a8.astype(int)).max(-1)[~ch] > 0).sum()), "texels with a channel over 1.0 before the clip": int((nl[ch].max(-1) > 1).sum())}
        ys, xs = np.nonzero(ch); Image.fromarray(np.concatenate([a8, d8, np.repeat((a[..., None] * 255).astype(np.uint8), 3, 2)], 1)).resize((1536 * 3 // 2, 768), Image.LANCZOS).save(os.path.join(arg["OUT"], f"face-paint.{tier}.png"))
        for i, x in enumerate(g["images"]):
            if "hair-colour" in (x.get("name") or ""):
                hm = Image.open(io.BytesIO(bytes(glbio.image_bytes(g, b, i)))); h8 = np.asarray(hm.convert("RGB")); hn = enc(lin(h8.astype(np.float64)) * GF); hb = save(hm, hn); new[i] = hb; e8 = np.asarray(Image.open(io.BytesIO(hb)).convert("RGB"))
                o["the hair's picture"] = {"name": x.get("name"), "px": list(hm.size), "median, 0 to 255: before, after": [[int(v) for v in np.median(h8.reshape(-1, 3), 0)], [int(v) for v in np.median(e8.reshape(-1, 3), 0)]], "texels with a channel over 1.0 before the clip": int(((lin(h8.astype(np.float64)) * GF).max(-1) > 1).sum())}
        glb = swap(raw, new); dst = os.path.join(arg["OUT"], f"donnie-head.{tier}.scratch.glb"); open(dst, "wb").write(glb); g2, b2 = glbio.load(dst)
        o["out"] = [sha(glb)[:12], len(glb)]; o["accessors the same"] = [int(sum(np.array_equal(np.asarray(glbio.acc(g, b, i)), np.asarray(glbio.acc(g2, b2, i))) for i in range(len(g["accessors"])))), len(g["accessors"])]
        o["pictures the same"] = [bytes(glbio.image_bytes(g, b, i)) == bytes(glbio.image_bytes(g2, b2, i)) for i in range(len(g["images"]))]; out["tiers"][tier] = o; print(tier, json.dumps(o))
    json.dump(out, open(fout, "w"), indent=1)
