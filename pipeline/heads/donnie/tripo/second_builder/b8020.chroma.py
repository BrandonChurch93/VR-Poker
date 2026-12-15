# B8020 4 (iii), mend 7: THE SKIN'S STRENGTH OF COLOUR. On the joined top (the light's cheek knee is in it) his skin draws salmon: in my
# close stills its chroma is 33 to 37 (CIE Lab) where the approved front picture F3 shows 20 to 29 at the same places; the hue is alike.
# Every skin texel of the face's colour picture is drawn toward the grey the page would draw at the same light: with the page's grade
# GRADE (MEN_SKIN_GRADE.donnie, src/world/lights.ts, read not typed) a texel c becomes n + K (c - n), n = Yg / GRADE, Yg = W . (GRADE c),
# in linear light: the graded luminance of every texel is the same as before and the hue stays. KEEP=cut (the default) then scales each
# texel so that its graded luminance CUT AT 1 per channel is the same as before: that is the number pipeline/mouth/paint_tone.py reads on
# the chin for tests/scene.donnie.mouth-tone.test.ts (teeth over chin no less than 0.96); without it the chin read 1 in 100 lighter (the
# red that was cut off comes back as green and blue) and that row went red at 0.956. KEEP=graded leaves the first form.
# What is skin: texels under the head's _PART 0 triangles, times the same dark-texel guard as b8020.socket.py (brows, fringe, moustache
# kept). The mouth inside, tongue, gums and teeth are other parts and are not painted. A channel that would pass 1.0 is held and counted.
# Pictures only: every accessor stays. Types nothing in a tree. Writes OUT/donnie-head.{film,rough}.scratch.glb, OUT/chroma.<tier>.png and <out.json>.
# usage: python3 -B b8020.chroma.py <out.json> TREE=<tree with pipeline/mouth> IN=<tree with the built pair> OUT=<dir> K=0.75 [KEEP=cut|graded] [GRADE=1.92,2.48,2.28] [LUM=0.14,0.25]
import io, os, sys, json, importlib.util
import numpy as np
from PIL import Image
fout = sys.argv[1]; arg = dict(a.split("=", 1) for a in sys.argv[2:]); here = os.path.dirname(os.path.abspath(__file__))
sys.argv = [sys.argv[0], fout, "TREE=" + arg["TREE"], "GAIN=1"]; sp = importlib.util.spec_from_file_location("sock", os.path.join(here, "b8020.socket.py")); S = importlib.util.module_from_spec(sp); sp.loader.exec_module(S); glbio = S.glbio
K = float(arg["K"]); GRADE = np.array([float(t) for t in arg.get("GRADE", "1.92,2.48,2.28").split(",")]); LUM = [float(t) for t in arg.get("LUM", "0.14,0.25").split(",")]; W = S.W; KEEP = arg.get("KEEP", "cut")
out = {"what": "B8020 4 (iii) mend 7: the skin's chroma drawn toward the graded grey, graded luminance kept", "K": K, "KEEP": KEEP, "GRADE": GRADE.tolist(), "LUM": LUM, "tiers": {}}; os.makedirs(arg["OUT"], exist_ok=True)
for tier in ("film", "rough"):
    path = os.path.join(arg["IN"], f"public/assets/men/donnie-head.{tier}.glb"); raw = open(path, "rb").read(); g, b = glbio.load(path); Dr = glbio.read_draw(g, b, "head"); At = Dr["attrs"]
    uv = At["TEXCOORD_0"]; part = np.round(At["_PART"][:, 0]).astype(int); idx = np.asarray(glbio.acc(g, b, Dr["prim"]["indices"])).reshape(-1, 3).astype(np.int64); mat = g["materials"][Dr["prim"]["material"]]
    ic = g["textures"][mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]; o = {"in": [S.sha(raw)[:12], len(raw)]}
    im = Image.open(io.BytesIO(bytes(glbio.image_bytes(g, b, ic)))); c8 = np.asarray(im.convert("RGB")).copy(); H, Wd = c8.shape[:2]; L = S.lin(c8.astype(np.float64)); lum = L @ W
    w = S.raster(uv, idx[(part[idx] == 0).all(1)], (part == 0).astype(np.float64), Wd, H) * S.ss(LUM[0], LUM[1], lum); ch = w > 0.004; full = w > 0.98
    Yg = (L * GRADE) @ W; n = Yg[..., None] / GRADE; k = 1 + (K - 1) * w; M = n + k[..., None] * (L - n)
    if KEEP == "cut":  # each texel then scaled by f so that W . min(GRADE c', 1) is what it was: the paint reader's number (sRGB, cut at 1) stays
        T = np.minimum(L * GRADE, 1) @ W; lo = np.full(T.shape, 0.7); hi = np.full(T.shape, 1.3)
        for _ in range(24):
            mid = (lo + hi) / 2; up = (np.minimum(M * GRADE * mid[..., None], 1) @ W) >= T; hi = np.where(up, mid, hi); lo = np.where(up, lo, mid)
        held = (np.minimum(M * GRADE * 0.7, 1) @ W) >= T; f = np.where(ch & ~held, hi, 1.0); M = M * f[..., None]; o["texels cut on every channel even at 0.7 of themselves, left unscaled"] = int((held & ch).sum()); o["the scale f that keeps the cut luminance, where painted in full: median, least, greatest"] = [round(float(np.median(f[full])), 4), round(float(f[full].min()), 4), round(float(f[full].max()), 4)]
    o8 = c8.copy(); o8[ch] = S.enc(M)[ch]; nb = S.save(im, o8); d8 = np.asarray(Image.open(io.BytesIO(nb)).convert("RGB")); Ld = S.lin(d8.astype(np.float64))
    rg = lambda A: round(float(np.median(A[full][:, 0] / np.maximum(A[full][:, 1], 1e-6))), 3)
    o["the colour picture"] = {"name": g["images"][ic].get("name"), "px": [Wd, H], "texels painted: in full, in part": [int(full.sum()), int((ch & ~full).sum())], "channels held at 1.0": int((M[ch] > 1).sum()),
                               "red over green, linear, median where painted in full: before, after": [rg(L), rg(Ld)],
                               "graded luminance where painted in full, mean: before, after": [round(float(Yg[full].mean()), 4), round(float(((Ld * GRADE) @ W)[full].mean()), 4)],
                               "texels not painted that changed in the saved picture": int((np.abs(d8.astype(int) - c8.astype(int)).max(-1)[~ch] > 0).sum())}
    Image.fromarray(np.concatenate([c8, d8, np.repeat((np.clip(w, 0, 1)[..., None] * 255).astype(np.uint8), 3, 2)], 1)).resize((1536 * 3 // 2, 768), Image.LANCZOS).save(os.path.join(arg["OUT"], f"chroma.{tier}.png"))
    glb = S.swap(raw, {ic: nb}); dst = os.path.join(arg["OUT"], f"donnie-head.{tier}.scratch.glb"); open(dst, "wb").write(glb); g2, b2 = glbio.load(dst)
    o["out"] = [S.sha(glb)[:12], len(glb)]; o["accessors the same"] = [int(sum(np.array_equal(np.asarray(glbio.acc(g, b, i)), np.asarray(glbio.acc(g2, b2, i))) for i in range(len(g["accessors"])))), len(g["accessors"])]
    o["pictures the same"] = [bytes(glbio.image_bytes(g, b, i)) == bytes(glbio.image_bytes(g2, b2, i)) for i in range(len(g["images"]))]; out["tiers"][tier] = o; print(tier, json.dumps(o))
json.dump(out, open(fout, "w"), indent=1)
