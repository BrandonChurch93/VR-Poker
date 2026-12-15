# B8020 4 (iii), mend 1: the cheeks' paint WITHOUT a patch's edge and without a clipped texel. Reads the head as it stood BEFORE M
# (IN=<a tree whose public/assets/men/donnie-head.{film,rough}.glb is the old head, 07307998's>), writes OUT/donnie-head.{film,rough}.scratch.glb
# (b8020.pre.py then lays their paint in the pair before the mouth, and pipeline/mouth/build.sh builds the head) and <out.json>. Types nothing in a tree.
# HOW (linear light). The dark red blotch is found as b7809.make.py finds it (its lines kept: the cheeks' texels whose red over green
# is 1.10 times the face's median or more). Then, instead of one gain inside a mask:
#   ref(x)  = the clean skin around, carried in: the paint averaged over the face's texels that are NOT the blotch (grown by 12), sigma 48
#             (and sigma 160 where fewer than a quarter of the texels within 48 are clean: the blotch's middle);
#   low(x)  = the paint's own low part, sigma 10;   a(x) = the blotch grown by 24 and blurred by 24 (0 to 1), inside the face;
#   new(x)  = old(x) * (1 + a(x) * (ref(x) * tint(x) / low(x) - 1)),  tint = 1 - c(x) * (1 - BLUSH), c = the blotch blurred by 40.
# Where the paint is already the skin around, ref / low is 1 and nothing changes: the mend has no edge of its own; the paint's fine
# marks stay (they are in old, not in low). The jaw's red (b7809's box) can be laid on BOTH sides, grown by 16 and blurred by 16; JAW=1.0 (none) is the setting: at 0.85 it drew a grey-green patch.
# All sizes are texels at 2048 and scale with the picture. usage: python3 -B b8020.m2.py <out.json> TREE= IN= OUT= [BLUSH=1,0.95,0.95] [JAW=1.0]
import io, os, sys, json, struct, hashlib
import numpy as np, cv2
from PIL import Image, JpegImagePlugin
fout = sys.argv[1]; arg = dict(a.split("=", 1) for a in sys.argv[2:]); sys.path.insert(0, os.path.join(arg["TREE"], "pipeline/mouth")); import glbio
BLUSH = np.array([float(t) for t in arg.get("BLUSH", "1,0.95,0.95").split(",")]); FJ = np.array([float(arg.get("JAW", "1.0")), 1.0, 1.0]); JAWBOX = (0.030, 0.070, -0.118, -0.100)
lin = lambda s: np.where(s / 255.0 <= 0.04045, s / 255.0 / 12.92, ((s / 255.0 + 0.055) / 1.055) ** 2.4); W = np.array([0.2126, 0.7152, 0.0722]); sha = lambda b: hashlib.sha256(b).hexdigest()
def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def enc(l):
    c = np.clip(l, 0, 1); return np.clip(np.round(np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055) * 255), 0, 255).astype(np.uint8)
MB = np.array([0.0, -0.084, 0.010, 0.036, 0.012, 0.018])
def facesel(P, tv):
    gm = ss(0.14, 0.26, tv @ W) * ss(0.03, 0.09, tv[:, 0] - tv[:, 2])
    return (np.linalg.norm((P - MB[:3]) / MB[3:], axis=1) > 1.15) & (gm > 0.5) & (P[:, 2] > -0.06) & (P[:, 1] > -0.13) & (P[:, 1] < 0.09)
