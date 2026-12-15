# B8020 4 (iii), mend 10: HIS CHEEKS, HIS NOSE'S TIP AND THE SKIN ROUND HIS EYES ARE AS YELLOW AS HIS FOREHEAD. In the approved front picture F3
# his forehead, temples, jaw and chin are one beige (CIELAB hue 52 to 54, chroma 19 to 21); his cheeks' apples are pink (hue 38 to 40, chroma
# 27 to 28), his nose's tip too (39, 24), his lids and the skin under his brows a little (44 to 50). In the game after mend 9 all of it draws
# at hue 49 to 54. This paints the pink into the face's COLOUR picture: a texel's green is multiplied by GK ^ e and its blue by BK ^ e, and the
# texel is then scaled so that the luminance DRAWN (the paint times the page's MEN_SKIN_GRADE) is what it was: lightness stays, hue turns.
# e (0..1) by the texel's place in the head's own space (metres; read per texel from the point's place drawn over its triangles):
#   CHEEK=a,x,y,sx,sy : a * exp(-((|x| - x)/sx)^2/2 - ((y - y)/sy)^2/2), ahead of ZB (his ears and the back of his head stay);
#   NOSE=a,y,sx,sy,z0,z1 : a * the same round x = 0, ahead of z0..z1 (the tip, not the cheeks beside it);
#   EYES=a,y0,y1,y2,y3,x0,x1,x2,x3 : a over the band y1..y2 (nothing under y0 or over y3), |x| from x1 to x2 (nothing inside x0 or outside x3).
#   tests/world.donnie.sockets.test.ts holds each socket's hue within 2 degrees of the cheek under it: a blush on the cheeks alone turns it red,
#   and the approved sockets are pinker than the forehead too, so the band round the eyes takes its part of the pink.
# The three are joined as 1 - (1 - e1)(1 - e2)(1 - e3). What is skin: texels under the head's _PART 0 triangles, times the dark-texel guard of
# b8020.socket.py (brows, fringe, moustache kept). Pictures only: every accessor stays. Types nothing in a tree.
# Writes OUT/donnie-head.{film,rough}.scratch.glb, OUT/blush.<tier>.png (before, after, e) and <out.json>.
# usage: python3 -B b8020.blush.py <out.json> TREE=<tree with pipeline/mouth> IN=<tree with the built pair> OUT=<dir> GK=0.90 [BK=1]
#        [CHEEK=1,0.062,-0.050,0.020,0.018] [NOSE=0.8,-0.047,0.014,0.012,0.030,0.045] [EYES=0.6,-0.022,-0.008,0.032,0.045,0.004,0.016,0.075,0.095]
#        [ZB=-0.035,-0.015] [GRADE=1.92,2.48,2.28] [LUM=0.14,0.25]
import io, os, sys, json, importlib.util
import numpy as np
from PIL import Image
fout = sys.argv[1]; arg = dict(a.split("=", 1) for a in sys.argv[2:]); here = os.path.dirname(os.path.abspath(__file__))
sys.argv = [sys.argv[0], fout, "TREE=" + arg["TREE"], "GAIN=1"]; sp = importlib.util.spec_from_file_location("sock", os.path.join(here, "b8020.socket.py")); S = importlib.util.module_from_spec(sp); sp.loader.exec_module(S); glbio = S.glbio
fl = lambda k, d: [float(t) for t in arg.get(k, d).split(",")]; W = S.W
GK = float(arg["GK"]); BK = float(arg.get("BK", "1")); CHEEK = fl("CHEEK", "1,0.062,-0.050,0.020,0.018"); NOSE = fl("NOSE", "0.8,-0.047,0.014,0.012,0.030,0.045")
EYES = fl("EYES", "0.6,-0.022,-0.008,0.032,0.045,0.004,0.016,0.075,0.095"); ZB = fl("ZB", "-0.035,-0.015"); GRADE = np.array(fl("GRADE", "1.92,2.48,2.28")); LUM = fl("LUM", "0.14,0.25")
out = {"what": "B8020 4 (iii) mend 10: the pink of his cheeks, his nose's tip and the skin round his eyes", "GK": GK, "BK": BK, "CHEEK": CHEEK, "NOSE": NOSE, "EYES": EYES, "ZB": ZB, "GRADE": GRADE.tolist(), "LUM": LUM, "tiers": {}}; os.makedirs(arg["OUT"], exist_ok=True)
for tier in ("film", "rough"):
    path = os.path.join(arg["IN"], f"public/assets/men/donnie-head.{tier}.glb"); raw = open(path, "rb").read(); g, b = glbio.load(path); Dr = glbio.read_draw(g, b, "head"); At = Dr["attrs"]
    uv = At["TEXCOORD_0"]; P = At["POSITION"]; part = np.round(At["_PART"][:, 0]).astype(int); idx = np.asarray(glbio.acc(g, b, Dr["prim"]["indices"])).reshape(-1, 3).astype(np.int64); mat = g["materials"][Dr["prim"]["material"]]
    ic = g["textures"][mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]; o = {"in": [S.sha(raw)[:12], len(raw)]}
    im = Image.open(io.BytesIO(bytes(glbio.image_bytes(g, b, ic)))); c8 = np.asarray(im.convert("RGB")).copy(); H, Wd = c8.shape[:2]; L = S.lin(c8.astype(np.float64)); lum = L @ W
    t0 = idx[(part[idx] == 0).all(1)]; cov = S.raster(uv, t0, np.ones(len(P)), Wd, H); skin = S.raster(uv, t0, (part == 0).astype(np.float64), Wd, H) * S.ss(LUM[0], LUM[1], lum)
    PX, PY, PZ = (S.raster(uv, t0, (P[:, i] + 0.3) / 0.6, Wd, H).astype(np.float64) * 0.6 - 0.3 for i in range(3)); ax = np.abs(PX)
    ec = CHEEK[0] * np.exp(-0.5 * ((ax - CHEEK[1]) / CHEEK[3]) ** 2 - 0.5 * ((PY - CHEEK[2]) / CHEEK[4]) ** 2) * S.ss(ZB[0], ZB[1], PZ)
    en = NOSE[0] * np.exp(-0.5 * (PX / NOSE[2]) ** 2 - 0.5 * ((PY - NOSE[1]) / NOSE[3]) ** 2) * S.ss(NOSE[4], NOSE[5], PZ)
    ee = EYES[0] * S.ss(EYES[1], EYES[2], PY) * (1 - S.ss(EYES[3], EYES[4], PY)) * S.ss(EYES[5], EYES[6], ax) * (1 - S.ss(EYES[7], EYES[8], ax)) * S.ss(ZB[0], ZB[1], PZ)
    e = np.clip((1 - (1 - ec) * (1 - en) * (1 - ee)) * cov * skin, 0, 1); ch = e > 0.004; Wu = W * GRADE
    M = L * np.stack([np.ones_like(e), GK ** e, BK ** e], -1); M = M * ((L @ Wu) / np.maximum(M @ Wu, 1e-9))[..., None]
    o8 = c8.copy(); o8[ch] = S.enc(M)[ch]; nb = S.save(im, o8); d8 = np.asarray(Image.open(io.BytesIO(nb)).convert("RGB")); Ld = S.lin(d8.astype(np.float64))
    gr = lambda A, m: round(float(np.median(A[m][:, 1] / np.maximum(A[m][:, 0], 1e-6))), 3); pk = lambda E: (E * cov * skin) > 0.5 * E.max()
    o["the colour picture"] = {"name": g["images"][ic].get("name"), "px": [Wd, H], "texels painted: e over 0.5, e over 0.004": [int((e > 0.5).sum()), int(ch.sum())], "channels held at 1.0": int((M[ch] > 1).sum()),
                               "green over red, median, before and after: the cheeks' middles": [gr(L, pk(ec)), gr(Ld, pk(ec))], "the nose's tip": [gr(L, pk(en)), gr(Ld, pk(en))], "round the eyes": [gr(L, pk(ee)), gr(Ld, pk(ee))],
                               "drawn luminance after over before, median, where e over 0.5": round(float(np.median((Ld @ Wu)[e > 0.5] / np.maximum((L @ Wu)[e > 0.5], 1e-9))), 4),
                               "texels not painted that changed in the saved picture": int((np.abs(d8.astype(int) - c8.astype(int)).max(-1)[~ch] > 0).sum())}
    Image.fromarray(np.concatenate([c8, d8, np.repeat((e[..., None] * 255).astype(np.uint8), 3, 2)], 1)).resize((1536 * 3 // 2, 768), Image.LANCZOS).save(os.path.join(arg["OUT"], f"blush.{tier}.png"))
    glb = S.swap(raw, {ic: nb}); dst = os.path.join(arg["OUT"], f"donnie-head.{tier}.scratch.glb"); open(dst, "wb").write(glb); g2, b2 = glbio.load(dst)
    o["out"] = [S.sha(glb)[:12], len(glb)]; o["accessors the same"] = [int(sum(np.array_equal(np.asarray(glbio.acc(g, b, i)), np.asarray(glbio.acc(g2, b2, i))) for i in range(len(g["accessors"])))), len(g["accessors"])]
    o["pictures the same"] = [bytes(glbio.image_bytes(g, b, i)) == bytes(glbio.image_bytes(g2, b2, i)) for i in range(len(g["images"]))]; out["tiers"][tier] = o; print(tier, json.dumps(o))
json.dump(out, open(fout, "w"), indent=1)
