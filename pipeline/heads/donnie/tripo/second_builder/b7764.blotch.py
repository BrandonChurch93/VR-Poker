# B7764 3 (i), (ii), (iii): THE BLOTCH IN THE PAINT, A BOX ON IT, THE LEAST REPAINT ON A SCRATCH COPY. Pushed BEFORE it is run.
# READS, named: the tree's public/assets/men/donnie-head.{film,rough}.glb (through the tree's pipeline/mouth/glbio.py; read
# "rb", nothing written in the tree); Brandon's file where it lies (/tmp/tripo/donnie_head_tripo_5b6fceb5.glb) and the copy of
# it set in the head's frame (/tmp/tripo/his.inframe.glb), read in place; my fit (film at rest: rest x, y, z and u, v per px);
# my kept stills given as chains; my git-ignored COPY of the approved picture OUTSIDE references/approved (COPY=, read ONCE).
# It starts nothing, runs no test, types no line. It WRITES two scratch heads into OUT= (/dev/shm; NOT placed, not in git).
# RULES, before the sum:
# (i) K = the median of the paint's linear red over green on the face's skin points (part 0, the grade's mask over 0.5, outside
#     the mouth's keep at 1.15, rest z over -0.06, y from -0.13 to 0.09). CHEEK REGION = those with y from -0.105 to -0.015
#     and |x| from 0.02 to 0.105; its triangles drawn into the paint's picture (cv2.fillPoly, grown 1 texel), each side apart.
#     THE BLOTCH = the region's texels with red over green at 1.10 K or more, parts under a tenth of the greatest part's
#     area left out. Its box = cols and rows, least to most. Brandon's file: the same K and the same red over green on its
#     own points that lie inside the blotch's box on his skull (rest x, y, z, tenth to nine tenths of the blotch's points);
#     IN HIS FILE if that reads 1.10 K or more there too; whether its paint's bytes are those of the file as it came.
# (ii) THE BOX ON THE BLOTCH on film at rest = the fit's skin px whose texel is a blotch texel (v as stored: b7756's read).
#     On the other stills it rides ONE similarity of his head's marks (b7709.boxes.py's own hop, GROW 25). Readings as
#     my tables' (level before tone by b7610's model; red over green of the linear picture's mean), each over the SAME
#     PLACE ON THE COPY: a rectangle set by four marks of my look (eye's row, mouth corner's row, moustache's end col,
#     ear's front col) on still A and on the copy: the blotch's box keeps its shares between them. COARSE: a look, no fit.
# (iii) THE LEAST REPAINT, 4 steps: 1 the blotch's texels (above); 2 a soft edge (the mask grown by s texels and blurred by
#     s; s = 8 at 2048); 3 red capped at K times green by that weight; 4 the three channels scaled to hold the texel's
#     luminance. Nothing else in the picture is touched (film's jpeg is written again with the file's own tables and
#     sampling, so every texel may move by the jpeg's own step: counted). The points' colour is NOT touched.
#     FORECAST BY SUM for the box: each px before tone times its texel's new over old (film at rest, by px; the other
#     stills by the box's mean of those, film's): all the box's light taken as diffuse (the sheen's share is UNKNOWN).
# usage: python3 -B b7764.blotch.py <fit.npz> <out.json> A=<still> TREE=<tree> OUT=<dir> COPY=<png> MARKS_A=eyeRow,mouthRow,
#        moustacheCol,earCol MARKS_C=... HIS=<in frame glb> HIS0=<file as it came> CH.<name>=<p1>[><p2>...] ...
import io, os, sys, json, math, struct, hashlib
here = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(here, "b7610.driver.py")).read().split("\n"); exec("\n".join(src[13:41]))
import cv2
from PIL import JpegImagePlugin
bx = open(os.path.join(here, "b7709.boxes.py")).read().split("\n")
i0 = next(i for i, l in enumerate(bx) if l.startswith("sift = ")); i1 = next(i for i, l in enumerate(bx) if l.startswith("def warp"))
GROW = 25; exec("\n".join(bx[i0:i1 + 1]))
tree = arg["TREE"]; OUT = arg["OUT"]; os.makedirs(OUT, exist_ok=True); sys.path.insert(0, os.path.join(tree, "pipeline/mouth")); import glbio
sha = lambda b: hashlib.sha256(b).hexdigest()[:8]
def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def enc(l):
    c = np.clip(l, 0, 1); return np.clip(np.round(np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055) * 255), 0, 255).astype(np.uint8)