out = {"what": "B8020 4 (iii) mend 1: the cheeks' blotch brought to the skin around it by its own low part (no mask edge, no clip), a soft blush kept; the jaw's red on both sides", "BLUSH": list(BLUSH), "JAW": list(FJ), "tiers": {}}
os.makedirs(arg["OUT"], exist_ok=True)
for tier in ("film", "rough"):
    path = os.path.join(arg["IN"], f"public/assets/men/donnie-head.{tier}.glb"); raw = open(path, "rb").read(); g, b = glbio.load(path); D = glbio.read_draw(g, b, "head"); At = D["attrs"]
    P = At["POSITION"]; uv = At["TEXCOORD_0"]; part = np.round(At["_PART"][:, 0]).astype(int); idx = np.asarray(glbio.acc(g, b, D["prim"]["indices"])).reshape(-1, 3).astype(np.int64)
    ii = g["textures"][g["materials"][D["prim"]["material"]]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]
    by = bytes(glbio.image_bytes(g, b, ii)); im = Image.open(io.BytesIO(by)); a8 = np.asarray(im.convert("RGB")).copy(); H, Wd = a8.shape[:2]; L = lin(a8.astype(np.float64)); sc = Wd / 2048.0
    tx = np.clip((uv[:, 0] * Wd).astype(int), 0, Wd - 1); ty = np.clip((uv[:, 1] * H).astype(int), 0, H - 1); tv = L[ty, tx]
    rgv = tv[:, 0] / np.maximum(tv[:, 1], 1e-4); face = (part == 0) & facesel(P, tv); K = float(np.median(rgv[face]))
    cheek = face & (P[:, 1] > -0.105) & (P[:, 1] < -0.015) & (np.abs(P[:, 0]) > 0.02) & (np.abs(P[:, 0]) < 0.105); rgt = L[..., 0] / np.maximum(L[..., 1], 1e-4)
    def fill(tris):
        m = np.zeros((H, Wd), np.uint8)
        if len(tris): cv2.fillPoly(m, [np.round(p).astype(np.int32) for p in np.stack([uv[tris, 0] * Wd, uv[tris, 1] * H], -1)], 1)
        return cv2.dilate(m, np.ones((3, 3), np.uint8)) > 0
    mface = fill(idx[face[idx].all(1)]); T = idx[cheek[idx].all(1)]; blot = np.zeros((H, Wd), bool)
    for sgn in (1, -1):
        m = fill(T[(np.sign(P[T, 0]).sum(1) * sgn) > 0]) & (rgt >= 1.10 * K); n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), 8)
        if n > 1: big = st[1:, cv2.CC_STAT_AREA].max(); blot |= np.isin(lab, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] >= 0.1 * big])
    el = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * max(int(round(r * sc)), 1) + 1,) * 2); blur = lambda x, s: cv2.GaussianBlur(x.astype(np.float32), (0, 0), max(s * sc, 0.6))
    mf = mface.astype(np.float32); clean = mf * (1 - cv2.dilate(blot.astype(np.uint8), el(12)))
    nconv = lambda X, m, s: np.stack([blur(X[..., c] * m, s) for c in range(3)], -1) / np.maximum(blur(m, s), 1e-4)[..., None]
    near = np.clip(blur(clean, 48) / 0.25, 0, 1)[..., None]; ref = nconv(L, clean, 48) * near + nconv(L, clean, 160) * (1 - near); low = nconv(L, mf, 10)
    a = np.clip(blur(cv2.dilate(blot.astype(np.uint8), el(24)), 24), 0, 1) * mf; c = np.clip(blur(blot, 40), 0, 1)
    tint = 1 - c[..., None] * (1 - BLUSH); G = np.clip(1 + a[..., None] * (ref * tint / np.maximum(low, 1e-3) - 1), 0.6, 2.2)
    # the jaw's box on his skull, both sides
    selv = (part == 0) & (P[:, 2] > -0.06) & (np.linalg.norm((P - MB[:3]) / MB[3:], axis=1) > 1.15); J = np.zeros((H, Wd), np.uint8)
    for sgn in (1, -1):
        X = P[:, 0] * sgn; inb = selv & (X > JAWBOX[0]) & (X < JAWBOX[1]) & (P[:, 1] > JAWBOX[2]) & (P[:, 1] < JAWBOX[3]); tr = idx[selv[idx].all(1) & inb[idx].any(1)]
        if len(tr): cv2.fillPoly(J, [np.round(p).astype(np.int32) for p in np.stack([uv[tr, 0] * Wd, uv[tr, 1] * H], -1)], 1)
    wJ = np.clip(blur(cv2.dilate(J, el(16)), 16), 0, 1) * mf
    new = L * G * (1 + wJ[..., None] * (FJ - 1)); over = new.max(-1) > 1.0; ch = (a > 0.004) | (wJ > 0.004); n8 = a8.copy(); n8[ch] = enc(new[ch]); buf = io.BytesIO()
    if im.format == "JPEG": Image.fromarray(n8).save(buf, "JPEG", qtables=im.quantization, subsampling=JpegImagePlugin.get_sampling(im))
    else: Image.fromarray(n8).save(buf, "PNG", optimize=False)
    nb = buf.getvalue(); d8 = np.asarray(Image.open(io.BytesIO(nb)).convert("RGB")); dL = lin(d8.astype(np.float64)); rg2 = dL[..., 0] / np.maximum(dL[..., 1], 1e-4)
    o = {"in": [sha(raw)[:12], len(raw)], "the paint": [g["images"][ii].get("name"), im.format, [Wd, H], len(by), len(nb)], "K": round(K, 4), "the blotch's texels": int(blot.sum()), "texels changed (weight over 0.004)": int(ch.sum()),
         "texels with a channel over 1.0 before the clip": int(over[ch].sum()), "texels at 254 or over in red: before, after": [int((a8[..., 0] >= 254).sum()), int((d8[..., 0] >= 254).sum())],
         "the blotch's red over green over K: before, after (median)": [round(float(np.median(rgt[blot]) / K), 4), round(float(np.median(rg2[blot]) / K), 4)],
         "the blotch's lightness over the clean ring's (grown 12 to 40): before, after": None, "gain G on the blotch: least, median, most": [round(float(v), 3) for v in (G[blot].min(), np.median(G[blot]), G[blot].max())]}
    ring = (cv2.dilate(blot.astype(np.uint8), el(40)) > 0) & (clean > 0); o["the blotch's lightness over the clean ring's (grown 12 to 40): before, after"] = [round(float((L[blot] @ W).mean() / (L[ring] @ W).mean()), 4), round(float((dL[blot] @ W).mean() / (dL[ring] @ W).mean()), 4)]
    # the glb again, the one picture replaced (b8020.pre.py's lines)
    jl = struct.unpack("<I", raw[12:16])[0]; Jd = json.loads(raw[20:20 + jl]); bo = 20 + jl; bl = struct.unpack("<I", raw[bo:bo + 4])[0]; BIN = raw[bo + 8:bo + 8 + bl]; tgt = Jd["images"][ii]["bufferView"]
    assert sum(1 for x in Jd["images"] if x.get("bufferView") == tgt) == 1 and all(x.get("bufferView") != tgt for x in Jd["accessors"]); OUTB = bytearray(); end = 0
    for i in sorted(range(len(Jd["bufferViews"])), key=lambda i: (Jd["bufferViews"][i].get("byteOffset", 0), i)):
        v = Jd["bufferViews"][i]; o0 = v.get("byteOffset", 0); assert o0 >= end; end = o0 + v["byteLength"]; data = nb if i == tgt else BIN[o0:o0 + v["byteLength"]]
        OUTB += b"\0" * ((-len(OUTB)) % 4); v["byteOffset"] = len(OUTB); v["byteLength"] = len(data); OUTB += data
    OUTB += b"\0" * ((-len(OUTB)) % 4); Jd["buffers"][0]["byteLength"] = len(OUTB); js = json.dumps(Jd, separators=(",", ":")).encode(); js += b" " * ((-len(js)) % 4)
    glb = b"glTF" + struct.pack("<II", 2, 12 + 8 + len(js) + 8 + len(OUTB)) + struct.pack("<I", len(js)) + b"JSON" + js + struct.pack("<I", len(OUTB)) + b"BIN\x00" + bytes(OUTB)
    dst = os.path.join(arg["OUT"], f"donnie-head.{tier}.scratch.glb"); open(dst, "wb").write(glb); g2, b2 = glbio.load(dst)
    o["out"] = [sha(glb)[:12], len(glb)]; o["accessors the same"] = [int(sum(np.array_equal(np.asarray(glbio.acc(g, b, i)), np.asarray(glbio.acc(g2, b2, i))) for i in range(len(g["accessors"])))), len(g["accessors"])]
    # a view of the paint: before | after | weight
    ys, xs = np.nonzero(ch); x0, x1, y0, y1 = max(xs.min() - 30, 0), min(xs.max() + 30, Wd), max(ys.min() - 30, 0), min(ys.max() + 30, H)
    Image.fromarray(np.concatenate([a8[y0:y1, x0:x1], d8[y0:y1, x0:x1], np.repeat((np.clip(a + wJ, 0, 1)[y0:y1, x0:x1, None] * 255).astype(np.uint8), 3, 2)], 1)).save(os.path.join(arg["OUT"], f"paint.{tier}.png"))
    out["tiers"][tier] = o; print(tier, json.dumps(o))
json.dump(out, open(fout, "w"), indent=1)
