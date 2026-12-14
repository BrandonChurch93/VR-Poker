# B7937 5 (a): THE TOOL THAT MARKS BOXES FLAT ON A SCRATCH HEAD (Z). Pushed BEFORE it is run. A MAKE IS THE LEAD'S TO GRANT: with
# DRY=1 it writes NO head (it lays the masks, paints in memory, writes the paint again in memory and prints); without DRY it
# writes OUT/donnie-head.<tier>.scratch.glb for each tier of TIERS (memory, /dev/shm; NOT placed, not in git, no head file of
# record) and its json beside this tool. It READS the tree's public/assets/men/donnie-head.<tier>.glb ("rb", through the
# tree's pipeline/mouth/glbio.py; nothing is written in the tree; run with -B). It starts nothing, runs no test, types no
# line, opens no copy and no approved picture.
# b7809.make.py's own lines 17 to 71 are kept (its masks, its texbox: the texels whose own place on his skull, rest x, y by
# the triangle over the texel, lies in a box; his left only). CHANGED: nothing of M's paint is laid (no cheek patch, no jaw
# patch); the paint is the head's OWN but for the boxes named by BOXES=<box>:<channel>,... (cheek, jaw, under; r, g, b):
# each box's texels have that ONE channel times FAC (0.5), linear, HARD edge, no feather. Z is read ONLY for WHERE the px
# are (the channel of Z's still over the twin's), never for a figure.
# usage: python3 -B b7937.make.py <out.json> TREE=<tree> OUT=<dir> TIERS=rough BOXES=cheek:g,jaw:b,under:r [DRY=1]
import io, os, sys, json, struct, hashlib, time
import numpy as np, cv2
from PIL import Image, JpegImagePlugin
t0 = time.time(); fout = sys.argv[1]; arg = dict(a.split("=", 1) for a in sys.argv[2:])
tree = arg["TREE"]; OUT = arg["OUT"]; (os.makedirs(OUT, exist_ok=True) if arg.get("DRY", "0") != "1" else None); sys.path.insert(0, os.path.join(tree, "pipeline/mouth")); import glbio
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
out = {"what": "B7937 5 (a): the head as it stands with the texels of named boxes MARKED FLAT in one channel each (linear times FAC, hard edge), on scratch copies; NOT placed; no start, no test run; with DRY=1 NO head is written", "tiers": {}}; bad = 0; FAC = float(arg.get("FAC", "0.5")); DRY = arg.get("DRY", "0") == "1"
for tier in arg["TIERS"].split(","):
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
    BX = {"cheek": Cb, "jaw": J, "under": Ub}; new = L.copy(); ch = np.zeros((H, Wd), bool)
    o = {"the file": [path, sha(raw), len(raw)], "the paint": [g["images"][ii].get("name"), im.format, len(by), sha(by), [Wd, H]], "FAC": FAC, "boxes": {}}
    for spec in arg["BOXES"].split(","):
        nm, c = spec.split(":"); ci = "rgb".index(c); mk = BX[nm]; assert mk.any() and not (ch & mk).any(), nm; new[mk, ci] *= FAC; ch |= mk; ys, xs = np.nonzero(mk)
        o["boxes"][nm] = {"channel": c, "texels": int(mk.sum()), "bounds: cols, rows": [[int(xs.min()), int(xs.max())], [int(ys.min()), int(ys.max())]],
                          "the old paint there, 8 bit, median by channel": [int(v) for v in np.median(a8[mk], axis=0)], "texels whose marked channel is under 8 of 255 in the old paint": int((a8[mk][:, ci] < 8).sum())}
    n8 = a8.copy(); n8[ch] = enc(new[ch]); buf = io.BytesIO()
    if im.format == "JPEG": Image.fromarray(n8).save(buf, "JPEG", qtables=im.quantization, subsampling=JpegImagePlugin.get_sampling(im))
    else: Image.fromarray(n8).save(buf, "PNG", optimize=False)
    nb = buf.getvalue(); d8 = np.asarray(Image.open(io.BytesIO(nb)).convert("RGB")); dL = lin(d8.astype(np.float64)); diff = np.abs(d8.astype(int) - a8.astype(int))
    for spec in arg["BOXES"].split(","):
        nm, c = spec.split(":"); mk = BX[nm]; o["boxes"][nm]["AS DECODED BACK, new over old by channel (linear means)"] = r3(dL[mk].mean(0) / L[mk].mean(0))
    o["texels outside the boxes moved by the writing again: count, greatest 8 bit step, mean step"] = [int((diff[~ch].max(1) > 0).sum()), int(diff[~ch].max()), round(float(diff[~ch].mean()), 4)]
    teeth = 0; tn = 0
    for node in ("teeth_upper", "teeth_lower"):
        TA = glbio.read_draw(g, b, node)["attrs"]; tu = TA["TEXCOORD_0"]; tn += len(tu)
        teeth += int((ch[np.clip((tu[:, 1] * H).astype(int), 0, H - 1), np.clip((tu[:, 0] * Wd).astype(int), 0, Wd - 1)]).sum())
    o["teeth points on a marked texel (of)"] = [teeth, tn]; o["the paint written again: bytes, sha"] = [len(nb), sha(nb)]
    if DRY:
        o["DRY"] = "NO head written"; out["tiers"][tier] = o; print(tier, json.dumps(o, indent=1)); continue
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
    imgs = [(i, sha(glbio.image_bytes(g, b, i)) == sha(glbio.image_bytes(g2, b2, i))) for i in range(len(g["images"]))]
    o["the scratch head"] = {"file": sp, "bytes": len(glb), "sha": sha(glb), "accessors the same as the file's": [int(same), len(g["accessors"])], "accessors that differ": differ[:8], "other pictures' bytes the same": [bool(e) for i, e in imgs if i != ii], "the paint read back decodes": list(d8.shape)}
    out["tiers"][tier] = o; print(tier, json.dumps(o, indent=1))
out["seconds"] = round(time.time() - t0, 1); json.dump(out, open(fout, "w"), indent=1); print("seconds", out["seconds"], "; ends at", bad); sys.exit(bad)
