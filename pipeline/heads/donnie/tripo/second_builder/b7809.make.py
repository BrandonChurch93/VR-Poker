# B7816 2 (i): THE TOOL THAT PAINTS THE JAW PATCH, IN SCRATCH ALONE. Pushed BEFORE it is run. The setting is the least one of
# B7809 (x) that holds parts one, two and three's lightness half: the cheek's patch red by 1.35, green and blue by 1.65; the
# jaw's patch red by 0.85. WHAT IT WRITES AND WHERE: two scratch heads, OUT=/dev/shm/s1/b7809/donnie-head.{film,rough}.
# scratch.glb (memory; NOT placed, not in git, no head file of record), and its json beside this tool. It READS the tree's
# public/assets/men/donnie-head.{film,rough}.glb ("rb", through the tree's pipeline/mouth/glbio.py; nothing is written in
# the tree; run with -B). It starts nothing, runs no test, types no line, opens no copy and no approved picture.
# RULES. (1) The cheek's patch = b7764.blotch.py's own mask and feather, its lines kept (the blotch's texels on both sides,
#     grown by s and blurred by s, s = 8 at 2048, inside the face). (2) The jaw's patch = the texels of the paint whose own
#     place on his skull (rest x, y by the triangle that covers the texel; skin part 0, rest z over -0.06, outside the
#     mouth's keep) lies in the jaw box, x 0.030 to 0.070, y -0.118 to -0.100: HIS LEFT ONLY, as the sum has no box on his
#     right; feathered the same. (3) New paint, linear: old times (1 + w_cheek * ((1.35, 1.65, 1.65) - 1)) times
#     (1 + w_jaw * ((0.85, 1, 1) - 1)), clipped at 1.0. (4) CLIPPED = a texel with a channel over 1.0 before the clip. If
#     over 5 in 100 of either patch's own texels (the blotch's; the jaw box's) clip on a tier, NO scratch head is written
#     for it and the tool ends at 3: the start is then NOT made. (5) Printed: the jaw patch's bounds and count of texels on
#     each copy; the factors as decoded back on the cheek box's, the jaw box's and the under box's texels.
# usage: python3 -B b7809.make.py <out.json> TREE=<tree> OUT=<dir>
import io, os, sys, json, struct, hashlib, time
import numpy as np, cv2
from PIL import Image, JpegImagePlugin
t0 = time.time(); fout = sys.argv[1]; arg = dict(a.split("=", 1) for a in sys.argv[2:])
tree = arg["TREE"]; OUT = arg["OUT"]; os.makedirs(OUT, exist_ok=True); sys.path.insert(0, os.path.join(tree, "pipeline/mouth")); import glbio
FC = np.array([1.35, 1.65, 1.65]); FJ = np.array([0.85, 1.0, 1.0]); CHEEKBOX = (0.050, 0.090, -0.056, -0.038); JAWBOX = (0.030, 0.070, -0.118, -0.100); UNDERBOX = (0.030, 0.070, -0.142, -0.124)
lin = lambda s: np.where(s / 255.0 <= 0.04045, s / 255.0 / 12.92, ((s / 255.0 + 0.055) / 1.055) ** 2.4); W = np.array([0.2126, 0.7152, 0.0722])
sha = lambda b: hashlib.sha256(b).hexdigest()[:8]
def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def enc(l):
    c = np.clip(l, 0, 1); return np.clip(np.round(np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055) * 255), 0, 255).astype(np.uint8)
MB = np.array([0.0, -0.084, 0.010, 0.036, 0.012, 0.018]); r3 = lambda v: [round(float(t), 4) for t in v]
def facesel(P, tv):
    gm = ss(0.14, 0.26, tv @ W) * ss(0.03, 0.09, tv[:, 0] - tv[:, 2])
    return (np.linalg.norm((P - MB[:3]) / MB[3:], axis=1) > 1.15) & (gm > 0.5) & (P[:, 2] > -0.06) & (P[:, 1] > -0.13) & (P[:, 1] < 0.09)
