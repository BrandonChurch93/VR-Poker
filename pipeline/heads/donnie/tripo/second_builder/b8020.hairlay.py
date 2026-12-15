# B8020 4 (iii), mend 11: HIS HAIR'S GROOVES ARE BLACK AND ITS RIDGES PINK-WHITE. In the approved front picture F3 his hair is one dark
# cocoa brown: its darkest tenth L 10, its middle 27 to 30, its lightest tenth 47 (CIELAB). In the game the darkest tenth draws at L 2 to
# 4, the middle at 13 to 16, the lightest tenth at 47 to 58: the colour picture holds little of that (its 10th to 90th luminance is 0.061
# to 0.094); it is the hair's NORMAL picture, which tilts each strand's flank away from the lamp. This lays that tilt down by D (1 = flat):
#   film: the hair's own normal picture (the material of the draw `hair`), every texel;
#   rough: the face's normal picture under the hair's triangles (_PART 6 of the draw `head`), feathered by BLUR texels at 1024.
# Pictures only: every accessor stays. Types nothing in a tree. Writes OUT/donnie-head.{film,rough}.scratch.glb, OUT/hairlay.<tier>.png
# (before | after | what is laid down) and <out.json>.
# usage: python3 -B b8020.hairlay.py <out.json> TREE=<tree with pipeline/mouth> IN=<tree with the built pair> OUT=<dir> D=0.6 [DR=as D] [BLUR=1.0]
import io, os, sys, json, importlib.util
import numpy as np, cv2
from PIL import Image
fout = sys.argv[1]; arg = dict(a.split("=", 1) for a in sys.argv[2:]); here = os.path.dirname(os.path.abspath(__file__))
sys.argv = [sys.argv[0], fout, "TREE=" + arg["TREE"], "D=0"]; sp = importlib.util.spec_from_file_location("nrm", os.path.join(here, "b8020.normal.py")); N = importlib.util.module_from_spec(sp); sp.loader.exec_module(N); glbio = N.glbio
D = {"film": float(arg["D"]), "rough": float(arg.get("DR", arg["D"]))}; BLUR = float(arg.get("BLUR", "1.0"))
tilt = lambda n: np.degrees(np.arccos(np.clip(n[..., 2] / np.maximum(np.linalg.norm(n, axis=2), 1e-9), -1, 1)))
out = {"what": "B8020 4 (iii) mend 11: the hair's normal picture laid down", "D": D, "BLUR": BLUR, "tiers": {}}; os.makedirs(arg["OUT"], exist_ok=True)
for tier in ("film", "rough"):
    path = os.path.join(arg["IN"], f"public/assets/men/donnie-head.{tier}.glb"); raw = open(path, "rb").read(); g, b = glbio.load(path); o = {"in": [N.sha(raw)[:12], len(raw)]}; new = {}
    names = [n.get("name") for n in g["nodes"] if "mesh" in n]; jobs = []
    if "hair" in names:
        Dh = glbio.read_draw(g, b, "hair"); jobs.append(("the hair's own normal picture", g["textures"][g["materials"][Dh["prim"]["material"]]["normalTexture"]["index"]]["source"], None))
    Dr = glbio.read_draw(g, b, "head"); At = Dr["attrs"]; part = np.round(At["_PART"][:, 0]).astype(int); idx = np.asarray(glbio.acc(g, b, Dr["prim"]["indices"])).reshape(-1, 3).astype(np.int64); t6 = idx[(part[idx] == 6).all(1)]
    if len(t6): jobs.append(("the face's normal picture under the hair's triangles", g["textures"][g["materials"][Dr["prim"]["material"]]["normalTexture"]["index"]]["source"], (At["TEXCOORD_0"], t6)))
    for what, inn, tri in jobs:
        im = Image.open(io.BytesIO(bytes(glbio.image_bytes(g, b, inn)))); n8 = np.asarray(im.convert("RGB")).copy(); H, Wd = n8.shape[:2]; sc = Wd / 1024.0
        if tri is None: lay = np.full((H, Wd), D[tier])
        else:
            m6 = np.zeros((H, Wd), np.uint8); cv2.fillPoly(m6, [np.round(p).astype(np.int32) for p in np.stack([tri[0][tri[1], 0] * Wd, tri[0][tri[1], 1] * H], -1)], 1)
            lay = D[tier] * cv2.GaussianBlur(m6.astype(np.float32), (0, 0), BLUR * sc).astype(np.float64)
        n = n8.astype(np.float64) / 127.5 - 1; m = n.copy(); m[..., :2] *= (1 - lay)[..., None]; m /= np.maximum(np.linalg.norm(m, axis=2, keepdims=True), 1e-9); ch = lay > 0.004
        o8 = n8.copy(); o8[ch] = np.clip(np.round((m[ch] + 1) * 127.5), 0, 255).astype(np.uint8); nb = N.save(im, o8); d8 = np.asarray(Image.open(io.BytesIO(nb)).convert("RGB")); full = lay > 0.98 * D[tier]
        t0 = tilt(n); t1 = tilt(d8.astype(np.float64) / 127.5 - 1); new[inn] = nb
        o[what] = {"name": g["images"][inn].get("name"), "px": [Wd, H], "texels laid down: in full, in part": [int(full.sum()), int((ch & ~full).sum())],
                   "tilt in degrees where laid down in full, median and 90th: before, after": [[round(float(np.median(t0[full])), 2), round(float(np.percentile(t0[full], 90)), 2)], [round(float(np.median(t1[full])), 2), round(float(np.percentile(t1[full], 90)), 2)]],
                   "texels not laid down that changed in the saved picture": int((np.abs(d8.astype(int) - n8.astype(int)).max(-1)[~ch] > 0).sum())}
        Image.fromarray(np.concatenate([n8, d8, np.repeat((np.clip(lay, 0, 1)[..., None] * 255).astype(np.uint8), 3, 2)], 1)).resize((1536 * 3 // 2, 768), Image.LANCZOS).save(os.path.join(arg["OUT"], f"hairlay.{tier}.{inn}.png"))
    glb = N.swap(raw, new); dst = os.path.join(arg["OUT"], f"donnie-head.{tier}.scratch.glb"); open(dst, "wb").write(glb); g2, b2 = glbio.load(dst)
    o["out"] = [N.sha(glb)[:12], len(glb)]; o["accessors the same"] = [int(sum(np.array_equal(np.asarray(glbio.acc(g, b, i)), np.asarray(glbio.acc(g2, b2, i))) for i in range(len(g["accessors"])))), len(g["accessors"])]
    o["pictures the same"] = [bytes(glbio.image_bytes(g, b, i)) == bytes(glbio.image_bytes(g2, b2, i)) for i in range(len(g["images"]))]; out["tiers"][tier] = o; print(tier, json.dumps(o))
json.dump(out, open(fout, "w"), indent=1)
