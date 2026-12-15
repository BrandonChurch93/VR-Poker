# B8020 4 (iii), mend 12: HIS MOUSTACHE AND BROWS DRAW ORANGE AND THE MOUSTACHE LIGHT. In the approved pictures they are the hair's own dull
# dark brown (F3 front, the dark half of the moustache: CIELAB lightness 35, chroma 17, hue 35; P3 side: 36, 20, 40; brows 33, 15, 39). In the
# game after mend 11 the moustache draws at 44.5, 27, 42 and the brows at 33, 22, 41: their texels lie on the face's own triangles, so the page
# gives them neither the skin's grade (they are too dark for it) nor the hair's hue scale (that is for the scalp), and the warm lamp turns them
# orange. This multiplies those texels of the face's COLOUR picture, in linear light, by TACHE (the moustache) and BROW (the brows).
# Which texels: under the head's _PART 0 triangles, ahead of z 0 in the head's own space (read per texel from the point's place drawn over its
# triangles); the moustache under y = YT, the brows over y = YB. Measured on mend 11's pictures: the only texels there darker than luminance
# 0.17 are the brows (y +0.020..+0.040) and the moustache (y -0.055..-0.100). A texel's share: 1 under LUM0, 0 over LUM1, and only within EDGE
# texels (at 1024) of an all-dark one, so a shaded patch of skin elsewhere is not touched: new = old * (1 + share * (G - 1)).
# Pictures only: every accessor stays. Types nothing in a tree.
# Writes OUT/donnie-head.{film,rough}.scratch.glb, OUT/tache.<tier>.png (before, after, share) and <out.json>.
# usage: python3 -B b8020.tache.py <out.json> TREE=<tree with pipeline/mouth> IN=<tree with the built pair> OUT=<dir> TACHE=0.555,0.64,0.75
#        [BROW=0.82,1.08,1.28] [LUM=0.17,0.27] [EDGE=3] [YT=-0.045] [YB=0.005]
import io, os, sys, json, importlib.util
import numpy as np, cv2
from PIL import Image
fout = sys.argv[1]; arg = dict(a.split("=", 1) for a in sys.argv[2:]); here = os.path.dirname(os.path.abspath(__file__))
sys.argv = [sys.argv[0], fout, "TREE=" + arg["TREE"], "GAIN=1"]; sp = importlib.util.spec_from_file_location("sock", os.path.join(here, "b8020.socket.py")); S = importlib.util.module_from_spec(sp); sp.loader.exec_module(S); glbio = S.glbio
fl = lambda k, d: [float(t) for t in arg.get(k, d).split(",")]; W = S.W
TACHE = np.array(fl("TACHE", "1,1,1")); BROW = np.array(fl("BROW", "1,1,1")); LUM = fl("LUM", "0.17,0.27"); EDGE = float(arg.get("EDGE", "3")); YT = float(arg.get("YT", "-0.045")); YB = float(arg.get("YB", "0.005"))
out = {"what": "B8020 4 (iii) mend 12: the moustache's and the brows' texels of the face's colour picture multiplied in linear light", "TACHE": TACHE.tolist(), "BROW": BROW.tolist(), "LUM": LUM, "EDGE": EDGE, "YT": YT, "YB": YB, "tiers": {}}; os.makedirs(arg["OUT"], exist_ok=True)
for tier in ("film", "rough"):
    path = os.path.join(arg["IN"], f"public/assets/men/donnie-head.{tier}.glb"); raw = open(path, "rb").read(); g, b = glbio.load(path); Dr = glbio.read_draw(g, b, "head"); At = Dr["attrs"]
    uv = At["TEXCOORD_0"]; P = At["POSITION"]; part = np.round(At["_PART"][:, 0]).astype(int); idx = np.asarray(glbio.acc(g, b, Dr["prim"]["indices"])).reshape(-1, 3).astype(np.int64); mat = g["materials"][Dr["prim"]["material"]]
    ic = g["textures"][mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]; o = {"in": [S.sha(raw)[:12], len(raw)]}
    im = Image.open(io.BytesIO(bytes(glbio.image_bytes(g, b, ic)))); c8 = np.asarray(im.convert("RGB")).copy(); H, Wd = c8.shape[:2]; L = S.lin(c8.astype(np.float64)); lum = L @ W
    t0 = idx[(part[idx] == 0).all(1)]; cov = S.raster(uv, t0, np.ones(len(P)), Wd, H) > 0
    PY, PZ = (S.raster(uv, t0, (P[:, i] + 0.3) / 0.6, Wd, H).astype(np.float64) * 0.6 - 0.3 for i in (1, 2)); front = cov & (PZ > 0)
    full = front & (lum < LUM[0]); k = 2 * int(round(EDGE * Wd / 1024.0)) + 1; near = cv2.dilate(full.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))) > 0
    a = (1 - S.ss(LUM[0], LUM[1], lum)) * near * front; mt = PY < YT; mb = PY > YB; a = a * (mt | mb); G = np.where(mt[..., None], TACHE, BROW); ch = a > 0.004
    M = L * (1 + a[..., None] * (G - 1)); o8 = c8.copy(); o8[ch] = S.enc(M)[ch]; nb = S.save(im, o8); d8 = np.asarray(Image.open(io.BytesIO(nb)).convert("RGB"))
    md = lambda A, m: [int(v) for v in np.median(A[m], 0)] if m.any() else None
    o["the colour picture"] = {"name": g["images"][ic].get("name"), "px": [Wd, H], "texels all dark, in part: the moustache": [int((full & mt).sum()), int((ch & mt & ~full).sum())], "the brows": [int((full & mb).sum()), int((ch & mb & ~full).sum())],
                               "dark texels ahead of z 0 that are neither (between YT and YB)": int((full & ~mt & ~mb).sum()),
                               "the median all-dark texel, 0 to 255, before and after: the moustache": [md(c8, full & mt), md(d8, full & mt)], "the brows'": [md(c8, full & mb), md(d8, full & mb)],
                               "channels held at 1.0": int((M[ch] > 1).sum()), "texels outside the share that changed in the saved picture": int((np.abs(d8.astype(int) - c8.astype(int)).max(-1)[~ch] > 0).sum())}
    Image.fromarray(np.concatenate([c8, d8, np.repeat((a[..., None] * 255).astype(np.uint8), 3, 2)], 1)).resize((1536 * 3 // 2, 768), Image.LANCZOS).save(os.path.join(arg["OUT"], f"tache.{tier}.png"))
    glb = S.swap(raw, {ic: nb}); dst = os.path.join(arg["OUT"], f"donnie-head.{tier}.scratch.glb"); open(dst, "wb").write(glb); g2, b2 = glbio.load(dst)
    o["out"] = [S.sha(glb)[:12], len(glb)]; o["accessors the same"] = [int(sum(np.array_equal(np.asarray(glbio.acc(g, b, i)), np.asarray(glbio.acc(g2, b2, i))) for i in range(len(g["accessors"])))), len(g["accessors"])]
    o["pictures the same"] = [bytes(glbio.image_bytes(g, b, i)) == bytes(glbio.image_bytes(g2, b2, i)) for i in range(len(g["images"]))]; out["tiers"][tier] = o; print(tier, json.dumps(o))
json.dump(out, open(fout, "w"), indent=1)