MB = np.array([0.0, -0.084, 0.010, 0.036, 0.012, 0.018]); r3 = lambda v: [round(float(t), 4) for t in v]
def facesel(P, tv):
    gm = ss(0.14, 0.26, tv @ W) * ss(0.03, 0.09, tv[:, 0] - tv[:, 2])
    return (np.linalg.norm((P - MB[:3]) / MB[3:], axis=1) > 1.15) & (gm > 0.5) & (P[:, 2] > -0.06) & (P[:, 1] > -0.13) & (P[:, 1] < 0.09)
out = {"what": "B7764 3 (i) to (iii): the blotch in the paint, a box on it, the least repaint on a scratch copy; no start, no test run", "tiers": {}}
TEX = {}
for tier in ("film", "rough"):
    path = os.path.join(tree, f"public/assets/men/donnie-head.{tier}.glb"); raw = open(path, "rb").read()
    g, b = glbio.load(path); D = glbio.read_draw(g, b, "head"); At = D["attrs"]
    P = At["POSITION"]; uv = At["TEXCOORD_0"]; col = At["COLOR_0"][:, :3]; part = np.round(At["_PART"][:, 0]).astype(int)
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
    mface = fill(idx[face[idx].all(1)]); T = idx[cheek[idx].all(1)]; kept_all = np.zeros((H, Wd), bool); o = {"sides": {}}
    for sname, sgn in (("his left (x over 0)", 1), ("his right (x under 0)", -1)):
        m = fill(T[(np.sign(P[T, 0]).sum(1) * sgn) > 0]); blot = m & (rgt >= 1.10 * K)
        n, lab, st, _ = cv2.connectedComponentsWithStats(blot.astype(np.uint8), 8); kept = np.zeros((H, Wd), bool)
        if n > 1:
            big = st[1:, cv2.CC_STAT_AREA].max(); kept = np.isin(lab, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] >= 0.1 * big])
        ys, xs = np.nonzero(kept); vsel = cheek & (np.sign(P[:, 0]) == sgn) & kept[ty, tx]
        o["sides"][sname] = {"the cheek region's texels": int(m.sum()), "the blotch's texels": int(kept.sum()), "parts kept": int(len(np.unique(lab[kept]))),
                             "its box in the paint's picture: cols, rows (least, most)": [[int(xs.min()), int(xs.max())], [int(ys.min()), int(ys.max())]] if len(xs) else None,
                             "its red over green, median, over K": round(float(np.median(rgt[kept]) / K), 3) if len(xs) else None,
                             "the region's other texels over K": round(float(np.median(rgt[m & ~kept]) / K), 3),
                             "its points": int(vsel.sum()), "on his skull, rest x, y, z (tenth, median, nine tenths)": [r3(np.quantile(P[vsel, k], [0.1, 0.5, 0.9])) for k in range(3)] if vsel.sum() > 3 else None,
                             "the points' colour, red over green, on its points and on the face's": [round(float(np.median(col[vsel, 0] / np.maximum(col[vsel, 1], 1e-4))), 3) if vsel.sum() else None, round(float(np.median(col[face, 0] / np.maximum(col[face, 1], 1e-4))), 3)]}
        kept_all |= kept
    s = 8.0 * Wd / 2048; k = int(round(s)); wgt = cv2.GaussianBlur(cv2.dilate(kept_all.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * k + 1, 2 * k + 1))).astype(np.float32), (0, 0), s) * mface
    wgt[wgt < 0.01] = 0; new = L.copy(); new[..., 0] = L[..., 0] + (np.minimum(L[..., 0], L[..., 1] * K) - L[..., 0]) * wgt
    new *= (1 + ((L @ W) / np.maximum(new @ W, 1e-6) - 1) * (wgt > 0))[..., None]
    n8 = a8.copy(); ch = wgt > 0; n8[ch] = enc(new[ch]); buf = io.BytesIO()
    if im.format == "JPEG": Image.fromarray(n8).save(buf, "JPEG", qtables=im.quantization, subsampling=JpegImagePlugin.get_sampling(im))
    else: Image.fromarray(n8).save(buf, "PNG", optimize=False)
    nb = buf.getvalue(); d8 = np.asarray(Image.open(io.BytesIO(nb)).convert("RGB")); dL = lin(d8.astype(np.float64)); diff = np.abs(d8.astype(int) - a8.astype(int))
    core = kept_all; drg = dL[..., 0] / np.maximum(dL[..., 1], 1e-4)
    jl = struct.unpack("<I", raw[12:16])[0]; J = json.loads(raw[20:20 + jl]); bo = 20 + jl; bl = struct.unpack("<I", raw[bo:bo + 4])[0]; assert raw[bo + 4:bo + 8] == b"BIN\x00"
    BIN = raw[bo + 8:bo + 8 + bl]; BIN += b"\0" * ((-len(BIN)) % 4); bv = J["bufferViews"][J["images"][ii]["bufferView"]]; bv["byteOffset"] = len(BIN); bv["byteLength"] = len(nb)
    BIN += nb + b"\0" * ((-len(nb)) % 4); J["buffers"][0]["byteLength"] = len(BIN); js = json.dumps(J, separators=(",", ":")).encode(); js += b" " * ((-len(js)) % 4)
    glb = b"glTF" + struct.pack("<II", 2, 12 + 8 + len(js) + 8 + len(BIN)) + struct.pack("<I", len(js)) + b"JSON" + js + struct.pack("<I", len(BIN)) + b"BIN\x00" + BIN
    sp = os.path.join(OUT, f"donnie-head.{tier}.scratch.glb"); open(sp, "wb").write(glb)
    g2, b2 = glbio.load(sp); same = 0; differ = []
    for i in range(len(g["accessors"])):
        try: e = np.array_equal(np.asarray(glbio.acc(g, b, i)), np.asarray(glbio.acc(g2, b2, i)))
        except Exception as ex: e = False
        same += e; differ += [] if e else [i]
    imgs = [(i, sha(glbio.image_bytes(g, b, i)) == sha(glbio.image_bytes(g2, b2, i))) for i in range(len(g["images"]))]
    mid = np.abs(P[:, 0]) < 0.02; chin0 = (part == 0) & mid & (P[:, 1] < -0.118) & (P[:, 1] > -0.140); chin = chin0 & (P[:, 2] > P[chin0, 2].max() - 0.012); teeth = 0; tn = 0
    for node in ("teeth_upper", "teeth_lower"):
        TA = glbio.read_draw(g, b, node)["attrs"]; tu = TA["TEXCOORD_0"]; tn += len(tu)
        teeth += int((wgt[np.clip((tu[:, 1] * H).astype(int), 0, H - 1), np.clip((tu[:, 0] * Wd).astype(int), 0, Wd - 1)] > 0).sum())
    o.update({"the file": [path, sha(raw), len(raw)], "the paint": [g["images"][ii].get("name"), im.format, len(by), sha(by), [Wd, H]], "K (the face's median red over green, linear)": round(K, 4),
              "points: the face's, the cheek region's": [int(face.sum()), int(cheek.sum())],
              "the repaint": {"soft edge, texels": round(s, 1), "texels with a weight over 0": int(ch.sum()), "of the picture's": int(H * Wd),
                              "8 bit steps on the blotch's texels, red, green, blue: mean of new less old as decoded": r3((d8[core].astype(float) - a8[core]).mean(0)),
                              "greatest fall of red on them": int((a8[core][:, 0].astype(int) - d8[core][:, 0]).max()) if core.any() else None,
                              "the blotch's red over green over K: before, after (as decoded)": [round(float(np.median(rgt[core]) / K), 3), round(float(np.median(drg[core]) / K), 3)] if core.any() else None,
                              "luminance on them, after over before (means)": round(float((dL[core] @ W).mean() / (L[core] @ W).mean()), 4) if core.any() else None,
                              "texels with weight 0 moved by the writing again: count, greatest 8 bit step, mean step": [int((diff[~ch].max(1) > 0).sum()), int(diff[~ch].max()), round(float(diff[~ch].mean()), 4)]},
              "the scratch head": {"file": sp, "bytes": len(glb), "sha": sha(glb), "the paint's bytes": [len(nb), sha(nb)], "accessors the same as the file's": [int(same), len(g["accessors"])], "accessors that differ": differ[:8],
                                   "other pictures' bytes the same": [bool(e) for i, e in imgs if i != ii], "the paint read back decodes": list(d8.shape)},
              "the mouth-tone test's points with a repainted texel: chin, teeth (of)": [int((wgt[ty, tx][chin] > 0).sum()), int(chin.sum()), teeth, tn]})
    out["tiers"][tier] = o; print(tier, json.dumps(o, indent=1)); TEX[tier] = (L, dL, wgt, kept_all, H, Wd, K, P, cheek, tx, ty)
