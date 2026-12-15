# B8020 4 (iii), mend 9: THE LOWER HALF OF HIS FACE IS PAINTED DARKER AND REDDER THAN HIS FOREHEAD. In the approved front picture F3 his
# lit cheek is as light as his forehead (1.01 of it, linear), his jaw 0.96, and their green over red is 0.88 to 0.96 of the forehead's;
# in the game his cheek draws 0.61 of his forehead, his jaw 0.52, green over red 0.65 to 0.75. Part of that is the lamp (not this unit's);
# part is the face's COLOUR picture itself: its cheeks hold 0.72 of the forehead's luminance and its jaw 0.80, green over red 0.84 to 0.9.
# This evens the picture: over the skin, the SLOW part of the luminance (a blur over skin texels only, S texels wide at 1024) is drawn up
# toward the forehead's level REF by K (gain = (REF / slow) ^ K, never under 1, never over GMAX), and the slow part of each channel's share
# of the luminance toward the forehead's share by KC (one number, or three: red, green, blue; the approved blush keeps its green low,
# 0.88 of the forehead's green over red, and its blue near the forehead's, 0.97: so KC=0,0,1 leaves the pink and takes the orange out). The quick part (pores, creases, the lip's own pink against the skin beside it)
# is multiplied through, so it stays. WHERE, by the point's place in the head's own space (metres):
#   Y=y0,y1,y2,y3: nothing over y0, all from y1 down to y2, nothing under y3 (the eyes' band, the sockets and the forehead stay; the neck stays);
#   CHIN=x0,x1,y0,y1: nothing where |x| < x0 and y < y1 (in part out to x1 and up to y0): the chin's front is what pipeline/mouth/paint_tone.py
#   reads for tests/scene.donnie.mouth-tone.test.ts (teeth over chin no less than 0.96); a lighter chin would turn that row red.
#   Z=z0,z1: nothing behind z0, all ahead of z1 (his ears, which lie behind -0.082, and the back of his head stay whole as they are).
#   GRADE=r,g,b (the page's MEN_SKIN_GRADE for him): above y0 the luminance held is the one DRAWN (the paint times the grade), not the paint's own;
#   held by the paint's own, the redder lower lid came out lighter than the eye white over it (tests/world.donnie.eyewhite.test.ts).
#   LID=ya,yb,k: the power is KCU over ya and k under yb. His lit lower lid's red is drawn near its top, so red given to green there lightens it:
#   at KCU all the way down the lid came out lighter than the eye white over it (rough 158.7 against 157.5; mend 8: 152.7 against 157.1).
# What is skin: texels under the head's _PART 0 triangles, times the dark-texel guard of b8020.socket.py (brows, fringe, moustache kept).
# Pictures only: every accessor stays. Types nothing in a tree. Writes OUT/donnie-head.{film,rough}.scratch.glb, OUT/even.<tier>.png and <out.json>.
# usage: python3 -B b8020.even.py <out.json> TREE=<tree with pipeline/mouth> IN=<tree with the built pair> OUT=<dir> K=1 KC=0.5 [GMAX=1.5] [S=24]
#        [Y=-0.012,-0.040,-0.125,-0.150] [CHIN=0.030,0.048,-0.100,-0.112] [Z=-0.085,-0.060] [FORE=0.03,0.035,0.055] [LUM=0.14,0.25] [UP=1 [KCU=1.6] [GRADE=1.92,2.48,2.28]] [TEXEL=1 [LID=0.004,-0.002,0.6]]
import io, os, sys, json, importlib.util
import numpy as np, cv2
from PIL import Image
fout = sys.argv[1]; arg = dict(a.split("=", 1) for a in sys.argv[2:]); here = os.path.dirname(os.path.abspath(__file__))
sys.argv = [sys.argv[0], fout, "TREE=" + arg["TREE"], "GAIN=1"]; sp = importlib.util.spec_from_file_location("sock", os.path.join(here, "b8020.socket.py")); S = importlib.util.module_from_spec(sp); sp.loader.exec_module(S); glbio = S.glbio
fl = lambda k, d: [float(t) for t in arg.get(k, d).split(",")]
K = float(arg["K"]); KC = np.array((fl("KC", "0") * 3)[:3]); GMAX = float(arg.get("GMAX", "1.5")); SG = float(arg.get("S", "24")); Y = fl("Y", "-0.012,-0.040,-0.125,-0.150"); CHIN = fl("CHIN", "0.030,0.048,-0.100,-0.112"); FORE = fl("FORE", "0.03,0.035,0.055"); Z = fl("Z", "-0.085,-0.060"); UP = arg.get("UP", "0") == "1"; TEXEL = arg.get("TEXEL", "0") == "1"; LID = fl("LID", "0") if "LID" in arg else None; assert LID is None or TEXEL; GRADE = np.array(fl("GRADE", "0")) if "GRADE" in arg else None; KCU = float(arg.get("KCU", "1")); LUM = fl("LUM", "0.14,0.25"); W = S.W
out = {"what": "B8020 4 (iii) mend 9: the lower face's paint evened toward the forehead's", "K": K, "KC": KC.tolist(), "GMAX": GMAX, "S": SG, "Y": Y, "CHIN": CHIN, "Z": Z, "FORE": FORE, "LUM": LUM, "UP": UP, "TEXEL": TEXEL, "LID": LID, "GRADE": None if GRADE is None else GRADE.tolist(), "KCU": KCU, "tiers": {}}; os.makedirs(arg["OUT"], exist_ok=True)
for tier in ("film", "rough"):
    path = os.path.join(arg["IN"], f"public/assets/men/donnie-head.{tier}.glb"); raw = open(path, "rb").read(); g, b = glbio.load(path); Dr = glbio.read_draw(g, b, "head"); At = Dr["attrs"]
    uv = At["TEXCOORD_0"]; P = At["POSITION"]; part = np.round(At["_PART"][:, 0]).astype(int); idx = np.asarray(glbio.acc(g, b, Dr["prim"]["indices"])).reshape(-1, 3).astype(np.int64); mat = g["materials"][Dr["prim"]["material"]]
    ic = g["textures"][mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]; o = {"in": [S.sha(raw)[:12], len(raw)]}
    im = Image.open(io.BytesIO(bytes(glbio.image_bytes(g, b, ic)))); c8 = np.asarray(im.convert("RGB")).copy(); H, Wd = c8.shape[:2]; sc = Wd / 1024.0; L = S.lin(c8.astype(np.float64)); lum = L @ W
    t0 = idx[(part[idx] == 0).all(1)]; skin = S.raster(uv, t0, (part == 0).astype(np.float64), Wd, H) * S.ss(LUM[0], LUM[1], lum)
    # where: the band of the lower face, less the chin's front
    wy = (1 - S.ss(Y[1], Y[0], P[:, 1])) * S.ss(Y[3], Y[2], P[:, 1]) * S.ss(Z[0], Z[1], P[:, 2])
    chin = (1 - S.ss(CHIN[0], CHIN[1], np.abs(P[:, 0]))) * (1 - S.ss(CHIN[3], CHIN[2], P[:, 1])); place = S.raster(uv, t0, wy * (1 - chin), Wd, H)
    if TEXEL:  # the place read per TEXEL from the point's place drawn over its triangles: the rough head's triangles under his eyes are long, and a weight drawn point to point lightened his lower lids
        PX, PY, PZ = (S.raster(uv, t0, (P[:, i] + 0.3) / 0.6, Wd, H).astype(np.float64) * 0.6 - 0.3 for i in range(3)); cov = S.raster(uv, t0, np.ones(len(P)), Wd, H)
        chinT = (1 - S.ss(CHIN[0], CHIN[1], np.abs(PX))) * (1 - S.ss(CHIN[3], CHIN[2], PY)); lowT = S.ss(Y[3], Y[2], PY) * S.ss(Z[0], Z[1], PZ) * (1 - chinT) * cov; place = (1 - S.ss(Y[1], Y[0], PY)) * lowT
    # the forehead's own level and shares (its skin texels by place)
    fm = (S.raster(uv, t0, ((np.abs(P[:, 0]) < FORE[0]) & (P[:, 1] > FORE[1]) & (P[:, 1] < FORE[2])).astype(np.float64), Wd, H) > 0.98) & (skin > 0.98)
    REF = float(np.median(lum[fm])); share0 = np.median(L[fm] / lum[fm][:, None], 0)
    # the slow part: a blur over skin texels only
    bl = lambda A: cv2.GaussianBlur(A.astype(np.float32), (0, 0), SG * sc).astype(np.float64); den = np.maximum(bl(skin), 1e-4); slow = bl(lum * skin) / den
    sh = np.stack([bl(L[..., i] / np.maximum(lum, 1e-6) * skin) / den for i in range(3)], -1)
    gain = np.clip((REF / np.maximum(slow, 1e-6)) ** K, 1.0, GMAX); cg = (share0 / np.maximum(sh, 1e-6)) ** KC
    w = np.clip(place * skin, 0, 1); full = w > 0.98
    Mc = L * cg; Mc = Mc * (lum / np.maximum(Mc @ W, 1e-9))[..., None]; M = L + w[..., None] * (Mc * gain[..., None] - L)
    # UP=1: the share (the hue) is evened above y0 as well, the luminance there is not (tests/world.donnie.sockets.test.ts holds each socket's hue within 2 degrees of its own cheek)
    wc = np.clip((lowT if TEXEL else S.raster(uv, t0, S.ss(Y[3], Y[2], P[:, 1]) * S.ss(Z[0], Z[1], P[:, 2]) * (1 - chin), Wd, H)) * skin, 0, 1) if UP else w
    Wu = W * GRADE if GRADE is not None else W; Mu = L * cg ** (KCU if LID is None else (LID[2] + (KCU - LID[2]) * S.ss(LID[1], LID[0], PY))[..., None]); Mu = Mu * ((L @ Wu) / np.maximum(Mu @ Wu, 1e-9))[..., None]  # KCU: the share's correction there to this power (his sockets are lit redder than his cheeks)
    M = M + np.maximum(wc - w, 0)[..., None] * (Mu - L); ch = np.maximum(w, wc) > 0.004
    o8 = c8.copy(); o8[ch] = S.enc(M)[ch]; nb = S.save(im, o8); d8 = np.asarray(Image.open(io.BytesIO(nb)).convert("RGB")); Ld = S.lin(d8.astype(np.float64)); ld = Ld @ W
    gr = lambda A, m: round(float(np.median(A[m][:, 1] / np.maximum(A[m][:, 0], 1e-6))), 3)
    o["the forehead: texels, luminance, shares of it (r, g, b)"] = [int(fm.sum()), round(REF, 4), np.round(share0, 4).tolist()]
    o["the colour picture"] = {"name": g["images"][ic].get("name"), "px": [Wd, H], "texels painted: in full, in part": [int(full.sum()), int((ch & ~full).sum())], "channels held at 1.0": int((M[ch] > 1).sum()),
                               "gain where painted in full: median, 10th, 90th, greatest": [round(float(v), 3) for v in (np.median(gain[full]), np.percentile(gain[full], 10), np.percentile(gain[full], 90), gain[full].max())],
                               "luminance over the forehead's where painted in full, median: before, after": [round(float(np.median(lum[full])) / REF, 3), round(float(np.median(ld[full])) / REF, 3)],
                               "green over red where painted in full, median: before, after; the forehead's": [gr(L, full), gr(Ld, full), gr(L, fm)],
                               "texels not painted that changed in the saved picture": int((np.abs(d8.astype(int) - c8.astype(int)).max(-1)[~ch] > 0).sum())}
    Image.fromarray(np.concatenate([c8, d8, np.repeat((np.clip(w, 0, 1)[..., None] * 255).astype(np.uint8), 3, 2)], 1)).resize((1536 * 3 // 2, 768), Image.LANCZOS).save(os.path.join(arg["OUT"], f"even.{tier}.png"))
    glb = S.swap(raw, {ic: nb}); dst = os.path.join(arg["OUT"], f"donnie-head.{tier}.scratch.glb"); open(dst, "wb").write(glb); g2, b2 = glbio.load(dst)
    o["out"] = [S.sha(glb)[:12], len(glb)]; o["accessors the same"] = [int(sum(np.array_equal(np.asarray(glbio.acc(g, b, i)), np.asarray(glbio.acc(g2, b2, i))) for i in range(len(g["accessors"])))), len(g["accessors"])]
    o["pictures the same"] = [bytes(glbio.image_bytes(g, b, i)) == bytes(glbio.image_bytes(g2, b2, i)) for i in range(len(g["images"]))]; out["tiers"][tier] = o; print(tier, json.dumps(o))
json.dump(out, open(fout, "w"), indent=1)
