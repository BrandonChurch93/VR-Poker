# B8020 4 (iii), mend 4: THE SKIN'S LUMPS. The cheeks, forehead and chin read mottled and lumpy in the game where the approved pictures
# show smooth clay. READ: the head's shape is smooth there (its stored normals are its shape's own); the lumps are the face's NORMAL
# picture, which tilts the open skin by several degrees in patches. This lays the normal picture's tilt down on the open skin by D
# (1 = flat) and keeps it where it draws a thing: the hair, brows and moustache (the dark texels of the face's colour picture, grown by
# GROW texels at 1024), the mouth's inside and the teeth's texel, the ears and the back (by the point's place: z under Z0), and, by
# EYE=r0,r1 (metres from an eye's middle), the lids. Pictures only: every accessor stays. Types nothing in a tree.
# Writes OUT/donnie-head.{film,rough}.scratch.glb, OUT/normal.<tier>.png (before | after | what is laid down) and <out.json>.
# usage: python3 -B b8020.normal.py <out.json> TREE=<tree with pipeline/mouth> IN=<tree with the built pair> OUT=<dir> D=1 [EYE=0.018,0.028] [GROW=5] [BLUR=2.0] [Z0=-0.045,-0.020] [LUM=0.14,0.25]
# Mend 8 (the pale rim round his brows and fringe): the same tool with GROW=0 BLUR=1, so the kept bevel ends at the hair's own edge and
# no longer lies on the skin beside it. LOW=y0,y1 (metres in the head's own space): under y1 (in part from y0 down) nothing is laid
# down in this pass, so the moustache's bevel stays as mend 4 left it (laying it down moves the cheek boxes of
# tests/world.donnie.forehead-r240.browser.test.ts, whose middle sits between his lit and his shadowed cheek).
import io, os, sys, json, struct, hashlib
import numpy as np, cv2
from PIL import Image, JpegImagePlugin
fout = sys.argv[1]; arg = dict(a.split("=", 1) for a in sys.argv[2:]); sys.path.insert(0, os.path.join(arg["TREE"], "pipeline/mouth")); import glbio
D_ = float(arg["D"]); EYE = [float(t) for t in arg["EYE"].split(",")] if arg.get("EYE") else None; GROW = float(arg.get("GROW", "5")); Z0 = [float(t) for t in arg.get("Z0", "-0.045,-0.020").split(",")]; LUM = [float(t) for t in arg.get("LUM", "0.14,0.25").split(",")]; BLUR = float(arg.get("BLUR", "2.0")); LOW = [float(t) for t in arg["LOW"].split(",")] if arg.get("LOW") else None
lin = lambda s: np.where(s / 255.0 <= 0.04045, s / 255.0 / 12.92, ((s / 255.0 + 0.055) / 1.055) ** 2.4); W = np.array([0.2126, 0.7152, 0.0722]); sha = lambda b: hashlib.sha256(b).hexdigest()
def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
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
    """a point's number drawn over its triangles in the picture (the least where triangles meet); 0 where no triangle lies"""
    out = np.zeros((H, Wd), np.float32); px = np.stack([uv[:, 0] * Wd, uv[:, 1] * H], -1)
    for t in idx:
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
    out = {"what": "B8020 4 (iii) mend 4: the face's normal picture laid down on the open skin", "D": D_, "EYE": EYE, "GROW": GROW, "BLUR": BLUR, "LOW": LOW, "Z0": Z0, "LUM": LUM, "tiers": {}}; os.makedirs(arg["OUT"], exist_ok=True)
    for tier in ("film", "rough"):
        path = os.path.join(arg["IN"], f"public/assets/men/donnie-head.{tier}.glb"); raw = open(path, "rb").read(); g, b = glbio.load(path); Dr = glbio.read_draw(g, b, "head"); At = Dr["attrs"]
        uv = At["TEXCOORD_0"]; P = At["POSITION"]; part = np.round(At["_PART"][:, 0]).astype(int); idx = np.asarray(glbio.acc(g, b, Dr["prim"]["indices"])).reshape(-1, 3).astype(np.int64); mat = g["materials"][Dr["prim"]["material"]]
        ic = g["textures"][mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]; inn = g["textures"][mat["normalTexture"]["index"]]["source"]; o = {"in": [sha(raw)[:12], len(raw)]}
        im = Image.open(io.BytesIO(bytes(glbio.image_bytes(g, b, inn)))); n8 = np.asarray(im.convert("RGB")).copy(); H, Wd = n8.shape[:2]; sc = Wd / 1024.0
        c8 = np.asarray(Image.open(io.BytesIO(bytes(glbio.image_bytes(g, b, ic)))).convert("RGB").resize((Wd, H), Image.LANCZOS)); lum = lin(c8.astype(np.float64)) @ W
        # what is kept: the dark texels (hair, brows, moustache, the mouth's inside), grown and feathered
        k = 2 * int(round(GROW * sc)) + 1; dark = cv2.dilate((1 - ss(LUM[0], LUM[1], lum)).astype(np.float32), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))); dark = cv2.GaussianBlur(dark, (0, 0), BLUR * sc)
        no = np.zeros((H, Wd), np.uint8); t3 = idx[np.isin(part[idx], (3, 4, 5, 6)).any(1)]; cv2.fillPoly(no, [np.round(p).astype(np.int32) for p in np.stack([uv[t3, 0] * Wd, uv[t3, 1] * H], -1)], 1)
        for nm in ("teeth_upper", "teeth_lower"):
            for u in np.unique(np.round(glbio.read_draw(g, b, nm)["attrs"]["TEXCOORD_0"], 4), axis=0): cv2.circle(no, (int(round(u[0] * Wd)), int(round(u[1] * H))), int(round(24 * sc)), 1, -1)
        no = cv2.dilate(no, np.ones((2 * int(round(3 * sc)) + 1,) * 2, np.uint8))
        # where the point's place lets it be laid down: the front of the head, and not the lids when EYE is given
        v = ss(Z0[0], Z0[1], P[:, 2]) * (part == 0)
        if EYE:
            for ex in (0.045, -0.045): v = v * ss(EYE[0], EYE[1], np.sqrt((P[:, 0] - ex) ** 2 + (P[:, 1] - 0.001) ** 2))
        place = raster(uv, idx[(part[idx] == 0).all(1)], v, Wd, H); lay = D_ * place * (1 - np.clip(dark, 0, 1)) * (1 - no)
        if LOW: lay = lay * (1 - cv2.GaussianBlur(raster(uv, idx[(part[idx] == 0).all(1)], 1 - ss(LOW[1], LOW[0], P[:, 1]), Wd, H), (0, 0), 2 * sc))
        n = n8.astype(np.float64) / 127.5 - 1; tilt0 = np.degrees(np.arccos(np.clip(n[..., 2] / np.maximum(np.linalg.norm(n, axis=2), 1e-9), -1, 1)))
        m = n.copy(); m[..., :2] *= (1 - lay)[..., None]; m /= np.maximum(np.linalg.norm(m, axis=2, keepdims=True), 1e-9); ch = lay > 0.004; o8 = n8.copy(); o8[ch] = np.clip(np.round((m[ch] + 1) * 127.5), 0, 255).astype(np.uint8)
        nb = save(im, o8); d8 = np.asarray(Image.open(io.BytesIO(nb)).convert("RGB")); dn = d8.astype(np.float64) / 127.5 - 1; tilt1 = np.degrees(np.arccos(np.clip(dn[..., 2] / np.maximum(np.linalg.norm(dn, axis=2), 1e-9), -1, 1))); full = lay > 0.98 * D_
        o["the normal picture"] = {"name": g["images"][inn].get("name"), "px": [Wd, H], "texels laid down: in full, in part": [int(full.sum()), int((ch & ~full).sum())], "tilt in degrees where laid down in full, median and 90th: before, after": [[round(float(np.median(tilt0[full])), 2), round(float(np.percentile(tilt0[full], 90)), 2)], [round(float(np.median(tilt1[full])), 2), round(float(np.percentile(tilt1[full], 90)), 2)]],
                                   "texels not laid down that changed in the saved picture": int((np.abs(d8.astype(int) - n8.astype(int)).max(-1)[~ch] > 0).sum())}
        Image.fromarray(np.concatenate([n8, d8, np.repeat((lay[..., None] * 255).astype(np.uint8), 3, 2)], 1)).resize((1536 * 3 // 2, 768), Image.LANCZOS).save(os.path.join(arg["OUT"], f"normal.{tier}.png"))
        glb = swap(raw, {inn: nb}); dst = os.path.join(arg["OUT"], f"donnie-head.{tier}.scratch.glb"); open(dst, "wb").write(glb); g2, b2 = glbio.load(dst)
        o["out"] = [sha(glb)[:12], len(glb)]; o["accessors the same"] = [int(sum(np.array_equal(np.asarray(glbio.acc(g, b, i)), np.asarray(glbio.acc(g2, b2, i))) for i in range(len(g["accessors"])))), len(g["accessors"])]
        o["pictures the same"] = [bytes(glbio.image_bytes(g, b, i)) == bytes(glbio.image_bytes(g2, b2, i)) for i in range(len(g["images"]))]; out["tiers"][tier] = o; print(tier, json.dumps(o))
    json.dump(out, open(fout, "w"), indent=1)