# (ii) the box on the blotch, film at rest, by the fit
L, dL, wgt, kept_all, H, Wd, K, Pf, cheekf, txf, tyf = TEX["film"]; u = full("u"); v = full("v"); X, Y, Z = full("x"), full("y"), full("z")
px = np.clip((u * Wd).astype(int), 0, Wd - 1); py = np.clip((v * H).astype(int), 0, H - 1); BL = skin & kept_all[py, px]; Rpx = dL[py, px] / np.maximum(L[py, px], 1e-6)
ys, xs = np.nonzero(BL); meanR = Rpx[BL].mean(0)
out["the box on the blotch, film at rest"] = {"px": int(BL.sum()), "cols, rows (least, most)": [[int(xs.min()), int(xs.max())], [int(ys.min()), int(ys.max())]], "cols, rows (2 to 98 in 100)": [[int(t) for t in np.quantile(xs, [0.02, 0.98])], [int(t) for t in np.quantile(ys, [0.02, 0.98])]],
    "rest x, y, z (tenth, median, nine tenths)": [r3(np.quantile(a[BL], [0.1, 0.5, 0.9])) for a in (X, Y, Z)], "px shared with PATCH, with CHEEK": [int((BL & sets["PATCH"]).sum()), int((BL & sets["CHEEK"]).sum())],
    "the repaint's new over old on its px, mean (r, g, b)": r3(meanR)}