out = {"what": "B7816 2 (i): the least setting of B7809 (x) painted on scratch copies of the two heads (cheek patch red by 1.35, green and blue by 1.65; jaw patch red by 0.85); NOT placed; no start, no test run", "tiers": {}}; bad = 0
for tier in ("film", "rough"):
    path = os.path.join(tree, f"public/assets/men/donnie-head.{tier}.glb"); raw = open(path, "rb").read()
    g, b = glbio.load(path); D = glbio.read_draw(g, b, "head"); At = D["attrs"]
    P = At["POSITION"]; uv = At["TEXCOORD_0"]; part = np.round(At["_PART"][:, 0]).astype(int)
    idx = np.asarray(glbio.acc(g, b, D["prim"]["indices"])).reshape(-1, 3).astype(np.int64)
    mat = g["materials"][D["prim"]["material"]]; ii = g["textures"][mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]
    by = glbio.image_bytes(g, b, ii); im = Image.open(io.BytesIO(by)); a8 = np.asarray(im.convert("RGB")).copy(); H, Wd = a8.shape[:2]; L = lin(a8.astype(np.float64))
    tx = np.clip((uv[:, 0] * Wd).astype(int), 0, Wd - 1); ty = np.clip((uv[:, 1] * H).astype(int), 0, H - 1); tv = L[ty, tx]
    rgv = tv[:, 0] / np.maximum(tv[:, 1], 1e-4); face = (part == 0) & facesel(P, tv); K = float(np.median(rgv[face]))
    cheek = face & (P[:, 1] > -0.105) & (P[:, 1] < -0.015) & (np.abs(P[:, 0]) > 0.02) & (np.abs(P[:, 0]) < 0.105)
    rgt = L[..., 0] / np.maximum(L[..., 1], 1e-4)
    def fill(sel_tris):
        m = np.zeros((H, Wd), np.uint8)
        if len(sel_tris): cv2.fillPoly(m, [np.round(p).astype(np.int32) for p in np.stack([uv[sel_tris, 0] * Wd, uv[sel_tris, 1] * H], -1)], 1)
        return cv2.dilate(m, np.ones((3, 3), np.uint8)) > 0
    mface = fill(idx[face[idx].all(1)]); T = idx[cheek[idx].all(1)]; kept_all = np.zeros((H, Wd), bool)
    for sgn in (1, -1):
        m = fill(T[(np.sign(P[T, 0]).sum(1) * sgn) > 0]); blot = m & (rgt >= 1.10 * K)
        n, lab, st, _ = cv2.connectedComponentsWithStats(blot.astype(np.uint8), 8); kept = np.zeros((H, Wd), bool)
        if n > 1:
            big = st[1:, cv2.CC_STAT_AREA].max(); kept = np.isin(lab, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] >= 0.1 * big])
        kept_all |= kept
    s = 8.0 * Wd / 2048; k = int(round(s)); el = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * k + 1, 2 * k + 1))
    wgtC = cv2.GaussianBlur(cv2.dilate(kept_all.astype(np.uint8), el).astype(np.float32), (0, 0), s) * mface; wgtC[wgtC < 0.01] = 0
    selv = (part == 0) & (P[:, 2] > -0.06) & (np.linalg.norm((P - MB[:3]) / MB[3:], axis=1) > 1.15)
    def texbox(box, grow=0.012):
        near = selv & (P[:, 0] > box[0] - grow) & (P[:, 0] < box[1] + grow) & (P[:, 1] > box[2] - grow) & (P[:, 1] < box[3] + grow)
        tr = idx[selv[idx].all(1) & near[idx].any(1)]; m = np.zeros((H, Wd), bool); skipped = 0
        for t in tr:
            q = uv[t] * np.array([Wd, H]); x0 = max(int(np.floor(q[:, 0].min())), 0); x1 = min(int(np.ceil(q[:, 0].max())), Wd - 1); y0 = max(int(np.floor(q[:, 1].min())), 0); y1 = min(int(np.ceil(q[:, 1].max())), H - 1)
            d = (q[1, 1] - q[2, 1]) * (q[0, 0] - q[2, 0]) + (q[2, 0] - q[1, 0]) * (q[0, 1] - q[2, 1])
            if x1 < x0 or y1 < y0 or abs(d) < 1e-12 or (x1 - x0 + 1) * (y1 - y0 + 1) > 200000: skipped += 1; continue
            gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
            a = ((q[1, 1] - q[2, 1]) * (gx - q[2, 0]) + (q[2, 0] - q[1, 0]) * (gy - q[2, 1])) / d; bb = ((q[2, 1] - q[0, 1]) * (gx - q[2, 0]) + (q[0, 0] - q[2, 0]) * (gy - q[2, 1])) / d; c = 1 - a - bb
            px = a * P[t[0], 0] + bb * P[t[1], 0] + c * P[t[2], 0]; py = a * P[t[0], 1] + bb * P[t[1], 1] + c * P[t[2], 1]
            m[y0:y1 + 1, x0:x1 + 1] |= (a >= -0.02) & (bb >= -0.02) & (c >= -0.02) & (px >= box[0]) & (px <= box[1]) & (py >= box[2]) & (py <= box[3])
        return m, [int(len(tr)), int(skipped)]
    Cb, nC = texbox(CHEEKBOX); J, nJ = texbox(JAWBOX); Ub, nU = texbox(UNDERBOX)
    wgtJ = cv2.GaussianBlur(cv2.dilate(J.astype(np.uint8), el).astype(np.float32), (0, 0), s) * mface; wgtJ[wgtJ < 0.01] = 0
    new = L * (1 + wgtC[..., None] * (FC - 1)) * (1 + wgtJ[..., None] * (FJ - 1)); over = new.max(-1) > 1.0
    ys, xs = np.nonzero(J); yw, xw = np.nonzero(wgtJ > 0); yc, xc = np.nonzero(kept_all)
    clipC = float(over[kept_all].mean()) if kept_all.any() else 0.0; clipJ = float(over[J].mean()) if J.any() else 0.0
    o = {"the file": [path, sha(raw), len(raw)], "the paint": [g["images"][ii].get("name"), im.format, len(by), sha(by), [Wd, H]], "K (the face's median red over green, linear)": round(K, 4), "soft edge, texels": round(s, 1),
         "THE JAW PATCH": {"triangles tried, skipped": nJ, "its own texels (in the jaw box on his skull)": int(J.sum()), "their bounds in the paint's picture: cols, rows (least, most)": [[int(xs.min()), int(xs.max())], [int(ys.min()), int(ys.max())]] if len(xs) else None,
                           "texels with a weight over 0 (with the soft edge)": int((wgtJ > 0).sum()), "their bounds: cols, rows": [[int(xw.min()), int(xw.max())], [int(yw.min()), int(yw.max())]] if len(xw) else None, "on his skull: rest x, y (m)": list(JAWBOX), "side": "his left only",
                           "mean weight on its own texels": round(float(wgtJ[J].mean()), 4) if J.any() else None, "its own texels that are also the cheek patch's (weight over 0)": int((J & (wgtC > 0)).sum())},
         "THE CHEEK PATCH (b7764's mask)": {"the blotch's texels, both sides": int(kept_all.sum()), "their bounds: cols, rows": [[int(xc.min()), int(xc.max())], [int(yc.min()), int(yc.max())]] if len(xc) else None, "texels with a weight over 0": int((wgtC > 0).sum()),
                                            "the cheek box's texels on his skull, and the mean weight on them": [int(Cb.sum()), round(float(wgtC[Cb].mean()), 4) if Cb.any() else None]},
         "THE UNDER BOX (not painted)": {"its texels": int(Ub.sum()), "of them with a jaw weight over 0, and the mean jaw weight": [int((wgtJ[Ub] > 0).sum()), round(float(wgtJ[Ub].mean()), 4) if Ub.any() else None], "with a cheek weight over 0": int((wgtC[Ub] > 0).sum())},
         "CLIPPED (a channel over 1.0 before the clip)": {"share of the blotch's texels; by channel": [round(clipC, 4), r3((new[kept_all] > 1.0).mean(0)) if kept_all.any() else None], "share of the jaw box's texels": round(clipJ, 4),
                                                          "share of all texels with a weight over 0": round(float(over[(wgtC > 0) | (wgtJ > 0)].mean()), 4), "the blotch's greatest new value by channel": r3(new[kept_all].max(0)) if kept_all.any() else None}}
    if max(clipC, clipJ) > 0.05:
        o["NOT PAINTABLE"] = "over 5 in 100 of a patch's own texels clip: NO scratch head written for this tier"; bad = 3; out["tiers"][tier] = o; print(tier, json.dumps(o, indent=1)); continue
    n8 = a8.copy(); ch = (wgtC > 0) | (wgtJ > 0); n8[ch] = enc(new[ch]); buf = io.BytesIO()
    if im.format == "JPEG": Image.fromarray(n8).save(buf, "JPEG", qtables=im.quantization, subsampling=JpegImagePlugin.get_sampling(im))
    else: Image.fromarray(n8).save(buf, "PNG", optimize=False)
    nb = buf.getvalue(); d8 = np.asarray(Image.open(io.BytesIO(nb)).convert("RGB")); dL = lin(d8.astype(np.float64)); diff = np.abs(d8.astype(int) - a8.astype(int))
    jl = struct.unpack("<I", raw[12:16])[0]; Jn = json.loads(raw[20:20 + jl]); bo = 20 + jl; bl = struct.unpack("<I", raw[bo:bo + 4])[0]; assert raw[bo + 4:bo + 8] == b"BIN\x00"
    BIN = raw[bo + 8:bo + 8 + bl]; BIN += b"\0" * ((-len(BIN)) % 4); bv = Jn["bufferViews"][Jn["images"][ii]["bufferView"]]; bv["byteOffset"] = len(BIN); bv["byteLength"] = len(nb)
    BIN += nb + b"\0" * ((-len(nb)) % 4); Jn["buffers"][0]["byteLength"] = len(BIN); js = json.dumps(Jn, separators=(",", ":")).encode(); js += b" " * ((-len(js)) % 4)
    glb = b"glTF" + struct.pack("<II", 2, 12 + 8 + len(js) + 8 + len(BIN)) + struct.pack("<I", len(js)) + b"JSON" + js + struct.pack("<I", len(BIN)) + b"BIN\x00" + BIN
    sp = os.path.join(OUT, f"donnie-head.{tier}.scratch.glb"); open(sp, "wb").write(glb)
    g2, b2 = glbio.load(sp); same = 0; differ = []
    for i in range(len(g["accessors"])):
        try: e = np.array_equal(np.asarray(glbio.acc(g, b, i)), np.asarray(glbio.acc(g2, b2, i)))
        except Exception as ex: e = False
        same += e; differ += [] if e else [i]
    imgs = [(i, sha(glbio.image_bytes(g, b, i)) == sha(glbio.image_bytes(g2, b2, i))) for i in range(len(g["images"]))]; teeth = 0; tn = 0
    for node in ("teeth_upper", "teeth_lower"):
        TA = glbio.read_draw(g, b, node)["attrs"]; tu = TA["TEXCOORD_0"]; tn += len(tu)
        teeth += int((ch[np.clip((tu[:, 1] * H).astype(int), 0, H - 1), np.clip((tu[:, 0] * Wd).astype(int), 0, Wd - 1)]).sum())
    fac = lambda m: r3(dL[m].mean(0) / L[m].mean(0)) if m.any() else None
    o.update({"AS DECODED BACK, new over old by channel (means): the cheek box's texels (the sum: 1.35, 1.65, 1.65)": fac(Cb), "the jaw box's texels (the sum: 0.85, 1, 1)": fac(J), "the under box's texels (the sum: 1, 1, 1)": fac(Ub), "the blotch's texels": fac(kept_all),
              "texels with weight 0 moved by the writing again: count, greatest 8 bit step, mean step": [int((diff[~ch].max(1) > 0).sum()), int(diff[~ch].max()), round(float(diff[~ch].mean()), 4)],
              "the scratch head": {"file": sp, "bytes": len(glb), "sha": sha(glb), "the paint's bytes": [len(nb), sha(nb)], "accessors the same as the file's": [int(same), len(g["accessors"])], "accessors that differ": differ[:8],
                                   "other pictures' bytes the same": [bool(e) for i, e in imgs if i != ii], "the paint read back decodes": list(d8.shape)}, "teeth points on a repainted texel (of)": [teeth, tn]})
    out["tiers"][tier] = o; print(tier, json.dumps(o, indent=1))
out["seconds"] = round(time.time() - t0, 1); json.dump(out, open(fout, "w"), indent=1); print("seconds", out["seconds"], "; ends at", bad); sys.exit(bad)
