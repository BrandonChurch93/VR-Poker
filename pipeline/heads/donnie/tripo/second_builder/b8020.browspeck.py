# B8020 4 (iii), mend 14: THE PALE SPECKS IN HIS BROW (rough). In the approved pictures each brow is one solid dark shape. In the game after
# mend 13, on rough, two pale specks sit in the brow at x over 0: skin-coloured texels of the face's COLOUR picture inside the brow's paint.
#   the body of a brow = its dark texels (luminance under LUM) with a dark majority within R metres (at least FB) that do not face down
#   (normal's y over NY); y_low(x) and y_top(x) = the body's lower and upper edge (its 3rd and 97th hundredth of y in bins of BIN metres of
#   |x|, a median of 3, drawn straight between bins), for each side;
#   SPECK: a texel that is not dark and lies inside the body's outline (more than MS over y_low(x) and more than MS under y_top(x)) becomes
#   the mean of the dark texels within R2 of it (the 8 nearest if there is none).
# The brow's rim, its edges and the skin stay as they are. (Tried and dropped, four ways: painting the brow's lower edge anew to clear the
# crumbs under it on film; every painted edge drew ragged or as a pale ledge. The crumbs stay; see b8020.browwarp.py.)
# Where: _PART 0, ahead of z 0, y from Y[0] to Y[1], |x| from X[0] to X[1]. Pictures only: every accessor stays. Types nothing in a tree.
# Writes OUT/donnie-head.{film,rough}.scratch.glb (a tier not named in TIERS is copied), OUT/browspeck.<tier>.png (before, after, what changed) and <out.json>.
# usage: python3 -B b8020.browspeck.py <out.json> TREE=<tree with pipeline/mouth> IN=<tree with the built pair> OUT=<dir> [TIERS=rough]
#        [R=0.0012] [R2=0.0025] [FB=0.65] [NY=-0.3] [BIN=0.002] [MS=0.0008] [LUM=0.17] [Y=0.013,0.050] [X=0.004,0.097]
import io, os, sys, json, importlib.util
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
fout = sys.argv[1]; arg = dict(a.split("=", 1) for a in sys.argv[2:]); here = os.path.dirname(os.path.abspath(__file__))
sys.argv = [sys.argv[0], fout, "TREE=" + arg["TREE"], "GAIN=1"]; sp = importlib.util.spec_from_file_location("sock", os.path.join(here, "b8020.socket.py")); S = importlib.util.module_from_spec(sp); sp.loader.exec_module(S); glbio = S.glbio
fl = lambda k, d: [float(t) for t in arg.get(k, d).split(",")]; W = S.W; num = lambda k, d: float(arg.get(k, d))
R = num("R", "0.0012"); R2 = num("R2", "0.0025"); FB = num("FB", "0.65"); NYW = num("NY", "-0.3"); BIN = num("BIN", "0.002"); MS = num("MS", "0.0008"); LUM = num("LUM", "0.17"); YY = fl("Y", "0.013,0.050"); XX = fl("X", "0.004,0.097"); TIERS = arg.get("TIERS", "rough").split(",")
out = {"what": "B8020 4 (iii) mend 14: the pale specks inside his brows' paint made brow", "R": R, "R2": R2, "FB": FB, "NY": NYW, "BIN": BIN, "MS": MS, "LUM": LUM, "Y": YY, "X": XX, "TIERS": TIERS, "tiers": {}}; os.makedirs(arg["OUT"], exist_ok=True)
for tier in ("film", "rough"):
    path = os.path.join(arg["IN"], f"public/assets/men/donnie-head.{tier}.glb"); raw = open(path, "rb").read(); dst = os.path.join(arg["OUT"], f"donnie-head.{tier}.scratch.glb")
    if tier not in TIERS: open(dst, "wb").write(raw); out["tiers"][tier] = {"in": [S.sha(raw)[:12], len(raw)], "out": [S.sha(raw)[:12], len(raw)], "not typed": True}; continue
    g, b = glbio.load(path); Dr = glbio.read_draw(g, b, "head"); At = Dr["attrs"]
    uv = At["TEXCOORD_0"]; P = At["POSITION"]; Nn = At["NORMAL"]; part = np.round(At["_PART"][:, 0]).astype(int); idx = np.asarray(glbio.acc(g, b, Dr["prim"]["indices"])).reshape(-1, 3).astype(np.int64); mat = g["materials"][Dr["prim"]["material"]]
    ic = g["textures"][mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]; o = {"in": [S.sha(raw)[:12], len(raw)]}
    im = Image.open(io.BytesIO(bytes(glbio.image_bytes(g, b, ic)))); c8 = np.asarray(im.convert("RGB")).copy(); H, Wd = c8.shape[:2]; L = S.lin(c8.astype(np.float64)); lum = L @ W
    t0 = idx[(part[idx] == 0).all(1)]; cov = S.raster(uv, t0, np.ones(len(P)), Wd, H) > 0
    PX, PY, PZ = (S.raster(uv, t0, (P[:, i] + 0.3) / 0.6, Wd, H).astype(np.float64) * 0.6 - 0.3 for i in range(3)); NY = S.raster(uv, t0, (Nn[:, 1] + 1) / 2, Wd, H).astype(np.float64) * 2 - 1
    zone = cov & (PZ > 0) & (PY > YY[0]) & (PY < YY[1]) & (np.abs(PX) > XX[0]) & (np.abs(PX) < XX[1]); zy, zx = np.nonzero(zone); Q = np.stack([PX[zone], PY[zone], PZ[zone]], 1); Lz = L[zone]; ny = NY[zone]
    dark = lum[zone] < LUM; tree = cKDTree(Q); f = np.array([dark[n].mean() for n in tree.query_ball_point(Q, R)]); bodym = dark & (f >= FB) & (ny > NYW); ylow = np.full(len(Q), np.nan); ytop = np.full(len(Q), np.nan); edges = {}
    least = max(3, int(round(12 * (Wd / 2048.0) ** 2))); med3 = lambda v: np.array([np.median(v[max(0, i - 1):i + 2]) for i in range(len(v))])
    for sgn in (-1, 1):
        ax = Q[:, 0] * sgn; cs, ys, yt = [], [], []
        for x0 in np.arange(XX[0], XX[1], BIN):
            k = bodym & (ax >= x0) & (ax < x0 + BIN)
            if k.sum() >= least: cs.append(x0 + BIN / 2); ys.append(np.percentile(Q[k, 1], 3)); yt.append(np.percentile(Q[k, 1], 97))
        cs = np.array(cs); ym = med3(np.array(ys)); on = (ax >= cs[0] - BIN / 2) & (ax <= cs[-1] + BIN / 2); ylow[on] = np.interp(ax[on], cs, ym); ytop[on] = np.interp(ax[on], cs, med3(np.array(yt)))
        edges["x under 0" if sgn < 0 else "x over 0"] = {"|x| from, to": [round(float(cs[0]), 4), round(float(cs[-1]), 4)], "y_low least, most": [round(float(ym.min()), 4), round(float(ym.max()), 4)]}
    speck = ~dark & (Q[:, 1] - ylow > MS) & (ytop - Q[:, 1] > MS); new = Lz.copy(); lone = 0; td = cKDTree(Q[dark]); Ld = Lz[dark]
    for i, n in zip(np.flatnonzero(speck), td.query_ball_point(Q[speck], R2)):
        if n: new[i] = Ld[n].mean(0)
        else: new[i] = Ld[td.query(Q[i], k=8)[1]].mean(0); lone += 1
    o8 = c8.copy(); e8 = S.enc(new); o8[zy[speck], zx[speck]] = e8[speck]; nbts = S.save(im, o8); d8 = np.asarray(Image.open(io.BytesIO(nbts)).convert("RGB")); ch = np.zeros((H, Wd), bool); ch[zy[speck], zx[speck]] = True
    o["the colour picture"] = {"name": g["images"][ic].get("name"), "px": [Wd, H], "texels in the brows' box": int(zone.sum()), "dark there": int(dark.sum()), "the body": int(bodym.sum()), "the edges": edges,
                               "SPECK made brow, x under 0 and over 0": [int((speck & (Q[:, 0] < 0)).sum()), int((speck & (Q[:, 0] > 0)).sum())], "of them with no dark texel within R2": lone,
                               "the specks' median luminance before, after": [round(float(np.median((L[zone] @ W)[speck])), 3), round(float(np.median((S.lin(d8.astype(np.float64)) @ W)[zone][speck])), 3)] if speck.any() else None,
                               "texels not typed that changed in the saved picture": int((np.abs(d8.astype(int) - c8.astype(int)).max(-1)[~ch] > 0).sum())}
    y0, y1, x0, x1 = zy.min(), zy.max() + 1, zx.min(), zx.max() + 1; mk = np.zeros((H, Wd, 3), np.uint8); mk[zy[speck], zx[speck]] = (80, 160, 255)
    Image.fromarray(np.concatenate([c8[y0:y1, x0:x1], d8[y0:y1, x0:x1], mk[y0:y1, x0:x1]], 0)).save(os.path.join(arg["OUT"], f"browspeck.{tier}.png"))
    glb = S.swap(raw, {ic: nbts}); open(dst, "wb").write(glb); g2, b2 = glbio.load(dst)
    o["out"] = [S.sha(glb)[:12], len(glb)]; o["accessors the same"] = [int(sum(np.array_equal(np.asarray(glbio.acc(g, b, i)), np.asarray(glbio.acc(g2, b2, i))) for i in range(len(g["accessors"])))), len(g["accessors"])]
    o["pictures the same"] = [bytes(glbio.image_bytes(g, b, i)) == bytes(glbio.image_bytes(g2, b2, i)) for i in range(len(g["images"]))]; out["tiers"][tier] = o; print(tier, json.dumps(o))
json.dump(out, open(fout, "w"), indent=1)