ma = [float(t) for t in arg["MARKS_A"].split(",")]; mc = [float(t) for t in arg["MARKS_C"].split(",")]; qx = np.quantile(xs, [0.02, 0.98]); qy = np.quantile(ys, [0.02, 0.98])
cx = [int(round(mc[2] + (t - ma[2]) / (ma[3] - ma[2]) * (mc[3] - mc[2]))) for t in qx]; cy = [int(round(mc[0] + (t - ma[0]) / (ma[1] - ma[0]) * (mc[1] - mc[0]))) for t in qy]
C = rd(arg["COPY"]); cl = lin(C[cy[0]:cy[1] + 1, cx[0]:cx[1] + 1].reshape(-1, 3)); cpre = backl(cl); c_level = float(cpre.mean(0) @ W); c_red = float(cl.mean(0)[0] / cl.mean(0)[1])
out["the same place on the copy"] = {"the copy read ONCE": arg["COPY"], "marks on A (eye row, mouth corner row, moustache end col, ear front col)": ma, "marks on the copy": mc, "the box: cols, rows": [cx, cy], "px": int(len(cl)),
    "level before tone": round(c_level, 4), "red over green": round(c_red, 4), "drawn mean": [round(float(t), 1) for t in C[cy[0]:cy[1] + 1, cx[0]:cx[1] + 1].reshape(-1, 3).mean(0)]}
print(json.dumps({k: out[k] for k in ("the box on the blotch, film at rest", "the same place on the copy")}, indent=1))
masks = {}; out["stills"] = {}
for name, chain in ((k[3:], c) for k, c in arg.items() if k.startswith("CH.")):
    ps = chain.split(">"); cur = BL.copy(); head = skin.copy(); hops = []
    for p1, p2 in zip(ps[:-1], ps[1:]):
        M, info = hop(p1, p2, head); cur = warp(cur, M); head = warp(head, M); hops.append(info)
    S = rd(ps[-1]); l = lin(S[cur]); pre = backl(l); pre2 = pre * (Rpx[BL] if len(ps) == 1 else meanR); ys2, xs2 = np.nonzero(cur); f2 = fwd(pre2)
    out["stills"][name] = {"still": ps[-1], "hops": hops, "px": int(cur.sum()), "cols, rows (least, most)": [[int(xs2.min()), int(xs2.max())], [int(ys2.min()), int(ys2.max())]],
        "clipped px (a channel at 255)": int((S[cur].max(1) >= 255).sum()), "drawn mean": [round(float(t), 1) for t in S[cur].mean(0)],
        "as it stands: level, red over green": [round(float(pre.mean(0) @ W), 4), round(Hl(l), 4)], "each over the copy's same place": [round(float(pre.mean(0) @ W) / c_level, 3), round(Hl(l) / c_red, 3)],
        "the model's own red on the px as they stand (a check of the model)": round(Hl(fwd(pre)) / c_red, 3),
        "FORECAST with the repaint, by sum: level, red, each over the copy's": [round(float(pre2.mean(0) @ W) / c_level, 3), round(Hl(f2) / c_red, 3)]}
    masks[name] = cur; print(name, json.dumps(out["stills"][name]))
np.savez_compressed(os.path.join(OUT, "blotch.masks.npz"), **masks)
# (i) Brandon's file
try:
    hp = arg["HIS"]; g, b = glbio.load(hp); cache = {}; PP = []; CC = []
    for me in g["meshes"]:
        for pr in me["primitives"]:
            a = pr["attributes"]
            if "TEXCOORD_0" not in a or "material" not in pr: continue
            pb = g["materials"][pr["material"]].get("pbrMetallicRoughness", {})
            if "baseColorTexture" not in pb: continue
            si = g["textures"][pb["baseColorTexture"]["index"]]["source"]
            if si not in cache: cache[si] = lin(np.asarray(Image.open(io.BytesIO(glbio.image_bytes(g, b, si))).convert("RGB")).astype(np.float64))
            Lh = cache[si]; hh, hw = Lh.shape[:2]; pp = np.asarray(glbio.acc(g, b, a["POSITION"]), float).reshape(-1, 3); uu = np.asarray(glbio.acc(g, b, a["TEXCOORD_0"]), float).reshape(-1, 2)
            PP.append(pp); CC.append(Lh[np.clip((uu[:, 1] * hh).astype(int), 0, hh - 1), np.clip((uu[:, 0] * hw).astype(int), 0, hw - 1)])
    PP = np.concatenate(PP); CC = np.concatenate(CC); unit = 1000.0 if np.abs(PP).max() > 5 else 1.0; PP = PP / unit
    fs = facesel(PP, CC); rgs = CC[:, 0] / np.maximum(CC[:, 1], 1e-4); Ks = float(np.median(rgs[fs])); o = {"file": hp, "points": int(len(PP)), "units divided by": unit, "extent x, y, z": [r3([PP[:, k].min(), PP[:, k].max()]) for k in range(3)],
        "nodes with a move of their own": int(sum(1 for n in g["nodes"] if any(k in n for k in ("matrix", "translation", "rotation", "scale")))), "pictures: bytes, sha, size": [[len(glbio.image_bytes(g, b, i)), sha(glbio.image_bytes(g, b, i)), list(cache[i].shape[:2]) if i in cache else None] for i in range(len(g.get("images", [])))],
        "the face's points": int(fs.sum()), "K there": round(Ks, 4), "sides": {}}
    for sname, sgn in (("his left (x over 0)", 1), ("his right (x under 0)", -1)):
        vsel = cheekf & (np.sign(Pf[:, 0]) == sgn) & kept_all[tyf, txf]
        if vsel.sum() < 4: continue
        q = [np.quantile(Pf[vsel, k], [0.1, 0.9]) for k in range(3)]; ins = fs & np.all([(PP[:, k] >= q[k][0]) & (PP[:, k] <= q[k][1]) for k in range(3)], axis=0)
        insf = np.all([(Pf[:, k] >= q[k][0]) & (Pf[:, k] <= q[k][1]) for k in range(3)], axis=0) & cheekf; tvf = L[tyf, txf]
        o["sides"][sname] = {"his file's points in the blotch's box on the skull": int(ins.sum()), "their red over green over his K": round(float(np.median(rgs[ins]) / Ks), 3) if ins.sum() else None,
                             "the film head's points in that box": int(insf.sum()), "theirs over the film head's K": round(float(np.median(tvf[insf, 0] / np.maximum(tvf[insf, 1], 1e-4)) / K), 3) if insf.sum() else None}
    if arg.get("HIS0"):
        g0, b0 = glbio.load(arg["HIS0"]); o["the file as it came"] = {"file": arg["HIS0"], "bytes": os.path.getsize(arg["HIS0"]), "pictures: bytes, sha": [[len(glbio.image_bytes(g0, b0, i)), sha(glbio.image_bytes(g0, b0, i))] for i in range(len(g0.get("images", [])))]}
    out["Brandon's file"] = o; print(json.dumps(o, indent=1))
except Exception as ex:
    out["Brandon's file"] = {"NOT READ": repr(ex)[:300]}; print("Brandon's file NOT READ:", repr(ex)[:300])
json.dump(out, open(fout, "w"), indent=1)
